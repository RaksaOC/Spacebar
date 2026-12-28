/* Puts Spacebar itself into the app (build/site), for working on this computer without an account (src/main/local.ts):
     files/      the pages, scripts and pictures of public/, without what only the server or the website needs
     cdn/        what the pages load from elsewhere: MathJax, the code editor and the fonts
     site.json   the addresses and headers from next.config.ts, so a lesson's sandbox here is the same one as on the site
   Run by npm run build. The fonts are kept in .cache/ between builds. */
import { createHash } from "node:crypto";
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url"; // Windows takes no plain path in import()
import type { Site } from "../src/models.ts";

const HERE = path.join(import.meta.dirname, ".."), ROOT = path.join(HERE, ".."), PUBLIC = path.join(ROOT, "public"), OUT = path.join(HERE, "build", "site"), CACHE = path.join(HERE, ".cache");
/** Only on the server or the website: sharing, the phone, battles, the admin panel, the landing page, and the parts for search engines and offline browsers. */
const SKIP = /^(assets\/(og|landing|battle)\/|(share|phone|admin|connect|carry|landing|battle|offline)\.html$|features\/(admin|landing|battle)\/|features\/phone\/phone\.|shared\/core\/carry\.|battle3d\/|hero3d\/|robots\.txt$|sitemap\.xml$|(offline|version)\.json$|sw\.js$|site\.webmanifest$|CNAME$|.*\.DS_Store$)/;

const list = async (dir: string): Promise<string[]> => (await readdir(dir, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => path.relative(dir, path.join(f.parentPath, f.name)).split(path.sep).join("/"));
const put = async (file: string, what: string | Uint8Array): Promise<void> => { const to = path.join(OUT, file); await mkdir(path.dirname(to), { recursive: true }); await writeFile(to, what); };

/* ---------- the pages ---------- */
await rm(OUT, { recursive: true, force: true });
const pages = (await list(PUBLIC)).filter((f) => !SKIP.test(f));
for (const f of pages) { await mkdir(path.dirname(path.join(OUT, "files", f)), { recursive: true }); await cp(path.join(PUBLIC, f), path.join(OUT, "files", f)); }
if (!pages.includes("shared/core/sync.js")) throw new Error("The pages aren't built yet: run `npm run frontend` in the folder above first.");

/* ---------- addresses and headers, as the site has them ---------- */
process.chdir(ROOT); // next.config.ts reads the folders it is started in
const config = (await import(pathToFileURL(path.join(ROOT, "next.config.ts")).href)).default as import("next").NextConfig;
const rewrites = await config.rewrites!(), before = Array.isArray(rewrites) ? rewrites : (rewrites.beforeFiles ?? []);
const site: Site = { pages: {}, headers: [], fonts: {} };
for (const r of before) if (!r.source.includes(":") && pages.includes(r.destination.slice(1))) site.pages[r.source] = r.destination;
site.pages["/"] = "/projects.html";
for (const h of await config.headers!()) site.headers.push([`^${h.source.replace(/[.]/g, "\\.").replace(/\/:path\*/g, "(?:/.*)?").replace(/:\w+/g, "[^/]+")}$`, h.headers.map((x) => [x.key, x.value])]);

/* ---------- MathJax and the code editor ---------- */
await cp(path.join(HERE, "node_modules", "mathjax", "es5"), path.join(OUT, "cdn", "npm", "mathjax@3.2.2", "es5"), { recursive: true, filter: (f) => !/\/(output\/chtml|sre\/mathmaps\/(?!en|base|nemeth))/.test(f.split(path.sep).join("/")) });
await cp(path.join(HERE, "node_modules", "monaco-editor", "min"), path.join(OUT, "cdn", "npm", "monaco-editor@0.52.2", "min"), { recursive: true, filter: (f) => !/\.nls\.|nls\.messages\.(?!js)/.test(path.basename(f)) });

/* ---------- fonts: every family the pages may ask for, with all the weights any of them asks for ---------- */
const want = new Map<string, Set<string>>(), NAME = /^[A-Z][A-Za-z0-9]*(\+[A-Za-z0-9]+)*$/;
const ask = (spec: string): void => { const [name, axes = ""] = spec.split(":"); if (NAME.test(name)) (want.get(name) ?? want.set(name, new Set()).get(name)!).add(axes); };
for (const f of pages.filter((x) => /\.(html|js)$/.test(x) && !x.startsWith("viewers/") && !x.startsWith("lab3d/"))) {
  const text = await readFile(path.join(PUBLIC, f), "utf8");
  for (const m of text.matchAll(/family=([A-Z][^&"'`\s>$]*)/g)) ask(m[1]);
  if (/(note-fonts|md-export|themes)\.js$/.test(f)) for (const m of text.matchAll(/["']([A-Z][A-Za-z0-9+]*:(?:ital|wght|opsz)[^"'\s&]*|[A-Z][A-Za-z0-9]*(?:\+[A-Za-z0-9]+)*)["']/g)) if (m[1].includes(":") || m[1].includes("+")) ask(m[1]);
}
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36", KEEP = /^(latin|latin-ext|khmer|\[\d+\])$/;
async function fetched(url: string): Promise<Buffer> {
  const at = path.join(CACHE, createHash("sha256").update(url).digest("hex").slice(0, 24)); const had = await readFile(at).catch(() => null); if (had) return had;
  const r = await fetch(url, { headers: { "user-agent": UA } }); if (!r.ok) throw new Error(`${r.status} for ${url}`);
  const b = Buffer.from(await r.arrayBuffer()); await mkdir(CACHE, { recursive: true }); await writeFile(at, b); return b;
}
let files = 0; const saved = new Set<string>();
const one = async ([name, specs]: [string, Set<string>]): Promise<void> => {
  let css = "";
  for (const axes of specs) for (const [, subset, rule] of (await fetched(`https://fonts.googleapis.com/css2?family=${name}${axes ? `:${axes}` : ""}&display=swap`)).toString("utf8").matchAll(/\/\* ([^*]+) \*\/\s*(@font-face \{[^}]+\})/g)) {
    if (!KEEP.test(subset) || css.includes(rule)) continue; css += `${rule}\n`;
    const url = /url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/.exec(rule)?.[1]; if (!url || saved.has(url)) continue; saved.add(url);
    await put(`cdn/fonts${new URL(url).pathname}`, await fetched(url)); files++;
  }
  if (css) site.fonts[name.replace(/\+/g, " ")] = css;
};
const todo = [...want]; await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { for (let x: [string, Set<string>] | undefined; (x = todo.shift()); ) await one(x); }));
await put("site.json", JSON.stringify(site));

let size = 0; for (const f of await list(OUT)) size += (await stat(path.join(OUT, f))).size;
console.log(`site: ${pages.length} files, ${Object.keys(site.fonts).length} fonts in ${files} files, ${(size / 1e6).toFixed(0)} MB`);

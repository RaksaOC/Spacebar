/* Turns the browser's TypeScript (src/frontend) into the files the pages ask for: src/frontend/features/notes/due.ts becomes src/frontend/features/notes/due.ts.
   Styles and pictures next to it are copied. Every file keeps its own address: the pages, the offline copy and old links all count on that.
     node scripts/frontend.mts                    once (npm run build does it)
     node scripts/frontend.mts --dev next dev     again whenever a file changes, with the command after it running alongside (npm run dev) */
import { transform } from "esbuild";
import { spawn } from "node:child_process";
import { watch } from "node:fs";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, ".."), FROM = path.join(ROOT, "src", "frontend"), TO = path.join(ROOT, "public");
/** The folders that are built here. src/frontend/bundles has its own commands (npm run viewers, lab3d, battle3d, hero3d). */
const FOLDERS = ["features", "shared"], WORKER = "sw.ts";

/** Where a source file ends up, from public/; null when it only holds types. */
const outputOf = (file: string): string | null => (file.endsWith(".d.ts") || path.basename(file).startsWith(".") ? null : file.replace(/\.ts$/, ".js"));

async function build(file: string): Promise<void> {
  const out = outputOf(file); if (!out) return;
  const source = await readFile(path.join(FROM, file)), to = path.join(TO, out);
  const made = file.endsWith(".ts") ? (await transform(source, { loader: "ts", target: "esnext", sourcefile: file, tsconfigRaw: { compilerOptions: { verbatimModuleSyntax: true } } })).code : source;
  await mkdir(path.dirname(to), { recursive: true });
  const had = await readFile(to).catch(() => null); // an unchanged file keeps its date
  if (!had || !had.equals(Buffer.from(made))) await writeFile(to, made);
}

async function sources(): Promise<string[]> {
  const lists = await Promise.all(FOLDERS.map((f) => readdir(path.join(FROM, f), { recursive: true, withFileTypes: true })));
  return [WORKER, ...lists.flat().filter((f) => f.isFile()).map((f) => path.relative(FROM, path.join(f.parentPath, f.name)))];
}

/** Files left in public/ whose source is gone. */
async function tidy(files: string[]): Promise<void> {
  const wanted = new Set(files.map(outputOf));
  for (const folder of FOLDERS) for (const f of await readdir(path.join(TO, folder), { recursive: true, withFileTypes: true })) {
    const file = path.relative(TO, path.join(f.parentPath, f.name)); if (f.isFile() && !wanted.has(file)) await rm(path.join(TO, file));
  }
}

async function all(): Promise<void> {
  const files = await sources(), start = performance.now();
  await Promise.all(files.map(build)); await tidy(files);
  console.log(`frontend: ${files.length} files in ${Math.round(performance.now() - start)} ms`);
}

await all();

if (process.argv[2] === "--dev") {
  const later = new Map<string, NodeJS.Timeout>();
  watch(FROM, { recursive: true }, (_event, name) => {
    if (!name || !(name === WORKER || FOLDERS.some((f) => name.startsWith(f + path.sep)))) return;
    clearTimeout(later.get(name));
    later.set(name, setTimeout(async () => {
      try { if (await stat(path.join(FROM, name)).then((s) => s.isFile(), () => false)) await build(name); else await tidy(await sources()); } catch (e) { console.error(e instanceof Error ? e.message : e); }
    }, 60));
  });
  const [command, ...rest] = process.argv.slice(3);
  const windows = process.platform === "win32"; // next is a .cmd file there, which only starts through a shell
  const server = spawn(windows ? [command, ...rest].join(" ") : command, windows ? [] : rest, { shell: windows, stdio: "inherit", env: { ...process.env, PATH: `${path.join(ROOT, "node_modules", ".bin")}${path.delimiter}${process.env.PATH}` } });
  server.on("exit", (code) => process.exit(code ?? 0));
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(signal, () => server.kill(signal)); // stopping this stops the server too
}

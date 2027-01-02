/* Makes public/offline.json before each build: every file the site needs to work without internet, with a hash, so a device
   only downloads what changed. core = pages, scripts, quizzes, 3D labs. extra = the lessons' pictures. Course PDFs are left out (117 MB), and Class battle, which needs the server. */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
/** A file for the offline copy: its address, a hash of what is in it, and its size. */
type Row = [address: string, hash: string, bytes: number];
const root = path.join(import.meta.dirname, "..", "public"), core: Row[] = [], extra: Row[] = [];
/* features/share is for the pages at /s/, which need the server. Studio uses a few of its files too, and those are kept: comments (talk), the Share dialog
   (share-here, share-dialog) and how a printed note looks (share.css). */
const SKIP = /^(assets\/og\/|(offline|version)\.json$|sw\.js$|(share|phone|admin|connect|login|carry|landing|battle)\.html$|features\/(account|admin|landing|battle)\/|features\/share\/(?!talk\.|share-(here|dialog)\.|share\.css$)|features\/phone\/phone\.|shared\/core\/carry\.|viewers\/pdf\/(cmaps|wasm)\/|viewers\/harper\/|viewers\/tiny\/|assets\/landing\/|battle3d\/|hero3d\/|robots\.txt|sitemap\.xml|.*\.DS_Store$)/;
(function walk(dir: string) {
  for (const f of readdirSync(dir).sort()) {
    const p = path.join(dir, f), rel = path.relative(root, p).split(path.sep).join("/");
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (SKIP.test(rel)) continue;
    const buf = readFileSync(p), row: Row = ["/" + rel, createHash("sha256").update(buf).digest("hex").slice(0, 12), buf.length];
    // the diagram and 3D/office viewers are big: they come along with the pictures, not with the pages
    (rel.startsWith("assets/") || (rel.startsWith("viewers/") && !/^viewers\/(katex|mathlive)/.test(rel)) ? extra : core).push(row);
  }
})(root);
/* The version of this build, from what is in the pages and scripts (a new lesson picture isn't a new version): in version.json, and in the page's own copy of
   update.ts, which compares the two and shows the Update button. */
const version = createHash("sha256").update(JSON.stringify([...core, ...extra.filter((r) => !r[0].startsWith("/assets/"))])).digest("hex").slice(0, 12);
const mine = path.join(root, "shared", "core", "update.js"), was = readFileSync(mine, "utf8"), stamped = Buffer.from(was.replace("__VERSION__", version)), row = core.find((r) => r[0] === "/shared/core/update.js");
if (!was.includes("__VERSION__") || !row) throw new Error("update.js has no place for the version: run `npm run frontend` first.");
writeFileSync(mine, stamped); row[1] = createHash("sha256").update(stamped).digest("hex").slice(0, 12); row[2] = stamped.length;
writeFileSync(path.join(root, "version.json"), JSON.stringify({ v: version }));
writeFileSync(path.join(root, "offline.json"), JSON.stringify({ core, extra }));
const mb = (l: Row[]) => (l.reduce((n, r) => n + r[2], 0) / 1e6).toFixed(1) + " MB";
console.log(`offline.json: ${core.length} core files (${mb(core)}), ${extra.length} extra (${mb(extra)})`);

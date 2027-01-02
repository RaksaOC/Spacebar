/* Loads one of the browser's ES modules (src/frontend) outside a browser, with what it imports: /shared/… and /features/… are found where they are written. Scripts that put themselves on window are run first, when asked for. */
import { build } from "esbuild";
import path from "node:path";
import { load, page } from "./load.mts";

const FROM = path.join(import.meta.dirname, "..", "src", "frontend");
export async function esm(file: string): Promise<any> {
  const { outputFiles } = await build({ entryPoints: [path.join(FROM, file)], bundle: true, write: false, format: "esm", target: "esnext", logLevel: "error", tsconfigRaw: { compilerOptions: { verbatimModuleSyntax: true } }, plugins: [{ name: "addresses", setup(b) { b.onResolve({ filter: /^\/(shared|features)\// }, (a) => ({ path: path.join(FROM, a.path.replace(/\.js$/, ".ts")) })); b.onResolve({ filter: /^\/(viewers|assets)\// }, (a) => ({ path: a.path, external: true })); } }] });
  return import("data:text/javascript;base64," + Buffer.from(outputFiles[0].text).toString("base64"));
}
/** The search of the workspace (V1), which compares words for the PDF search too. */
export function words(): any { const g = globalThis as any; g.window ||= g; g.WorkspaceSearch ||= load(page(), "shared/core/workspace-search.ts").WorkspaceSearch; return g.WorkspaceSearch; }

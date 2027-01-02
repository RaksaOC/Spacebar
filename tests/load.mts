/* Runs one of the browser's scripts (src/frontend) outside a browser, the way a page would: it finds the others on window and puts itself there. */
import { transformSync } from "esbuild";
import { readFileSync } from "node:fs";
import path from "node:path";

const FROM = path.join(import.meta.dirname, "..", "src", "frontend");

export function page(more: Record<string, unknown> = {}): Record<string, any> {
  const window: Record<string, any> = { ...more };
  window.window = window; window.self = window;
  return window;
}

export function load(window: Record<string, any>, file: string): Record<string, any> {
  const { code } = transformSync(readFileSync(path.join(FROM, file), "utf8"), { loader: "ts", target: "esnext", tsconfigRaw: { compilerOptions: { verbatimModuleSyntax: true } } });
  new Function("window", `with (window) {${code.replace(/^export\s*\{\s*\};?\s*$/m, "")}\n}\n//# sourceURL=${file}`)(window);
  return window;
}

/* Libraries the site loads that come without types of their own. */

interface MammothImages {
  imgElement(read: (image: { contentType: string; read(as: "base64"): Promise<string> }) => Promise<Record<string, string>>): unknown;
}

interface Mammoth {
  convertToHtml(input: { arrayBuffer: ArrayBuffer }, options?: Options): Promise<Result>;
  extractRawText(input: { arrayBuffer: ArrayBuffer }): Promise<Result>;
  images: MammothImages;
}

declare module "mammoth/mammoth.browser.js" {
  interface Result { value: string; messages: { type: string; message: string }[] }
  interface Options { convertImage?: unknown; styleMap?: string | string[]; includeDefaultStyleMap?: boolean; ignoreEmptyParagraphs?: boolean }
  const mammoth: Mammoth;
  export default mammoth;
}

/** Picks a colour off the screen; only some browsers have it. */
interface EyeDropper { open(options?: { signal?: AbortSignal }): Promise<{ sRGBHex: string }> }
declare var EyeDropper: { new (): EyeDropper };

/** Harper (spelling and grammar). It is too big for package.json, so only what the site uses is described here. */
declare module "harper.js" {
  interface Span { start: number; end: number }
  interface Suggestion { kind(): number; get_replacement_text(): string }
  interface Lint { span(): Span; lint_kind(): string; message(): string; suggestions(): Suggestion[]; free?(): void }
  type BinaryModule = object;
  const Dialect: { American: number; British: number; Australian: number; Canadian: number };
  function createBinaryModuleFromUrl(url: string, kind?: "full" | "slim"): BinaryModule;
  class LocalLinter {
    constructor(options: { binary: BinaryModule; dialect?: number });
    setup(): Promise<void>;
    lint(text: string, options?: { language?: "plaintext" | "markdown" }): Promise<Lint[]>;
    organizedLints(text: string, options?: { language?: "plaintext" | "markdown" }): Promise<Record<string, Lint[]>>;
    getDefaultLintConfig(): Promise<Record<string, boolean | null>>;
    setLintConfig(rules: Record<string, boolean | null>): Promise<void>;
    clearWords(): Promise<void>;
    importWords(words: string[]): Promise<void>;
  }
  export { LocalLinter, createBinaryModuleFromUrl, Dialect };
}

/** ONNX Runtime (the deeper grammar check). Not in package.json, as only viewers/tiny.js uses it, so only what that needs is described here. */
declare module "onnxruntime-web/wasm" {
  class Tensor { constructor(type: "int64", data: BigInt64Array, dims: number[]); readonly data: unknown; readonly dims: readonly number[] }
  class InferenceSession { static create(model: Uint8Array): Promise<InferenceSession>; readonly outputNames: readonly string[]; run(feeds: Record<string, Tensor>, fetches?: string[]): Promise<Record<string, Tensor>> }
  const env: { wasm: { numThreads?: number; wasmBinary?: ArrayBuffer } };
  export { Tensor, InferenceSession, env };
}

/* The page turns numbers into text by itself where text is asked for; the built-in types only allow text. */
interface Element {
  setAttribute(name: string, value: string | number | boolean): void;
}
interface CSSStyleDeclaration {
  setProperty(name: string, value: string | number | null, priority?: string): void;
}
interface CanvasText {
  fillText(text: string | number, x: number, y: number, maxWidth?: number): void;
  strokeText(text: string | number, x: number, y: number, maxWidth?: number): void;
}
/* What is looked up on a page is one of our own elements, and it is there: the markup is in the same file or in the page's own html.
   Where one may be missing, the code asks first. */
interface ParentNode {
  querySelector<E extends Element = HTMLElement>(selectors: string): E;
  querySelectorAll<E extends Element = HTMLElement>(selectors: string): NodeListOf<E>;
}
interface NonElementParentNode {
  getElementById(id: string): HTMLElement;
}
interface Document {
  getElementById(id: string): HTMLElement;
}
interface Element {
  closest<E extends Element = HTMLElement>(selectors: string): E | null;
}

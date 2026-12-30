/* What our own code keeps on an element of the page, so it can find it again. */
export {};
declare global {
  interface HTMLElement {
    _fill?: { text: string; u: string; n: unknown } | null;
    _tw?: number;
    _of?: HTMLElement;
    _sub?: HTMLDivElement;
    _fit?: () => void;
    _home?: () => void;
    _newTab?: (u?: string) => void;
    _opened?: (page: number, url: string) => boolean;
    _hist?: () => void;
    _copied?: () => boolean;
    _live?: () => void;
    _c?: any;
    _esc?: any;
    _go?: any;
    _side?: any;
    _kill?: () => void;
    _inst?: any;
    _drawn?: string;
    _z?: any;
    _n?: HTMLParagraphElement;
    _r?: Record<string, any>;
    _t?: NodeJS.Timeout;
    _draw?: () => void;
    _set?: (x: number) => void;
    _p?: { d: number; i: number; r: number };
    _d?: number;
    _f?: any;
    _if?: ((x: any) => any) | undefined;
    _pos?: {  };
    _k?: string | number;
    _q?: { t: string; q: string; o: string[]; a: number ; why?: string };
    _flip?: number;
    _hubKey?: any;
    _dead?: boolean;
    _i?: any;
    _end?: any;
    _open?: (a0: boolean) => any;
    _dg?: string;
    _anchor?: any;
    _onClose?: () => void;
    _l?: any;
    _b?: any;
    _src?: any;
    _w?: number;
    _h?: boolean | string | number;
    _svg?: string;
    _x?: string | number;
    _y?: number;
    _m?: { n: string; i: string; k: string | undefined; fn: (b: unknown) => void };
    _at?: any;
    _on?: boolean;
  }
}

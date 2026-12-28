/* An expression as a tree. t says what it is: n a number (v), v a letter (n), f a function (n) of a, or a sign between a and b. An equation is { l, r }. */
export interface MathNode { t: string; v: number; n: string; a: MathNode; b: MathNode; l?: MathNode; r?: MathNode ; s?: string; length?: number; forEach?: (a0?: any) => void; map?: (a0?: any) => any }
/** What the letters stand for. */
export type MathValues = Record<string, number>;

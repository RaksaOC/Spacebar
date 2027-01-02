/* A small IndexedDB in memory, for tests without a browser: as much of it as Spacebar uses. What is written is copied, a transaction that fails takes everything back, one that only writes waits
   for the ones before it, and a new version waits until the old connections are closed. break(store, key) makes a record unreadable, full(bytes) leaves that much room. */
type Any = Record<string, any>;
type Key = number | string | Date | Key[];
const kind = (k: unknown): number => (typeof k === "number" ? 1 : k instanceof Date ? 2 : typeof k === "string" ? 3 : Array.isArray(k) ? 5 : 0);
/** The order of keys: numbers, dates, text, lists. */
export function order(a: any, b: any): number { const x = kind(a), y = kind(b); if (!x || !y || (x === 1 && a !== a)) throw new DOMException("not a key", "DataError"); if (x !== y) return x - y; if (x === 5) { for (let i = 0; i < a.length && i < b.length; i++) { const c = order(a[i], b[i]); if (c) return c; } return a.length - b.length; } const p = x === 2 ? +a : a, q = x === 2 ? +b : b; return p < q ? -1 : p > q ? 1 : 0; }
class Range { declare lower: any; declare upper: any; declare lowerOpen: boolean; declare upperOpen: boolean; constructor(a: any, z: any, ao = false, zo = false) { this.lower = a; this.upper = z; this.lowerOpen = ao; this.upperOpen = zo; } includes(k: any) { if (this.lower !== undefined) { const c = order(k, this.lower); if (c < 0 || (!c && this.lowerOpen)) return false; } if (this.upper !== undefined) { const c = order(k, this.upper); if (c > 0 || (!c && this.upperOpen)) return false; } return true; }
  static only(k: any) { order(k, k); return new Range(k, k); } static lowerBound(k: any, o = false) { return new Range(k, undefined, o); } static upperBound(k: any, o = false) { return new Range(undefined, k, false, o); } static bound(a: any, z: any, ao = false, zo = false) { if (order(a, z) > 0) throw new DOMException("the other way round", "DataError"); return new Range(a, z, ao, zo); } }
interface Store { path: string | string[] | null; auto: boolean; next: number; rows: { k: Key; v: any; bad?: boolean }[] }
interface Base { version: number; stores: Map<string, Store>; open: Set<DB>; line: Tx[]; waits: (() => void)[] }
const find = (s: Store, k: any) => { let a = 0, z = s.rows.length; while (a < z) { const m = (a + z) >> 1; if (order(s.rows[m].k, k) < 0) a = m + 1; else z = m; } return a; };
const weigh = (v: any): number => (v == null ? 1 : typeof v === "string" ? v.length * 2 : ArrayBuffer.isView(v) ? v.byteLength : v instanceof Blob ? v.size : typeof v === "object" ? Object.entries(v).reduce((n, [k, x]) => n + k.length + weigh(x), 8) : 8);
class Req { result: any; error: any = null; onsuccess: ((e?: any) => void) | null = null; onerror: ((e?: any) => void) | null = null; onupgradeneeded: ((e: any) => void) | null = null; onblocked: ((e: any) => void) | null = null; transaction: any = null; }
class Tx {
  oncomplete: (() => void) | null = null; onerror: ((e?: any) => void) | null = null; onabort: ((e?: any) => void) | null = null; error: any = null; todo: (() => void)[] = []; going = false; over = false; undo: (() => void)[] = []; asked = new Set<Req>(); db: DB; names: string[]; mode: string;
  constructor(db: DB, names: string[], mode: string) { this.db = db; this.names = names; this.mode = mode; }
  objectStore(n: string) { if (!this.names.includes(n)) throw new DOMException("no such store: " + n, "NotFoundError"); return new OS(this, n); }
  ask(fn: () => any): Req { if (this.over) throw new DOMException("it is over", "TransactionInactiveError"); const r = new Req(); r.transaction = this; this.asked.add(r); this.todo.push(() => { this.asked.delete(r); try { r.result = fn(); } catch (e) { r.error = e; let kept = false; r.onerror?.({ target: r, preventDefault() { kept = true; }, stopPropagation() {} }); if (!kept) this.abort(e); return; } r.onsuccess?.({ target: r }); }); this.db.env.turn(); return r; }
  abort(why: any = null) { if (this.over) return; this.over = true; this.error = why; for (const f of this.undo.reverse()) f(); this.todo = []; this.db.env.done(this); const left = [...this.asked]; queueMicrotask(() => { for (const r of left) { r.error = new DOMException("it was stopped", "AbortError"); r.onerror?.({ target: r, preventDefault() {}, stopPropagation() {} }); } this.onabort?.({ target: this }); }); }
  commit() {}
}
class Cursor { declare source: OS; declare req: Req; declare range: Range | undefined; declare key: any; declare primaryKey: any; declare value: any; declare from: any; constructor(s: OS, r: Req, range: Range | undefined, k: any, v: any) { this.source = s; this.req = r; this.range = range; this.key = this.primaryKey = k; this.value = v; }
  continue(to?: any) { const at = this.key; this.source.tx.todo.push(() => { const n = this.source.next(this.range, at, to); this.req.result = n ? new Cursor(this.source, this.req, this.range, n.k, structuredClone(n.v)) : null; this.req.onsuccess?.({ target: this.req }); }); this.source.tx.db.env.turn(); }
  delete() { return this.source.delete(this.key); } update(v: any) { return this.source.put(v, this.source.s.path == null ? this.key : undefined); } }
class OS {
  tx: Tx; name: string; constructor(tx: Tx, name: string) { this.tx = tx; this.name = name; }
  get s(): Store { return this.tx.db.base.stores.get(this.name)!; }
  range(q: any): Range | undefined { return q == null ? undefined : q instanceof Range ? q : Range.only(q); }
  next(r: Range | undefined, after?: any, to?: any) { return this.s.rows.find((x) => (after === undefined || order(x.k, after) > 0) && (to === undefined || order(x.k, to) >= 0) && (!r || r.includes(x.k))); }
  read(x: Store["rows"][0]) { if (x.bad) throw new DOMException("The record can't be read", "UnknownError"); return structuredClone(x.v); }
  write(v: any, key: any, add: boolean) {
    if (this.tx.mode === "readonly") throw new DOMException("only for reading", "ReadOnlyError"); const x = structuredClone(v), S = this.s;
    return this.tx.ask(() => { let k = key; if (S.path != null) { k = Array.isArray(S.path) ? S.path.map((p) => x[p]) : x[S.path]; if (k === undefined && S.auto) k = x[S.path as string] = S.next; } else if (k === undefined && S.auto) k = S.next; order(k, k); if (S.auto && typeof k === "number") S.next = Math.max(S.next, Math.floor(k) + 1); const env = this.tx.db.env; if (env.room < Infinity && env.size() + weigh(x) > env.room) throw new DOMException("no room", "QuotaExceededError");
      const i = find(S, k), had = S.rows[i] && !order(S.rows[i].k, k) ? S.rows[i] : null; if (had && add) throw new DOMException("it is there", "ConstraintError"); const row = { k: structuredClone(k), v: x }; if (had) { S.rows[i] = row; this.tx.undo.push(() => { S.rows[find(S, k)] = had; }); } else { S.rows.splice(i, 0, row); this.tx.undo.push(() => { S.rows.splice(find(S, k), 1); }); } return k; });
  }
  put(v: any, k?: any) { return this.write(v, k, false); } add(v: any, k?: any) { return this.write(v, k, true); }
  delete(q: any) { if (this.tx.mode === "readonly") throw new DOMException("only for reading", "ReadOnlyError"); const r = this.range(q)!; return this.tx.ask(() => { const S = this.s, gone = S.rows.filter((x) => r.includes(x.k)); if (gone.length) { S.rows = S.rows.filter((x) => !r.includes(x.k)); this.tx.undo.push(() => { for (const g of gone) S.rows.splice(find(S, g.k), 0, g); }); } }); }
  clear() { return this.tx.ask(() => { const S = this.s, was = S.rows; S.rows = []; this.tx.undo.push(() => { S.rows = was; }); }); }
  get(q: any) { const r = this.range(q); return this.tx.ask(() => { const x = this.next(r); return x ? this.read(x) : undefined; }); }
  getKey(q: any) { const r = this.range(q); return this.tx.ask(() => this.next(r)?.k); }
  getAll(q?: any, n?: number) { const r = this.range(q); return this.tx.ask(() => this.s.rows.filter((x) => !r || r.includes(x.k)).slice(0, n || undefined).map((x) => this.read(x))); }
  getAllKeys(q?: any, n?: number) { const r = this.range(q); return this.tx.ask(() => this.s.rows.filter((x) => !r || r.includes(x.k)).slice(0, n || undefined).map((x) => structuredClone(x.k))); }
  count(q?: any) { const r = this.range(q); return this.tx.ask(() => this.s.rows.filter((x) => !r || r.includes(x.k)).length); }
  openCursor(q?: any) { const r = this.range(q), req = this.tx.ask(() => { const x = this.next(r); return x ? new Cursor(this, req, r, x.k, this.read(x)) : null; }); return req; }
  openKeyCursor(q?: any) { const r = this.range(q), req = this.tx.ask(() => { const x = this.next(r); return x ? new Cursor(this, req, r, x.k, undefined) : null; }); return req; }
}
class DB {
  env: Env; base: Base; name: string; version: number; onversionchange: ((e: any) => void) | null = null; onclose: (() => void) | null = null; shut = false;
  constructor(env: Env, base: Base, name: string) { this.env = env; this.base = base; this.name = name; this.version = base.version; }
  get objectStoreNames() { const L = [...this.base.stores.keys()].sort(); return Object.assign(L, { contains: (n: string) => L.includes(n) }); }
  createObjectStore(n: string, o: Any = {}) { this.base.stores.set(n, { path: o.keyPath ?? null, auto: !!o.autoIncrement, next: 1, rows: [] }); return new OS(this.env.up!, n); }
  deleteObjectStore(n: string) { this.base.stores.delete(n); }
  transaction(names: string | string[], mode = "readonly") { if (this.shut) throw new DOMException("The connection is closed", "InvalidStateError"); const L = [names].flat(); for (const n of L) if (!this.base.stores.has(n)) throw new DOMException("no such store: " + n, "NotFoundError"); const t = new Tx(this, L, mode); this.base.line.push(t); this.env.turn(); return t; }
  close() { this.shut = true; this.base.open.delete(this); this.env.turn(); }
}
class Env {
  bases = new Map<string, Base>(); room = Infinity; up: Tx | null = null; busy = false; dead = false;
  size() { let n = 0; for (const b of this.bases.values()) for (const s of b.stores.values()) for (const r of s.rows) n += weigh(r.v) + weigh(r.k); return n; }
  turn() { if (this.busy) return; this.busy = true; setImmediate(() => { this.busy = false; this.step(); }); }
  done(t: Tx) { const L = t.db.base.line, i = L.indexOf(t); if (i >= 0) L.splice(i, 1); this.turn(); }
  step() {
    let more = false;
    for (const b of this.bases.values()) {
      if (!b.open.size && !b.line.length) b.waits.splice(0).forEach((f) => f());
      for (const t of [...b.line]) { const i = b.line.indexOf(t); if (i < 0) continue; if (!t.going && b.line.slice(0, i).some((x) => (x.mode !== "readonly" || t.mode !== "readonly") && x.names.some((n) => t.names.includes(n)))) continue; t.going = true; const f = t.todo.shift(); if (f) { f(); more = true; } else if (!t.over) { t.over = true; this.done(t); t.oncomplete?.(); more = true; } }
    }
    if (more) this.turn();
  }
}
/** A browser's worth of databases. Two windows that get the same one share them, like two tabs. */
export function databases() {
  const env = new Env(), base = (n: string) => { let b = env.bases.get(n); if (!b) env.bases.set(n, b = { version: 0, stores: new Map(), open: new Set(), line: [], waits: [] }); return b; };
  const indexedDB = {
    open(name: string, version?: number) {
      const r = new Req(); if (env.dead) { setImmediate(() => { r.error = new DOMException("blocked", "UnknownError"); r.onerror?.({ target: r }); }); return r; }
      setImmediate(() => { const b = base(name), want = version || b.version || 1; if (want < b.version) { r.error = new DOMException("a newer one is here", "VersionError"); r.onerror?.({ target: r }); return; }
        const go = () => { const d = new DB(env, b, name); r.result = d; if (want === b.version) { b.open.add(d); r.onsuccess?.({ target: r }); return; } const old = b.version; b.version = d.version = want; b.open.add(d); const t = env.up = new Tx(d, [], "versionchange"); Object.defineProperty(t, "names", { get: () => [...b.stores.keys()] }); b.line.push(t); r.transaction = t; r.onupgradeneeded?.({ target: r, oldVersion: old, newVersion: want }); t.oncomplete = () => { r.transaction = null; r.onsuccess?.({ target: r }); }; t.onabort = () => { b.version = old; b.open.delete(d); r.error = t.error; r.onerror?.({ target: r }); }; env.turn(); };
        if (want > b.version && b.open.size) { for (const d of [...b.open]) d.onversionchange?.({ oldVersion: b.version, newVersion: want }); if (b.open.size) { r.onblocked?.({ target: r }); b.waits.push(go); return; } } go(); });
      return r;
    },
    deleteDatabase(name: string) { const r = new Req(); setImmediate(() => { const b = env.bases.get(name), go = () => { env.bases.delete(name); r.onsuccess?.({ target: r }); }; if (!b) return go(); for (const d of [...b.open]) d.onversionchange?.({ oldVersion: b.version, newVersion: null }); if (b.open.size) { r.onblocked?.({ target: r }); b.waits.push(go); } else go(); }); return r; },
    async databases() { return [...env.bases].map(([name, b]) => ({ name, version: b.version })); },
    cmp: order,
  };
  return { indexedDB, IDBKeyRange: Range, size: () => env.size(), /** Everything in a store, as it is saved. */ all: (name: string, store: string) => (env.bases.get(name)?.stores.get(store)?.rows || []).map((r) => ({ key: r.k, value: r.v })), has: (name: string) => env.bases.has(name), full(room: number) { env.room = room; }, /** From now on no database opens, as in some private windows. */ shut(on = true) { env.dead = on; }, break(name: string, store: string, key: any) { const s = env.bases.get(name)!.stores.get(store)!; s.rows[find(s, key)].bad = true; } };
}

/* The words of what is saved on this device, for workspace-search.ts: each piece with the place it is in. It only reads what it is given. Nothing is fetched,
   no file is opened, and a saved page is read without being put on this one, so nothing in it runs or loads.
   What is hidden or deleted is left out here. Who may see a note at all is up to the page that asks (projects/find-all.ts, notes/app/find-here.ts). */
import type { Note } from "@/models/note.ts";
import type { CanvasDoc, CanvasItem } from "@/models/canvas.ts";
import type { WorkspaceDoc, WorkspaceEntry, WorkspaceFrom, WorkspacePart, WorkspaceSpot, WorkspaceText } from "@/view-models/workspace-search.ts";

export interface TextBlock { t: string; head: boolean; nodes: Node[]; sec: string; quote: Element | null; board: string; file: string }

(function () {
  "use strict";
  var flat = function (s: unknown) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }, bad = function () { return new Error("damaged"); }, obj = function (x: any) { return !!x && typeof x === "object" && !Array.isArray(x); };

  /* ---------- a page: notes and lessons ---------- */
  var SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|IFRAME|OBJECT|EMBED|SVG|CANVAS|VIDEO|AUDIO|BUTTON|INPUT|SELECT|TEXTAREA|HEAD|TITLE|LINK|META|DIALOG|MJX-CONTAINER)$/,
    BLOCK = /^(P|H[1-6]|UL|OL|LI|PRE|BLOCKQUOTE|TABLE|THEAD|TBODY|TFOOT|TR|TH|TD|CAPTION|HR|DIV|SECTION|ARTICLE|FIGURE|FIGCAPTION|ASIDE|HEADER|FOOTER|NAV|DL|DT|DD|DETAILS|SUMMARY|MAIN|ADDRESS)$/;
  /** What is written in a saved page, or in the one that is open, block by block. What holds a canvas or a file is a block without words. */
  function blocks(root: Element): TextBlock[] {
    var out: TextBlock[] = [], t = "", nodes: Node[] = [], flush = function (head: boolean, sec: string, quote: Element | null) { var s = flat(t); if (s) out.push({ t: s, head: head, nodes: nodes, sec: sec, quote: quote, board: "", file: "" }); t = ""; nodes = []; };
    (function walk(p: Node, head: boolean, sec: string, quote: Element | null) {
      for (var c: Node | null = p.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) { t += c.nodeValue; if (flat(c.nodeValue)) nodes.push(c); continue; } if (c.nodeType !== 1) continue; var e = c as HTMLElement, tag = e.tagName.toUpperCase();
        if (e.classList.contains("math")) { t += " " + (e.getAttribute("data-tex") || e.textContent) + " "; nodes.push(e); continue; }
        if (tag === "BR") { t += " "; continue; } if (SKIP.test(tag) || e.hasAttribute("hidden") || e.classList.contains("ai-sug")) continue;
        if (e.classList.contains("emb")) { flush(head, sec, quote); var kind = e.getAttribute("data-kind"), id = e.getAttribute("data-" + kind) || ""; if (kind === "board" || kind === "file") out.push({ t: "", head: false, nodes: [e], sec: sec, quote: null, board: kind === "board" ? id : "", file: kind === "file" ? id : "" }); continue; }
        if (!BLOCK.test(tag)) { walk(e, head, sec, quote); continue; }
        flush(head, sec, quote); var h = head || /^(H[1-6]|CAPTION|SUMMARY)$/.test(tag), s = (tag === "SECTION" || tag === "HEADER") && e.id ? e.id : sec, q = tag === "BLOCKQUOTE" ? e : quote; walk(e, h, s, q); flush(h, s, q);
      }
    })(root, false, "", null); flush(false, "", null); return out;
  }
  function parsed(html: unknown) { return new DOMParser().parseFromString("<!doctype html><body>" + String(html || "").replace(/(src|href)="data:[^"]*"/g, ""), "text/html").body; }
  /* a saved highlight: a quote that ends in a link to its page, as notes/app/quotes.ts writes it. Without that link it is only a quote */
  function quoteOf(q: Element | null, file: (id: string) => string): WorkspacePart["quote"] | undefined { if (!q) return; var a = q.querySelector('a[href^="#file="]'), m = a && /^#file=([\w-]+)\/(\d+)\/\d+-\d+\/[a-z]$/.exec(a.getAttribute("href")!), name = m && file(m[1]); return name ? { file: m![1], name: name, page: m![2] } : undefined; }
  function spotOf(t: string, n: number): WorkspaceSpot { return { block: n, sum: WorkspaceSearch.sum(t) }; }
  /** The block an address points at, in the page that is open: the one with the same words that is nearest to where it was. */
  function find(root: Element, at: WorkspaceSpot): TextBlock | null { var best: TextBlock | null = null, far = 1e9; blocks(root).filter(function (b) { return b.t; }).forEach(function (b, i) { var d = Math.abs(i - at.block!); if (d < far && WorkspaceSearch.sum(b.t) === at.sum) { best = b; far = d; } }); return best; }

  /* ---------- canvases and slides ---------- */
  function wordsOf(it: CanvasItem): string[] { return ([it.text] as unknown[]).concat(it.type === "table" && Array.isArray(it.cells) ? ([] as unknown[]).concat.apply([], it.cells) : [], it.type === "chart" ? [it.title].concat(it.labels || [], (it.series || []).map(function (s) { return s.name; })) : []).map(flat).filter(Boolean); }
  function shownOf(d: CanvasDoc | null | undefined): CanvasItem[] { if (!d || !Array.isArray(d.items)) throw bad(); return d.items.filter(function (it) { return it && !it.hidden && !it.pn; }); }
  function canvas(d: CanvasDoc, board: string): WorkspacePart[] { return ([] as WorkspacePart[]).concat.apply([], shownOf(d).map(function (it) { return wordsOf(it).map(function (t): WorkspacePart { return { t: t, at: { board: board, item: String(it.id) } }; }); })); }
  function deck(J: any): WorkspaceText {
    if (!J || !Array.isArray(J.pages)) throw bad(); var n = 0, out: WorkspaceEntry[] = [{ key: "", parts: [] }];
    J.pages.forEach(function (p: any) { if (!p || !p.doc || p.hide) return; n++; var at: WorkspaceSpot = { slide: String(p.id) }, L = shownOf(p.doc).sort(function (a, b) { return (b.hd ? 1 : 0) - (a.hd ? 1 : 0) || a.y - b.y || a.x - b.x; }); out.push({ key: String(p.id), kind: "slide", where: "Slide " + n, at: at, parts: ([] as WorkspacePart[]).concat.apply([], L.map(function (it, i) { return wordsOf(it).map(function (t): WorkspacePart { return { t: t, k: i || it.type === "table" || String(it.text).trim().split("\n").length > 2 ? "body" : "head" }; }); })) }); });
    return { cover: "full", entries: out };
  }

  /* ---------- tasks and spreadsheets: records, as their stores keep them ---------- */
  function good(R: any) { if (!obj(R) || Object.keys(R).some(function (k) { return !obj(R[k]) || !obj(R[k].f); })) throw bad(); return R; }
  function tasks(R: any): WorkspaceText {
    good(R); var of = function (k: string) { return Object.keys(R).filter(function (id) { return R[id].k === k && !R[id].f.x; }); }, last = function (id: string) { var s = R[id].s || {}; return Object.keys(s).reduce(function (m, k) { return Math.max(m, +s[k] || 0); }, 0); }, subs: Record<string, string[]> = {}; of("sub").forEach(function (id) { var t = R[id].f.task; (subs[t] = subs[t] || []).push(id); });
    return { cover: "full", entries: ([{ key: "", parts: of("col").map(function (id) { return { t: flat(R[id].f.n) }; }) }] as WorkspaceEntry[]).concat(of("task").map(function (id): WorkspaceEntry { var S = subs[id] || []; return { key: id, kind: "task", name: flat(R[id].f.t) || "Untitled", at: { task: id }, updated: S.map(last).concat(last(id)).reduce(function (a, b) { return Math.max(a, b); }, 0), parts: [R[id].f.d].concat(S.map(function (s) { return R[s].f.t; })).map(flat).filter(Boolean).map(function (t) { return { t: t }; }) }; })) };
  }
  /* only the cells that have something in them, and all that is in them. Most are there as they look; a formula is worked out, for as many as there is time for.
     What had to be left out for that is said (cover), and so is a row whose filter couldn't be worked out: it may be hidden */
  function sheet(R: any): WorkspaceText {
    good(R); var K = new SheetCore.Book(R), cover: WorkspaceText["cover"] = "full", out: WorkspaceEntry[] = [{ key: "", parts: [] }], cells = 30000, sums = 300; K.begin(60);
    K.sheets().forEach(function (sh: string) {
      var f = R[sh].f, name = flat(f.n), parts: WorkspacePart[] = [{ t: name, k: "head", at: { sheet: sh } }], L = K.lay(sh) as any; if (f.hide) return;
      var off = function (c: number) { return !!(L.cr[c] && L.cr[c].f.hide); }, left = function (r: number) { try { if (!f.flt || K.seen(sh, r)) return false; if (!K.hidden(sh, r)) cover = "preview"; } catch (e) { cover = "preview"; } return true; };
      var put = function (r: number, c: number) { if (!cells) { cover = "preview"; return; } cells--; var t = ""; try { if (K.value(sh, r, c) === SheetCore.E.SLOW) cover = "preview"; else t = flat(K.shown(sh, r, c)); } catch (e) { cover = "preview"; } if (t) parts.push({ t: t, where: name + " " + SheetCore.colName(c) + (r + 1), at: { sheet: sh, row: L.rows[r], col: L.cols[c] } }); };
      L.rr.forEach(function (row: any, r: number) {
        if (!row || row.f.hide) return; var C = Object.keys(row.f).filter(function (k) { return k[0] === "v" && row.f[k] !== "" && row.f[k] != null; }).map(function (k): number { return L.ci[k.slice(1)]; }).filter(function (c) { return c !== undefined && !off(c); }).sort(function (a, b) { return a - b; }); if (!C.length || left(r)) return;
        C.forEach(function (c) { if (K.isFx(row.f[L.ck[c]]) && sums-- <= 0) { cover = "preview"; return; } put(r, c); });
      });
      L.sp.forEach(function (v: unknown, k: number) { var r = Math.floor(k / 512), c = k % 512; if (v !== null && !off(c) && !(L.rr[r] && L.rr[r].f.hide) && !left(r)) put(r, c); }); /* what a formula puts in the empty cells beside it */
      out.push({ key: sh, kind: "sheet", where: name, at: { sheet: sh }, parts: parts });
    });
    return { cover: cover, entries: out };
  }

  /* ---------- a note, whatever kind it is ---------- */
  /* what is kept of it in the list of notes, when the rest isn't on this device or can't be read: shown without a place. Of a spreadsheet and a presentation only the name is
     left then: what the note keeps of them doesn't say what was hidden when it was made, or since, and older ones have hidden cells, and things hidden on a slide, in them */
  function preview(n: Note): WorkspaceText { return n.kind === "sheet" || n.kind === "deck" ? { cover: "preview", entries: [{ key: "", parts: [] }] } : { cover: "preview", entries: [{ key: "", parts: blocks(parsed(n.html)).filter(function (b) { return b.t; }).map(function (b) { return { t: b.t, k: b.head ? "head" : "body" }; }) }] }; }
  function paper(n: Note, from: WorkspaceFrom): WorkspaceText {
    var at = 0, main: WorkspaceEntry = { key: "", parts: [] }, out = [main], cover: WorkspaceText["cover"] = "full", B = (n.boards || {}) as Record<string, CanvasDoc>, uses: Record<string, string> = {}, named = function (id: string) { return uses[id] = from.file(id); };
    blocks(parsed(n.html)).forEach(function (b) {
      if (b.t) { main.parts.push({ t: b.t, k: b.head ? "head" : "body", at: spotOf(b.t, at++), quote: quoteOf(b.quote, named) }); return; }
      if (b.file) { var name = flat(named(b.file)); if (name && !/\.(png|jpe?g|gif|webp|avif|heic|svg)$/i.test(name)) main.parts.push({ t: name }); return; }
      if (n.kind !== "canvas" && !(b.board in B)) return; try { var parts = canvas(B[b.board], b.board); if (n.kind === "canvas") main.parts = main.parts.concat(parts); else out.push({ key: "b." + b.board, kind: "canvas", where: "Canvas", at: { board: b.board }, parts: parts }); } catch (e) { if (B[b.board]) cover = "preview"; }
    });
    var old = (n as { canvas?: CanvasDoc }).canvas; if (n.kind === "canvas" && old && !main.parts.length) main.parts = canvas(old, "").map(function (p) { return { t: p.t }; }); /* from before a note could hold more than one */
    return { cover: cover, entries: out, uses: uses };
  }
  function lesson(html: string): WorkspaceText {
    var out: WorkspaceEntry[] = [{ key: "", parts: [] }], by: Record<string, WorkspaceEntry> = {}; blocks(parsed(html)).forEach(function (b) { if (!b.t) return; var e = by[b.sec]; if (!e) { e = by[b.sec] = b.sec ? { key: "s." + b.sec, kind: "lesson", where: "", at: { section: b.sec }, parts: [] } : out[0]; if (b.sec) out.push(e); } if (b.head && !e.where && b.sec) e.where = b.t; e.parts.push({ t: b.t, k: b.head ? "head" : "body" }); }); return { cover: "full", entries: out };
  }
  /* a database can hang, when another tab has it or the disk is busy: then the preview does, and what comes after it waits less for a while */
  var hung = 0; function soon(p: Promise<unknown>) { return new Promise<unknown>(function (ok, no) { var t = setTimeout(function () { hung = Date.now() + 3e4; no(new Error("slow")); }, Date.now() < hung ? 300 : 4000); p.then(function (x) { clearTimeout(t); hung = 0; ok(x); }, function (e) { clearTimeout(t); no(e); }); }); }
  function read(n: Note, from: WorkspaceFrom): WorkspaceText | Promise<WorkspaceText> {
    var late = function (p: Promise<unknown>, fn: (x: any) => WorkspaceText) { return soon(p).then(function (x) { return x ? fn(x) : preview(n); }).catch(function () { return preview(n); }); };
    if (n.kind === "tasks") return late(from.tasks(n.id), tasks); if (n.kind === "sheet") return late(from.sheet(n.id), sheet); if (n.kind === "lesson") return late(from.lesson(n.id), lesson);
    if (n.kind === "deck") try { return deck(from.deck(n.id)); } catch (e) { return preview(n); } return paper(n, from);
  }
  var KINDS: Record<string, WorkspaceDoc["kind"]> = { deck: "slides", lesson: "lesson", canvas: "canvas", tasks: "tasks", sheet: "sheet" }, ALSO: Record<string, string> = { deck: "slides slide", lesson: "lesson lessons", canvas: "canvas drawing", tasks: "tasks task board to-do todo kanban", sheet: "spreadsheet sheet table excel csv" };
  /** Besides its words, a note is found by what it is and by when it was edited: "slides thesis", "yesterday", "this week". */
  function tags(n: Pick<Note, "kind" | "updated">, now?: number) { var d = new Date(now || Date.now()).setHours(0, 0, 0, 0), t = +n.updated || 0; return (ALSO[n.kind as string] || "") + (t >= d ? " today this week" : t >= d - 864e5 ? " yesterday this week" : t >= d - 6 * 864e5 ? " this week" : t >= d - 13 * 864e5 ? " last week" : ""); }
  /** The tags someone gave it, without the # that some were saved with. */
  function labels(n: Pick<Note, "tags">) { return (Array.isArray(n.tags) ? n.tags : []).map(function (t) { return flat(t).replace(/^#+ ?/, ""); }).filter(Boolean); }
  function doc(n: Note, from: WorkspaceFrom, at: { project: string; where: string; names: string }): WorkspaceDoc {
    return { id: n.id, kind: KINDS[n.kind as string] || "note", title: flat(n.title), project: at.project, where: at.where, names: at.names, tags: tags(n), labels: labels(n), updated: +n.updated || 0, v: n.updated + "/" + String(n.html || "").length, live: /^(deck|lesson|tasks|sheet)$/.test(String(n.kind)), read: function () { return read(n, from); } };
  }
  window.WorkspaceRead = { blocks: blocks, find: find, canvas: canvas, deck: deck, tasks: tasks, sheet: sheet, lesson: lesson, read: read, tags: tags, doc: doc };
})();

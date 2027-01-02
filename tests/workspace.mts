/* A made-up workspace for the browser tests: two projects with one of every kind of work in them. Nobody's real notes. fill() puts it in a browser the way the stores keep it. */
import type { Page } from "./chrome.mts";
import { load, page } from "./load.mts";

type Any = Record<string, any>;
export interface Fixture { local: Record<string, unknown>; tasks: Any[]; sheets: Any[]; lessons: Any[]; files: Any[] }
export const rec = (k: string, f: Any, t = 1): Any => ({ k, f: { x: 0, ...f }, s: Object.fromEntries(Object.keys(f).map((n) => [n, t])) });
export const box = (id: string, more: Any): Any => ({ id, type: "text", x: 0, y: 0, w: 240, h: 80, text: "", size: 24, color: "ink", ...more });
export const emb = (kind: string, id: string) => `<div class="emb" data-kind="${kind}" data-${kind}="${id}"></div>`;
const NOW = Date.now(), ago = (h: number) => NOW - h * 36e5;
export const note = (id: string, title: string, html: string, more: Any = {}): Any => ({ id, title, html, tags: [], created: ago(900), updated: ago(5), trashed: 0, subject: "", folder: "phys0001", ...more });

export const KHMER = "ចលនារបស់វត្ថុមួយអាស្រ័យលើកម្លាំងដែលមានអំពើលើវានិងម៉ាសរបស់វា", LONG = `${"ការសិក្សារូបវិទ្យាជួយឱ្យយើងយល់អំពីធម្មជាតិ".repeat(8)}កម្លាំងទំនាញផែនដី${"ការសិក្សារូបវិទ្យាជួយឱ្យយើងយល់អំពីធម្មជាតិ".repeat(8)}`;
/** A cell as long as one may be (30,000), with words just before and after the 2,000th letter and at its end. */
export const longCell = (end = "zztailcell"): string => { const t = "filler words ".repeat(2400), put = (s: string, at: number, w: string) => s.slice(0, at) + w + s.slice(at + w.length); return put(put(put(t, 1985, " zzbefore "), 2001, " zzafter "), 29980, ` ${end} `).slice(0, 30000); };
/** A spreadsheet with something hidden or deleted in every way there is. Only zzdeepcell and what is in the long cell can be seen. */
export const grades = (): Any => ({
  aaaaaaaa: rec("sheet", { n: "Marks", pos: 1, rows: 900, cols: 26, flt: { r: "`4,1:4,9`", by: { 4: { no: ["out"] } } } }), aaaaaaaac5: rec("col", { hide: 1 }), aaaaaaaac6: rec("col", { x: 1 }), bbbbbbbb: rec("sheet", { n: "zzhiddenname", pos: 2, rows: 100, cols: 26, hide: 1 }), bbbbbbbbr1: rec("row", { v1: "zzhiddensheet" }), dddddddd: rec("sheet", { n: "zzdeletedname", pos: 3, rows: 9, cols: 9, x: 1 }), ddddddddr1: rec("row", { v1: "zzdeletedsheet" }),
  aaaaaaaar1: rec("row", { v1: "Name", v2: "Score", v4: "Group", v5: "zzhiddencol", v6: "zzdeletedcol" }), aaaaaaaar2: rec("row", { v1: "zzhiddenrow", hide: 1 }), aaaaaaaar3: rec("row", { v1: "zzfilteredrow", v4: "out" }), aaaaaaaar4: rec("row", { v1: "zzdeletedrow", x: 1 }), aaaaaaaar5: rec("row", { v1: "zzplaincell", v4: "in" }), aaaaaaaar10: rec("row", { v2: longCell() }), aaaaaaaar11: rec("row", { v2: longCell("zzhiddentail"), hide: 1 }), aaaaaaaar640: rec("row", { v3: "zzdeepcell marker" }),
});
/** Words that must never be found, whatever this browser has of the spreadsheet. */
export const UNSEEN = ["zzhiddenname", "zzhiddensheet", "zzdeletedname", "zzdeletedsheet", "zzhiddencol", "zzdeletedcol", "zzhiddenrow", "zzfilteredrow", "zzdeletedrow", "zzhiddentail"];
let core: Any | null = null; const Sheets = (): Any => (core ??= load(load(page(), "features/sheet/sheet-core.ts"), "features/sheet/sheet-fns.ts").SheetCore);
/** What a spreadsheet's note keeps of it, as the app writes it. */
export const preview = (recs: Any): string => new (Sheets().Book)(recs).html();
/** The same as it was written before hidden cells were left out: many notes still have one of these. */
export const oldPreview = (recs: Any): string => Object.keys(recs).filter((k) => recs[k].k === "sheet").map((sh) => `<h3>${recs[sh].f.n}</h3><table><tbody>${Object.keys(recs).filter((k) => k.startsWith(`${sh}r`)).map((k) => `<tr>${Object.keys(recs[k].f).filter((f) => /^v\d/.test(f)).map((f) => `<td>${String(recs[k].f[f]).slice(-200)}</td>`).join("")}</tr>`).join("")}</tbody></table>`).join("");
/** A presentation with words hidden in every way there is, and the number of a page. Only its first and its third page can be seen, and "Opening", "zzvisible" and "zzshown" on them. */
export const talk = (): Any => ({ v: 1, pages: [
  { id: "tkone", doc: { v: 1, items: [box("no", { pn: 1, text: "1", x: 1200, y: 690 }), box("sec", { text: "zztopsecret", hidden: true, size: 90, x: 100, y: 20, w: 900 }), box("ttl", { text: "Opening", size: 60, x: 100, y: 100, w: 900 }), box("tab", { type: "table", x: 100, y: 200, w: 400, h: 100, cells: [["zztablehidden", "zzcellhidden"]], hidden: true }), box("lst", { text: "zzhiddenpoint\ntwo\nthree", list: "ul", hidden: true, y: 300 }), box("see", { type: "table", x: 100, y: 400, w: 400, h: 100, cells: [["Year", "zzshown cell"]] })] } },
  { id: "tkhide", hide: true, doc: { v: 1, items: [box("slq", { text: "zzslidesecret", w: 900 })] } },
  { id: "tktwo", doc: { v: 1, items: [box("vis", { text: "zzvisible marker here", x: 100, y: 300, w: 900 }), box("pts", { text: "First point\nSecond point\nzzlast point", list: "ol", x: 100, y: 400, w: 900 })] } },
] });
/** Words of it that must never be found, whatever this browser has. */
export const SECRET = ["zztopsecret", "zztablehidden", "zzcellhidden", "zzhiddenpoint", "zzslidesecret"];
let decks: Any | null = null; const Decks = (): Any => (decks ??= load(page({ document: { createElement: () => ({ style: {}, getContext: () => null }) } }), "features/slides/deck.ts").HubDeck);
/** What the note of a presentation keeps of it, as the app writes it. */
export const slidesText = (J: Any): string => Decks().text(J);
export const slidesKept = (J: Any): string => Decks().kept(J);
/** The same as an older note may still have it, with all that is hidden. */
export const oldSlides = (J: Any): string => J.pages.map((p: Any) => p.doc.items.map((it: Any) => (it.type === "table" ? `<table><tbody>${it.cells.map((r: string[]) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>` : `<p>${it.text}</p>`)).join("")).join("");
export function workspace(): Fixture {
  const sheet = grades();
  const N = [
    note("ntitle", "Mechanics", "<p>An introduction.</p>"),
    note("nbody", "Lecture four", "<h2>Overview</h2><p>Some words first.</p><p>Classical Mechanics describes how things move.</p>", { updated: ago(1) }),
    note("nquote", "Reading notes", '<p>From the book:</p><blockquote>Newton’s second law relates force and motion <a href="#file=filenewt/12/5-30/y">p. 12</a></blockquote><blockquote>A loose quote about momentum</blockquote>'),
    note("nstick", "Ideas wall", `<p>Look below.</p>${emb("board", "kbboard00001")}`, { boards: { kbboard00001: { v: 1, items: [box("st1", { type: "sticky", text: "zzsticky marker", w: 160, h: 160 }), box("tb1", { type: "table", x: 300, w: 300, h: 120, cells: [["Planet", "Mass"], ["Mars", "zztable marker"]] })] } } }),
    note("ncanv", "Whole canvas", emb("board", "cvboard00001"), { kind: "canvas", boards: { cvboard00001: { v: 1, items: [box("far", { x: 4000, y: 3000, text: "zzcanvas far away" }), box("hid", { text: "zzhiddenitem", hidden: true })] } } }),
    note("ndeck", "Entropy talk", "", { kind: "deck" }), note("ntask", "Physics board", "<h3>To do</h3><p>Lab report</p>", { kind: "tasks" }), note("nsheet", "Grade book", preview(sheet), { kind: "sheet" }),
    note("nless", "Waves lesson", "<h2>Sound</h2><p>preview of the lesson</p>", { kind: "lesson" }),
    note("nvoice", "Lecture recording", `${emb("file", "filerec1")}<h2>Transcript</h2><p>So today zztranscript we begin with circuits.</p>`),
    note("nsilent", "Only audio", emb("file", "filerec2"), { updated: ago(30) }),
    note("nkhmer", "រូបវិទ្យា", `<p>${KHMER}</p>`), note("nlong", "មេរៀនវែង", `<p>${LONG}</p>`), note("nmix", "Mixed words", "<p>ច្បាប់ Newton law   ទីពីរ with C++ and arrays[0] and a rocket 🚀 launch</p>"),
    note("nhtml", "<img src=x onerror=alert(1)>", '<p>zzliteral &lt;a href="https://evil.example/x"&gt;click&lt;/a&gt; text</p>'),
    note("nlongn", "A long one", `${Array.from({ length: 60 }, (_, i) => `<p>Paragraph ${i} about nothing much, only to make the page tall enough to scroll.</p>`).join("")}<h2>Near the end</h2><p>Here is the zzanchor phrase to land on.</p>`, { folder: "week0003" }),
    note("nhist", "Mechanics of trade", "<p>zzhistory only here, and zzshared words</p>", { folder: "hist0001" }), note("nphys", "Shared word", "<p>zzshared words in physics</p>"),
    note("ntrash", "zztrashed note", "<p>zztrashed</p>", { trashed: ago(2) }),
  ];
  const local: Record<string, unknown> = { "hub-news": '"9999"', "hub-notes-folders": [{ id: "phys0001", n: "Physics", p: 1, parent: "", c: "#54a9ff", t: ago(5) }, { id: "hist0001", n: "History", p: 1, parent: "", c: "#ff8a65", t: ago(6) }, { id: "week0003", n: "Week 3", parent: "phys0001" }] };
  for (const n of N) local[`hub-note-${n.id}`] = n;
  local["hub-deck-ndeck"] = { v: 1, pages: [{ id: "pgone", doc: { v: 1, items: [box("a", { text: "Entropy", size: 60, w: 900, x: 100, y: 100 })] } }, { id: "pghide", hide: true, doc: { v: 1, items: [box("h", { text: "zzhiddenslide", w: 900 })] } }, { id: "pgtwo", doc: { v: 1, items: [box("b", { text: "zzslide marker on the third page", x: 100, y: 300, w: 900 })] } }] };
  return {
    local,
    tasks: [{ id: "ntask", recs: { colone01: rec("col", { n: "To do", pos: 1 }), taskone1: rec("task", { t: "Lab report", d: "Explain Newton’s second law, zztaskdesc", col: "colone01", pos: 1 }, NOW), taskgone: rec("task", { t: "zzdeletedtask", col: "colone01", pos: 2, x: 1 }) }, rev: 0, pend: {}, people: [], me: "me", talk: {}, t: NOW }],
    sheets: [{ id: "nsheet", recs: sheet, rev: 0, pend: {}, t: NOW }],
    lessons: [{ id: "nless", lesson: { format: "spacebar-lesson", v: 1, title: "Waves", course: "Physics", label: "Lesson 1", intro: [{ type: "paragraph", id: "b0", text: "Hello waves." }], chapters: [{ id: "c1", num: "Chapter 1", title: "Sound", blocks: [{ type: "paragraph", id: "b1", text: "Air moves." }] }, { id: "c2", num: "Chapter 2", title: "Forces again", blocks: [...Array.from({ length: 30 }, (_, i) => ({ type: "paragraph", id: `f${i}`, text: `Filler line ${i}.` })), { type: "section", id: "b2", anchor: "laws", title: "The laws", blocks: [{ type: "paragraph", id: "b3", text: "Newton’s second law in a lesson, zzlesson." }] }] }], quiz: {} }, rev: 0, t: NOW }],
    files: [file("filenewt", "Newton Principia.pdf", "application/pdf", ago(400)), file("filerec1", "lecture.webm", "audio/webm", ago(5), { att: true, note: "nvoice" }), file("filerec2", "silence.webm", "audio/webm", ago(5), { att: true, note: "nsilent" }), file("fileold1", "zzoldfile syllabus.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ago(9000), { folder: "hist0001" })],
  };
}
function file(id: string, name: string, type: string, updated: number, more: Any = {}): Any { return { id, name, type, size: 40, folder: "phys0001", created: updated, updated, body: `zzinsidefile words of ${name}`, ...more }; }

/** Put it in the browser of this page, which has to be one of the site's own. */
export async function fill(p: Page, w: Fixture): Promise<void> {
  await p.run(async (x: Fixture) => {
    localStorage.clear(); Object.keys(x.local).forEach((k) => { const v = x.local[k]; localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); });
    const put = (db: string, stores: [string, IDBObjectStoreParameters][], store: string, rows: any[], more?: (r: IDBDatabase) => void) => new Promise<void>((ok, no) => { const r = indexedDB.open(db, 1); r.onupgradeneeded = () => { stores.forEach(([n, o]) => r.result.createObjectStore(n, o)); more?.(r.result); }; r.onerror = () => no(r.error); r.onsuccess = () => { const t = r.result.transaction(store, "readwrite"), s = t.objectStore(store); s.clear(); rows.forEach((y) => s.put(y)); t.oncomplete = () => { r.result.close(); ok(); }; t.onerror = () => no(t.error); }; });
    await put("hub-tasks", [["boards", { keyPath: "id" }]], "boards", x.tasks); await put("hub-sheets", [["books", { keyPath: "id" }], ["was", { keyPath: ["id", "t"] }]], "books", x.sheets);
    await put("hub-lessons", [["docs", { keyPath: "id" }]], "docs", x.lessons, (d) => { d.createObjectStore("pics", { keyPath: "k" }).createIndex("lesson", "lesson"); });
    await put("hub-workspace", [["files", { keyPath: "id" }]], "files", x.files.map(({ body, ...f }) => ({ ...f, blob: new Blob([body], { type: f.type }) })));
  }, w);
}

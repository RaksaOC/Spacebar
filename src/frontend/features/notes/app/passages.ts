/* Opens a PDF at the words that the search found in it: here (find-here.ts), or on Home (notes?file=ID#pdf=..., made and read in shared/core/workspace-search.ts).
   The file is looked at once more before it opens: still this person's, in this browser, in the index, and the same version as the one that was searched. What opens is what was looked at, so nothing is ever fetched for it.
   The words are marked until the next click (pdf-search/pdf-passage.ts, which is only loaded for this). To the viewer that is one more highlight; no note hears of it */
import type { LocalFile } from "@/models/file.ts";
import type { PdfView, QuoteHost } from "@/view-models/cites.ts";
import type { PdfLocation } from "@/view-models/pdf-search.ts";
import type { WorkspacePlace } from "@/view-models/workspace-search.ts";

interface Marker { quotes: QuoteHost; show: (v: PdfView, at: PdfLocation, valid: () => Promise<boolean>) => Promise<"words" | "page" | "none">; clear: () => void }
/* the PDF that is open. own: the highlights someone made in it; host: those, and for a moment the words that were found */
interface Open { id: string; v: number; own: QuoteHost; host: QuoteHost; view: PdfView | null; marker: Marker | null; off: (() => void)[] }
NotesApp.part(function (App) {
  "use strict";
  /* want: where to go once the viewer is there. turn goes up with everything that is opened or closed: what was asked for before that isn't wanted any more */
  var open: Open | null = null, want: { id: string; at: PdfLocation; turn: number; v: number; who: string; project: string } | null = null, turn = 0, late: ReturnType<typeof setTimeout> | 0 = 0;
  App.openPassage = openPassage; App.passageQuotes = quotes; App.passageView = ready; App.passageEnd = end;

  function load(): Promise<{ passage: (own: QuoteHost) => Marker }> { return import("/features/pdf-search/pdf-passage.js" as string); }
  function spot() { return [App.cur ? App.cur.id : "", App.U.sel, App.root()].join("|"); }
  /** all: from Home, which has every project. p is null when the address was no good. */
  function openPassage(id: string, p: WorkspacePlace | null, all?: boolean) {
    var me = ++turn, from = spot(); want = null; if (!p) return gone(id); load().catch(function () { /* then it is only the page */ });
    App.passageFile(id, p.v, !!all).then(function (f: LocalFile | null) {
      if (me !== turn || from !== spot()) return; /* they went on with something else */ if (!f || !App.FILES[id]) return gone(id);
      if (!open || open.id !== id || open.v !== p.v || App.U.sel !== "file:" + id) App.openFile(id, f); want = { id: id, at: p.at, turn: turn, v: p.v, who: HubFiles.who(), project: App.root() }; if (open && open.view) show();
    });
  }
  function gone(id: string) { App.toast("That isn\u2019t here any more. Search again to see what there is now."); if (!App.cur && !open && App.U.sel === "file:" + id) App.showBlank(); }

  /* ---------- the viewer that is open (files.ts) ---------- */
  function quotes(m: FileMetaLike, v: number): QuoteHost {
    var own = App.quotesOf(m as any), me: Open = open = { id: m.id, v: v, own: own, host: own, view: null, marker: null, off: [] };
    return { list: function () { return me.host.list(); }, add: function (x, t) { me.host.add(x, t); }, tint: function (x, c) { me.host.tint(x, c); }, drop: function (x) { me.host.drop(x); }, open: function (x) { me.host.open(x); } };
  }
  function ready(id: string, view: PdfView) { if (!open || open.id !== id) return; open.view = view; if (want && want.id === id) show(); }
  async function show() {
    var o = open!, w = want!, view = o.view!;
    want = null;
    function mine() {
      return o === open && w.turn === turn && w.id === o.id && w.v === o.v &&
        App.U.sel === "file:" + o.id && w.project === App.root() && w.who === HubFiles.who();
    }
    async function valid() {
      if (!mine()) return false;
      var file = await App.passageFile(o.id, o.v, false);
      if (!mine()) return false;
      if (file) return true;
      turn++;
      gone(o.id);
      return false;
    }
    var P = await load().catch(function () { return null; });
    if (!(await valid())) return;
    var how: "none" | "words" | "page";
    if (!P || !window.CSS?.highlights || typeof window.Highlight !== "function") {
      how = w.at.page > view.pages ? "none" : "page";
      if (how === "page") view.spot(w.at.page, NaN, 0);
    } else {
      if (!o.marker) { o.marker = P.passage(o.own); o.host = o.marker.quotes; listen(o); }
      how = await o.marker.show(view, w.at, valid);
    }
    if (!mine()) return;
    if (how === "page") App.toast("This is the page. The exact words couldn’t be marked.");
    if (how === "none") App.toast("That page isn’t in this PDF.");
  }
  /* the mark is only there as long as the words may be found: not when the file is replaced or thrown away, or the search in PDFs is turned off or cleared, here or in another tab */
  function listen(o: Open) {
    var look = function () { late = 0; if (o === open) App.passageFile(o.id, o.v, false).then(function (f) { if (!f && o === open) o.marker!.clear(); }); }, soon = function () { if (!HubPdfSearch.enabled()) o.marker!.clear(); else if (!late) late = setTimeout(look, 300); }, flag = function (e: StorageEvent) { if (e.key === "sync:pdf-search" || !e.key) soon(); };
    o.off.push(HubPdfSearch.subscribe(soon), HubFiles.heard(function (id) { if (!id || id === o.id) soon(); }), function () { removeEventListener("storage", flag); clearTimeout(late); late = 0; }); addEventListener("storage", flag);
  }
  function end() { turn++; want = null; var o = open; open = null; if (!o) return; if (o.marker) o.marker.clear(); o.off.forEach(function (f) { f(); }); }
});
interface FileMetaLike { id: string }

import type { Note } from "@/models/note.ts";
NotesApp.part(function (App) {
  "use strict";
  var $ = App.$, $$ = App.$$, esc = App.esc, ic = App.ic, toast = App.toast, iconOf = App.iconOf;
  App.noteLinks = noteLinks; App.noteByTitle = noteByTitle; App.linkedNote = linkedNote; App.goLink = goLink; App.paintBacks = paintBacks; App.titleKept = titleKept; App.linkHtml = linkHtml;

  var was: { id: string; t: string } = null!;
  function live() { return Object.keys(App.N).map(function (k) { return App.N[k]; }).filter(function (n) { return !n.trashed && n.title.trim(); }); }
  function low(s: string) { return String(s).replace(/\s+/g, " ").trim().toLowerCase(); }
  function linkHtml(id: string, text: string) { return '<a href="#note=' + id + '">' + esc(text) + "</a>"; }
  function linkedNote(a: HTMLElement) { var m = /^#note=([\w-]+)$/.exec(a.getAttribute("href") || ""); return m ? m[1] : ""; }
  function ranked(list: Note[]) { return list.sort(function (a, b) { return (App.here(b) as unknown as number) - (App.here(a) as unknown as number) || b.updated - a.updated; }); }
  function noteByTitle(t: string) { var q = low(t); return ranked(live().filter(function (n) { return low(n.title) === q; }))[0] || null; }
  function put(n: Note) { App.insertHTML(linkHtml(n.id, n.title.trim()) + "\u200b"); }
  function noteLinks(before: string, node: Node, off: number) {
    var shut = /\[\[([^\[\]]{1,120})\]\]$/.exec(before), open = /\[\[([^\[\]]{0,60})$/.exec(before);
    if (shut) {
      var hit = noteByTitle(shut[1]); if (!hit) return null;
      var r = document.createRange(), s = App.sel(); r.setStart(node, off - shut[0].length); r.setEnd(node, off); s!.removeAllRanges(); s!.addRange(r); document.execCommand("delete", false, null!); put(hit); return true;
    }
    if (!open) return null;
    var q = low(open[1]), L = ranked(live().filter(function (n) { return n !== App.cur && low(n.title).indexOf(q) >= 0; }));
    if (q) L.sort(function (a, b) { return ((low(b.title).indexOf(q) === 0) as unknown as number) - ((low(a.title).indexOf(q) === 0) as unknown as number); });
    var items = L.slice(0, 8).map(function (n) { return [n.id, n.title.trim(), "notes", App.placeOf(n), function () { put(n); }]; });
    if (q && !L.some(function (n) { return low(n.title) === q; })) { var t = open[1].replace(/\s+/g, " ").trim(); items.push(["new", t, "plus", "New note", function () { var n = App.newNote("blank", { title: t, folder: App.cur.folder, quiet: true }); if (n) put(n); }]); }
    return items.length ? { start: off - open[0].length, q: "[[" + q, items: items } : null;
  }
  function goLink(id: string | undefined, tab: boolean) {
    if (!App.N[id!]) { toast("That note isn’t here any more."); return; }
    if (tab) window.open("notes?note=" + encodeURIComponent(id!), "_blank", "noopener"); else App.openNote(id!);
  }
  function linksTo(id: string) { var k = 'href="#note=' + id + '"'; return live().filter(function (n) { return n.id !== id && n.html && n.html.indexOf(k) >= 0; }); }
  function paintBacks() {
    var box = $("#backs"), L = App.cur && !App.cur.trashed ? linksTo(App.cur.id) : []; box.hidden = !L.length;
    box.innerHTML = L.length ? "<h2>Linked from</h2>" + ranked(L).map(function (n) { return '<button type="button" data-id="' + n.id + '">' + iconOf(n) + "<span>" + esc(n.title.trim()) + "</span></button>"; }).join("") : "";
  }
  $("#backs").addEventListener("click", function (e) { var b = (e.target as HTMLElement).closest("[data-id]"); if (b) goLink(b.dataset.id, e.ctrlKey || e.metaKey); });
  function titleKept(open?: Note) {
    var n = was && App.N[was.id], old = was && was.t, now = n && n.title.trim();
    if (n && old && now && old !== now) linksTo(n.id).forEach(function (x) {
      var h = x.html.split(linkHtml(n.id, old)).join(linkHtml(n.id, now)); if (h !== x.html) { x.html = h; App.persist(x); }
    });
    was = (open ? { id: open.id, t: open.title.trim() } : n ? { id: n.id, t: now } : null)!;
  }
  addEventListener("pagehide", function () { App.save(); titleKept(); });
});

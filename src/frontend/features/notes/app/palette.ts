/* All commands in one list (Ctrl+Shift+P or F1): what the note can do, its headings, and the other notes */

export interface LL {
  icon: string | ((kind: any) => void);
  name: string | ((kind: any) => void);
  side: string | undefined;
  go: () => void;
  words: string | undefined;
}

NotesApp.part(function (App) {
  "use strict";
  var MAC = App.MAC, MOD = App.MOD, I = App.I, ic = App.ic, esc = App.esc, $ = App.$, $$ = App.$$, sel = App.sel;
  App.openPalette = openPalette;
  function of(b: string) { var v = $(b + " svg"); return v ? v.outerHTML : "ul"; }
  function note() { return App.cur && !App.cur.trashed && !App.isDeck() && !App.isCanvas() && !App.isLesson() && !App.isTasks() && !(App.isSheet && App.isSheet()); }
  function commands(back: () => void) {
    var L: LL[] = [], add = function (icon: string, name: string | ((kind: any) => void), go: () => void, side?: string, words?: string) { L.push({ icon: icon[0] === "<" ? icon : (I as Record<string, string>)[icon as string] ? ic(icon) : "<span class=\"ic\">" + esc(icon) + "</span>", name: name, side: side || "", go: go, words: words || "" }); }, ex = function (k: string) { return function () { App.exportAs(k); }; };
    add("plus", "New note", function () { App.newNote("blank"); }, MAC ? "\u2325N" : "Alt+N"); if (App.dailyNote) add("date", "Daily note", function () { App.dailyNote!(); }, MAC ? "\u2325T" : "Alt+T", "today journal");
    if (note()) {
      add("search", "Find and replace", function () { App.openFind(true); }, MOD + "F");
      if ((App.ed as HTMLElement).isContentEditable) App.SLASH.forEach(function (x) { add(x[2], x[1], function () { back(); (x[4])(); App.onEdit(); }, "/" + x[0], x[5] + " insert"); });
      add("template", "Save as template", App.keepTemplate); add("history", "Version history", App.showHistory); add("present", "Present", App.presentNote, "", "slides");
      add("download", "Download as PDF", ex("pdf"), ".pdf", "export"); add("download", "Download as Markdown", ex("md"), ".md", "export"); add("download", "Download as web page", ex("html"), ".html", "export"); add("print", "Print", ex("print"), MOD + "P"); add("copy", "Copy as Markdown", ex("copy"));
    }
    if (App.cur && !App.PANE) { add("copy", "Duplicate this note", App.duplicate, "", "copy"); add("share", "Share", App.shareNote, "", "link invite"); }
    if (App.cur) add("spark", "AI assistant", function () { App.captureAiRange(); App.togglePane("ai", true); }, MOD + "J"); if (note()) add(of("#ol-btn"), "Outline", function () { App.togglePane("outline"); }, "", "headings contents");
    add(of("#side-btn"), "Show or hide the list", App.toggleSide, MOD + "\\", "sidebar"); add("focus", "Focus mode", App.toggleFocus, MAC ? "\u21e7\u2318." : "Ctrl+Shift+."); add("gear", "Settings", function () { StudyHubSync.settings(); }); add("keys", "Keyboard shortcuts", App.showKeys, MOD + "/"); add("news", "What\u2019s new", function () { HubNews.open(); }, "", "updates patch notes");
    return L;
  }
  function heads() { return note() ? $$("h1,h2,h3", App.ed as ParentNode).filter(function (h) { return h.textContent.trim(); }).map(function (h) { return { icon: ic("heading"), name: h.textContent.trim(), side: "In this note", words: "", go: function () { App.scroller.scrollTo({ top: h.getBoundingClientRect().top - App.scroller.getBoundingClientRect().top + App.scroller.scrollTop - 20 }); (App.ed as HTMLElement).focus({ preventScroll: true }); App.placeCaret(h, false); } }; }) : []; }
  function openPalette() {
    if (App.many()) App.manyEnd(); App.closePops(); var r = App.rangeIn(), keep = r && r.cloneRange(), back = function () { (App.ed as HTMLElement).focus({ preventScroll: true }); if (keep && App.ed.contains(keep.startContainer)) { sel()!.removeAllRanges(); sel()!.addRange(keep); } else App.placeCaret((App.ed as HTMLElement).lastElementChild as HTMLElement, false); };
    var C = commands(back), H = heads(), N = Object.keys(App.N).map(function (k) { return App.N[k]; }).filter(function (n) { return !n.trashed && !n.att && !App.isBlank(n) && (!App.cur || n.id !== App.cur.id); }).sort(function (a, b) { return b.updated - a.updated; });
    HubFind.open({ name: "Commands, headings and notes", plain: true, closed: back, rows: function (v) {
      if (!v) return C; var W = v.toLowerCase().split(" "), score = function (x: LL) { var n = (x.name as any).toLowerCase(), t = n + " " + x.words + " " + x.side!.toLowerCase(); if (!W.every(function (w) { return t.indexOf(w) >= 0; })) return 0; return n.indexOf(W.join(" ")) === 0 ? 3 : W.every(function (w) { return n.indexOf(w) >= 0; }) ? 2 : 1; };
      var top = function (L: LL[]) { return L.map(function (x, i) { return [score(x), i, x]; }).filter(function (x) { return x[0]; }).sort(function (a, b) { return (b[0] as number) - (a[0] as number) || (a[1] as number) - (b[1] as number); }).map(function (x) { return x[2]; }); };
      return top(C.concat(H)).concat(top(N.map(function (n) { return { icon: App.iconOf(n), name: n.title.trim() || "Untitled", side: "Note", words: "", go: function () { App.openNote(n.id); } }; })).slice(0, 8));
    } });
  }
  document.addEventListener("keydown", function (e) { var mod = MAC ? e.metaKey : e.ctrlKey; if (!(mod && e.shiftKey && !e.altKey && (e.key || "").toLowerCase() === "p") && !(e.key === "F1" && !mod && !e.altKey && !e.shiftKey)) return; if (document.querySelector("dialog[open]")) return; e.preventDefault(); e.stopPropagation(); openPalette(); }, true);
});

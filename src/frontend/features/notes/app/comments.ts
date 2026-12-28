import type { FileMeta } from "@/models/file.ts";
NotesApp.part(function (App) {
  "use strict";
  var b = App.$("#talk-btn"); App.talkRoom = talkRoom; App.talkSaid = talkSaid;
  function talkRoom() {
    var n = App.cur, on = n && !n.trashed && n.kind !== "tasks" && !App.PANE && App.SHARED && (App.SHARED[n.id] || App.spaceOf(n)); b.hidden = !on; if (!on) return HubTalk.stop();
    HubTalk.start({ at: "note=" + n.id, ed: function () { return App.ed; }, cells: (App.isSheet() ? App.sheetTalk : null)!, toast: App.toast, btn: b, signin: function () { location.href = "/login"; } });
  }
  b.addEventListener("mousedown", function (e) { e.preventDefault(); }); b.addEventListener("click", function () { HubTalk.toggle(); });
  function talkSaid(m: FileMeta) {
    if (App.cur && m.note === App.cur.id) HubTalk.refresh();
    if (m.name && App.N[m.note!]) App.toast(m.name + " commented on \u201c" + (App.N[m.note!].title.trim() || "Untitled").slice(0, 40) + "\u201d", "Open", function () { if (!App.cur || App.cur.id !== m.note) App.openNote(m.note!); if (!App.$(".hct")) HubTalk.toggle(); });
  }
});

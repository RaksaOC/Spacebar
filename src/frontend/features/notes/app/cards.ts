import type { Note } from "@/models/note.ts";
import type { AiBox } from "@/view-models/notes-page.ts";
NotesApp.part(function (App) {
  "use strict";
  var $ = App.$, el = App.el, esc = App.esc, ic = App.ic, dlg: HTMLDialogElement = null!, soon: NodeJS.Timeout | number = 0;
  App.paintCards = paintCards; App.studyCards = studyCards; App.insertCards = insertCards;
  function insertCards() { var had = App.$$("table", App.ed as ParentNode); App.insertBlockHTML("<table><thead><tr><th>Front</th><th>Back</th></tr></thead><tbody>" + "<tr><td><br></td><td><br></td></tr>".repeat(4) + "</tbody></table>"); var t = App.$$("table", App.ed as ParentNode).filter(function (x) { return had.indexOf(x) < 0; })[0]; if (t) App.placeCaret(t.querySelector("td") as HTMLElement, true); }
  function paintCards() {
    clearTimeout(soon); soon = setTimeout(function () {
      var box = $("#cardbar"), L = App.cur && !App.cur.trashed && !App.cur.kind ? HubDue.cards((App.ed as HTMLElement).innerHTML) : []; box.hidden = !L.length; if (!L.length) return;
      var n = HubDue.due(App.cur.id, L).length; box.innerHTML = '<button type="button" class="btn primary" aria-label="Study" data-tip="Study">' + ic("cards") + "</button><span>" + App.plural(L.length, "card") + (n && n < L.length ? " · " + n + " due" : n ? "" : " · none due") + "</span>";
    }, 250);
  }
  $("#cardbar").addEventListener("click", function (e) { if ((e.target as HTMLElement).closest("button")) { App.save(); studyCards([App.cur]); } });
  function studyCards(notes: Note[] | AiBox[]) {
    var all: any[] = []; notes.forEach(function (n) { var L = HubDue.cards(n.html as string), keys = L.map(function (c) { return c.k; }), d = HubDue.due(n.id, L); L.forEach(function (c) { all.push(Object.assign(c, { id: n.id, keys: keys, due: d.indexOf(c) >= 0 })); }); });
    if (!all.length) return App.toast("No flashcards yet. Make a table with Front and Back."); var q = all.filter(function (c) { return c.due; }), extra = !q.length; if (extra) q = all.slice(); for (var i = q.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = q[i]; q[i] = q[j]; q[j] = t; }
    if (dlg) dlg.remove(); var total = q.length, done = 0, again = 0, open = false;
    dlg = document.createElement("dialog"); dlg.className = "fcd"; dlg.setAttribute("aria-label", "Flashcards");
    dlg.innerHTML = '<div class="fcd-h"><span class="fcd-n"></span><i class="fcd-p"><b></b></i><button type="button" class="ib" data-c="x" aria-label="Close">' + ic("x") + '</button></div><div class="fcd-s"></div><div class="fcd-b"></div>'; document.body.appendChild(dlg);
    var TURN = '<button type="button" class="btn primary" data-c="turn" aria-label="Show answer" data-tip="Show answer">' + ic("flip") + "</button>", stage = $(".fcd-s", dlg), foot = $(".fcd-b", dlg), wait = function (c: { k: string; f: unknown; b: unknown; } & { id: string; keys: string[]; due: boolean; }, g: number) { var a = HubDue.after(c.id, c.k, g); return a.days ? App.plural(a.days, "day") : "10 min"; };
    function side(h: string) { var d = el("div", "ed fcd-t", App.clean(h, true)); HubMath.drawAll(d, false); return d; }
    function show() {
      $(".fcd-n", dlg).textContent = Math.min(done + 1, total) + " / " + total; $(".fcd-p b", dlg).style.width = done / total * 100 + "%"; open = false; var c = q[0];
      if (!c) { $(".fcd-n", dlg).textContent = ""; stage.replaceChildren(el("div", "fcd-end", "<h2>Done</h2><p>" + App.plural(total, "card") + (again ? ", " + again + " to look at again" : "") + "</p>")); foot.replaceChildren(); $(".fcd-h .ib", dlg).focus(); return; }
      var card = el("button", "fcd-c"); card.type = "button"; card.setAttribute("aria-label", "Turn the card"); var f = el("div", "fcd-f"), b = el("div", "fcd-f back"); f.appendChild(side(c.f)); b.appendChild(side(c.b)); b.setAttribute("aria-hidden", "true"); card.append(f, b); stage.replaceChildren(card);
      foot.innerHTML = TURN; card.focus({ preventScroll: true });
    }
    function turn() {
      var card = $(".fcd-c", stage), c = q[0]; if (!card) return; open = !open; card.classList.toggle("on", open); (card.firstChild as HTMLElement).setAttribute("aria-hidden", open); (card.lastChild as HTMLElement).setAttribute("aria-hidden", !open);
      foot.innerHTML = open ? ([["Again", 0, "undo"], ["Good", 1, "tick"], ["Easy", 2, "spark"]] as [string, number, string][]).map(function (x) { var t = x[0] + ", " + wait(c, x[1]); return '<button type="button" class="btn" data-g="' + x[1] + '" aria-label="' + t + '" data-tip="' + t + '">' + ic(x[2]) + "</button>"; }).join("") : TURN;
    }
    function mark(g: number) { if (!open || !q.length) return; var c = q.shift(); if (!extra || !g) HubDue.grade(c.id, c.k, g, c.keys); if (g) done++; else { if (!c.missed) again++; c.missed = 1; q.splice(Math.min(q.length, 4), 0, c); } show(); }
    dlg.addEventListener("click", function (e) { if (e.target === dlg || (e.target as HTMLElement).closest('[data-c="x"]')) return dlg.close(); var g = (e.target as HTMLElement).closest("[data-g]"); if (g) return mark(+g.dataset.g!); if ((e.target as HTMLElement).closest(".fcd-c,[data-c=turn]")) turn(); });
    dlg.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === " " || (e.key === "Enter" && !(e.target as HTMLElement).closest(".fcd-b"))) { if (!q.length) return; e.preventDefault(); turn(); } else if (open && /^[123]$/.test(e.key)) mark(+e.key - 1); });
    dlg.addEventListener("close", function () { dlg.remove(); dlg = null!; paintCards(); }); dlg.showModal(); show();
  }
});

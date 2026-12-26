NotesApp.part(function (App) {
  "use strict";
  var $ = App.$, $$ = App.$$, el = App.el, ic = App.ic;
  App.paintDue = paintDue; App.pickDue = pickDue; App.dueAt = dueAt; App.dailyNote = dailyNote;
  function paintDue() { var t = HubDue.iso(HubDue.day()); $$("li[data-due]", App.ed).forEach(function (x) { var d = x.getAttribute("data-due"); x.setAttribute("data-when", HubDue.when(d)); x.classList.toggle("late", d < t); if (!x.className) x.removeAttribute("class"); }); }
  function item() { var b = App.curBlock(), li = b && b.closest("li"); return li && li.parentElement.classList.contains("checklist") ? li : null; }
  function dueAt(li, e) {
    if (!li.hasAttribute("data-due") || li.getAttribute("data-checked") === "true") return false; var r = document.createRange(), sub = [].filter.call(li.children, function (x) { return /^(UL|OL)$/.test(x.tagName); })[0]; r.selectNodeContents(li); if (sub) r.setEndBefore(sub);
    var q = [].slice.call(r.getClientRects()).pop(), b = li.getBoundingClientRect(), x = q ? q.right : b.left + 28, y = q ? q.top : b.top, fs = parseFloat(getComputedStyle(li).fontSize); return e.clientX > x + 4 && e.clientX < x + fs * 7 && e.clientY > y - 4 && e.clientY < y + fs * 2;
  }
  function pickDue(li) {
    li = li || item(); if (!li) { App.toggleChecklist(); li = item(); } if (!li) return;
    var set = function (v) { App.closePops(); App.change(function () { if (v) li.setAttribute("data-due", v); else li.removeAttribute("data-due"); li.removeAttribute("data-when"); }); paintDue(); App.ed.focus(); };
    var box = el("div", "menu due-m"), row = function (icon, label, n) { var b = el("button", "mi", (icon ? '<span class="ic">' + ic(icon) + "</span>" : "") + "<span>" + label + "</span>"); b.type = "button"; b.addEventListener("click", function () { set(n == null ? "" : HubDue.iso(HubDue.day(n))); }); box.appendChild(b); };
    row("", "Today", 0); row("", "Tomorrow", 1); row("", "Next week", 7);
    var i = el("input"); i.type = "date"; i.setAttribute("aria-label", "Day"); i.value = li.getAttribute("data-due") || ""; i.addEventListener("change", function () { if (/^\d{4}-\d\d-\d\d$/.test(i.value) && i.value > "2000") set(i.value); }); i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); if (i.value) set(i.value); } }); box.appendChild(i);
    if (window.Notification && Notification.permission !== "denied") { var on = localStorage.getItem("hub-remind") === "1" && Notification.permission === "granted", m = el("button", "mi", '<span class="ic">' + ic(on ? "tick" : "bell") + "</span><span>Remind me</span>"); m.type = "button"; m.setAttribute("aria-pressed", on); m.addEventListener("click", function () { if (on) { localStorage.setItem("hub-remind", "0"); App.closePops(); return App.toast("Reminders off"); } Notification.requestPermission().then(function (p) { localStorage.setItem("hub-remind", p === "granted" ? "1" : "0"); App.closePops(); App.toast(p === "granted" ? "Reminders on" : "Your browser didn’t allow it."); }); }); box.appendChild(m); }
    if (li.hasAttribute("data-due")) row("x", "No date", null);
    App.popAt(li, box);
  }
  function dailyNote() {
    var t = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), home = App.root(), f = App.FOLDERS.filter(function (x) { return x.n === "Daily notes" && (x.parent || "") === home; })[0];
    var n = f && Object.keys(App.N).map(function (k) { return App.N[k]; }).filter(function (x) { return !x.trashed && x.folder === f.id && x.title === t; })[0]; if (n) return App.openNote(n.id);
    if (!HubGuest.room("notes")) return; if (!f) { f = { id: App.uid(), n: "Daily notes", c: App.nextColor(), parent: home }; App.FOLDERS.push(f); App.saveFolders(); } App.newNote("blank", { title: t, folder: f.id });
  }
  var tell = function () { HubDue.remind(Object.keys(App.N).map(function (k) { return App.N[k]; }), App.toast); }; if (!App.PANE) { setTimeout(tell, 4000); setInterval(tell, 6e5); }
});

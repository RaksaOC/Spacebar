(function () {
  "use strict";
  var box = document.getElementById("today"), row = document.getElementById("td"), LS = window.localStorage, t = 0;
  function notes() { var out = []; for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (k.indexOf("hub-note-") === 0) try { out.push(JSON.parse(LS.getItem(k))); } catch (e) {} } return out; }
  function link(href, big, small, cls) { var a = document.createElement("a"), b = document.createElement("b"), s = document.createElement("small"); a.href = href; a.className = "td-i" + (cls ? " " + cls : ""); b.textContent = big; s.textContent = small; a.append(b, s); return a; }
  function paint() {
    var L = notes(), a = HubDue.all(L), end = HubDue.iso(HubDue.day()), soon = a.tasks.filter(function (x) { return x.due <= HubDue.iso(HubDue.day(7)); }).slice(0, 12); box.hidden = !L.length; if (!L.length) return;
    row.replaceChildren(link("notes?daily=1", "Today’s note", new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }))); if (a.cards) row.appendChild(link("notes?cards=due", a.cards + (a.cards === 1 ? " card" : " cards"), "Due to study"));
    soon.forEach(function (x) { row.appendChild(link("notes?note=" + encodeURIComponent(x.id), x.text || "To-do", HubDue.when(x.due) + " · " + (x.note.trim() || "Untitled"), x.due < end ? "late" : "")); });
    HubDue.remind(L, function (text) { var e = document.getElementById("toast"); e.textContent = text; e.hidden = false; setTimeout(function () { e.hidden = true; }, 5000); });
  }
  function later() { clearTimeout(t); t = setTimeout(paint, 300); }
  ["storage", "hub-first", "pageshow", "focus"].forEach(function (k) { addEventListener(k, later); }); paint(); setTimeout(paint, 3000);
})();

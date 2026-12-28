(function () {
  "use strict";
  var menu: HTMLDivElement = null!, from: HTMLElement = null!, PAGE = "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5";
  function notes() {
    var L = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k!.indexOf("hub-note-") === 0) try { var n = JSON.parse(localStorage.getItem(k!)!); if (n && n.id && typeof n.html === "string" && !n.kind && !n.trashed) L.push({ id: n.id, t: String(n.title || "").trim() || "Untitled", u: +n.updated || 0 }); } catch (e) { continue; } }
    return L.sort(function (a, b) { return b.u - a.u; });
  }
  function shut(back?: boolean) { if (!menu) return; menu.remove(); menu = null!; from.setAttribute("aria-expanded", "false"); if (back) from.focus(); }
  function send(note: string, title: string, html: any) { sessionStorage.setItem("hub-steps-in", JSON.stringify({ note: note, title: title, html: html })); location.href = "notes?steps=1"; }
  function row(name: string, path: string, fn: () => void) { var b = document.createElement("button"), s = document.createElement("span"); b.type = "button"; b.setAttribute("role", "menuitem"); b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>'; s.textContent = name; b.appendChild(s); b.addEventListener("click", fn); return b; }
  function put(html: any, btn: HTMLElement, title: string) {
    var was = menu && from === btn; shut(); if (was) return; var L = notes(), list = document.createElement("div"), q: HTMLInputElement = null!; from = btn; menu = document.createElement("div"); menu.className = "pop hst-pick"; menu.setAttribute("role", "menu"); menu.setAttribute("aria-label", "Put it in"); btn.setAttribute("aria-expanded", "true");
    function fill() { var v = q ? q.value.trim().toLowerCase() : ""; list.replaceChildren(); L.filter(function (n) { return n.t.toLowerCase().indexOf(v) >= 0; }).slice(0, 60).forEach(function (n) { list.appendChild(row(n.t, PAGE, function () { send(n.id, "", html); })); }); }
    menu.appendChild(row("New note", "M12 5v14M5 12h14", function () { send("", title, html); }));
    if (L.length > 7) { q = document.createElement("input"); q.type = "text"; q.placeholder = "Search"; q.setAttribute("aria-label", "Search notes"); q.addEventListener("input", fill); menu.appendChild(q); }
    fill(); menu.appendChild(list); document.body.appendChild(menu); var r = btn.getBoundingClientRect(), m = menu.getBoundingClientRect(); menu.style.left = Math.max(12, Math.min(r.right - m.width, innerWidth - m.width - 12)) + "px"; menu.style.top = Math.max(12, r.bottom + 6 + m.height > innerHeight - 12 ? r.top - m.height - 6 : r.bottom + 6) + "px"; menu.querySelector("button").focus((({ focusVisible: false })));
    menu.addEventListener("keydown", function (e) { var B = ([] as HTMLElement[]).slice.call(menu.querySelectorAll("button,input")), i = B.indexOf(document.activeElement as HTMLElement); if (e.key === "Escape") { e.preventDefault(); shut(true); } else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); B[(i + (e.key === "ArrowDown" ? 1 : -1) + B.length) % B.length].focus(); } });
  }
  document.addEventListener("pointerdown", function (e) { if (menu && !menu.contains(e.target as Node) && !from.contains(e.target as Node)) shut(); }); addEventListener("resize", function () { shut(); }); addEventListener("scroll", function () { shut(); });
  var p = HubSteps.panel({ alone: true, put: put, close: function () { shut(); } }); document.getElementById("steps").appendChild(p.el); if (matchMedia("(any-pointer:fine)").matches) p.focus();
})();

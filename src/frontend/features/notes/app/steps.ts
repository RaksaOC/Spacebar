NotesApp.part(function (App) {
  "use strict";
  var open: { el: HTMLDivElement; focus: () => void } = null!, ro: ResizeObserver = null!;
  App.openSteps = openSteps; App.insertSteps = insertSteps; App.closeSteps = close; App.takeSteps = takeSteps;
  function close() { if (!open) return; var x = open; open = null!; if (ro) ro.disconnect(); ro = null!; x.el.remove(); }
  function shut() { var at = open && open.el.previousElementSibling; close(); (App.ed as HTMLElement).focus({ preventScroll: true }); if (at && at.isConnected) App.placeCaret(at as HTMLElement, false); }
  function fit() {
    if (!open) return; var s = App.scroller, h = s.clientHeight; open.el.style.maxHeight = Math.max(260, h - 32) + "px"; var b = open.el.getBoundingClientRect(), m = s.getBoundingClientRect();
    if (b.bottom > m.bottom - 16) s.scrollTop += b.bottom - m.bottom + 16; else if (b.top < m.top + 16) s.scrollTop -= m.top + 16 - b.top;
  }
  function put(html: string) { var at = open && open.el.previousElementSibling; close(); App.change(function () { (App.ed as HTMLElement).focus({ preventScroll: true }); if (at && at.isConnected) App.placeCaret(at as HTMLElement, false); App.insertBlockHTML(html); }); }
  function openSteps(block: HTMLElement, tex?: string | null) {
    close(); if (!App.cur || App.cur.trashed || !block) return; var p = HubSteps.panel({ tex: tex, put: put, close: shut, fit: fit }), e = p.el; open = p; e.classList.add("ai-sug"); e.contentEditable = "false"; e.setAttribute("role", "group"); e.setAttribute("aria-label", "Steps");
    ["keydown", "keyup", "keypress", "beforeinput", "input", "paste", "copy", "cut", "drop", "dragstart", "mousedown", "mouseup", "click", "dblclick", "compositionstart", "compositionend", "contextmenu", "focusin", "focusout"].forEach(function (t) { e.addEventListener(t, function (x: MouseEvent) { x.stopPropagation(); }); });
    block.after(e); if (window.ResizeObserver) { ro = new ResizeObserver(fit); ro.observe(e); } fit(); p.focus();
  }
  function takeSteps() {
    var g: { html: string; note: string; title: any } = null!; try { g = JSON.parse(sessionStorage.getItem("hub-steps-in")!); sessionStorage.removeItem("hub-steps-in"); } catch (e) { g = null!; } if (!g || typeof g.html !== "string") return false; var n = g.note && App.N[g.note];
    if (g.note && !n) { App.noteGone(); return true; } if (!n) return !!App.newNote("blank", { title: String(g.title || "Steps").slice(0, 200), folder: App.root() || "home", html: g.html + "<p><br></p>" });
    App.openNote(n.id); if (!App.cur || App.cur.id !== n.id) return true; App.change(function () { var p = (App.ed as HTMLElement).lastElementChild; if (!p || p.tagName !== "P" || p.textContent.trim() || p.children.length > 1 || p.firstElementChild && p.firstElementChild.tagName !== "BR") { p = document.createElement("p"); p.innerHTML = "<br>"; App.ed.appendChild(p); } App.placeCaret(p as HTMLElement, false); App.insertBlockHTML(g.html); }); if ((App.ed as HTMLElement).lastElementChild) (App.ed as HTMLElement).lastElementChild!.scrollIntoView({ block: "nearest" }); return true;
  }
  function insertSteps() { if (!App.rangeIn()) App.placeCaret(App.ed as HTMLElement, false); openSteps(App.topBlock(App.rangeIn()!.startContainer) as HTMLElement); }
});

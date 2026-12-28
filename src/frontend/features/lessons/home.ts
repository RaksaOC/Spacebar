/* The Lessons page: drag cards to reorder them.
   Press and drag a card (on a phone: press and hold, then drag) to move it within its group. The other cards
   slide out of the way (FLIP animations) and the order is kept per folder in localStorage "hub-order-<group id>". */

export interface DState {
  card: HTMLElement;
  grid: ParentNode;
  sx: number;
  sy: number;
  x: number;
  y: number;
  pid: number;
  on: boolean;
  touch: boolean;
  tx: number;
  ty: number;
  ox: number;
  oy: number;
  timer: NodeJS.Timeout;
}

(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = (window.matchMedia as unknown) && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = "cubic-bezier(.2,.8,.2,1)";

  /* ---------------- order ---------------- */
  function idOf(card: HTMLElement) { var a = card.querySelector("a.head"); return a ? a.getAttribute("href") : (card.textContent || "").trim().slice(0, 40); }
  function items(grid: ParentNode) { return ([] as HTMLElement[]).filter.call(grid.children, function (c) { return c.classList.contains("subj"); }); }
  function keyOf(grid: HTMLElement) { var g = grid.closest(".group"); return "hub-order-" + (g && g.id || "main"); }
  function save(grid: ParentNode) { try { localStorage.setItem(keyOf(grid as HTMLElement), JSON.stringify(items(grid).map(idOf))); } catch (e) { /* storage blocked */ } }
  function restore(grid: HTMLElement) {
    var ord = null; try { ord = JSON.parse(localStorage.getItem(keyOf(grid))!); } catch (e) { /* bad value */ }
    if (!Array.isArray(ord)) return;
    var by: Record<string, HTMLElement> = {}; items(grid).forEach(function (c) { by[idOf(c)!] = c; });
    var placed: HTMLElement[] = [];
    ord.forEach(function (k) { if (by[k]) { placed.push(by[k]); delete by[k]; } });
    placed.concat(items(grid).filter(function (c) { return placed.indexOf(c) < 0; })).forEach(function (c) { grid.appendChild(c); });
  }
  window.HubHome = { arrange: function () { ([] as HTMLElement[]).forEach.call(document.querySelectorAll(".subjects"), restore); } }; /* lessons.ts, when the cards are there */

  /* ---------------- drag ---------------- */
  var D: DState = null!, suppress = false, raf = 0;
  function flip(grid: ParentNode, mutate: () => void) {
    var its = items(grid).filter(function (c) { return c !== D.card; });
    var first = its.map(function (c) { return c.getBoundingClientRect(); });
    its.forEach(function (c) { c.getAnimations().forEach(function (a) { a.cancel(); }); });
    mutate();
    if (reduce) return;
    its.forEach(function (c, i) {
      var l = c.getBoundingClientRect(), dx = first[i].left - l.left, dy = first[i].top - l.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      c.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], { duration: 300, easing: EASE });
    });
  }
  /* keep the card's centre under the pointer, wherever the layout has put it */
  function follow() {
    var r = D.card.getBoundingClientRect();
    var lx = r.left + r.width / 2 - D.tx, ly = r.top + r.height / 2 - D.ty;
    D.tx = D.x - D.ox - lx; D.ty = D.y - D.oy - ly;
    D.card.style.translate = D.tx + "px " + D.ty + "px";
  }
  function hit() {
    var its = items(D.grid), over: HTMLElement = null!;
    for (var i = 0; i < its.length; i++) {
      var c = its[i]; if (c === D.card) continue;
      if (c.getAnimations().length) continue; /* still sliding: wait, or the two would swap back and forth */
      var r = c.getBoundingClientRect();
      if (D.x >= r.left && D.x <= r.right && D.y >= r.top && D.y <= r.bottom) { over = c; break; }
    }
    if (!over) return;
    var after = its.indexOf(over) > its.indexOf(D.card);
    flip(D.grid, function () { if (after) over.after(D.card); else over.before(D.card); });
    follow();
  }
  function loop() {
    raf = 0; if (!D || !D.on) return;
    var edge = 80, v = 0, h = innerHeight;
    if (D.y < edge) v = -Math.ceil((edge - D.y) / 5); else if (D.y > h - edge) v = Math.ceil((D.y - (h - edge)) / 5);
    if (v) { scrollBy(0, v); follow(); hit(); }
    raf = requestAnimationFrame(loop);
  }
  function start() {
    var r = D.card.getBoundingClientRect();
    D.on = true; D.tx = 0; D.ty = 0;
    D.ox = D.sx - (r.left + r.width / 2); D.oy = D.sy - (r.top + r.height / 2);
    D.card.classList.add("subj-lift"); root.classList.add("subj-dragging");
    if (D.touch && navigator.vibrate) navigator.vibrate(8);
    follow(); if (!raf) raf = requestAnimationFrame(loop);
  }
  function cancel() { if (D) clearTimeout(D.timer); D = null!; }
  function end() {
    if (!D) return;
    clearTimeout(D.timer);
    var d = D; D = null!;
    if (!d.on) return;
    suppress = true; setTimeout(function () { suppress = false; }, 80);
    var from = d.card.style.translate;
    d.card.style.translate = "";
    d.card.classList.remove("subj-lift"); root.classList.remove("subj-dragging");
    if (!reduce && from) d.card.animate([{ translate: from }, { translate: "0px 0px" }], { duration: 260, easing: EASE });
    save(d.grid);
  }
  document.addEventListener("pointerdown", function (e) {
    if (e.button !== 0 || D) return;
    var card = (e.target as HTMLElement).closest && (e.target as HTMLElement).closest(".subjects > .subj"); if (!card) return;
    D = (({ card: card, grid: card.parentNode, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, pid: e.pointerId, on: false, touch: e.pointerType !== "mouse", tx: 0, ty: 0 }) as DState);
    if (D.touch) D.timer = setTimeout(function () { if (D && !D.on) start(); }, 320);
  });
  addEventListener("pointermove", function (e) {
    if (!D || e.pointerId !== D.pid) return;
    D.x = e.clientX; D.y = e.clientY;
    if (!D.on) {
      var dist = Math.hypot(D.x - D.sx, D.y - D.sy);
      if (D.touch) { if (dist > 10) cancel(); } else if (dist > 6) start();
      return;
    }
    e.preventDefault(); follow(); hit();
  }, { passive: false });
  addEventListener("pointerup", end);
  addEventListener("pointercancel", function () { if (D && D.on) end(); else cancel(); });
  addEventListener("blur", function () { if (D && D.on) end(); else cancel(); });
  addEventListener("touchmove", function (e) { if (D && D.on) e.preventDefault(); }, { passive: false });
  document.addEventListener("contextmenu", function (e) { if (D && D.touch) e.preventDefault(); });
  document.addEventListener("dragstart", function (e) { if ((e.target as HTMLElement).closest && (e.target as HTMLElement).closest(".subjects")) e.preventDefault(); });
  document.addEventListener("click", function (e) { if (suppress) { e.preventDefault(); e.stopPropagation(); suppress = false; } }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && D && D.on) end(); });
})();

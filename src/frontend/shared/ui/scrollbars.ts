/* In Chromium a scrollbar-width or scrollbar-color on an element turns this off for it, so only "none" is used elsewhere. */
(function () {
  "use strict";
  var root = document.documentElement, known = new WeakSet<Element>(), moves = function (e: Element, x: boolean) { return /auto|scroll/.test(getComputedStyle(e)[x ? "overflowX" : "overflowY"]) && (x ? e.scrollWidth > e.clientWidth + 1 : e.scrollHeight > e.clientHeight + 1); };
  /* Added to the row itself: one wheel listener on the whole page would make all scrolling wait for scripts. */
  document.addEventListener("pointerover", function (ev) {
    if (ev.pointerType !== "mouse") return;
    for (var e = ev.target as Element | null; e && e !== document.body && e !== root; e = e.parentElement) { if (known.has(e) || moves(e, false)) return; if (moves(e, true)) { known.add(e); e.addEventListener("wheel", sideways as EventListener, { passive: false }); return; } }
  }, { passive: true });
  function sideways(ev: WheelEvent) {
    var e = ev.currentTarget as Element; if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.shiftKey || Math.abs(ev.deltaY) <= Math.abs(ev.deltaX) || !moves(e, true)) return;
    for (var p = e.parentElement; p; p = p.parentElement) if (p === root ? root.scrollHeight > root.clientHeight + 1 && getComputedStyle(document.body).overflowY !== "hidden" : moves(p, false)) return;
    ev.preventDefault(); e.scrollBy({ left: ev.deltaY * (ev.deltaMode === 1 ? 18 : 1) });
  }
  var d = document.createElement("div"); d.style.cssText = "position:absolute;top:-99px;width:50px;height:50px;overflow:scroll"; root.appendChild(d); var room = d.offsetWidth - d.clientWidth; d.remove(); if (!room) return;
  var s = document.createElement("style"), c = function (n: number) { return "color-mix(in srgb,currentColor " + n + "%,transparent)"; };
  s.textContent = "::-webkit-scrollbar{width:12px;height:12px}::-webkit-scrollbar-track,::-webkit-scrollbar-corner{background:transparent}::-webkit-scrollbar-button{display:none}" +
    "::-webkit-scrollbar-thumb{min-height:44px;min-width:44px;border:3px solid transparent;border-radius:99px;background:" + c(26) + ";background-clip:padding-box}::-webkit-scrollbar-thumb:hover{border-width:2px;background:" + c(46) + ";background-clip:padding-box}::-webkit-scrollbar-thumb:active{border-width:2px;background:" + c(62) + ";background-clip:padding-box}" +
    "@supports not selector(::-webkit-scrollbar){*{scrollbar-width:thin;scrollbar-color:" + c(32) + " transparent}}";
  document.head.prepend(s);
})();

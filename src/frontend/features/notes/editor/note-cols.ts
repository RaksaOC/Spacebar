/* Columns in a note: <div class="cols" data-n="2" data-h="320" data-line="off">.
   Without data-h the text is shared evenly between the columns. With it, the first column fills down to that height, then the next one.
   A block with data-br starts a new column.
   - NoteCols.fit(root): gives every column block its height (workspace, share page, print). Never cuts anything off: a height that is
     too small for what's inside grows to the smallest one that fits.
   - NoteCols.heads(root): the headings of tables, repeated on every page of a print or PDF
   - NoteCols.attach(api): the bar and the drag handle in the editor */

export interface NoteColsLists {
  item: (u: HTMLElement | undefined) => any;
  hollow: (b: ChildNode | ParentNode, u?: HTMLElement | undefined) => unknown;
  own: (u: HTMLElement | null | undefined) => any;
  undot: (u: HTMLElement | null | undefined) => boolean;
  dot: (u: Node | null | undefined) => boolean;
  into: (u: HTMLElement) => boolean;
  out: (u: HTMLElement | undefined) => boolean;
  sweep: (p: ParentNode | null) => void;
  put: (html: any, r: Range) => Text | null;
  sub: (li: ParentNode) => HTMLElement;
}

export interface AttachArgs {
  ed: () => Node;
  paper: HTMLElement;
  scroller: HTMLElement;
  esc: (s: unknown) => string;
  toast: (msg: string, action?: string, fn?: () => void) => void;
  change: (fn: () => void) => void;
  before: () => string;
  done: (was?: string) => void;
  bare: (c: HTMLElement) => string;
  lists: NoteColsLists;
  locked: () => boolean;
}


export interface ICState {
  two: string;
  three: string;
  line: string;
  br: string;
  even: string;
  x: string;
  trash: string;
}

(function () {
  "use strict";
  var IC: Record<string, string> = {
    two: '<path d="M4 5h6M4 10h6M4 15h6M4 19h4M14 5h6M14 10h6M14 15h6M14 19h4"/>', three: '<path d="M3 5h4M3 10h4M3 15h4M10 5h4M10 10h4M10 15h4M17 5h4M17 10h4M17 15h4"/>',
    line: '<path d="M12 4v16"/><path d="M4 7h4M4 12h4M4 17h4M16 7h4M16 12h4M16 17h4" opacity=".5"/>', br: '<path d="M4 6h6M4 11h6M14 6v9a3 3 0 0 0 3 3h3M17.500 15l3 3-3 3"/>', even: '<path d="M4 5h6M4 10h6M4 15h6M14 5h6M14 10h6M14 15h6M4 20h16"/>', x: '<path d="M4 6h16M4 12h16M4 18h16"/>', trash: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7"/>'
  };
  function ic(k: string) { return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + "</svg>"; }
  function count(c: HTMLElement) { return parseInt(getComputedStyle(c).columnCount, 10) || 1; }
  function put(c: HTMLElement, h: number) { c.style.height = h ? h + "px" : ""; c.style.columnFill = h ? "auto" : ""; }
  function fits(c: HTMLElement) { return c.scrollWidth <= c.clientWidth + 2 && c.scrollHeight <= c.clientHeight + 2; }
  /* the smallest height that still holds everything, and the one that puts it all in the first column */
  function limits(c: HTMLElement) {
    put(c, 0); var even = Math.ceil(c.getBoundingClientRect().height), lo = 40, hi = Math.max(even, 60), n = 0; put(c, hi); while (!fits(c) && n++ < 14) { hi = Math.ceil(hi * 1.25); put(c, hi); }
    lo = Math.max(40, Math.floor(even * 0.6)); while (hi - lo > 3) { var m = (lo + hi) >> 1; put(c, m); if (fits(c)) hi = m; else lo = m; }
    return { even: even, min: hi };
  }
  function one(c: HTMLElement) {
    var h = parseInt(c.getAttribute("data-h")!, 10); if (!h || count(c) < 2) { if (c.style.height) put(c, 0); if (!c.getAttribute("style")) c.removeAttribute("style"); return; }
    put(c, h); if (!fits(c)) put(c, limits(c).min);
  }
  function fit(root: Document | HTMLElement | null) { ([] as HTMLElement[]).forEach.call((root || document).querySelectorAll(".cols"), one); }
  /* heights again when pictures arrive or the page changes width */
  function watch(root: HTMLElement) { var t: NodeJS.Timeout | number = 0, soon = function () { clearTimeout(t); t = setTimeout(function () { fit(root); }, 60); }; root.addEventListener("load", soon, true); if (window.ResizeObserver) { var w = 0; new ResizeObserver(function () { if (root.clientWidth !== w) { w = root.clientWidth; soon(); } }).observe(root); } if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon); soon(); return soon; }

  function attach(A: AttachArgs & { block: (c: HTMLElement) => Node | null }) {
    var st = document.createElement("style"); st.textContent = ".nc-b{position:fixed;z-index:14;display:flex;align-items:center;gap:2px;padding:4px;border-radius:11px;background:var(--bg);color:var(--ink);border:1px solid var(--nb);box-shadow:0 6px 24px rgba(0,0,0,.24)}.nc-b[hidden],.nc-h[hidden],.nc-o[hidden]{display:none}.nc-b button{width:30px;height:28px;border:0;border-radius:7px;background:none;color:inherit;display:grid;place-items:center;cursor:pointer;padding:0}.nc-b button:hover{background:var(--surface-2)}.nc-b button.on{background:color-mix(in srgb,var(--acc) 20%,transparent);color:var(--hi,var(--acc))}.nc-b i{width:1px;height:18px;background:var(--nb);margin:0 3px}" +
      ".nc-o{position:fixed;z-index:3;pointer-events:none;border-radius:10px;box-shadow:0 0 0 1px color-mix(in srgb,var(--acc) 45%,transparent)}.nc-h{position:fixed;z-index:13;width:74px;height:16px;cursor:ns-resize;touch-action:none;display:grid;place-items:center}.nc-h::before{content:'';width:52px;height:6px;border-radius:9px;background:var(--acc);box-shadow:0 0 0 2px var(--bg)}.nc-h:hover::before{width:66px}.nc-h b{position:absolute;top:17px;font:650 11.500px var(--f-body,system-ui);background:var(--ink);color:var(--bg);border-radius:6px;padding:2px 7px;white-space:nowrap;display:none}.nc-h.drag b{display:block}.nc-drag,.nc-drag *{cursor:ns-resize!important;user-select:none!important}@media print{.nc-b,.nc-h,.nc-o{display:none!important}}"; document.head.appendChild(st);
    var bar = document.createElement("div"), hnd = document.createElement("div"), box = document.createElement("div"), on: HTMLElement = null!, busy: number | boolean = false, lim: { even: number; min: number } = null!; bar.className = "nc-b"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Columns"); bar.hidden = true; hnd.className = "nc-h"; hnd.hidden = true; hnd.setAttribute("role", "separator"); hnd.setAttribute("aria-label", "Drag to change how tall the columns are"); hnd.innerHTML = "<b></b>"; box.className = "nc-o"; box.hidden = true; document.body.append(box, bar, hnd);
    var B = function (k: number | string, i: string, t: string, o?: boolean) { return '<button type="button" data-k="' + k + '" class="' + (o ? "on" : "") + '" data-tip="' + t + '" aria-label="' + t + '">' + ic(i) + "</button>"; };
    function paint() { if (!on) return; var n = on.getAttribute("data-n") === "3" ? 3 : 2, b = A.block(on) as HTMLElement; bar.innerHTML = B(2, "two", "Two columns", n === 2) + B(3, "three", "Three columns", n === 3) + "<i></i>" + B("line", "line", "Line between", on.getAttribute("data-line") !== "off") + B("br", "br", "Start a new column here", b && b.hasAttribute("data-br")) + (on.hasAttribute("data-h") ? B("even", "even", "Even columns") : "") + "<i></i>" + B("off", "x", "Back to one column"); }
    function place() {
      if (!on || !on.isConnected || busy === 2) { if (!on || !on.isConnected) hide(); return; } var r = on.getBoundingClientRect(), s = A.scroller.getBoundingClientRect(), out = r.bottom < s.top + 20 || r.top > s.bottom - 20 || count(on) < 2; bar.hidden = hnd.hidden = box.hidden = out; if (out) return;
      box.style.cssText = "left:" + (r.left - 10) + "px;top:" + Math.max(s.top, r.top - 6) + "px;width:" + (r.width + 20) + "px;height:" + (Math.min(s.bottom, r.bottom + 6) - Math.max(s.top, r.top - 6)) + "px";
      var y = r.top - bar.offsetHeight - 10; if (y < s.top + 4) y = Math.min(s.top + 4, r.bottom); bar.style.left = Math.max(s.left + 4, r.right - bar.offsetWidth + 10) + "px"; bar.style.top = y + "px"; hnd.style.left = r.left + r.width / 2 - 37 + "px"; hnd.style.top = r.bottom - 2 + "px"; if (r.bottom > s.bottom - 14) hnd.hidden = true;
    }
    function show(c: HTMLElement) { if (c === on) { paint(); place(); return; } on = c; paint(); bar.hidden = false; place(); }
    function hide() { on = null!; bar.hidden = hnd.hidden = box.hidden = true; }
    /* it follows the caret: inside columns the bar is there, outside it isn't */
    var look = function () { if (busy) return; var ed = A.ed(), s = window.getSelection(), n = s && s.rangeCount ? s.anchorNode : null; n = n && (n.nodeType === 1 ? n : n.parentElement); var c = n && ed.contains(n) && (n as HTMLElement).closest(".cols"); if (c && !A.locked()) show(c); else if (on && !(document.activeElement && bar.contains(document.activeElement))) hide(); };
    document.addEventListener("selectionchange", look); A.scroller.addEventListener("scroll", place, { passive: true }); addEventListener("resize", place);
    bar.addEventListener("mousedown", function (e) { e.preventDefault(); });
    bar.addEventListener("click", function (e) {
      var b = (e.target as HTMLElement).closest("[data-k]"), c = on; if (!b || !c) return; var k = b.dataset.k;
      if (k === "br") { var bl = A.block(c) as HTMLElement; if (!bl) return; A.change(function () { if (bl.hasAttribute("data-br")) bl.removeAttribute("data-br"); else bl.setAttribute("data-br", "1"); }); }
      else A.change(function () { if (k === "2" || k === "3") c.setAttribute("data-n", k); if (k === "line") { if (c.getAttribute("data-line") === "off") c.removeAttribute("data-line"); else c.setAttribute("data-line", "off"); } if (k === "even") c.removeAttribute("data-h"); if (k === "off") { ([] as HTMLElement[]).forEach.call(c.children, function (x) { x.removeAttribute("data-br"); }); while (c.firstChild) c.before(c.firstChild); c.remove(); } });
      if (k === "off") hide(); else { one(c); paint(); place(); }
    });
    hnd.addEventListener("dblclick", function () { var c = on; if (!c) return; A.change(function () { c.removeAttribute("data-h"); }); one(c); paint(); place(); });
    hnd.addEventListener("pointerdown", function (e) {
      if (!on) return; e.preventDefault(); var c = on, was = A.before(), y0 = e.clientY, h0 = c.getBoundingClientRect().height, sc0 = (A.scroller as HTMLElement).scrollTop, had = c.getAttribute("data-h"), tag = hnd.firstChild; lim = limits(c); put(c, Math.max(h0, lim.min)); hnd.setPointerCapture(e.pointerId); hnd.classList.add("drag"); document.documentElement.classList.add("nc-drag"); busy = 1; var h = h0, moved = false;
      var mv = function (ev: PointerEvent) { if (Math.abs(ev.clientY - y0) > 2) moved = true; if (!moved) return; h = Math.round(Math.max(lim.min, Math.min(3000, h0 + ev.clientY - y0 + (A.scroller as HTMLElement).scrollTop - sc0))); if (Math.abs(h - lim.even) < 7) h = lim.even; put(c, h); if (!fits(c)) { h = limits(c).min; put(c, h); } tag!.textContent = h === lim.even ? "Even" : h + " px"; place(); };
      var up = function () { hnd.removeEventListener("pointermove", mv); hnd.removeEventListener("pointerup", up); hnd.removeEventListener("pointercancel", up); hnd.classList.remove("drag"); document.documentElement.classList.remove("nc-drag"); busy = false; if (moved) { if (h === lim.even) c.removeAttribute("data-h"); else c.setAttribute("data-h", h); } one(c); if (c.getAttribute("data-h") !== had) A.done(was); paint(); place(); };
      hnd.addEventListener("pointermove", mv); hnd.addEventListener("pointerup", up); hnd.addEventListener("pointercancel", up);
    });
    return { refresh: function () { if (busy) return; var ed = A.ed(); ([] as HTMLElement[]).forEach.call((ed as HTMLElement).querySelectorAll(".cols[data-h]"), one); if (on) { if (on.isConnected && ed.contains(on)) place(); else hide(); } }, hide: hide };
  }
  /* on paper: a table whose first row is all headings has them again on every page it goes on to */
  function heads(root: ParentNode | null) {
    root!.querySelectorAll<HTMLTableElement>("table").forEach(function (t) {
      var r = t.rows[0], c = r ? Array.from(r.cells) : []; if (t.tHead || t.rows.length < 2 || !c.length || c.some(function (x) { return x.nodeName !== "TH" || x.rowSpan > 1; })) return;
      t.createTHead().appendChild(r);
    });
  }
  window.NoteCols = { fit: fit, heads: heads, watch: watch, attach: attach };
})();

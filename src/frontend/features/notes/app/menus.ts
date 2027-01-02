/* Small windows and menus, our own select box, and links */

import type { Anchor, MenuItem } from "@/view-models/menu.ts";

export interface ApiItems {
  v: string;
  l: string;
  icon: string ;
  c?: number;
  short?: any;
  run?: () => any;
  g?: string;
  cls?: string;
  img?: boolean;
  html?: any;
  hint?: {};
  k?: {};
}

export interface MenusApiItems {
  v: string;
  l: string;
  g: string;
  html: string ;
  c?: number;
  icon?: string;
  short?: any;
  run?: () => any;
  cls?: string;
  img?: boolean;
  hint?: {};
  k?: {};
}

export interface ToggleOffAnchor {
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
  width?: number;
  height?: number;
  getBoundingClientRect?: (() => Anchor | DOMRect);
  focus?: (() => void);
}

export interface DropdownOptions {
  items: { v: string; l: string; icon: string }[] | { v: string; l: string; g: string; html: string }[];
  value: string;
  label: string;
  tip: string;
  hint: string;
  cls: string;
  onChange: (v: string) => void;
  keepSel?: boolean;
  always?: boolean;
  filter?: string;
  onList?: (box: HTMLElement) => void;
  onOpen?: () => void;
  onHover?: (v: string) => void;
  onClose?: (chose: boolean) => void ;
  icon?: string;
  right?: boolean;
  keep?: HTMLElement;
}

export interface ApiState {
  el: HTMLButtonElement;
  value: string;
  items: ApiItems[] | MenusApiItems[];
  set: (v: any) => void;
  chose: boolean;
  toast?: (a0?: any) => void;
  cmd?: (a0?: string) => void;
  text?: (a0?: any, a1?: any) => any;
  photo?: (a0?: File, a1?: number, a2?: string) => any;
  title?: () => any;
  undo?: (a0?: string) => void;
  show?: (a0?: any) => void;
}

NotesApp.part(function (App) {
  "use strict";
  /* from the files before this one */
  var $ = App.$, $$ = App.$$, HL_COLORS = App.HL_COLORS, TEXT_COLORS = App.TEXT_COLORS, closestIn = App.closestIn, colorSel = App.colorSel, el = App.el,
      esc = App.esc, exec = App.exec, hideTip = App.hideTip, ic = App.ic, insertHTML = App.insertHTML, insertTable = App.insertTable, nodeEl = App.nodeEl,
      onEdit = App.onEdit, rangeIn = App.rangeIn, scroller = App.scroller, sel = App.sel;
  /* for the other files */
  App.Dropdown = Dropdown; App.closePops = closePops; App.isOpenFor = isOpenFor; App.linkPeek = linkPeek; App.menuAt = menuAt; App.openLink = openLink;
  App.popAt = popAt; App.rangeRect = rangeRect; App.swatchMenu = swatchMenu; App.tableMenu = tableMenu; App.toggleOff = toggleOff;

  App.pops = [];
  /* says whether its menu is open. A note's row in the list keeps its buttons as long as one of them has its menu open (acts-on) */
  function expanded(anchor: any, on: boolean) { if (!anchor || !anchor.setAttribute) return; anchor.setAttribute("aria-expanded", String(on)); var row = anchor.closest(".acts") && anchor.closest(".tr-note"); if (row) row.classList.toggle("acts-on", on); }
  function dropPop(p: HTMLDivElement) { if (p._sub) { p._sub.remove(); p._sub = null!; } p.remove(); if (p._onClose) { var f = p._onClose; p._onClose = null!; f(); } expanded(p._anchor, false); }
  function closePops(except?: HTMLDivElement) { App.pops = App.pops.filter(function (p) { if (p === except) return true; dropPop(p); return false; }); }
  /* a second click on the button that opened a menu closes it */
  function toggleOff(anchor: ToggleOffAnchor | EventTarget | DOMRect | null | undefined) {
    var p = App.pops.filter(function (x) { return x._anchor === anchor; })[0];
    if (!p) return false;
    dropPop(p); App.pops = App.pops.filter(function (x) { return x !== p && x._of !== p; });
    return true;
  }
  function isOpenFor(anchor: ToggleOffAnchor | EventTarget | DOMRect) { return App.pops.some(function (x) { return x._anchor === anchor; }); }
  /* clicking the button that opened a menu again closes it, everywhere (not only where the button asked for it) */
  var justShut: HTMLElement | null | undefined = null, justShutAt = 0;
  function popAt(anchor: any, node: HTMLDivElement, opt?: { right?: boolean; keep?: HTMLElement | null; focus?: boolean; up?: boolean; above?: boolean; cls?: string } | undefined) {
    opt = opt || {};
    var ev = window.event;
    if (anchor && anchor.nodeType === 1 && ev && /^(click|pointerup|mouseup)$/.test(ev.type) && ev.target && anchor.contains(ev.target as Node) &&
        (isOpenFor(anchor) || (justShut === anchor && Date.now() - justShutAt < 600))) {
      toggleOff(anchor); justShut = null;
      var dummy = el("div", "pop " + (opt.cls || "")); dummy.appendChild(node); return dummy;
    }
    closePops(opt.keep as HTMLDivElement);
    hideTip();
    var p = el("div", "pop " + (opt.cls || "")); p.appendChild(node);
    if (anchor && anchor.nodeType === 1) p._anchor = anchor;
    (anchor && anchor.closest && anchor.closest("dialog[open]") || document.body).appendChild(p); App.pops.push(p); /* a dialog covers the page, so its menus go inside it */
    var r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : anchor;
    var w = p.offsetWidth, h = p.offsetHeight, x = opt.right ? r.right - w : r.left, y = r.bottom + 6;
    if (opt.above || y + h > innerHeight - 8) y = Math.max(8, r.top - h - 6);
    x = Math.max(8, Math.min(x, innerWidth - w - 8));
    p.style.left = x + "px"; p.style.top = y + "px";
    expanded(anchor, true);
    return p;
  }
  /* items: [icon, name, what it does, keys, on or off]. A list in place of what it does is a menu beside this one; { caps: items } is a row of keycaps */
  function menuAt(anchor: any, items: MenuItem[], opt?: { focus?: boolean; right?: boolean; cls?: string; keep?: HTMLDivElement; above?: boolean }) {
    if (toggleOff(anchor)) return null;
    var m = menuOf(items), p = popAt(anchor, m, opt); m.addEventListener("keydown", function (e) { if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); toggleOff(anchor); if (anchor.focus) anchor.focus(); } });
    var f = m.querySelector(".mi"); if (f && opt && opt.focus) f.focus();
    return p;
  }
  /* the menu beside: on hover, a click or the right arrow. On a phone it folds out under its row */
  function subMenu(b: HTMLButtonElement, items: MenuItem[], m: HTMLDivElement) {
    var t = 0, p: HTMLDivElement = null!, shut = function () { clearTimeout(t); if (p && p.isConnected) { p.remove(); App.pops = App.pops.filter(function (x) { return x !== p; }); } p = null!; b.setAttribute("aria-expanded", "false"); if (m._side === shut) m._side = null; };
    var open = function (focus: boolean) {
      clearTimeout(t); if (p && p.isConnected) { if (focus) p.querySelector(".mi").focus(); return; } if (m._side) m._side();
      var s = menuOf(items), up = m.closest(".pop"); if (!up) return; b.setAttribute("aria-expanded", "true"); m._side = shut;
      if (innerWidth < 640) { p = el("div", "m-in"); p.appendChild(s); b.after(p); return; }
      p = el("div", "pop pop-by"); p.appendChild(s); p._anchor = b; p._of = up; up._sub = p; up.parentNode!.appendChild(p); App.pops.push(p);
      var r = b.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight, x = r.right + 5; if (x + w > innerWidth - 8) x = Math.max(8, r.left - w - 5); p.style.left = x + "px"; p.style.top = Math.max(8, Math.min(r.top - 5, innerHeight - h - 8)) + "px";
      p.addEventListener("pointerenter", function () { clearTimeout(m._go); }); s.addEventListener("keydown", function (e) { if (e.key !== "ArrowLeft" && e.key !== "Escape") return; e.preventDefault(); e.stopPropagation(); shut(); b.focus(); });
      if (focus) s.querySelector(".mi").focus();
    };
    b.setAttribute("aria-haspopup", "menu"); b.setAttribute("aria-expanded", "false"); b._open = open;
    b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && innerWidth >= 640) { clearTimeout(m._go); t = setTimeout(open, m._side ? 160 : 70); } }); b.addEventListener("pointerleave", function () { clearTimeout(t); });
    b.addEventListener("click", function (e) { if (p && p.isConnected && innerWidth < 640) shut(); else open(!e.detail); });
  }
  function menuOf(items: MenuItem[]) {
    var m = el("div", "menu"); m.setAttribute("role", "menu");
    /* leaving a row that has a menu beside it, on the way to that menu: it waits a moment */
    m.addEventListener("pointerover", function (e) { var b = (e.target as HTMLElement).closest(".mi"); clearTimeout(m._go); if (m._side && b && b.getAttribute("aria-expanded") !== "true") m._go = setTimeout(function () { if (m._side) m._side(); }, 240); });
    items.forEach(function (it: any) {
      if (it && it.caps) { var kr = el("div", "m-keys"); it.caps.forEach(function (k: any[]) { var kb = el("button", "mi keycap " + (k[3] || ""), (k[0].charAt(0) === "<" ? k[0] : ic(k[0])) + "<span>" + esc(k[1]) + "</span>"); kb.type = "button"; kb.setAttribute("role", "menuitem"); kb.addEventListener("mousedown", function (e) { e.preventDefault(); }); kb.addEventListener("click", function () { closePops(); k[2](); }); kr.appendChild(kb); }); m.appendChild(kr); return; }
      if (!it) { m.appendChild(el("div", "msep")); return; }
      if (typeof it === "string") { m.appendChild(el("div", "mh", esc(it))); return; }
      if (it.colors) { /* a row of colours */
        var row = el("div", "msw"); row.setAttribute("role", "group"); row.setAttribute("aria-label", "Colour"); it.colors.forEach(function (c: any[]) { var s = el("button", "mi"); s.type = "button"; s.style.setProperty("--c", c[0]); s.setAttribute("role", "menuitemradio"); s.setAttribute("aria-label", c[1]); s.setAttribute("aria-checked", String(c[0] === it.now)); s.addEventListener("click", function () { closePops(); it.pick(c[0]); }); row.appendChild(s); }); m.appendChild(row); return;
      }
      var tog = typeof it[4] === "boolean";
      var b = el("button", "mi" + (tog ? " mi-tog" : ""), (it[0] ? ic(it[0]) : "") + "<span>" + esc(it[1]) + "</span>" + (it[5] || "") + (it[3] ? '<span class="k">' + esc(it[3]) + "</span>" : "") + (tog ? '<span class="sw" aria-hidden="true"></span>' : "") + (Array.isArray(it[2]) ? ic("chev", ' class="m-to"') : ""));
      b.type = "button"; b.setAttribute("role", tog ? "menuitemcheckbox" : "menuitem");
      if (tog) b.setAttribute("aria-checked", it[4] ? "true" : "false");
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });
      if (Array.isArray(it[2])) { subMenu(b, it[2], m); m.appendChild(b); return; }
      b.addEventListener("click", function () { if (tog) { var v = it[2](); b.setAttribute("aria-checked", v ? "true" : "false"); return; } closePops(); it[2](); });
      m.appendChild(b);
    });
    m.addEventListener("keydown", function (e) {
      var here = document.activeElement as HTMLElement; if (e.key === "ArrowRight" && here._open) { e.preventDefault(); e.stopPropagation(); return here._open(true); }
      var its = $$(".mi", m), i = its.indexOf(document.activeElement as HTMLElement);
      if (/^Arrow/.test(e.key)) { e.preventDefault(); its[(i + (/Down|Right/.test(e.key) ? 1 : -1) + its.length) % its.length].focus(); }
    });
    return m;
  }
  /* ================================================================ dropdown: the app's own select
     o: { items: [{ v, l, g (group), c (colour dot), icon, hint, k (shortcut), html, short, img, cls, run() (does something instead of being chosen) }], value, onChange(v),
          label, tip, hint, cls, keepSel (keep the editor's selection, for the toolbar), right, keep } */
  function Dropdown(o: DropdownOptions) {
    var b = el("button", "dd " + (o.cls || "")); b.type = "button";
    b.setAttribute("aria-haspopup", "listbox"); b.setAttribute("aria-expanded", "false");
    if (o.tip) b.setAttribute("data-tip", o.tip);
    if (o.hint) b.setAttribute("data-hint", o.hint);
    var api = { el: b, value: o.value, items: o.items } as ApiState, saved: Range | null = null, nav: ((e: KeyboardEvent) => void) = null!;
    var find = function (v: string) { for (var i = 0; i < api.items.length; i++) if (api.items[i].v === v) return api.items[i]; return null; };
    function paint() {
      var it = find(api.value);
      b.innerHTML = (it && it.c ? '<i class="dd-dot" style="background:' + it.c + '"></i>' : "") + (o.icon ? ic(o.icon, ' class="dd-ic"') : it && it.icon ? ic(it.icon, ' class="dd-ic"') : "") +
        '<span class="dd-l">' + esc(it ? (it.short || it.l) : "") + "</span>" + ic("down", ' class="dd-car"');
      b.setAttribute("aria-label", o.label + ": " + (it ? it.l : "none"));
    }
    api.set = function (v: string) { if (api.value !== v) { api.value = v; paint(); } };
    function choose(v: string) {
      api.chose = true;
      toggleOff(b);
      if (saved) { (App.ed as HTMLElement).focus({ preventScroll: true }); sel()!.removeAllRanges(); sel()!.addRange(saved); saved = null; }
      var pick = find(v); if (pick && pick.run) return pick.run();
      var changed = v !== api.value; api.value = v; paint();
      if (changed || o.always) o.onChange(v);
      if (!o.keepSel) b.focus();
    }
    function open(kb: boolean) {
      if (toggleOff(b)) return;
      saved = o.keepSel && rangeIn() ? rangeIn()!.cloneRange() : null;
      api.chose = false; if (o.onOpen) o.onOpen();
      var list = el("div", "menu dd-list"), opts: HTMLButtonElement[] = [], g: any = null; list.setAttribute("role", "listbox"); list.setAttribute("aria-label", o.label);
      api.items.forEach(function (it) {
        if (it.g != null && it.g !== g) { g = it.g; if (g) list.appendChild(el("div", "mh", esc(g))); }
        var on = it.v === api.value;
        var x = el("button", "mi dd-opt" + (on ? " on" : "") + (it.cls ? " " + it.cls : ""), (it.img ? '<img src="' + it.img + '" alt="">' : "") + (it.c ? '<i class="dd-dot" style="background:' + it.c + '"></i>' : "") + (it.icon ? ic(it.icon) : "") +
          '<span class="dd-ol">' + (it.html || esc(it.l)) + (it.hint ? "<small>" + esc(it.hint) + "</small>" : "") + "</span>" + (it.k ? '<span class="k">' + esc(it.k) + "</span>" : "") + '<span class="dd-ck">' + ic("tick") + "</span>");
        x.type = "button"; x.tabIndex = -1; x.setAttribute("role", "option"); x.setAttribute("aria-selected", on ? "true" : "false");
        x.addEventListener("mousedown", function (e) { e.preventDefault(); });
        x.addEventListener("click", function () { choose(it.v); });
        x.addEventListener("mousemove", function () { act(opts.indexOf(x), false); });
        opts.push(x); list.appendChild(x);
      });
      if (o.filter) { /* a search box on top of a long list */
        var fq = el("input", "dd-q ta-plain"); fq.type = "search"; fq.placeholder = o.filter; fq.setAttribute("aria-label", o.filter); fq.autocomplete = "off"; list.insertBefore(fq, list.firstChild);
        fq.addEventListener("input", function () {
          var q = fq.value.trim().toLowerCase(), first = -1; opts.forEach(function (x, j) { var it = api.items[j], hit = (it.l + " " + (it.g || "")).toLowerCase().indexOf(q) >= 0; x.hidden = !hit; if (hit && first < 0) first = j; });
          $$(".mh", list).forEach(function (h) { var n: HTMLElement | null = h.nextElementSibling as HTMLElement, any = false; while (n && !n.classList.contains("mh")) { if (!n.hidden) any = true; n = n.nextElementSibling as HTMLElement; } h.hidden = !any; });
          if (first >= 0) act(first, "init");
        });
      }
      var p = popAt(b, list, { right: o.right, keep: o.keep }); p.dataset.dd = String(1); if (o.onList) o.onList(list);
      p._onClose = function () { if (o.onClose) o.onClose(api.chose); };
      list.style.minWidth = b.offsetWidth + "px";
      if (o.right) { var rr = b.getBoundingClientRect(); p.style.left = Math.max(8, rr.right - p.offsetWidth) + "px"; }
      var idx = 0;
      function act(i: number, focus?: string | boolean | undefined) { idx = (i + opts.length) % opts.length; if (o.onHover && focus !== "init") o.onHover(api.items[idx].v); opts.forEach(function (x, j) { x.classList.toggle("act", j === idx); }); if (focus !== false) { opts[idx].scrollIntoView({ block: "nearest" }); if (kb && !(o.filter && document.activeElement === fq)) opts[idx].focus({ preventScroll: true }); } }
      act(Math.max(0, api.items.indexOf(find(api.value) as any)), "init");
      var typed = "", typedT: NodeJS.Timeout | number = 0;
      nav = function (e) {
        var k = e.key, inQ = (e.target as HTMLElement).classList && (e.target as HTMLElement).classList.contains("dd-q"), go = function (d: number) { var n = idx; do { n = (n + d + opts.length) % opts.length; } while (opts[n].hidden && n !== idx); act(n, inQ ? "init" : undefined); };
        if (inQ && k !== "ArrowDown" && k !== "ArrowUp" && k !== "Enter" && k !== "Escape" && k !== "Tab") { e.stopPropagation(); return; }
        if (k === "ArrowDown") { e.preventDefault(); go(1); }
        else if (k === "ArrowUp") { e.preventDefault(); go(-1); }
        else if (k === "Home") { e.preventDefault(); act(0); }
        else if (k === "End") { e.preventDefault(); act(opts.length - 1); }
        else if (k === "Enter" || k === " ") { e.preventDefault(); choose(api.items[idx].v); }
        else if (k === "Escape" || k === "Tab") { e.preventDefault(); toggleOff(b); if (!o.keepSel) b.focus(); else if (saved) { (App.ed as HTMLElement).focus({ preventScroll: true }); sel()!.removeAllRanges(); sel()!.addRange(saved); } }
        else if (k.length === 1 && /\S/.test(k)) {
          clearTimeout(typedT); typed += k.toLowerCase(); typedT = setTimeout(function () { typed = ""; }, 700);
          for (var n = 1; n <= opts.length; n++) { var j = (idx + (typed.length > 1 ? 0 : n)) % opts.length; if (api.items[j].l.toLowerCase().indexOf(typed) === 0) { act(j); break; } }
        } else return;
        e.stopPropagation();
      };
      list.addEventListener("keydown", nav);
    }
    b.addEventListener("mousedown", function (e) { if (o.keepSel) e.preventDefault(); });
    b.addEventListener("click", function (e) { open(e.detail === 0); });
    b.addEventListener("keydown", function (e) {
      if (isOpenFor(b) && nav) return nav(e);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); open(true); }
    });
    paint();
    return api;
  }
  function swatchMenu(anchor: { getBoundingClientRect: () => any } | HTMLButtonElement, kind: string, keepPop?: HTMLDivElement | null) {
    if (toggleOff(anchor)) return;
    var list = kind === "color" ? TEXT_COLORS : HL_COLORS, g = el("div", "sw-grid");
    var saved = rangeIn() && rangeIn()!.cloneRange();
    list.forEach(function (c) {
      var b = el("button", "sw-b"); b.type = "button"; b.title = c[1]; b.setAttribute("aria-label", c[1]);
      if (kind === "color") { b.style.color = c[0] || "var(--ink)"; b.textContent = "A"; }
      else { b.style.background = c[0] || "var(--bg)"; if (!c[0]) b.textContent = "∅"; }
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });
      b.addEventListener("click", function () {
        closePops(); if (saved) { sel()!.removeAllRanges(); sel()!.addRange(saved); }
        colorSel(kind === "color" ? "color" : "bg", c[0]);
        if (kind === "hl" && c[0]) { var s = $("#sw-hl"); if (s) s.style.background = c[0]; }
      });
      g.appendChild(b);
    });
    popAt(anchor, g, { keep: keepPop });
  }
  function tableMenu(anchor: { getBoundingClientRect: () => any }) {
    if (toggleOff(anchor)) return;
    var wrap = el("div", ""), grid = el("div", ""), lab = el("div", "mh", "Insert table");
    grid.style.cssText = "display:grid;grid-template-columns:repeat(8,18px);gap:3px;padding:6px 10px 10px";
    var cells: { el: HTMLButtonElement; r: number; c: number }[] = [];
    for (var r = 1; r <= 6; r++) for (var c = 1; c <= 8; c++) (function (r, c) {
      var d = el("button", ""); d.type = "button"; d.style.cssText = "width:18px;height:18px;border:1px solid var(--nb);border-radius:3px;background:var(--bg);cursor:pointer;padding:0";
      d.setAttribute("aria-label", r + " by " + c);
      d.addEventListener("mouseenter", function () { lab.textContent = r + " × " + c; cells.forEach(function (x) { x.el.style.background = x.r <= r && x.c <= c ? "color-mix(in srgb,var(--acc) 45%,var(--bg))" : "var(--bg)"; }); });
      d.addEventListener("mousedown", function (e) { e.preventDefault(); });
      d.addEventListener("click", function () { closePops(); insertTable(r, c); });
      cells.push({ el: d, r: r, c: c }); grid.appendChild(d);
    })(r, c);
    wrap.appendChild(lab); wrap.appendChild(grid);
    popAt(anchor, wrap);
  }
  document.addEventListener("mousedown", function (e) {
    if (!App.pops.length || (e.target as HTMLElement).closest(".pop")) return;
    var own = App.pops.filter(function (p) { return p._anchor && p._anchor.contains && p._anchor.contains(e.target as Node); })[0];
    if (own) { justShut = own._anchor; justShutAt = Date.now(); }
    if (!(e.target as HTMLElement).closest("[aria-haspopup]")) closePops();
  });
  window.addEventListener("resize", function () { closePops(); });
  scroller.addEventListener("scroll", function () { App.pops.forEach(function (p) { if (p.dataset.float) p.remove(); }); App.pops = App.pops.filter(function (p) { return p.isConnected; }); App.hideBubble(); if (App.slash && App.slash.node.isConnected) App.slashPaint(); });

  /* ================================================================ links */
  function openLink(anchorRect?: any) {
    var r = rangeIn(); if (!r) return;
    var saved = r.cloneRange(), a = closestIn("a", r.startContainer);
    var box = el("div", "linkp"), inp = el("input"); inp.type = "url"; inp.placeholder = "Paste or type a link"; inp.value = (a ? a.getAttribute("href") : "")!;
    var ok = el("button", "btn primary", "Apply"); ok.type = "button";
    box.appendChild(inp); box.appendChild(ok);
    if (a) { var rm = el("button", "btn", "Remove"); rm.type = "button"; box.appendChild(rm); rm.addEventListener("click", function () { closePops(); sel()!.removeAllRanges(); var rr = document.createRange(); rr.selectNodeContents(a!); sel()!.addRange(rr); exec("unlink"); }); }
    var apply = function () {
      var u = inp.value.trim(); closePops(); (App.ed as HTMLElement).focus({ preventScroll: true }); sel()!.removeAllRanges(); sel()!.addRange(saved);
      if (!u) return;
      if (!/^(https?:|mailto:|#)/i.test(u)) u = (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u) ? "mailto:" : "https://") + u;
      if (a) { a.setAttribute("href", u); onEdit(); return; }
      if (saved.collapsed) insertHTML('<a href="' + esc(u) + '">' + esc(u.replace(/^mailto:/, "")) + "</a>"); else exec("createLink", u);
    };
    ok.addEventListener("click", apply);
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); apply(); } if (e.key === "Escape") { closePops(); (App.ed as HTMLElement).focus({ preventScroll: true }); sel()!.removeAllRanges(); sel()!.addRange(saved); } });
    var rect = anchorRect || rangeRect(saved);
    var p = popAt(rect, box); p.dataset.float = String(1);
    setTimeout(function () { inp.focus(); inp.select(); }, 0);
  }
  function rangeRect(r: Range) {
    var rs = r.getClientRects(); if (rs.length) return rs[rs.length - 1];
    var b = r.getBoundingClientRect(); if (b.width || b.height) return b;
    var e = nodeEl(r.startContainer) as HTMLElement; return e ? e.getBoundingClientRect() : (App.ed as HTMLElement).getBoundingClientRect();
  }
  function linkPeek(a: HTMLElement) {
    var box = el("div", "linkp"), href = a.getAttribute("href");
    box.innerHTML = '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(href) + " ↗</a>";
    var e = el("button", "tb-b", "Edit"), rm = el("button", "tb-b", "Remove"); e.type = rm.type = "button";
    e.addEventListener("click", function () { closePops(); openLink(); });
    rm.addEventListener("click", function () { closePops(); var rr = document.createRange(); rr.selectNodeContents(a); sel()!.removeAllRanges(); sel()!.addRange(rr); exec("unlink"); });
    box.appendChild(e); box.appendChild(rm);
    var p = popAt(a, box); p.dataset.float = String(1);
  }
});

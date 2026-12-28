/* The app's dropdown: <hub-select><option value="a" selected>A</option>…</hub-select>, used the way a <select> is: value, selectedIndex, options, disabled, name (in forms),
   <optgroup>, and the events "input" and "change". What it looks like closed is up to the page's own styles for hub-select; the list is the same everywhere, light or dark.
   The list is on top of everything (popover), so no box cuts it off. Keys: arrows, Home, End, Enter, Esc, or the first letters of what is wanted.
   HubSelect.wear(doc) gives the plain <select>s of a page the same list: for the demos inside lessons, which are written by others. */
(function () {
  "use strict";
  if (window.HubSelect || !window.customElements) return;
  var CSS = ".l{position:fixed;inset:auto;margin:0;box-sizing:border-box;padding:5px;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--nb,var(--line,rgba(128,128,128,.4)));border-radius:12px;background:var(--pop-bg,var(--bg,#fff));color:var(--ink,#111);box-shadow:0 14px 40px rgba(0,0,0,.32);font:500 14px/1.3 var(--f-body,Inter,system-ui,sans-serif);letter-spacing:normal;text-transform:none;text-align:left;scrollbar-width:thin;animation:in .12s ease-out}.l:not(:popover-open):not(.old){display:none}.l.old{z-index:2147483000}" +
    "@keyframes in{from{opacity:0;transform:translateY(-4px)}}.g{padding:9px 10px 4px;font-size:12px;font-weight:700;color:var(--muted,var(--mut,#777))}.o{display:flex;align-items:center;gap:10px;min-height:34px;padding:5px 10px;border-radius:8px;outline:0;cursor:var(--cur-p,pointer);overflow-wrap:anywhere;user-select:none;-webkit-user-select:none}.o span{flex:1;min-width:0}.o svg{flex:none;width:15px;height:15px;visibility:hidden}.o[aria-selected=true]{font-weight:700}.o[aria-selected=true] svg{visibility:visible}.o:focus{background:color-mix(in srgb,var(--ink,#111) 11%,transparent)}.o[aria-disabled=true]{opacity:.45;cursor:default}@media (pointer:coarse){.o{min-height:44px;font-size:16px}}@media (prefers-reduced-motion:reduce){.l{animation:none}}";
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7"/></svg>'.replace(/\.500/g, ".5");
  var now: { box: any; close: (back?: boolean) => void; } = null!, N = 0;

  /* the list under (or over) a box. o: { box, root where it goes, options, at the one that is chosen, pick(option) } */
  function open(o: any) {
    shut(); var l = document.createElement("div"), rows: any[] = [], was = "", wait: NodeJS.Timeout | number = 0, touch = 0, group: HTMLElement | null = null; l.className = "l"; l.setAttribute("role", "listbox"); if (o.label) l.setAttribute("aria-label", o.label);
    o.options.forEach(function (x: HTMLElement) {
      if (x.hidden) return; var g = x.parentNode as HTMLElement; if (g !== group && g.tagName === "OPTGROUP") { var h = document.createElement("div"); h.className = "g"; h.textContent = (g as HTMLOptionElement).label || g.getAttribute("label"); l.appendChild(h); } group = g;
      var r: any = document.createElement("div"); r.className = "o"; r.tabIndex = -1; r.id = "hs" + ++N; r.setAttribute("role", "option"); r.setAttribute("aria-selected", x === o.at); if ((x as HTMLInputElement).disabled || (g as HTMLInputElement).disabled) r.setAttribute("aria-disabled", "true"); var s = document.createElement("span"); s.textContent = x.textContent.trim() || "\u00a0"; r.append(s); r.insertAdjacentHTML("beforeend", TICK); r.opt = x; rows.push(r); l.appendChild(r);
    });
    o.root.appendChild(l); var pop = typeof l.showPopover === "function"; if (pop) { l.popover = "manual"; l.showPopover(); } else l.classList.add("old");
    var me = now = { box: o.box, close: close };
    function place() {
      var b = (o.box as HTMLElement).getBoundingClientRect(), W = document.documentElement.clientWidth, H = innerHeight, low = H - b.bottom - 12, up = b.top - 12; l.style.minWidth = Math.min(b.width, W - 16) + "px"; l.style.maxWidth = Math.min(W - 16, Math.max(b.width, 340)) + "px"; l.style.maxHeight = "340px";
      var h = l.offsetHeight, over = h > low && up > low; h = Math.min(h, Math.max(90, over ? up : low)); l.style.maxHeight = h + "px"; l.style.top = Math.max(8, over ? b.top - 5 - h : b.bottom + 5) + "px"; l.style.left = Math.max(8, Math.min(W - 8 - l.offsetWidth, b.left)) + "px";
    }
    function to(r: HTMLDivElement) { if (!r) return; r.focus({ preventScroll: true }); var a = r.offsetTop, h = r.offsetHeight; if (a < l.scrollTop + 5) l.scrollTop = a - 5; else if (a + h > l.scrollTop + l.clientHeight - 5) l.scrollTop = a + h - l.clientHeight + 5; }
    var able = rows.filter(function (r) { return !r.hasAttribute("aria-disabled"); }), at = function () { return able.indexOf((l.getRootNode() as any).activeElement); };
    function close(back?: boolean) { if (now !== me) return; now = null!; clearTimeout(wait); document.removeEventListener("pointerdown", out, true); removeEventListener("scroll", moved, true); removeEventListener("resize", away); removeEventListener("blur", away); l.remove(); if (back !== false) (o.box as HTMLElement).focus({ preventScroll: true }); if (o.done) o.done(); }
    function out(e: PointerEvent) { var p = e.composedPath(); if (p.indexOf(l) >= 0) return; if (p.indexOf(o.box) >= 0) touch = Date.now(); close(false); if (touch) o.box.hubShut = touch; }
    function moved(e: Event) { if (e.composedPath().indexOf(l) >= 0) return; var b = (o.box as HTMLElement).getBoundingClientRect(); if (Math.abs(b.top - o.y) + Math.abs(b.left - o.x) > 40) return close(); place(); } /* a page can still be gliding when the click comes: follow it a little, close on a real scroll */
    function away() { close(false); }
    function pick(r: any) { if (!r || r.hasAttribute("aria-disabled")) return; var x = r.opt; close(); o.pick(x); }
    l.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); pick((e.target as HTMLElement).closest(".o")); }); l.addEventListener("pointerdown", function (e) { e.stopPropagation(); }); l.addEventListener("mousedown", function (e) { e.stopPropagation(); e.preventDefault(); });
    l.addEventListener("pointermove", function (e) { var r = (e.target as HTMLElement).closest(".o"); if (r && e.pointerType === "mouse" && (e.movementX || e.movementY) && able.indexOf(r as HTMLDivElement) >= 0 && able[at()] !== r) r.focus({ preventScroll: true }); });
    l.addEventListener("keydown", function (e) {
      e.stopPropagation(); var k = e.key, i = at(); if (k === "Tab") return close(); if (e.metaKey || e.ctrlKey) return;
      if (k === "ArrowDown") to(able[Math.min(able.length - 1, i + 1)]); else if (k === "ArrowUp") to(able[Math.max(0, i - 1)]); else if (k === "Home" || k === "PageUp") to(able[0]); else if (k === "End" || k === "PageDown") to(able[able.length - 1]); else if (k === "Escape") close(); else if (k === "Enter" || k === " " && !was) pick(able[i]); else if (k.length === 1) find(k); else return; e.preventDefault();
    });
    function find(k: string) { k = k.toLowerCase(); was = was === k ? k : was + k; clearTimeout(wait); wait = setTimeout(function () { was = ""; }, 700); var i = Math.max(0, at()), L = able.slice(was.length > 1 ? i : i + 1).concat(able.slice(0, i + 1)); to(L.filter(function (r) { return r.textContent.trim().toLowerCase().indexOf(was) === 0; })[0]); }
    var at0 = (o.box as HTMLElement).getBoundingClientRect(); o.x = at0.left; o.y = at0.top;
    place(); document.addEventListener("pointerdown", out, true); addEventListener("scroll", moved, true); addEventListener("resize", away); addEventListener("blur", away);
    to(rows.filter(function (r) { return r.opt === o.at; })[0] || able[0]); if (o.key) find(o.key); return l;
  }
  function shut() { if (now) now.close(false); }
  /* a click on the box of the list that is open closes it, and doesn't open it once more */
  function again(box: any) { var t = box.hubShut; box.hubShut = 0; return t && Date.now() - t < 700; }
  function opens(e: KeyboardEvent) { if (e.metaKey || e.ctrlKey) return ""; return /^(Enter|ArrowDown|ArrowUp|F4| )$/.test(e.key) ? "open" : e.key.length === 1 && !e.altKey ? e.key : ""; }

  class HubSelect extends HTMLElement {
  declare _in: ElementInternals | null;
  declare _v: HTMLElement;
  declare _z: HTMLElement;
  declare _eye: MutationObserver;
  declare _o: { value: string } | HTMLElement;
 
    static get formAssociated() { return true; }
    static get observedAttributes() { return ["disabled"]; }
    constructor() {
      super(); var me = this, s = this.attachShadow({ mode: "open" }); this._in = this.attachInternals ? this.attachInternals() : null;
      s.innerHTML = "<style>:host{display:inline-flex;align-items:center;gap:8px;box-sizing:border-box;min-width:0;max-width:100%;min-height:36px;padding:0 10px 0 12px;border:1px solid var(--nb,var(--line,rgba(128,128,128,.4)));border-radius:10px;background:var(--bg,transparent);color:inherit;font:600 14px/1.25 var(--f-body,Inter,system-ui,sans-serif);text-align:left;white-space:nowrap;vertical-align:middle;cursor:var(--cur-p,pointer);user-select:none;-webkit-user-select:none}:host([hidden]){display:none!important}:host([aria-disabled=true]){opacity:.55;cursor:default}.w{flex:1;min-width:0;display:grid;grid-template-columns:minmax(0,1fr)}.v{overflow:hidden;text-overflow:ellipsis}.z{height:0;overflow:hidden;visibility:hidden;white-space:pre}.a{flex:none;width:14px;height:14px;opacity:.65;transition:transform .15s}:host([open]) .a{transform:rotate(180deg)}@media (prefers-reduced-motion:reduce){.a{transition:none}}" + CSS + '</style><span class="w"><span class="v" part="value"></span><span class="z" aria-hidden="true"></span></span><svg class="a" part="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
      this._v = s.querySelector(".v"); this._z = s.querySelector(".z"); /* as wide as the longest choice */ this._eye = new MutationObserver(function () { me._paint(); });
      this.addEventListener("click", function (e) { if ((e.composedPath()[0] as HTMLElement).closest && (e.composedPath()[0] as HTMLElement).closest(".l")) return; if (now && now.box === me) return shut(); if (!again(me)) me.open(); });
      this.addEventListener("keydown", function (e) { if (now && now.box === me || me.disabled) return; var k = opens(e); if (!k) return; e.preventDefault(); e.stopPropagation(); me.open(k === "open" ? "" : k); });
    }
    connectedCallback() {
      if (!this.hasAttribute("tabindex") && !this.disabled) this.tabIndex = 0; if (!this.hasAttribute("role")) this.setAttribute("role", "combobox"); this.setAttribute("aria-haspopup", "listbox"); this.setAttribute("aria-expanded", "false");
      if (Object.prototype.hasOwnProperty.call(this, "value")) { var v = this.value; delete ((this) as any).value; this.value = v; } /* it was set before this file was here */
      this._eye.observe(this, { childList: true, subtree: true, characterData: true }); this._paint();
    }
    disconnectedCallback() { this._eye.disconnect(); if (now && now.box === this) shut(); }
    attributeChangedCallback() { var d = this.disabled; if (d) { this.setAttribute("aria-disabled", "true"); this.removeAttribute("tabindex"); if (now && now.box === this) shut(); } else { this.removeAttribute("aria-disabled"); this.tabIndex = 0; } }
    get options() { return ([] as HTMLElement[]).slice.call(this.querySelectorAll("option")); }
    get _at() { var L = this.options, o = this._o; if (o === null) return null; if (o && L.indexOf(o as HTMLElement) >= 0) return o; return L.filter(function (x) { return (x as HTMLOptionElement).selected; }).pop() || L[0] || null; }
    get value() { var o = this._at as HTMLInputElement; return o ? o.value : ""; }
    set value(v) { v = String(v); this._o = this.options.filter(function (o) { return (o as HTMLInputElement).value === v; })[0] || null; this._paint(); }
    get selectedIndex() { return this.options.indexOf(this._at as HTMLElement); }
    set selectedIndex(i) { this._o = this.options[i] || null; this._paint(); }
    get disabled() { return this.hasAttribute("disabled"); }
    set disabled(v) { this.toggleAttribute("disabled", !!v); }
    get name() { return this.getAttribute("name") || ""; }
    get type() { return "select-one"; }
    get form() { return this._in ? this._in.form : this.closest("form"); }
    _paint() { var o = this._at as HTMLInputElement, t = o ? o.textContent.trim() : ""; if (this._v.textContent !== t) this._v.textContent = t; if (this._in && this._in.setFormValue) this._in.setFormValue(o ? o.value : null); this.setAttribute("aria-valuetext", t);
      var L = this.options, z = L.length < 80 ? L.map(function (x) { return x.textContent.trim(); }).join("\n") : ""; if (this._z.textContent !== z) this._z.textContent = z; }
    open(key?: string) {
      var me = this; if (this.disabled) return; this.setAttribute("open", ""); this.setAttribute("aria-expanded", "true");
      open({ box: this, root: this.shadowRoot, options: this.options, at: this._at as HTMLElement, key: key, label: this.getAttribute("aria-label"), done: function () { me.removeAttribute("open"); me.setAttribute("aria-expanded", "false"); }, pick: function (o: any) { if (o === me._at) return; me._o = o; me._paint(); ["input", "change"].forEach(function (n) { me.dispatchEvent(new Event(n, { bubbles: true })); }); } });
    }
  }
  customElements.define("hub-select", HubSelect as CustomElementConstructor);

  function wear(doc: Document) {
    var host: HTMLDivElement = null!, root: ShadowRoot;
    function show(s: HTMLInputElement | null, key?: string) {
      if (!host) { host = doc.createElement("div"); root = host.attachShadow({ mode: "open" }); var c = doc.createElement("style"); c.textContent = CSS; root.appendChild(c); } if (!host.isConnected) doc.body.appendChild(host);
      open({ box: s, root: root, options: ([] as HTMLOptionElement[]).slice.call((s as unknown as HTMLSelectElement).options), at: (s as unknown as HTMLSelectElement).options[(s as unknown as HTMLSelectElement).selectedIndex], key: key, label: s!.getAttribute("aria-label"), pick: function (o: any) { if (s!.value === o.value && (s as unknown as HTMLSelectElement).options[(s as unknown as HTMLSelectElement).selectedIndex] === o) return; (s as unknown as HTMLSelectElement).selectedIndex = ([] as HTMLOptionElement[]).indexOf.call((s as unknown as HTMLSelectElement).options, o as HTMLOptionElement); ["input", "change"].forEach(function (n) { s!.dispatchEvent(new Event(n, { bubbles: true })); }); } });
    }
    var plain = function (e: MouseEvent | KeyboardEvent) { var s = e.target as HTMLInputElement; return s && s.tagName === "SELECT" && !s.multiple && !(s.size > 1) && !s.disabled ? s : null; };
    doc.addEventListener("mousedown", function (e) { var s = plain(e); if (!s || e.button) return; e.preventDefault(); if (!again(s)) show(s as HTMLInputElement); });
    doc.addEventListener("keydown", function (e) { var s = plain(e), k = s && opens(e); if (!k) return; e.preventDefault(); e.stopPropagation(); show(s as HTMLInputElement, k === "open" ? "" : k); }, true);
  }
  window.HubSelect = { wear: wear };
})();

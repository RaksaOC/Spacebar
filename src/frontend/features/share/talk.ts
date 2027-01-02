

export interface OneCard {
  quote: string;
  done: boolean;
  re: string ;
  name?: string | number;
  created?: string | number | Date;
  id?: string;
  tick?: any;
  drop?: any;
  text?: string | number;
}

export interface PState {
  send: string;
  x: string;
  reply: string;
  done: string;
  open: string;
  trash: string;
  user: string;
}
export interface OState {
  at: string;
  ed: () => Node;
  cells: { now: () => any; go: (q: string) => void };
  toast: (msg: string, action?: string | boolean | undefined, fn?: () => void) => { set: (x: string) => void; done: (x?: string) => void; } | void;
  btn: HTMLElement;
  signin: () => void;
}

(function () {
  "use strict";
  var P: any = { send: '<path d="M5 12l14-7-5 15-3-6z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', reply: '<path d="M9 7l-5 5 5 5M4 12h10a6 6 0 0 1 6 6"/>', done: '<path d="M5 12.500l4.500 4.500L19 7"/>', open: '<path d="M4 9a8.500 8.500 0 1 1 0 6M4 4v5h5"/>', trash: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-9 16-9 16 0"/>' };
  var O: OState = null!, L: { quote: string; done: any; re: string ; created?: number; id?: string }[] = [], box: HTMLElement = null!, quote = "", re = "", out = false, CH = window.CSS && CSS.highlights && window.Highlight;
  function svg(k: string) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[k] + "</svg>"; }
  function el<K extends keyof HTMLElementTagNameMap>(t: K, c?: string | null | false, x?: string | number | null) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x as string; return e; }
  function btn(k: string, label: string, fn: () => void) { var b = el("button", "hct-b"); b.type = "button"; b.innerHTML = svg(k); b.setAttribute("aria-label", label); b.setAttribute("data-tip", label); b.addEventListener("click", fn); return b; }
  function ago(t: any) { var m = Math.round((Date.now() - t) / 6e4); return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" }); }
  function call(method: string, more?: string, body?: { id?: any; done?: boolean; text?: string; re?: string; quote?: string } | undefined) {
    var o = O; return fetch("/api/share/talk?" + o.at + (more || ""), { method: method, credentials: "same-origin", cache: "no-store", headers: body ? { "content-type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined }).then(function (r) {
      if (O !== o) return false; if (r.status === 401) { out = true; L = []; paint(); return false; } if (!r.ok) throw new Error(String(r.status)); return r.json().then(function (j) { if (O !== o) return false; out = !!j.out; L = j.talk; paint(); return true; });
    });
  }
  function act(method: string, more: string, body?: { id?: any; done?: boolean; text?: string; re?: string; quote?: string }) { return call(method, more, body).catch(function () { if (O) O.toast("That didn\u2019t work. Try again in a moment."); return false; }); }
  function flat(ed: HTMLElement) { var w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT), n, s = "", at = []; while ((n = w.nextNode())) for (var i = 0; i < n.nodeValue!.length; i++) if (!/[\s\u200b]/.test(n.nodeValue![i])) { s += n.nodeValue![i]; at.push([n, i]); } return { s: s, at: at }; }
  function find(q: string, T: { s: string; at: any[][] }) { q = q.replace(/[\s\u200b]+/g, ""); var i = q ? T.s.indexOf(q) : -1; if (i < 0) return null; var r = document.createRange(), a = T.at[i], z = T.at[i + q.length - 1]; r.setStart(a[0], a[1]); r.setEnd(z[0] as Node, (z[1]) + 1); return r; }
  function light() { if (!CH || (O && O.cells)) return; CSS.highlights.delete("talk"); if (!box || !O) return; var T = flat(O.ed() as HTMLElement), H = new Highlight(); L.forEach(function (c) { var r = c.quote && !c.done && find(c.quote, T); if (r) H.add(r); }); CSS.highlights.set("talk", H); }
  function jump(q: string) { if (O.cells) return O.cells.go(q); var r = find(q, flat(O.ed() as HTMLElement)); if (!r) return; var e = r.startContainer.parentElement, f = e!.closest("[data-shut]"); if (f) f.removeAttribute("data-shut"); e!.scrollIntoView({ block: "center", behavior: "smooth" }); }
  function one(c: OneCard, top: boolean) {
    var d = el("div", "hct-c"), h = el("div", "hct-h"), who = el("b", "", c.name); h.append(who, el("small", "", ago(c.created))); var acts = el("span", "hct-a");
    if (top) { if (!c.done) acts.appendChild(btn("reply", "Reply", function () { re = (re === c.id ? "" : c.id)!; paint(); if (re) box.querySelector(".hct-r textarea").focus(); })); if (c.tick) acts.appendChild(btn(c.done ? "open" : "done", c.done ? "Open again" : "Done", function () { act("POST", "", { id: c.id, done: !c.done }); })); }
    if (c.drop) acts.appendChild(btn("trash", "Delete", function () { act("DELETE", "&c=" + encodeURIComponent(c.id!)); })); h.appendChild(acts); d.append(h, el("p", "", c.text)); return d;
  }
  function form(to: string) {
    var f = el("form", to ? "hct-f hct-r" : "hct-f"), t = el("textarea", "ta-plain"), b = btn("send", "Send", function () { send(); }), was = box && box.querySelector((to ? ".hct-r" : ".hct-f:not(.hct-r)") + " textarea"); t.rows = 1; t.maxLength = 2000; t.placeholder = to ? "Reply" : "Comment"; t.setAttribute("aria-label", t.placeholder); if (was) t.value = (was as HTMLInputElement).value;
    var send = function () { var v = t.value.trim(); if (!v || b.disabled) return; b.disabled = true; act("POST", "", to ? { text: v, re: to } : { text: v, quote: quote }).then(function (ok) { b.disabled = false; if (!ok || !box) return; if (to) re = ""; else quote = ""; var x = box.querySelector<HTMLInputElement>((to ? ".hct-r" : ".hct-f:not(.hct-r)") + " textarea"); if (x) x.value = ""; paint(); }); };
    t.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } }); f.addEventListener("submit", function (e) { e.preventDefault(); }); f.append(t, b); return f;
  }
  function paint() {
    var tops = L.filter(function (c) { return !c.re; }), n = tops.filter(function (c) { return !c.done; }).length; if (O && O.btn) { if (n) O.btn.setAttribute("data-n", n > 99 ? "99+" : n); else O.btn.removeAttribute("data-n"); } if (!box) return;
    var act = document.activeElement as HTMLInputElement, inT = act && act.tagName === "TEXTAREA" && box.contains(act) ? (act.closest(".hct-r") ? ".hct-r" : ".hct-f:not(.hct-r)") : "", at = inT ? act.selectionStart : 0, list = el("div", "hct-l"), foot = el("div", "hct-e"), sc = box.querySelector(".hct-l"), y = sc ? sc.scrollTop : 0;
    tops.sort(function (a, b) { return a.done - b.done || a.created! - b.created!; }).forEach(function (c) {
      var g = el("section", "hct-g" + (c.done ? " done" : "")); if (c.quote) { var q = el("button", "hct-q", c.quote); q.type = "button"; q.addEventListener("click", function () { jump(c.quote); }); g.appendChild(q); }
      g.appendChild(one(c, true)); L.filter(function (x) { return x.re === c.id; }).forEach(function (x) { g.appendChild(one(x, false)); }); if (re === c.id) g.appendChild(form(c.id)); list.appendChild(g);
    });
    if (out) foot.appendChild(btn("user", "Sign in", function () { O.signin(); })); else { if (quote) { var w = el("div", "hct-w"); w.append(el("span", "", quote), btn("x", "Without the quote", function () { quote = ""; paint(); })); foot.appendChild(w); } foot.appendChild(form("")); }
    var head = el("div", "hct-t"); head.append(el("h2", "", "Comments"), btn("x", "Close", close)); box.replaceChildren(head, list, foot); list.scrollTop = y; if (inT) { var x = box.querySelector<HTMLInputElement>(inT + " textarea"); if (x) { x.focus(); x.setSelectionRange(at, at); } } light();
  }
  function took(q: string) { if (q && q !== quote) { quote = q; paint(); } }
  function picked() { if (!box || !O) return; if (O.cells) return took(O.cells.now()); var s = getSelection(), ed = O.ed(); if (!s!.rangeCount || s!.isCollapsed || !ed.contains(s!.getRangeAt(0).commonAncestorContainer)) return; var q = s!.toString().replace(/\s+/g, " ").trim().slice(0, 300); took(q); }
  var pt: NodeJS.Timeout | number = 0; document.addEventListener("selectionchange", function () { if (box) { clearTimeout(pt); pt = setTimeout(picked, 200); } });
  function open() { if (!O) return; box = el("aside", "hct"); box.setAttribute("aria-label", "Comments"); box.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); e.stopPropagation(); }); document.body.appendChild(box); if (O.btn) O.btn.setAttribute("aria-expanded", "true"); paint(); picked(); refresh(); }
  function close() { if (box) box.remove(); box = null!; quote = re = ""; if (O && O.btn) O.btn.setAttribute("aria-expanded", "false"); light(); }
  function refresh() { if (O) call("GET").catch(function () {}); }
  window.HubTalk = {
    picked: picked, on: function () { return !!box; }, start: function (o) { if (O && O.at === o.at) return; close(); O = o; L = []; out = false; paint(); refresh(); },
    stop: function () { close(); O = null!; L = []; }, toggle: function () { if (box) close(); else open(); }, refresh: refresh
  };
})();

/* The admin panel (/admin): who uses Spacebar, their notes, how much the AI and the pages are used, and how full the server is.
   Every page is one GET to /api/admin/data. It only reads, but for Limits, which saves to /api/admin/settings. Everything written by users goes on the page as text, never as HTML;
   a note itself opens in the read-only page a share link uses (/admin/note), and opening one is written in the log. */

import type { Note, Folder } from "@/models/note.ts";
import type { User } from "@/models/account.ts";

/** A column of a table: its title, what a row shows in it, what to sort by, 1 when it stands right, and 1 when it is a size. */
export type Column = [title: string, cell: (row: any) => Node | string, by?: ((row: any) => any) | null, right?: number, size?: number];

export interface TableOptions {
  go?: ((u: any) => void);
  none?: string;
  by?: number;
  text?: ((u: any) => string);
  count?: ((n: number) => void);
  clear?: (() => void);
}

export interface LimitState {
  key?: string;
  name?: any;
  group?: string ;
  unit?: number;
  value?: any;
  own?: boolean;
  def?: string | number;
  all?: string | number;
  min?: any;
  max?: any;
}

export interface OverviewData {
  users: string | number | (() => Promise<Uint8Array<ArrayBuffer>>) | undefined;
  fresh: boolean;
  active: string | number | undefined;
  notes: string | number | undefined;
  ai: { n: number; failed: any };
  req: { n: number; err: number };
  db: string | number | (() => Promise<Uint8Array<ArrayBuffer>>);
  aiDays: Record<string, unknown>;
  reqDays: Record<string, unknown>;
  people: any[];
  kinds: { k: string }[];
  pics: string | undefined;
}

export interface UserData {
  user: { name: string; email: string; created: string | number | Date; id: string };
  notes: Note[];
  shares: string | number | undefined;
  sessions: string | number | undefined;
  last: string | number | Date;
  credits: string | number | undefined;
  space: { used: number };
  limits: { key: string; name: string }[];
  aiDays: Record<string, unknown>;
  kinds: { k: string }[];
}

export interface AiData {
  total: any;
  days: Record<string, any>;
  tokens: Record<string, unknown>;
  models: { provider: any; model: string; ms: number; n: any }[];
  keys: any;
  actions: Folder[];
  log: any[];
}

export interface AdminDisk {
  free: string | number | (() => Promise<Uint8Array<ArrayBuffer>>);
  total: string | number | (() => Promise<Uint8Array<ArrayBuffer>>);
}

export interface StorageData {
  server: any;
  db: any;
  wal: string | number | (() => Promise<Uint8Array<ArrayBuffer>>);
  files: Folder;
  disk: AdminDisk;
  kinds: { k: string }[];
  pics: Folder;
  users: { name: any; email: string; size: number; max: string | number | (() => Promise<Uint8Array<ArrayBuffer>>) }[];
}

export interface PState {
  limits: string;
  home: string;
  users: string;
  notes: string;
  ai: string;
  requests: string;
  storage: string;
  log: string;
  set: string;
  out: string;
  x: string;
  menu: string;
  ok: string;
  no: string;
  srch: string;
}
export interface WAITState {
  overview: () => HTMLDivElement[];
  users: () => HTMLElement[];
  user: () => HTMLElement[];
  notes: () => HTMLElement[];
  ai: () => HTMLElement[];
  requests: () => HTMLElement[];
  storage: () => HTMLDivElement[];
  limits: () => HTMLElement[];
  log: () => HTMLElement[];
}
export interface TIMEDState {
  overview: number;
  users: number;
  user: number;
  ai: number;
  requests: number;
}

(function () {
  "use strict";
  var $ = function <E extends Element = HTMLElement>(s: string, r?: ParentNode | null) { return (r || document).querySelector(s); }, C = window.AdminCharts, A = window.AdminState, K = A.skel, days = 30, turn = 0, who: User = null!, view = $("#view"), pane = $("#ad"), app = $("#app");
  try { days = [7, 30, 90].indexOf(+localStorage.getItem("hub-admin-days")!) >= 0 ? +localStorage.getItem("hub-admin-days")! : 30; } catch (e) {}
  var P: any = { limits: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>', home: '<path d="M4 13h6V4H4zM14 20h6V11h-6zM4 20h6v-3.500H4zM14 7.500h6V4h-6z"/>', users: '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 19.500c.5-3.500 3-5.500 6.500-5.500s6 2 6.500 5.500M16 5.300a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .7 3.200 2.300 3.500 5"/>', notes: '<path d="M14 3H7a1.500 1.500 0 0 0-1.500 1.500v15A1.500 1.500 0 0 0 7 21h10a1.500 1.500 0 0 0 1.500-1.500V7.500z"/><path d="M14 3v4.500h4.500M9 12.500h6M9 16h4"/>', ai: '<path d="M12 3.500l1.900 5.100 5.100 1.900-5.100 1.900L12 17.500l-1.900-5.100L5 10.500l5.100-1.900zM18.500 16l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/>', requests: '<path d="M3 12h4l3 7 4-14 3 7h4"/>', storage: '<ellipse cx="12" cy="6" rx="7.500" ry="3"/><path d="M4.500 6v12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3V6M4.500 12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3"/>', log: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', set: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-2.8 1.2v.1a2 2 0 1 1-4 0V21a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.9l.1-.1A1.7 1.7 0 0 0 3 14h-.1a2 2 0 1 1 0-4H3a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.9-2.8l.1.1A1.7 1.7 0 0 0 10 3v-.1a2 2 0 1 1 4 0V3a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.9l-.1.1A1.7 1.7 0 0 0 21 10h.1a2 2 0 1 1 0 4H21a1.7 1.7 0 0 0-1.6 1z"/>', out: '<path d="M10 4.500H6A1.500 1.500 0 0 0 4.500 6v12A1.500 1.500 0 0 0 6 19.500h4M15 8l4 4-4 4M19 12H9.500"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', no: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500v5.500M12 16.500h.01"/>', srch: '<circle cx="11" cy="11" r="6.500"/><path d="M20 20l-4.200-4.200"/>' };
  var ic = function (k: string) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[k].replace(/\.(\d)00/g, ".$1") + "</svg>"; };
  /* el("td.n", "text", child, …): strings go in as text */
  function el(q: string) { var p = q.split("."), e = document.createElement(p[0] || "div"); if (p[1]) e.className = p.slice(1).join(" "); for (var i = 1; i < arguments.length; i++) if (arguments[i] != null) e.append(arguments[i]); return e; }
  var full = C.full, big = function (n: number) { n = +n || 0; return n >= 1e6 ? (n / 1e6).toFixed(1).replace(".0", "") + "M" : n >= 1e4 ? Math.round(n / 1e3) + "K" : full(n); }, size = function (n: number | string | (() => Promise<Uint8Array<ArrayBuffer>>)) { n = +n || 0; return n >= 1073741824 ? (n / 1073741824).toFixed(1) + " GB" : n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : n >= 1024 ? Math.round(n / 1024) + " KB" : full(n) + " B"; }, ms = function (n: number) { return n >= 1000 ? (n / 1000).toFixed(1) + " s" : Math.round(n || 0) + " ms"; }, pct = function (a: any, b: any) { return b ? (a / b * 100).toFixed((a as number) / (b as number) < 0.1 && a ? 1 : 0) + "%" : "0%"; };
  function ago(t: any) { if (!t) return "Never"; var s = (Date.now() - t) / 1000; return s < 60 ? "Just now" : s < 3600 ? Math.floor(s / 60) + " min ago" : s < 86400 ? Math.floor(s / 3600) + " h ago" : s < 86400 * 14 ? Math.floor(s / 86400) + (s < 172800 ? " day ago" : " days ago") : new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); }
  var when = function (t: string | number | Date) { return new Date(t).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); };
  var TOOLS = [["notes", "Notes AI"], ["lesson", "Lesson AI"], ["ask", "Ask first"], ["voice", "Voice notes"], ["photo", "Photo to text"], ["all", "Ask all my notes"]], KINDS = [["notes", "Notes"], ["versions", "Older versions"], ["marks", "Highlights"], ["chats", "AI chats"], ["other", "Progress and settings"], ["files", "Files"], ["lessons", "Lessons"], ["sheets", "Spreadsheets and tasks"]], tool = function (k: string) { return (TOOLS.filter(function (t) { return t[0] === k; })[0] || [k, k])[1]; }, col = function (i: number) { return "var(--c" + (i + 1) + ")"; };
  var act = function (l: any) { var a = ({ keyterms: "key terms", conceptmap: "concept map", custom: "own question", layout: "format", format: "tidy" } as Record<string, string>)[l.action] || l.action; return tool(l.tool) + (a ? ": " + a : ""); };
  var dates = function () { var d = new Date(); d.setHours(12, 0, 0, 0); return Array.from({ length: days }, function (_, i) { var x = new Date(d); x.setDate(x.getDate() - (days - 1 - i)); return x; }); };
  var toolSeries = function (o: Record<string, any>) { return TOOLS.map(function (t, i) { return { name: t[1], color: col(i), v: o[t[0]] || dates().map(function () { return 0; }) }; }); }, series = function (o: Record<string, any>, k: string, name: string, c: number) { return { name: name, color: col(c || 0), v: o[k] || dates().map(function () { return 0; }) }; };
  function nums(list: any[][] | string[][]) { var g = el("div.nums"); list.forEach(function (n) { var s = n[2] ? (el as any)("small" + (n[3] ? ".bad" : ""), n[2]) : null; g.append((el as any)("div", (el as any)("span", n[0]), (el as any)("b", n[1]), s)); }); view.append(g); return g; }
  function row() { var r = el("div.row"); view.append(r); return r; }
  function box(host: HTMLElement, t: string) { var b = (el as (...a: any[]) => any)("section.box", (((el)) as any)("div.box-h", (el as any)("h3", t))); host.append(b); return b; }
  function person(u: any) { var p = el("span.per"), n = u.name || u.email || "?"; if (/^https:\/\//.test(u.picture || "")) { var i = new Image(); i.src = u.picture; i.alt = ""; i.referrerPolicy = "no-referrer"; p.append(i); } else p.append((el as (...a: unknown[]) => any)("i", (((n[0].toUpperCase)))())); p.append((el as any)("span", n, u.email ? (el as any)("small", u.email) : null)); return p; }
  /* a table: cols = [title, cell(row) -> node or text, sort key(row), right-aligned]; a heading sorts it */
  function table(host: HTMLElement, cols: Column[], rows: Note[], o?: TableOptions | undefined) {
    o = o || {}; if (!rows.length) { host.append(A.view("quiet", o.none || "Nothing here yet", { small: 1 })); return function () {}; } var by = o.by == null ? -1 : o.by, dn = true, q = "", T = el("table.tb"), H = el("tr"), B = el("tbody"), shown = 100, more = (el as any)("button.btn", "Show more") as HTMLInputElement; more.type = "button"; more.style.margin = "14px auto 0"; T.append((el as any)("thead", H), B); host.append((el as any)("div.tw", T), more);
    cols.forEach(function (c, i) { var th = el("th" + (c[3] ? ".n" : "")); if (c[2]) { var b = (el as any)("button", c[0]) as HTMLInputElement; b.type = "button"; b.onclick = function () { dn = by === i ? !dn : !!c[3]; by = i; draw(); }; th.append(b); } else th.append(c[0]); H.append(th); });
    function draw() { var L = q ? rows.filter(function (r) { return o!.text!(r).toLowerCase().indexOf(q) >= 0; }) : rows.slice(); if (by >= 0) { var k = cols[by][2]; L.sort(function (a, b) { var x = k!(a), y = k!(b); return (typeof x === "string" ? x.localeCompare(y) : (x || 0) - (y || 0)) * (dn ? -1 : 1); }); } ([] as HTMLElement[]).forEach.call(H.children, function (h, i) { if (i === by) h.setAttribute("aria-sort", dn ? "descending" : "ascending"); else h.removeAttribute("aria-sort"); });
      B.replaceChildren(); L.slice(0, shown).forEach(function (r) { var tr = el("tr"); cols.forEach(function (c) { var v = c[1](r), td = (el as any)("td" + (c[3] ? ".n" : "") + (c[4] ? ".m" : ""), v); if (typeof v === "string") td.title = v; tr.append(td); }); if (o!.go) { tr.dataset.go = String(1); tr.tabIndex = 0; tr.onclick = function () { o!.go!(r); }; tr.onkeydown = function (e) { if (e.key === "Enter") o!.go!(r); }; } B.append(tr); }); more.hidden = L.length <= shown; if (!L.length) { var t = (el as (...a: any[]) => any)("td.none", (((A.view)))("search", "No matches", { small: 1, go: o!.clear ? ["Clear search", o!.clear] : null })) as HTMLTableCellElement; t.colSpan = cols.length; B.append((el as any)("tr", t)); } if (o!.count) o!.count(L.length); }
    more.onclick = function () { shown += 200; draw(); }; draw(); return function (s: string) { q = s.trim().toLowerCase(); shown = 100; draw(); };
  }
  function search(ph: string, unit: string) { var c = el("span.c"), i = el("input") as HTMLInputElement, l = el("label.srch"); l.innerHTML = ic("srch"); i.type = "search"; i.className = "ta-plain"; i.placeholder = ph; i.setAttribute("aria-label", ph); l.append(i); view.append((el as any)("div.tools", l, c)); return { clear: function () { i.value = ""; (i.oninput as any)(); i.focus(); }, on: function (f: (s: string) => void) { i.oninput = function () { f(i.value); }; }, count: function (n: string | number | undefined) { c.textContent = full(n) + " " + unit + (n === 1 ? "" : "s"); } }; }
  var status = function (s: number) { var e = el("span.st." + (s ? "ok" : "no")); e.innerHTML = ic(s ? "ok" : "no"); e.append(s === 1 ? "Answered" : s === 2 ? "Stopped" : "Failed"); return e; };
  var noteCols = function (own?: number) { var c: Column[] = [["Note", function (n: any) { return String(n.title || "").trim() || "Untitled"; }, function (n: any) { return String(n.title || ""); }], ["User", function (n: any) { return n.owner || ""; }, function (n: any) { return n.owner || ""; }, 0, 1], ["", function (n: any) { return n.trashed ? (el as any)("span.tag", "In trash") : n.shared ? (el as any)("span.tag", "Shared") : ""; }], ["Size", function (n: any) { return size(n.size); }, function (n: any) { return n.size; }, 1], ["Edited", function (n: any) { return ago(n.updated); }, function (n: any) { return n.updated; }, 1, 1]]; if (own) c.splice(1, 1); return c; };
  function openNote(n: { title: any; owner: any; uid: string | number | boolean; id: string | number | boolean }) { var d = el("dialog.dlg.view") as HTMLDialogElement, x = el("button.ib") as HTMLInputElement, f = el("iframe") as HTMLInputElement, h = (el as any)("div.dlg-h", (el as any)("h3", (String(n.title || "").trim() || "Untitled") + " \u00b7 " + n.owner), x); x.type = "button"; x.innerHTML = ic("x"); x.setAttribute("aria-label", "Close"); f.title = "Note"; f.onload = function () { d.classList.add("in"); }; f.src = "/admin/note?user=" + encodeURIComponent(n.uid) + "&id=" + encodeURIComponent(n.id); var sk = (el as any)("div.sk.page", A.bar("46%", 30), A.bar("92%", 13), A.bar("84%", 13), A.bar("66%", 13), A.bar("34%", 20), A.bar("88%", 13), A.bar("90%", 13), A.bar("52%", 13)); sk.setAttribute("aria-hidden", "true"); d.append(h, (el as any)("div.dlg-v", f, sk)); document.body.append(d); d.showModal(); d.onclick = function (e) { if (e.target === d || (e.target as HTMLElement).closest(".ib")) d.close(); }; d.onclose = function () { d.remove(); }; }
  var kindBars = function (host: HTMLElement, k: { k: string ; n?: any }[], pics?: string | undefined) { C.bars(host, KINDS.map(function (x) { return { name: x[1], n: (k.filter(function (r) { return r.k === x[0]; })[0] || {}).n || 0 }; }).concat(pics ? [{ name: "Pictures in shared notes", n: pics }] : []).filter(function (r) { return r.n; }).sort(function (a, b) { return b.n - a.n; }), size); };

  /* a limit with a Save button. For everyone, or with who ({ id, name, saved }) for that person only: then it can go back to what everyone gets */
  function limit(s: LimitState, who?: { id: string; name: string; saved: (L: { key: string; name: any; value?: any }[]) => void }) {
    var i = el("input.ta-plain") as HTMLInputElement, m = el("small"), b = (el as any)("button.btn", "Save") as HTMLInputElement, back = who && (el as any)("button.btn", "Same as everyone"), name = who ? who.name : s.name, f = (el as any)("form.lim", (el as any)("label", name, m), (el as any)("span", i, (el as any)("em", s.unit)), (el as any)("span", back, b)), is = s.value, own = s.own;
    var begin = function () { return !who ? "Normally " + full(s.def) : own ? "Everyone else gets " + full(s.all) : "Same as everyone"; }, say = function (t: string, bad?: number) { m.textContent = t; m.className = bad ? "bad" : ""; };
    function rest() { b.disabled = i.value === "" || +i.value === is; if (back) { back.hidden = !own; (back as HTMLInputElement).disabled = false; } }
    i.type = "number"; i.min = s.min; i.max = s.max; i.step = String(1); i.required = true; i.value = is; i.setAttribute("aria-label", name + ", " + s.unit); m.setAttribute("role", "status"); say(begin()); b.type = "submit"; rest(); i.oninput = function () { rest(); say(begin()); };
    function save(v: number | null) {
      b.disabled = true; if (back) (back as HTMLInputElement).disabled = true;
      fetch("/api/admin/settings", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: s.key, value: v, user: who && who.id }) }).then(function (r) { if (r.status === 401) { gate(); throw 0; } return r.json().then(function (j) {
        if (!r.ok) throw new Error(r.status === 422 ? j.error : ""); var n = (j.limits || j.settings).filter(function (x: { key: string | undefined }) { return x.key === s.key; })[0]; is = n.value; own = n.own; if (who) { s.all = n.all; who.saved(j.limits); } i.value = is; if (document.activeElement === back && !own) i.focus(); rest(); say("Saved. " + begin());
      }); }).catch(function (x) { if (x === 0) return; rest(); say((x instanceof Error && !(x instanceof TypeError) && x.message) || "Not saved. Try again.", 1); });
    }
    f.onsubmit = function (e: MouseEvent) { e.preventDefault(); if (!b.disabled) save(+i.value); }; if (back) { (back as HTMLInputElement).type = "button"; back.onclick = function () { save(null); }; } return f;
  }

  /* ---------- the pages ---------- */
  var PAGES: any = {
    overview: ["Overview", "home", function (d: OverviewData) {
      nums([["Users", full(d.users as string | number), d.fresh ? "+" + d.fresh + " in " + days + " days" : "No new ones in " + days + " days"], ["Active this week", full(d.active), d.users ? pct(d.active, d.users) + " of users" : ""], ["Notes", full(d.notes)], ["AI requests", big(d.ai.n), d.ai.failed ? d.ai.failed + " failed" : "None failed", d.ai.failed], ["Page and API requests", big(d.req.n), d.req.err ? d.req.err + (d.req.err === 1 ? " error" : " errors") : "No errors", d.req.err], ["Database", size(d.db)]]);
      var r = row(); C.days(r, { title: "AI requests", days: dates(), series: toolSeries(d.aiDays) }); C.days(r, { title: "Requests", days: dates(), series: [series(d.reqDays, "pages", "Pages", 0), series(d.reqDays, "api", "API", 1), series(d.reqDays, "files", "Files", 2)], axis: big });
      r = row(); table(box(r, "Last active"), [(["User", person]), ["Seen", function (u: { last: string | number | Date }) { return ago(u.last); }, null, 1, 1]], d.people, { go: function (u: { id: string | number | boolean }) { location.hash = "user/" + encodeURIComponent(u.id); }, none: "Nobody has signed in yet" }); kindBars(box(r, "What takes the space"), d.kinds, d.pics);
    }],
    users: ["Users", "users", function (d: { users: any[] }) {
      var s = search("Search by name or email", "user"), b = el("section.box"); view.append(b);
      s.on(table(b, [(["User", person, function (u: User) { return u.name || u.email || ""; }]), ["Notes", function (u: { notes: string | number | undefined }) { return full(u.notes); }, function (u: { notes: any }) { return u.notes; }, 1], ["Storage", function (u) { return size(u.size); }, function (u: { size: any }) { return u.size; }, 1], ["AI requests", function (u: { ai: string | number | undefined }) { return full(u.ai); }, function (u: { ai: any }) { return u.ai; }, 1], ["Tokens", function (u: { tokens: number }) { return big(u.tokens); }, function (u: { tokens: any }) { return u.tokens; }, 1], ["Joined", function (u: Note) { return ago(u.created); }, function (u: Note) { return u.created; }, 1, 1], ["Last active", function (u: { last: string | number | Date }) { return ago(u.last); }, function (u: { last: any }) { return u.last; }, 1, 1]], d.users, { by: 6, text: function (u: User) { return u.name + " " + u.email; }, count: s.count, clear: s.clear, go: function (u: { id: string | number | boolean }) { location.hash = "user/" + encodeURIComponent(u.id); }, none: "Nobody has signed in yet" }));
    }],
    user: ["User", "", function (d: UserData) {
      var back = (el as any)("a.btn", "All users") as HTMLAnchorElement; back.href = "#users"; view.append((el as any)("div.head", person(d.user), back)); $("#ttl").textContent = d.user.name || d.user.email;
      var uses = nums([["AI credits", "", " "], ["Storage", "", " "], ["Notes", full(d.notes.filter(function (n) { return !n.trashed; }).length)], ["Shared notes", full(d.shares)], ["Signed-in devices", full(d.sessions)], ["Last active", ago(d.last)], ["Joined", ago(d.user.created)]]), lim = box(view, "Limits");
      var use = function (i: number, n: string, of: string, over: boolean) { var c = uses.children[i], m = c.lastChild as HTMLElement; c.children[1].textContent = n; m.textContent = of; m.className = over ? "bad" : ""; }, most = function (L: { key: string; name: any ; value?: any }[]) { L.forEach(function (s) { if (s.key === "credits") use(0, full(d.credits), "of " + full(s.value) + " this month", d.credits! >= s.value); else use(1, size(d.space.used), "of " + size(s.value * 1048576), d.space.used >= (s.value as number) * 1048576); }); };
      most(d.limits); d.limits.forEach(function (s) { lim.append(limit(s, { id: d.user.id, name: ({ credits: "AI credits", filesMb: "Storage" } as Record<string, string>)[s.key] || s.name, saved: most })); });
      var r = row(); C.days(r, { title: "AI requests", days: dates(), series: toolSeries(d.aiDays), none: "No AI requests in this time" }); kindBars(box(r, "What takes the space"), d.kinds); table(box(view, "Notes"), noteCols(1), d.notes, { by: 3, go: openNote, none: "No notes yet" });
    }],
    notes: ["Notes", "notes", function (d: { notes: any[] }) { var s = search("Search by title or user", "note"), b = el("section.box"); view.append(b); s.on(table(b, noteCols(), d.notes, { by: 4, text: function (n: { title: any; owner: any }) { return n.title + " " + n.owner; }, count: s.count, clear: s.clear, go: openNote, none: "No notes yet" })); }],
    ai: ["AI usage", "ai", function (d: AiData) {
      var t = d.total; nums([["Requests", full(t.n), t.stopped ? t.stopped + " stopped early" : ""], ["Failed", full(t.failed), pct(t.failed, t.n) + " of requests", t.failed], ["Saved by a backup", full(t.rescued), "First choice failed"], ["Tokens", big(t.tin + t.tout), big(t.tin) + " in, " + big(t.tout) + " out"], ["Average answer", ms(t.ms)], ["Users who used it", full(t.users), t.guests ? full(t.guests) + " requests signed out" : ""]]);
      var r = row(); C.days(r, { title: "Requests", days: dates(), series: toolSeries(d.days) }); C.days(r, { title: "Tokens", days: dates(), series: [series(d.tokens, "tokens", "Tokens", 0)], axis: big });
      r = row(); var m = box(r, "Who answered"); C.bars(m, d.models.map(function (x) { return { name: x.provider, note: x.model.replace(/^.*\//, "") + ", " + ms(x.ms) + " on average", n: x.n }; })); var k = Object.keys(d.keys).filter(function (n) { return !d.keys[n]; }); if (k.length) m.append((el as any)("p.none", "No key on this server for " + k.join(" and "))); C.bars(box(r, "Most used"), d.actions.map(function (x) { return { name: act(x), n: x.n }; }));
      table(box(view, "Latest requests"), [["When", function (l: { t: string | number | Date }) { return when(l.t); }, function (l: { t: any }) { return l.t; }, 0, 1], ["Tool", function (l: Folder) { return act(l); }], (["User", function (l: { name: any }) { return l.name || "Signed out"; }]), ["Answered by", function (l: { provider: any; model: string }) { return l.provider ? l.provider + " " + l.model.replace(/^.*\//, "") : ""; }, null, 0, 1], ["Tokens", function (l: { tin: any; tout: any }) { return l.tin == null && l.tout == null ? "" : full((l.tin || 0) + (l.tout || 0)); }, function (l: { tin: any; tout: any }) { return (l.tin || 0) + (l.tout || 0); }, 1], ["Time", function (l: { ms: number }) { return ms(l.ms); }, function (l: { ms: any }) { return l.ms; }, 1], (["Result", function (l: { status: number }) { return status(l.status); }]), ["Failed first", function (l: { fails: any }) { return l.fails; }, null, 0, 1]], d.log, { none: "No AI requests in this time" });
    }],
    requests: ["Requests", "requests", function (d: { total: any; days: Record<string, any>; errs: Record<string, any>; routes: any[] }) {
      var t = d.total; nums([["All requests", big(t.n)], ["Pages opened", big(t.pages), "Not counting saved offline copies"], ["Errors", full(t.err), pct(t.err, t.n), t.err], ["Sent", size(t.bytes)]]);
      var r = row(); C.days(r, { title: "Requests", days: dates(), series: [series(d.days, "pages", "Pages", 0), series(d.days, "api", "API", 1), series(d.days, "files", "Files", 2)], axis: big }); C.days(r, { title: "Errors", days: dates(), series: [series(d.errs, "errors", "Errors", 1)], none: "No errors in this time" });
      table(box(view, "By address"), [(["Address", function (x: { route: any }) { return x.route; }, function (x: { route: any }) { return x.route; }]), ["Requests", function (x: Folder) { return full(x.n); }, function (x: Folder) { return x.n; }, 1], ["Errors", function (x: { err: string | number | undefined }) { return full(x.err); }, function (x: { err: any }) { return x.err; }, 1], ["Average time", function (x: { ms: number }) { return ms(x.ms); }, function (x: { ms: any }) { return x.ms; }, 1], ["Sent", function (x: File) { return size(x.bytes); }, function (x: File) { return x.bytes; }, 1]], d.routes, { by: 1 });
    }],
    storage: ["Storage and server", "storage", function (d: StorageData) {
      var s = d.server, up = s.up; nums([["Database", size(d.db + d.wal), size(d.wal) + " of it waiting to be merged"], ["Files", size(d.files.n), full(d.files.c) + ((d.files.c as any) === 1 ? " file" : " files")], ["Disk free", d.disk ? size(d.disk.free) : "Unknown", d.disk ? "of " + size(d.disk.total) : ""], ["Server memory", size(s.rss), size(s.heap) + " in use by the app"], ["Machine memory free", size(s.memFree), "of " + size(s.memTotal)], ["Load", s.load.toFixed(2), s.cpus + (s.cpus === 1 ? " processor" : " processors")], ["Running for", up > 172800 ? Math.floor(up / 86400) + " days" : up > 7200 ? Math.floor(up / 3600) + " h" : Math.max(1, Math.round(up / 60)) + " min", "Node " + s.node.slice(1)]]);
      var r = row(); kindBars(box(r, "What takes the space"), d.kinds, d.pics.n); C.bars(box(r, "Who uses the most"), d.users.map(function (u) { return { name: u.name || u.email, note: pct(u.size, u.max) + " of " + size(u.max), n: u.size }; }), size);
    }],
    limits: ["Limits", "limits", function (d: { settings: { group: string }[] }) {
      var G: Record<string, HTMLElement> = {}; d.settings.forEach(function (s) { (G[s.group] || (G[s.group] = box(view, s.group))).append(limit(s)); });
    }],
    spelling: ["Spelling", "notes", function (d: { log: { t: number; rule: string; word: string; fix: string; text: string }[] }) { type S = { t: number; rule: string; word: string; fix: string; text: string }; table(box(view, "Marks people said are wrong"), ([["When", function (l: S) { return when(l.t); }, function (l: S) { return l.t; }, 0, 1], ["Rule", function (l: S) { return l.rule; }, null, 0, 1], ["Marked", function (l: S) { return l.word + (l.fix ? " \u2192 " + l.fix : ""); }], ["Sentence", function (l: S) { return l.text; }]] as unknown) as Column[], d.log as any); }],
    log: ["Admin log", "log", function (d: { log: any[] }) { table(box(view, "What admins did"), [["When", function (l: { t: string | number | Date }) { return when(l.t); }, function (l: { t: any }) { return l.t; }, 0, 1], ["Admin", function (l: { email: any }) { return l.email; }, null, 0, 1], (["Did", function (l: { what: any }) { return l.what; }]), (["", function (l: { about: any }) { return l.about; }])], d.log); }]
  };
  /* what each page looks like while its numbers are on their way */
  var LATEST = [["When"], ["Tool"], ["User"], ["Answered by"], ["Tokens", 1], ["Time", 1], ["Result"]], NOTES = [["Note"], ["User"], [""], ["Size", 1], ["Edited", 1]];
  var WAIT: any = {
    overview: function () { return [K.nums(["Users", "Active this week", "Notes", "AI requests", "Page and API requests", "Database"]), K.row(K.chart("AI requests"), ((K.chart))("Requests")), K.row(K.table("Last active", [["User"], ["Seen", 1]], { face: 1, rows: 6 }), ((K.bars) as any)("What takes the space"))]; },
    users: function () { return [K.tools(), K.table("", [["User"], ["Notes", 1], ["Storage", 1], ["AI requests", 1], ["Tokens", 1], ["Joined", 1], ["Last active", 1]], (({ face: 1 }) as unknown as { rows: any; face: any; }))]; },
    user: function () { return [K.head(), K.nums(["AI credits", "Storage", "Notes", "Shared notes", "Signed-in devices", "Last active", "Joined"]), K.bars("Limits"), K.row(K.chart("AI requests"), (((K.bars) as any) as any)("What takes the space")), K.table("Notes", [["Note"], [""], ["Size", 1], ["Edited", 1]], (({ rows: 5 }) as unknown as { rows: any; face: any; }))]; },
    notes: function () { return [K.tools(), K.table("", NOTES, (({ rows: 12 }) as unknown as { rows: any; face: any; }))]; },
    ai: function () { return [K.nums(["Requests", "Failed", "Saved by a backup", "Tokens", "Average answer", "Users who used it"]), K.row(K.chart("Requests"), (((K.chart) as any) as any)("Tokens")), K.row(K.bars("Who answered"), (((K.bars) as any) as any)("Most used")), K.table("Latest requests", LATEST)]; },
    requests: function () { return [K.nums(["All requests", "Pages opened", "Errors", "Sent"]), K.row(K.chart("Requests"), (((K.chart) as any) as any)("Errors")), (K.table as any)("By address", [["Address"], ["Requests", 1], ["Errors", 1], ["Average time", 1], ["Sent", 1]])]; },
    storage: function () { return [K.nums(["Database", "Disk free", "Server memory", "Machine memory free", "Load", "Running for"]), K.row(K.bars("What takes the space"), (((K.bars) as any) as any)("Who uses the most"))]; },
    limits: function () { return [K.bars("AI"), K.bars("What AI costs"), K.bars("Storage")]; },
    spelling: function () { return [(K.table as any)("Marks people said are wrong", [["When"], ["Rule"], ["Marked"], ["Sentence"]])]; },
    log: function () { return [(K.table as any)("What admins did", [["When"], ["Admin"], ["Did"], [""]])]; }
  };
  function waiting(p: string) { var w = el("div.sk"); w.setAttribute("role", "status"); w.setAttribute("aria-label", "Loading"); WAIT[p]().forEach(function (n: HTMLElement) { n.setAttribute("aria-hidden", "true"); w.append(n); }); view.replaceChildren(w); pane.scrollTop = 0; }
  /* it didn't load: say what happened, with the way on */
  function failed(e: any, again: () => void) {
    var gone = e === 404, off = !navigator.onLine, late = e && e.name === "TimeoutError", t = gone ? "This user is gone" : off ? "You\u2019re offline" : (e) === 429 ? "Too many requests" : late ? "The server is taking too long" : typeof e === "number" ? "The server had a problem" : e instanceof TypeError ? "Can\u2019t reach the server" : "This page didn\u2019t load";
    return A.view(gone ? "gone" : off || (e instanceof TypeError) ? "offline" : "error", t, { alert: 1, text: (e) === 429 ? "Wait a minute, then try again." : "", go: gone ? ["All users", function () { location.hash = "users"; }] : ["Try again", again] });
  }
  var NAV = ["overview", "users", "notes", "ai", "requests", "storage", "spelling", "limits", "log"], TIMED: any = { overview: 1, users: 1, user: 1, ai: 1, requests: 1 };

  function load(keep?: boolean) {
    var h = decodeURIComponent(location.hash.slice(1)).split("/"), p = PAGES[h[0] as keyof typeof PAGES] ? h[0] : "overview", my = ++turn, y = pane.scrollTop; if (p !== "user") h[1] = ""; app.classList.remove("side-open");
    ([] as HTMLElement[]).forEach.call($("#nav").children, function (b) { var on = b.dataset.p === (p === "user" ? "users" : p); b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }); $("#days").hidden = !TIMED[p]; if (!keep) { $("#ttl").textContent = PAGES[p as keyof typeof PAGES][0]; document.title = PAGES[p as keyof typeof PAGES][0] + " \u00b7 Admin"; } noTips(); if (keep && view.firstChild && !$(".sk,.sv[role=alert]", view)) view.classList.add("old"); else waiting(p); view.setAttribute("aria-busy", "true");
    fetch("/api/admin/data?view=" + p + "&days=" + days + "&tz=" + -new Date().getTimezoneOffset() + (h[1] ? "&id=" + encodeURIComponent(h[1]) : ""), { cache: "no-store", signal: AbortSignal.timeout(30000) }).then(function (r) { if (r.status === 401) { if (my === turn) gate(); throw 0; } if (!r.ok) throw r.status; return r.json(); }).then(function (d) { if (my !== turn) return; noTips(); view.replaceChildren(); (PAGES[p as keyof typeof PAGES][2])(d); pane.scrollTop = keep ? y : 0; }).catch(function (e) { if (e === 0 || my !== turn) return; if (e instanceof Error) console.warn(e); view.replaceChildren(failed(e, function () { load(); })); }).then(function () { if (my !== turn) return; view.classList.remove("old"); view.removeAttribute("aria-busy"); });
  }
  function noTips() { document.querySelectorAll(".tipc").forEach(function (t) { t.remove(); }); }
  function was(v?: number) { try { if (v == null) return localStorage.getItem("hub-admin-in"); if (v) localStorage.setItem("hub-admin-in", 1 as unknown as string); else localStorage.removeItem("hub-admin-in"); } catch (e) {} }
  function gate() { was(0); who = null!; if (window.HubSettings) HubSettings.close(); app.hidden = true; $("#down").hidden = true; $("#gate").hidden = false; view.replaceChildren(); $("#login input").focus(); }
  function enter(me: { name: string; admin: string; picture: string }) { was(1); who = (({ name: me.name, email: me.admin, picture: me.picture }) as unknown as User); $("#gate").hidden = $("#down").hidden = true; app.hidden = false; $("#acc").replaceChildren(person(who)); $("#acc").setAttribute("aria-label", "Account: " + me.admin); load(); }
  $("#login").addEventListener("submit", function (e) {
    e.preventDefault(); var f: any = e.target as HTMLAnchorElement, b = $("button", f), m = $("#gate-msg"); (b as HTMLInputElement).disabled = true; b.textContent = "Signing in\u2026"; m.textContent = "";
    fetch("/api/admin/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: f.email.value, password: (f.password).value }) }).then(function (r) { return r.json().then(function (j) { if (r.ok) { f.reset(); enter(j); } else m.textContent = r.status === 429 ? "Too many tries. Wait 15 minutes." : r.status === 401 ? "That email and password don\u2019t match." : "That didn\u2019t work. Try again."; }); }).catch(function () { m.textContent = "Can\u2019t reach the server."; }).then(function () { (b as HTMLInputElement).disabled = false; b.textContent = "Sign in"; });
  });
  function signOut() { fetch("/api/admin/session", { method: "DELETE" }).then(gate, gate); }
  /* the account menu: Settings and Sign out. Settings is the users' own dialog (settings.ts), which shows an admin only what is theirs to set */
  var accBtn = $("#acc"), accBox = $("#acc-menu"), items = ([["set", "Settings", settings], ["out", "Sign out", signOut]] as [string, string, () => void][]).map(function (m) { var b = el("button.mi") as HTMLInputElement; b.type = "button"; b.setAttribute("role", "menuitem"); b.innerHTML = ic(m[0]); b.append((el as any)("span", m[1])); b.onclick = function () { accMenu(false); m[2](); }; accBox.append(b); return b; });
  function accMenu(v: boolean) { accBox.hidden = !v; accBtn.setAttribute("aria-expanded", v); if (v) items[0].focus({ preventScroll: true }); }
  accBtn.onclick = function () { if (who) accMenu(!!accBox.hidden); }; document.addEventListener("click", function (e) { if (!(e.target as HTMLElement).closest(".acc")) accMenu(false); });
  $(".acc").onkeydown = function (e) { var i = items.indexOf(document.activeElement as HTMLInputElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (e.key === "Escape" && !accBox.hidden) { accMenu(false); accBtn.focus(); } else if (d && i >= 0) { e.preventDefault(); items[(i + d + items.length) % items.length].focus(); } };
  window.HubAdmin = { user: function () { return who; }, signOut: signOut };
  function need(has: string, src: string) { return (window as unknown as Record<string, unknown>)[has] ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { s.remove(); no(); }; document.head.append(s); }); }
  function settings() { need("HubStates", "/shared/ui/states.js").then(function () { return need("HubSettings", "/features/settings/settings.js"); }).then(function () { if (who) HubSettings.open(); }, function () { if (!$(".said")) { var m = (el as any)("p.said", "Settings didn\u2019t load. Check your connection."); m.setAttribute("role", "alert"); pane.prepend(m); setTimeout(function () { m.remove(); }, 5000); } }); }
  /* nothing chosen: light or dark goes with the device, also when that changes */
  try { if (!/^(light|dark)$/.test(localStorage.getItem("qc-theme")!)) document.documentElement.removeAttribute("data-theme"); } catch (e) {}
  $("#menu").innerHTML = ic("menu"); $("#menu").onclick = function () { app.classList.toggle("side-open"); };
  NAV.forEach(function (k) { var b = el("button.fold") as HTMLInputElement; b.type = "button"; b.dataset.p = k; b.innerHTML = ic(PAGES[k as keyof typeof PAGES][1] as string); b.append((el as any)("span.nm", ({ storage: "Server", ai: "AI usage", log: "Log" } as Record<string, string>)[k] || PAGES[k as keyof typeof PAGES][0])); b.onclick = function () { if (location.hash.slice(1) === k) load(); else location.hash = k; }; $("#nav").append(b); });
  [7, 30, 90].forEach(function (n) { var b = (el as any)("button", n + " days") as HTMLInputElement; b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", n === days); b.onclick = function () { days = n; try { localStorage.setItem("hub-admin-days", n as unknown as string); } catch (e) {} ([] as HTMLElement[]).forEach.call($("#days").children, function (x) { x.setAttribute("aria-checked", x === b); }); load(true); }; $("#days").append(b); });
  document.addEventListener("click", function (e) { if (app.classList.contains("side-open") && !(e.target as HTMLElement).closest("#side,#menu")) app.classList.remove("side-open"); });
  addEventListener("hashchange", function () { if (!app.hidden) load(); });
  /* someone who was in last time sees the panel fill in, not an empty page */
  function begin() {
    var d = $("#down"); d.hidden = true;
    if (was()) { app.hidden = false; $("#acc").replaceChildren(A.bar(38, 38, "o"), A.bar(120, 12)); var p = location.hash.slice(1).split("/")[0]; p = PAGES[p as keyof typeof PAGES] ? p : "overview"; $("#ttl").textContent = PAGES[p as keyof typeof PAGES][0] as string | null; $("#days").hidden = !(TIMED as Record<string, number>)[p]; waiting(p); }
    fetch("/api/admin/session", { cache: "no-store", signal: AbortSignal.timeout(30000) }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (j) { if (j.admin) enter(j); else gate(); }).catch(function (e) { app.hidden = true; d.replaceChildren(failed(e === 404 ? 500 : e, begin)); d.hidden = false; });
  }
  begin();
})();

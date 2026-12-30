/* A page of tasks: a list, a board to drag cards on, a calendar, and a task with its people, dates, subtasks, files and messages.
   What is on it comes from a board of task-store.ts. The app shows it for a note of the kind "tasks" (notes/app/note.js), and the share page for one that is
   shared (share-wide.ts).
   TaskPage.mount(host, { board, title, onTitle, onHtml, invite, signIn, link, task, view: the tab to start on (the list), keep: false when nothing is to be remembered (the landing page) }) -> { destroy, show(task), name(title) } */

import type { Folder } from "@/models/note.ts";
import type { ClipTask } from "@/models/clip.ts";
import type { Task, TaskColumn, TaskPerson } from "@/models/task.ts";
import type { StampedRecord } from "@/models/record.ts";

export interface ChooseOptions {
  items: () => any;
  pick: (c: string | number) => void;
  multi?: number;
  find?: string;
  foot?: any[][];
  make?: (n: string) => void ;
  cls?: string;
}

export interface MountLines {
  what: string;
  id: string | undefined;
  name: string | (() => void) | undefined;
  t: Task;
  edited: string;
  mine: boolean;
  arg: string;
}

export interface ToldItem {
  what: string;
  id: string | undefined;
  name: string | (() => void);
  t: Task;
  edited: string;
  mine: boolean;
  arg: any;
}

export interface TYPEState {
  task: string[];
  doc: string[];
  read: string[];
  art: string[];
  new: string[];
  up: string[];
  bug: string[];
}
export interface FState {
  q: string;
  col: any[];
  who: string[];
  lab: string[];
  pri: any[];
  type: any[];
  due: string | undefined;
}
export interface DragState {
  c: HTMLElement;
  id: string | undefined;
  x: number;
  y: number;
  p: number;
  on: boolean;
  touch: boolean;
  t?: NodeJS.Timeout;
  dx?: number;
  dy?: number;
  fly?: HTMLDivElement;
  g?: HTMLElement;
}

(function () {
  "use strict";
  var P: Record<string, string> = {
    board: '<rect x="3.5" y="4.5" width="5" height="15" rx="1.5"/><rect x="10" y="4.5" width="5" height="10" rx="1.5"/><rect x="16.5" y="4.5" width="4" height="12.500" rx="1.5"/>', list: '<path d="M9 6.500h11M9 12h11M9 17.500h11M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01"/>',
    cal: '<rect x="3.500" y="5" width="17" height="15" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="M20 20l-4.200-4.200"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5.500 12.500l4.500 4.500 8.500-10"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>', sort: '<path d="M7 4v16M3.500 16.500L7 20l3.500-3.500M17 20V4M13.500 7.500L17 4l3.500 3.500"/>', dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>', person: '<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/>',
    clip: '<path d="M20 11.500l-8 8a5 5 0 0 1-7-7l8.500-8.500a3.300 3.300 0 0 1 4.700 4.700L9.800 17a1.600 1.600 0 0 1-2.300-2.300L15 7.300"/>', chat: '<path d="M20.500 11.500c0 4-3.800 7-8.500 7-1 0-2-.1-2.900-.4L4.500 20l1.300-3.600c-1.400-1.200-2.300-3-2.300-4.900 0-4 3.800-7 8.500-7s8.500 3 8.500 7z"/>', subs: '<path d="M4 6l1.500 1.500L8 5M4 16.500L5.500 18 8 15.500M11.500 6.500H20M11.500 17H20"/>',
    tag: '<path d="M4 11.500V5a1 1 0 0 1 1-1h6.500l8.200 8.200a1.500 1.500 0 0 1 0 2.100l-5.400 5.400a1.500 1.500 0 0 1-2.100 0z"/><path d="M8.300 8.300h.01" stroke-width="2.600"/>', send: '<path d="M4.500 12L20 4.500 14 20l-2.500-6z"/><path d="M11.500 14L20 4.500"/>', rep: '<path d="M4.500 11V9.500a3 3 0 0 1 3-3H19M16 3.500l3 3-3 3M19.500 13v1.500a3 3 0 0 1-3 3H5M8 20.500l-3-3 3-3"/>', trash: '<path d="M4 7h16M9 7V4.500h6V7M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    link: '<path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.700-5.700l-1.300 1.300M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.700 5.700l1.300-1.300"/>', edit: '<path d="M4 20l1-4.500L16.500 4a1.800 1.800 0 0 1 2.500 0l1 1a1.800 1.800 0 0 1 0 2.500L8.500 19z"/>', chev: '<path d="M9.500 6l6 6-6 6"/>', back: '<path d="M14.500 6l-6 6 6 6"/>', file: '<path d="M14 3.500H7A1.500 1.500 0 0 0 5.500 5v14A1.500 1.500 0 0 0 7 20.500h10a1.500 1.500 0 0 0 1.500-1.500V8z"/><path d="M14 3.500V8h4.500"/>', status: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/>', flag: '<path d="M5.500 21V4.500M5.500 5c5-3 8 2.500 13 0v9c-5 2.500-8-3-13 0"/>'
  };
  Object.keys(P).forEach(function (k) { P[k] = P[k].replace(/\.(\d)00/g, ".$1"); });
  var ic = function (k: string) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[k] + "</svg>"; };
  var esc = function (s: string | (() => void)) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }, reduce = function () { return matchMedia("(prefers-reduced-motion:reduce)").matches; };
  var COL = ["#8a94a6", "#54a9ff", "#ffc24a", "#ff8a65", "#63d39b", "#b9a0ff", "#ff93c1", "#54d1d6"], PRI = ["None", "Low", "Medium", "High", "Urgent"], REP: any = { "": "Never", day: "Every day", week: "Every week", month: "Every month" }, day = function () { return TaskStore.today(); }, UIK = "sync:tasks-ui";
  function dateOf(s: string) { var a: any = s.split("-"); return new Date(+a[0], a[1] - 1, +a[2]); }
  function when(s: string) { if (!s) return ""; var d: any = dateOf(s), n = Math.round((d - (dateOf(day()) as unknown as number)) / 864e5); return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : n > 1 && n < 7 ? d.toLocaleDateString("en-GB", { weekday: "long" }) : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: d.getFullYear() === new Date().getFullYear() ? undefined : "numeric" }); }
  function ago(t: any) { var s = (Date.now() - t) / 1000; return s < 60 ? "just now" : s < 3600 ? Math.floor(s / 60) + " min" : s < 86400 ? Math.floor(s / 3600) + " h" : new Date((t)).toLocaleDateString("en-GB", { day: "numeric", month: "short" }); }
  function size(n: number) { return n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  function bars(p: number) { return '<svg class="tk-pr p' + p + '" viewBox="0 0 16 16" aria-hidden="true">' + [0, 1, 2, 3].map(function (i) { return '<rect x="' + (1 + i * 3.8) + '" y="' + (11 - i * 3) + '" width="2.6" height="' + (4 + i * 3) + '" rx="1"' + (i < p ? "" : ' opacity=".25"') + "/>"; }).join("") + "</svg>"; }
  /* what kind of work it is: a small coloured sign, as on the card */
  var TYPE: any = { task: ["Task", "#54a9ff", '<circle cx="8" cy="8" r="3"/>'], doc: ["Writing", "#ffc24a", '<path d="M5 5.500h6M5 8h6M5 10.500h3.500"/>'], read: ["Research", "#b9a0ff", '<circle cx="7.300" cy="7.300" r="2.800"/><path d="M11.500 11.500L9.400 9.400"/>'], art: ["Design", "#ff93c1", '<path d="M4.500 11.500l.6-2.300 5-5 1.700 1.700-5 5z"/>'], new: ["Feature", "#54d1d6", '<path d="M8 4.500v7M4.500 8h7"/>'], up: ["Improvement", "#63d39b", '<path d="M8 11.500v-7M5 7.300l3-3 3 3"/>'], bug: ["Problem", "#ff8a65", '<path d="M8 4.300v4.200M8 11.300h.01"/>'] };
  function sign(k: string) { var t = TYPE[k] || TYPE.task; return '<svg class="tk-ty" viewBox="0 0 16 16" aria-hidden="true"><rect width="16" height="16" rx="4" fill="' + t[1] + '"/><g fill="none" stroke="#04162b" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round">'.replace(/\.(\d)00/g, ".$1") + t[2].replace(/\.(\d)00/g, ".$1") + "</g></svg>"; }
  function kind(t: Task) { return t.type && t.type !== "task" && TYPE[t.type] ? sign(t.type) : ""; } /* on a card: only what isn't a plain task */
  /* the same day again, a day, a week or a month on, and never in the past */
  function again(due: string | undefined, rep: string) { var d = dateOf(due || day()), n = 0, first = d.getDate(); do { n++; if (rep === "month") { d = dateOf(due || day()); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(first, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); } else d.setDate(d.getDate() + (rep === "week" ? 7 : 1)); } while (TaskStore.today(d) <= day() && n < 2000); return TaskStore.today(d); }
  /* words someone wrote, with their links and line breaks */
  function rich(s: string, names?: string[]) { var h = esc(s).replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)\]}'"]/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener noreferrer nofollow">' + u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 60) + "</a>"; }).replace(/\*\*([^*\n<>]+)\*\*/g, "<b>$1</b>"); (names || []).forEach(function (n) { h = h.split(/(<[^>]*>)/).map(function (x) { return x[0] === "<" ? x : x.split("@" + esc(n!)).join('<span class="tk-at">@' + esc(n!) + "</span>"); }).join(""); }); return h.replace(/\n/g, "<br>"); }

  /* ---------- a small window at a button ---------- */
  var popEl: any = null;
  function shut(back?: boolean) { if (!popEl) return false; var b = popEl._b; popEl.remove(); popEl = null; if (b) b.removeAttribute("aria-expanded"); if (back && b && b.isConnected) b.focus(); return true; }
  function pop(btn: HTMLElement | null, cls: string) {
    if (popEl && popEl._b === btn) { shut(true); return null; } shut(); var d: any = popEl = document.createElement("div"); d.className = "tk-pop " + (cls || ""); d._b = btn; var row = btn!.closest("[data-id]"), co = btn!.closest("[data-col]"); btn!._at = row ? { id: row.dataset.id } : co ? { col: co.dataset.col } : {}; document.body.appendChild(d); btn!.setAttribute("aria-expanded", "true");
    d.place = function () { if (!d._b.isConnected) return; var r = d._b.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight, down = innerHeight - r.bottom - 12; d.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + "px"; d.style.top = Math.max(8, h <= down || r.top < down ? Math.min(r.bottom + 6, innerHeight - h - 8) : r.top - h - 6) + "px"; };
    d.addEventListener("keydown", function (e: KeyboardEvent) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); return shut(true); } if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      var L = ([] as HTMLElement[]).slice.call(d.querySelectorAll("button:not([hidden])")), i = L.indexOf(document.activeElement as HTMLElement); if (!L.length) return; e.preventDefault(); L[(i + (e.key === "ArrowDown" ? 1 : L.length - 1) + (i < 0 && e.key === "ArrowUp" ? 1 : 0)) % L.length].focus();
    });
    return d;
  }
  addEventListener("pointerdown", function (e) { if (popEl && !popEl.contains(e.target as Node) && !(popEl._b && popEl._b.contains(e.target))) shut(); }, true); addEventListener("resize", function () { shut(); });
  /* the page was drawn again: the window belongs to the button that is there now */
  function hold(root: HTMLDivElement) { var b = popEl && popEl._b; if (!b || b.isConnected) return; var r = (b as HTMLElement)._at || {}, h = r.id ? root.querySelector('.tk-body [data-id="' + r.id + '"]') : r.col ? root.querySelector('.tk-col[data-col="' + r.col + '"]') : root.querySelector(".tk-side"), n = h && h.querySelector(b.dataset.p ? '[data-p="' + b.dataset.p + '"]' : '[data-a="' + b.dataset.a + '"]'); if (!n) return shut(); n._at = r; popEl._b = n; n.setAttribute("aria-expanded", "true"); popEl.place(); }
  /* things to choose from. o: items() -> [{ id, n, i, on }], multi, find (a placeholder), make(text), foot: [[icon, name, fn]], pick(id) */
  function choose(btn: HTMLElement | null, o: ChooseOptions) {
    var d = pop(btn as HTMLElement, o.cls!); if (!d) return; d.setAttribute("role", "listbox"); var q = "";
    if (o.find) { d.innerHTML = '<input type="text" class="tk-q" maxlength="40" placeholder="' + esc(o.find) + '" aria-label="' + esc(o.find) + '">'; }
    var box = document.createElement("div"); box.className = "tk-ops"; d.appendChild(box);
    function draw() {
      var L = o.items().filter(function (x: Folder) { return (x.n = String(x.n || "")).toLowerCase().indexOf(q.toLowerCase()) >= 0; }), had = document.activeElement && (document.activeElement as HTMLElement).dataset ? (document.activeElement as HTMLElement).dataset.id : null;
      box.innerHTML = L.map(function (x: { id: string | (() => void) | undefined; on: any; i: string; n: string | (() => void) | undefined }) { return '<button type="button" role="option" data-id="' + esc(x.id!) + '" aria-selected="' + !!x.on + '">' + (x.i || "") + "<span>" + esc(x.n!) + "</span>" + (x.on ? ic("check") : "") + "</button>"; }).join("") + (o.make && q.trim() && !L.some(function (x: Folder) { return x.n.toLowerCase() === q.trim().toLowerCase(); }) ? '<button type="button" data-make>' + ic("plus") + "<span>Make \u201c" + esc(q.trim()) + "\u201d</span></button>" : "") + (o.foot || []).map(function (f, i) { return (i ? "" : "<hr>") + '<button type="button" data-foot="' + i + '">' + ic(f[0] as string) + "<span>" + esc(f[1]) + "</span></button>"; }).join("");
      if (had) { var b = box.querySelector('[data-id="' + CSS.escape(had) + '"]'); if (b) b.focus(); } d.place();
    }
    if (o.find) { var inp = d.firstChild as HTMLInputElement; inp.addEventListener("input", function () { q = inp.value; draw(); }); inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var b = box.querySelector("button"); if (b && q.trim()) b.click(); } }); }
    box.addEventListener("click", function (e) {
      var b = (e.target as HTMLElement).closest("button"); if (!b) return; if ("foot" in b.dataset) { var f = o.foot![b.dataset.foot as unknown as number]; shut(); return f[2](btn); }
      if ("make" in b.dataset) { o.make!(q.trim()); q = ""; (d.firstChild as HTMLInputElement).value = ""; (d.firstChild as HTMLElement).focus(); return draw(); } o.pick(b.dataset.id!); if (o.multi) draw(); else shut(true);
    });
    draw(); if (o.find && !matchMedia("(pointer:coarse)").matches) (d.firstChild as HTMLElement).focus(); else { var on = box.querySelector("[aria-selected=true]") || box.querySelector("button"); if (on) on.focus({ preventScroll: true }); } return d;
  }

  window.TaskPage = { mount: function (host, o: any) {
    var B = o.board, root = document.createElement("div"), ui = { v: o.view || "list", group: "col", sort: "hand" } as { v: string; group: string; sort: string; seen: any }, all: Record<string, { v: string | undefined; group: string | string[]; sort: string | string[]; seen: any }> = {}, F: any = { q: "", col: [], who: [], lab: [], pri: [], type: [], due: "" }, cur = "", month: Date = null!, dead = false, adding: string = "", drag: DragState = null!, late = 0, folded: Record<string, boolean> = {}, urls: Record<string, string> = {}, clicked = 0, seen: Record<string, number> = {};
    if (o.keep !== false) try { all = JSON.parse(localStorage.getItem(UIK) || "{}") || {}; Object.assign(ui, all[B.id]); } catch (e) {} if (["list", "board", "cal"].indexOf(ui.v!) < 0) ui.v = "list"; seen = ui.seen = ui.seen || Object.assign({}, B.talk); /* how many messages of each task I have read */
    function keepUi() { if (o.keep === false) return; try { all = JSON.parse(localStorage.getItem(UIK) || "{}") || {}; } catch (e) { all = {}; } all[B.id] = ui; try { localStorage.setItem(UIK, JSON.stringify(all)); } catch (e) {} }
    root.className = "tk"; root.innerHTML = '<div class="tk-top"><input class="tk-title" type="text" maxlength="300" placeholder="Untitled" aria-label="Title" spellcheck="false"><div class="tk-tabs" role="tablist">' + [["list", "List"], ["board", "Board"], ["cal", "Calendar"]].map(function (v) { return '<button type="button" role="tab" aria-label="' + v[1] + '" data-v="' + v[0] + '">' + ic(v[0]) + "<span>" + v[1] + "</span></button>"; }).join("") +
      '</div><div class="tk-tools"><label class="tk-find">' + ic("search") + '<input type="search" placeholder="Find a task" aria-label="Find a task"></label><button type="button" class="tk-b" data-a="filter">' + ic("filter") + '<span>Filter</span><i hidden></i></button><button type="button" class="tk-b" data-a="sort">' + ic("sort") + '<span>Sort</span></button><button type="button" class="tk-b tk-go" data-a="new">' + ic("plus") + "<span>New task</span></button></div></div>" +
      '<div class="tk-main"><div class="tk-body"></div></div><div class="tk-veil" hidden></div><div class="tk-side" role="dialog" aria-label="Task" tabindex="-1" hidden></div><div class="tk-snack" role="status" hidden></div><input type="file" multiple hidden>';
    host.appendChild(root); var $ = function <E extends Element = HTMLElement>(s: string): E { return root.querySelector(s); }, body = $(".tk-body"), side = $(".tk-side"), veil = $(".tk-veil"), title = $(".tk-title"), fileIn = root.lastChild as HTMLInputElement, snackT: NodeJS.Timeout | number = 0; (title as HTMLInputElement).value = o.title || "";
    function snack(text: string, name?: string, fn?: () => void) { var s = $(".tk-snack"); clearTimeout(snackT); s.innerHTML = "<span>" + esc(text) + "</span>" + (fn ? '<button type="button">' + esc(name!) + "</button>" : ""); s.hidden = false; if (fn) (s.lastChild as HTMLElement).onclick = function () { s.hidden = true; fn(); }; snackT = setTimeout(function () { s.hidden = true; }, 6000); }

    /* ---------- what is there ---------- */
    var cols = function () { return B.list("col"); }, labels = function () { return B.list("label"); }, person = function (k: string) { return B.people.filter(function (p: { key: string }) { return p.key === k; })[0] || { key: k, name: "Someone", picture: "" }; }, who = function (t: Task) { return t.who || []; };
    function kids() { var m: Record<string, { subs: any[]; files: any[] }> = {}; B.list("sub").forEach(function (s: { task: string }) { (m[s.task] = m[s.task] || { subs: [], files: [] }).subs.push(s); }); B.list("file").forEach(function (f: { task: string }) { (m[f.task] = m[f.task] || { subs: [], files: [] }).files.push(f); }); return m; }
    function colOf(t: Task) { var C = cols(); return C.filter(function (c: { id: string }) { return c.id === t.col; })[0] || C[0] || { id: "", n: "", c: COL[0] }; }
    function fits(t: Task) { if (F.q && (t.t + " " + (t.d || "") + " #" + (t.num || "")).toLowerCase().indexOf(F.q) < 0) return false; if (F.col.length && F.col.indexOf(colOf(t).id) < 0) return false; if (F.who.length && !F.who.some(function (k: string) { return k === "-" ? !who(t).length : who(t).indexOf(k) >= 0; })) return false; if (F.lab.length && !F.lab.some(function (k: string) { return (t.lab || []).indexOf(k) >= 0; })) return false; if (F.pri.length && F.pri.indexOf(String(t.pri || 0)) < 0) return false; if (F.type.length && F.type.indexOf(t.type || "task") < 0) return false;
      if (F.due === "late") return !!t.due && t.due < day() && !t.done; if (F.due === "week") { var e = new Date(); e.setDate(e.getDate() + 7); return !!t.due && t.due >= day() && t.due <= TaskStore.today(e) && !t.done; } return F.due !== "none" || !t.due; }
    function sorted(L: any) { var s = ui.sort; if (s === "hand") return L; return L.slice().sort(function (a: Task, b: Task) { return s === "due" ? (a.due || "9") < (b.due || "9") ? -1 : (a.due || "9") > (b.due || "9") ? 1 : 0 : s === "pri" ? (b.pri || 0) - (a.pri || 0) : (b.made || 0) - (a.made || 0); }); }
    function shown() { return sorted(B.list("task").filter(fits)); }
    function face(p: any, big?: boolean) { return '<span class="tk-face' + (big ? " big" : "") + (p.wait ? " wait" : "") + '" data-tip="' + esc(p.name) + '">' + (p.picture ? '<img src="' + esc(p.picture) + '" alt="" referrerpolicy="no-referrer">' : esc((p.name || "?").trim().charAt(0).toUpperCase())) + "</span>"; }
    function faces(t: Task) { var W = who(t); return W.length ? '<span class="tk-faces" aria-label="' + esc(W.map(function (k) { return person(k).name; }).join(", ")) + '">' + W.slice(0, 3).map(function (k) { return face(person(k)); }).join("") + (W.length > 3 ? '<span class="tk-face">+' + (W.length - 3) + "</span>" : "") + "</span>" : ""; }
    function due(t: Task) { return t.due ? '<span class="tk-due' + (t.done ? "" : t.due < day() ? " late" : t.due === day() ? " now" : "") + '">' + ic("cal") + when(t.due) + "</span>" : ""; }
    function tags(t: Task) { var L = labels(); return (t.lab || []).map(function (k) { return L.filter(function (l: { id: string }) { return l.id === k; })[0]; }).filter(Boolean).map(function (l) { return '<span class="tk-tag" style="--c:' + l.c + '">' + esc(l.n) + "</span>"; }).join(""); }
    function small(t: Task, K: Record<string, { subs: any[]; files: File[]; }>) { var k = K[t.id] || { subs: [], files: [] }, n = B.talk[t.id] || 0; return (k.subs.length ? "<span>" + ic("subs") + k.subs.filter(function (s) { return s.done; }).length + "/" + k.subs.length + "</span>" : "") + (k.files.length ? "<span>" + ic("clip") + k.files.length + "</span>" : "") + (n ? '<span class="' + (n > (seen[t.id] || 0) && t.id !== cur ? "new" : "") + '">' + ic("chat") + n + "</span>" : "") + (t.rep ? '<span data-tip="' + REP[t.rep] + '">' + ic("rep") + "</span>" : ""); }
    var tick = function (t: Task) { return '<button type="button" class="tk-tick" role="checkbox" aria-checked="' + !!t.done + '" aria-label="Done"' + (B.edit ? "" : " disabled") + ">" + ic("check") + "</button>"; };

    /* ---------- changing it ---------- */
    function moveTo(id: string, col: string | number, pos: number) { var t = B.get(id), c = cols().filter(function (x: { id: string }) { return x.id === col; })[0]; if (!t || !c) return; var f: Task = { col: col } as Task; if (pos !== undefined) f.pos = pos; if (!!c.end !== !!t.done) f.done = c.end ? Date.now() : 0; B.set(id, f); if (f.done) next(t); }
    /* a task that repeats: the next one is there as soon as this one is done */
    function next(t: Task) { if (!t.rep) return; var C = cols(), to = C.filter(function (c: { end: any }) { return !c.end; })[0]; if (!to) return; var n = make(t.t, { d: t.d, col: to.id, who: who(t), pri: t.pri || 0, lab: t.lab || [], type: t.type || "task", rep: t.rep, due: again(t.due, t.rep) } as Task); (kids()[t.id] || { subs: [] }).subs.forEach(function (s) { B.add("sub", { task: n, t: s.t, done: 0, pos: s.pos }); }); B.set(t.id, { rep: "" }); snack("Next one: " + when(B.get(n).due)); }
    function flip(id: string) { var t = B.get(id), C = cols(); if (!t) return; var end = C.filter(function (c: { end: any }) { return c.end; })[0], start = C.filter(function (c: { end: any }) { return !c.end; })[0]; if (!t.done) { if (end) moveTo(id, end.id, top(end.id)); else { B.set(id, { done: Date.now() }); next(t); } } else if (colOf(t).end && start) moveTo(id, start.id, top(start.id)); else B.set(id, { done: 0 }); }
    function top(col: string) { var L = B.list("task").filter(function (t: Task) { return t.col === col; }); return L.length ? L[0].pos - 1 : 1; }
    function low(col: string | number) { var L = B.list("task").filter(function (t: Task) { return t.col === col; }); return L.length ? L[L.length - 1].pos + 1 : 1; }
    function make(text: string, f?: any) { var C = cols(); if (!C.length) return ""; var col = (f && f.col) || C[0].id, end = (C.filter(function (c: { id: any }) { return c.id === col; })[0] || {}).end; return B.add("task", Object.assign({ t: text, d: "", col: col, pos: low(col), who: [], pri: 0, lab: [], start: "", due: "", type: "task", rep: "", made: Date.now(), done: end ? Date.now() : 0, by: B.me || "" }, f)); }
    function remove(id: string) { var t = B.get(id); if (!t) return; if (cur === id) show(""); B.set(id, { x: Date.now() }); snack("Deleted \u201c" + (t.t || "Untitled").slice(0, 40) + "\u201d", "Undo", function () { B.set(id, { x: 0 }); }); }
    /* ---------- copy, cut and paste, also to another board. Columns, labels and people are matched by name: the other board has its own */
    function take(id: string, cut?: boolean, e?: ClipboardEvent) {
      if (cur) saveOpen(); var t = B.get(id); if (!t) return; var k = kids()[id] || { subs: [], files: [] }, L = labels(), one: ClipTask = { t: t, col: colOf(t).n, lab: (t.lab || []).map(function (i: string) { return L.filter(function (l: { id: string }) { return l.id === i; })[0]; }).filter(Boolean).map(function (l: { n: string; c: string }) { return { n: l.n, c: l.c }; }), subs: k.subs.map(function (s) { return { t: s.t, done: s.done, pos: s.pos }; }), files: k.files.map(function (f) { return { id: f.id, n: f.n, type: f.type }; }) };
      var li = function (x: { t: string; done?: number }) { return '<li data-checked="' + !!x.done + '">' + (esc(x.t) || "Untitled") + "</li>"; };
      HubClip.put("tasks", { tasks: [one] }, { text: [t.t || "Untitled"].concat(one.subs.map(function (s) { return "- " + s.t; })).join("\n"), html: '<ul class="checklist">' + li(t) + one.subs.map(li).join("") + "</ul>", cut: cut, e: e }); if (cut && B.edit) remove(id);
    }
    function put(col?: string) {
      HubClip.get().then(function (c) {
        if (!c || c.kind !== "tasks" || dead || !B.edit) return; var C = cols(), made: string[] = [], lost = 0, wait: Promise<unknown> = Promise.resolve(); if (!C.length) return;
        (c.data.tasks as ClipTask[]).forEach(function (x) {
          var t = x.t, to = C.filter(function (k: TaskColumn) { return k.id === col; })[0] || C.filter(function (k: TaskColumn) { return k.n.toLowerCase() === x.col.toLowerCase(); })[0] || C[0], r = B.recs[t.id];
          if (c.cut && r && r.f.x) { B.set(t.id, { x: 0 }); moveTo(t.id, to.id, low(to.id)); made.push(t.id); return; } /* cut from this board: the same task, with its messages */
          var id = make(t.t, { d: t.d || "", col: to.id, who: who(t).filter(function (k) { return B.people.some(function (p: { key: string }) { return p.key === k; }); }), pri: t.pri || 0, type: t.type || "task", start: t.start || "", due: t.due || "", rep: t.rep || "", lab: x.lab.map(function (l) { var has = labels().filter(function (y: { n: string }) { return y.n.toLowerCase() === l.n.toLowerCase(); })[0]; return has ? has.id : B.add("label", { n: l.n, c: l.c }); }) });
          made.push(id); x.subs.forEach(function (s) { B.add("sub", { task: id, t: s.t, done: s.done || 0, pos: s.pos }); });
          x.files.forEach(function (f) { wait = wait.then(function () { return HubFiles.get(f.id); }).then(function (g: { blob?: Blob }) { if (!g || !g.blob) throw new Error("away"); return B.attach(id, new File([g.blob], f.n, { type: f.type })); }).catch(function () { lost++; }); });
        });
        added(made); wait.then(function () { if (lost && !dead) snack(lost > 1 ? lost + " files didn\u2019t come along" : "One file didn\u2019t come along"); });
      });
    }
    function added(ids: string[]) { draw(); var el = body.querySelector<HTMLElement>('[data-id="' + ids[0] + '"]'); if (el) { el.scrollIntoView({ block: "nearest", inline: "nearest" }); el.focus({ preventScroll: true }); } snack(ids.length > 1 ? ids.length + " tasks added" : "Task added", "Undo", function () { ids.forEach(function (i) { B.set(i, { x: Date.now() }); }); }); }
    /* the task a key is about: the one that is open, or has the focus */
    function aim() { var a = document.activeElement as HTMLElement, r = a && body.contains(a) && a.closest<HTMLElement>("[data-id]"); return cur || (r ? r.dataset.id! : ""); }
    function clipKey(e: ClipboardEvent) {
      var x = e.target as HTMLElement; if (dead || !window.HubClip || e.defaultPrevented || !root.isConnected || !(root.contains(x) || x === document.body) || (x.closest && x.closest("input,textarea,[contenteditable=true]"))) return; var id = aim();
      if (e.type !== "paste") { if (id && !String(getSelection() || "").trim()) take(id, e.type === "cut", e); return; } if (!B.edit || cur) return;
      var h = HubClip.of(e), col = id && ui.v === "board" ? colOf(B.get(id)).id : undefined; if (h && h.kind === "tasks") { e.preventDefault(); return put(col); }
      var L = h ? [] : linesOf(e.clipboardData!.getData("text/plain")); if (L.length && cols().length) { e.preventDefault(); added(L.map(function (s) { return make(s, col ? { col: col } : {}); })); } /* words from anywhere: a task for each line */
    }
    ["copy", "cut", "paste"].forEach(function (k) { document.addEventListener(k, clipKey as EventListener); });
    /* for a right-click: the task or the column there. The window for it is the notes app's */
    function menuFor(at: HTMLElement) {
      if (at.closest("input,textarea")) return null; var r = at.closest<HTMLElement>("[data-id]"), id = r && body.contains(r) ? r.dataset.id! : "", c = at.closest<HTMLElement>(".tk-col"), h = HubClip.head(), can = B.edit && !!h && h.kind === "tasks", t = id && B.get(id);
      if (!t) return can && body.contains(at) ? [["paste", "Paste", function () { put(c ? c.dataset.col : undefined); }]] : null;
      return [t.t || "Untitled", { caps: (B.edit ? [["cut", "Cut", function () { take(id, true); }]] : []).concat([["copy", "Copy", function () { take(id); }]], can ? [["paste", "Paste", function () { put(ui.v === "board" ? colOf(t).id : undefined); }]] : []) }, ["expand", "Open", function () { show(id); }]].concat(B.edit ? [["tick", t.done ? "Not done" : "Done", function () { flip(id); }], null, ["trash", "Delete", function () { remove(id); }]] as any : []);
    }
    function between(a: TaskColumn, b: TaskColumn, col: string) { if (!a && !b) return 1; if (!a) return b.pos - 1; if (!b) return a.pos + 1; if (b.pos - a.pos > 1e-6) return (a.pos + b.pos) / 2; B.list("task").filter(function (t: Task) { return t.col === col; }).forEach(function (t: Task, i: number) { B.set(t.id, { pos: i + 1 }); }); return (B.get(a.id).pos + B.get(b.id).pos) / 2; }

    /* ---------- the board ---------- */
    function card(t: Task, K: Record<string, { subs: any[]; files: File[]; }>) { var s = small(t, K), g = tags(t), f = faces(t), d = due(t); return '<article class="tk-card' + (t.done ? " done" : "") + (t.id === cur ? " on" : "") + '" data-id="' + t.id + '" tabindex="0" aria-label="' + esc(t.t || "Untitled") + '">' + (g ? '<div class="tk-tags">' + g + "</div>" : "") + '<div class="tk-n">' + tick(t) + "<b>" + (esc(t.t) || "Untitled") + "</b></div>" + ('<div class="tk-m"><span class="tk-num">' + kind(t) + (t.num ? "#" + t.num : "") + "</span>" + (t.pri ? '<span data-tip="' + PRI[t.pri] + '">' + bars(t.pri) + "</span>" : "") + d + s + f + "</div>") + "</article>"; }
    function boardView() {
      var T = shown(), K = kids(), C = cols();
      return '<div class="tk-cols">' + C.map(function (c: Folder) { var L = T.filter(function (t: Task) { return colOf(t).id === c.id; }); return '<section class="tk-col" data-col="' + c.id + '" style="--c:' + c.c + '" aria-label="' + esc(c.n) + '"><header><i></i><b>' + esc(c.n) + "</b><small>" + L.length + "</small>" + (B.edit ? '<button type="button" data-a="col" aria-label="Column options">' + ic("dots") + '</button><button type="button" data-a="add" aria-label="New task in ' + esc(c.n) + '">' + ic("plus") + "</button>" : "") + '</header><div class="tk-list">' + L.map(function (t: Task) { return card(t, K); }).join("") + "</div>" + (B.edit ? (adding === c.id ? '<div class="tk-new"><textarea class="ta-plain" rows="2" maxlength="300" placeholder="What needs doing?" aria-label="New task"></textarea></div>' : '<button type="button" class="tk-add" data-a="add">' + ic("plus") + "Add a task</button>") : "") + "</section>"; }).join("") + (B.edit ? '<button type="button" class="tk-addcol" data-a="newcol">' + ic("plus") + "Add a column</button>" : "") + "</div>";
    }

    /* ---------- the list ---------- */
    function groups(T: Task[]) {
      var g = ui.group; if (g === "none") return [{ k: "all", n: "", L: T }]; if (g === "col") return cols().map(function (c: Folder) { return { k: c.id, n: c.n, c: c.c, L: T.filter(function (t) { return colOf(t).id === c.id; }), add: { col: c.id } }; });
      if (g === "who") return B.people.map(function (p: TaskPerson) { return { k: p.key, n: p.name, i: face(p), L: T.filter(function (t) { return who(t).indexOf(p.key) >= 0; }), add: { who: [p.key] } }; }).concat([{ k: "-", n: "Nobody yet", L: T.filter(function (t) { return !who(t).length; }), add: {} }]).filter(function (x: { L: string }) { return x.L.length; });
      if (g === "pri") return [4, 3, 2, 1, 0].map(function (p) { return { k: "p" + p, n: p ? PRI[p] : "No priority", i: bars(p), L: T.filter(function (t) { return (t.pri || 0) === p; }), add: { pri: p } }; }).filter(function (x) { return x.L.length; });
      return labels().map(function (l: Folder) { return { k: l.id, n: l.n, c: l.c, L: T.filter(function (t) { return (t.lab || []).indexOf(l.id) >= 0; }), add: { lab: [l.id] } }; }).concat([{ k: "-", n: "No label", L: T.filter(function (t) { return !(t.lab || []).length; }), add: {} }]).filter(function (x: { L: string }) { return x.L.length; });
    }
    function row(t: Task, K: Record<string, { subs: any[]; files: any[]; }>) { var c = colOf(t), dis = B.edit ? "" : " disabled"; return '<div class="tk-row' + (t.done ? " done" : "") + (t.id === cur ? " on" : "") + '" data-id="' + t.id + '" tabindex="0" aria-label="' + esc(t.t || "Untitled") + '">' + tick(t) + '<div class="tk-rn">' + kind(t) + '<b>' + (esc(t.t) || "Untitled") + '</b><span class="tk-m">' + (t.num ? '<span class="tk-num">#' + t.num + "</span>" : "") + small(t, K) + '</span></div><button type="button" class="tk-cell" data-p="col"' + dis + ' aria-label="Status"><span class="tk-st" style="--c:' + c.c + '"><i></i>' + esc(c.n) + '</span></button><button type="button" class="tk-cell" data-p="who"' + dis + ' aria-label="Assignee">' + (faces(t) || '<em>' + ic("person") + "</em>") + '</button><button type="button" class="tk-cell" data-p="due"' + dis + ' aria-label="Due date">' + (due(t) || "<em>" + ic("cal") + "</em>") + '</button><button type="button" class="tk-cell" data-p="pri"' + dis + ' aria-label="Priority">' + (t.pri ? bars(t.pri) + "<span>" + PRI[t.pri] + "</span>" : "<em>" + ic("flag") + "</em>") + '</button><button type="button" class="tk-cell" data-p="lab"' + dis + ' aria-label="Labels">' + (tags(t) || "<em>" + ic("tag") + "</em>") + "</button></div>"; }
    function listView() { var K = kids(); return '<div class="tk-table"><div class="tk-hd"><span></span><span>Task</span><span>Status</span><span>Assignee</span><span>Due</span><span>Priority</span><span>Labels</span></div>' + groups(shown()).map(function (g: { k: string; n: string | (() => void) | undefined; i: string; c: Folder; L: Task[] }) { var f = folded[g.k as string]; return '<section data-g="' + esc(g.k) + '">' + (g.n ? '<button type="button" class="tk-gh" data-a="fold" aria-expanded="' + !f + '">' + ic("chev") + (g.i || (g.c ? '<i style="--c:' + g.c + '"></i>' : "")) + "<b>" + esc(g.n) + "</b><small>" + g.L.length + "</small></button>" : "") + (f ? "" : g.L.map(function (t: Task) { return row(t, K); }).join("") + (B.edit && cols().length ? (adding === "g" + g.k ? '<div class="tk-new"><textarea class="ta-plain" rows="1" maxlength="300" placeholder="What needs doing?" aria-label="New task"></textarea></div>' : '<button type="button" class="tk-add" data-a="gadd">' + ic("plus") + "Add a task</button>") : "")) + "</section>"; }).join("") + "</div>"; }

    /* ---------- the calendar ---------- */
    function calView() {
      if (!month) { month = new Date(); month.setDate(1); } var y = month.getFullYear(), m = month.getMonth(), first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7, n = Math.ceil((lead + new Date(y, m + 1, 0).getDate()) / 7) * 7, T = shown(), h = "";
      for (var i = 0; i < n; i++) { var d = new Date(y, m, 1 - lead + i), s = TaskStore.today(d), L = T.filter(function (t: Task) { return t.due === s; }); h += '<div class="tk-day' + (d.getMonth() !== m ? " out" : "") + (s === day() ? " now" : "") + (L.length ? "" : " free") + '" data-day="' + s + '"><span class="tk-dn"><small>' + d.toLocaleDateString("en-GB", { weekday: "short" }) + "</small>" + d.getDate() + "</span>" + (B.edit && cols().length ? '<button type="button" data-a="dadd" aria-label="New task on ' + d.toLocaleDateString("en-GB", { day: "numeric", month: "long" }) + '">' + ic("plus") + "</button>" : "") + L.map(function (t: Task) { return '<button type="button" class="tk-chip' + (t.done ? " done" : t.due! < day() ? " late" : "") + '" data-id="' + t.id + '" style="--c:' + colOf(t).c + '">' + (esc(t.t) || "Untitled") + "</button>"; }).join("") + (adding === s ? '<div class="tk-new"><textarea class="ta-plain" rows="2" maxlength="300" placeholder="What needs doing?" aria-label="New task"></textarea></div>' : "") + "</div>"; }
      return '<div class="tk-cal"><div class="tk-ch"><b>' + month.toLocaleDateString("en-GB", { month: "long", year: "numeric" }) + '</b><button type="button" data-a="prev" aria-label="Month before">' + ic("back") + '</button><button type="button" data-a="next" aria-label="Month after">' + ic("chev") + '</button><button type="button" class="tk-b" data-a="today">Today</button></div><div class="tk-wk">' + ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(function (x) { return "<span>" + x + "</span>"; }).join("") + '</div><div class="tk-grid">' + h + "</div></div>";
    }

    function draw() {
      if (dead) return; if (drag && drag.on) { late = 1; return; } late = 0;
      var keep = body.querySelector<HTMLInputElement>(".tk-new textarea"), text = keep ? keep.value : "", had = keep && document.activeElement === keep, foc = !had && body.contains(document.activeElement) && document.activeElement!.closest("[data-id]"), fid = foc && foc.dataset.id, sc: Record<string, any> = {}, x = body.firstChild ? (body.firstChild as HTMLElement).scrollLeft : 0, y = body.scrollTop;
      body.querySelectorAll(".tk-col").forEach(function (c) { sc[c.dataset.col!] = c.querySelector(".tk-list").scrollTop; });
      root.dataset.v = ui.v; root.classList.toggle("tk-ro", !B.edit); root.querySelectorAll("[data-v][role=tab]").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.v === ui.v); }); (title as HTMLInputElement).readOnly = !B.own && !o.rename; $('[data-a="new"]').hidden = !B.edit || !cols().length; $('[data-a="sort"]').hidden = ui.v === "cal";
      var nf = (F.col.length ? 1 : 0) + (F.who.length ? 1 : 0) + (F.lab.length ? 1 : 0) + (F.pri.length ? 1 : 0) + (F.type.length ? 1 : 0) + (F.due ? 1 : 0), fi = $('[data-a="filter"] i'); fi.hidden = !nf; fi.textContent = nf as unknown as string;
      body.innerHTML = ui.v === "list" ? listView() : ui.v === "cal" ? calView() : boardView(); if (body.firstChild) (body.firstChild as HTMLElement).scrollLeft = x; body.scrollTop = y;
      body.querySelectorAll(".tk-col").forEach(function (c) { if (sc[c.dataset.col!]) c.querySelector(".tk-list").scrollTop = sc[c.dataset.col!]; });
      var n = body.querySelector<HTMLInputElement>(".tk-new textarea"); if (n) { n.value = text; if (had || !keep) n.focus({ preventScroll: !!had }); if (!keep) n.scrollIntoView({ block: "nearest", inline: "nearest" }); }
      if (fid) { var b = body.querySelector('[data-id="' + fid + '"]'); if (b) b.focus({ preventScroll: true }); }
      if (popEl && popEl._b && (popEl._b as HTMLElement)._at && ((popEl._b as HTMLElement)._at.id || (popEl._b as HTMLElement)._at.col)) hold(root);
    }
    var htmlT: NodeJS.Timeout | number = 0; function changed() { draw(); if (cur) paint(); if (o.onHtml) { clearTimeout(htmlT); htmlT = setTimeout(function () { htmlT = 0; o.onHtml(B.html()); }, 400); } }

    /* ---------- pickers, on a card's row and in the task ---------- */
    function setter(id: string | null | undefined, k: string) { return function (btn: HTMLElement) { var t = function () { return B.get(id) || {}; };
      if (k === "col") return choose(btn, { items: function () { return cols().map(function (c: Folder) { return { id: c.id, n: c.n, on: colOf(t()).id === c.id, i: '<i class="tk-dot" style="--c:' + c.c + '"></i>' }; }); }, pick: function (c) { moveTo(id!, c, low(c)); } });
      if (k === "pri") return choose(btn, { items: function () { return [4, 3, 2, 1, 0].map(function (p) { return { id: String(p), n: PRI[p], on: (t().pri || 0) === p, i: bars(p) }; }); }, pick: function (p) { B.set(id, { pri: +p }); } });
      if (k === "type") return choose(btn, { items: function () { return Object.keys(TYPE).map(function (x) { return { id: x, n: (TYPE as Record<string, string[]>)[x][0], on: (t().type || "task") === x, i: sign(x) }; }); }, pick: function (x) { B.set(id, { type: x }); } });
      if (k === "rep") return choose(btn, { items: function () { return Object.keys(REP).map(function (x) { return { id: x, n: REP[x], on: (t().rep || "") === x }; }); }, pick: function (x) { var f: { rep: string | number; due: string } = { rep: x } as { rep: any; due: any }; if (x && !t().due) f.due = day(); B.set(id, f); } });
      var turn = function (f: string, v: string | number) { var L = (t()[f] || []).slice(), i = L.indexOf(v), x: Record<string, any> = {}; if (i < 0) L.push(v); else L.splice(i, 1); x[f] = L; B.set(id, x); };
      if (k === "who") return choose(btn, { multi: 1, find: B.people.length > 6 ? "Find someone" : "", items: function () { return B.people.map(function (p: { key: string; name: string }) { return { id: p.key, n: p.key === B.me && p.name !== "Me" ? p.name + " (you)" : p.name, on: who(t()).indexOf(p.key) >= 0, i: face(p) }; }); }, pick: function (p) { turn("who", p); }, foot: (B.own && o.invite ? [["plus", "Invite people", function () { o.invite(); }]] : null)! });
      if (k === "lab") return choose(btn, { multi: 1, find: "Find or make a label", items: function () { return labels().map(function (l: Folder) { return { id: l.id, n: l.n, on: (t().lab || []).indexOf(l.id) >= 0, i: '<i class="tk-dot" style="--c:' + l.c + '"></i>' }; }); }, pick: function (l) { turn("lab", l); }, make: function (n: string) { turn("lab", B.add("label", { n: n, c: COL[(labels().length + 1) % COL.length] })); }, foot: (labels().length ? [["edit", "Change labels", function () { editLabels(btn); }]] : null)! });
      dates(btn, id); }; }
    function dates(btn: HTMLElement, id: string | null | undefined) {
      var d = pop(btn, "tk-date"); if (!d) return; var in_ = function (n: number) { var x = new Date(); x.setDate(x.getDate() + n); return TaskStore.today(x); }, t = B.get(id) || {}, mon = (8 - new Date().getDay()) % 7 || 7;
      d.innerHTML = '<div class="tk-ops">' + ([["Today", in_(0)], ["Tomorrow", in_(1)], ["Monday", in_(mon)], ["In a week", in_(7)]] as [string, any][]).map(function (x) { return '<button type="button" data-d="' + x[1] + '"><span>' + x[0] + "</span><small>" + dateOf(x[1]).toLocaleDateString("en-GB", { weekday: "short", day: "numeric" }) + "</small></button>"; }).join("") + '</div><label>Due<input type="date" name="due" value="' + (t.due || "") + '"></label><label>Start<input type="date" name="start" value="' + (t.start || "") + '"></label>' + (t.due || t.start ? '<div class="tk-ops"><button type="button" data-d="">' + ic("x") + "<span>No date</span></button></div>" : "");
      d.addEventListener("click", function (e: PointerEvent) { var b = (e.target as HTMLElement).closest("[data-d]"); if (b) { B.set(id, b.dataset.d ? { due: b.dataset.d } : { due: "", start: "" }); shut(true); } }); d.addEventListener("change", function (e: PointerEvent) { var f: Record<string, string> = {}; f[(e.target as HTMLInputElement).name] = (e.target as HTMLInputElement).value; B.set(id, f); }); d.place(); d.querySelector("button").focus();
    }
    function editLabels(btn: HTMLElement) {
      var d = pop(btn, "tk-labs"); if (!d) return; var list = function () { d.innerHTML = labels().map(function (l: Folder) { return '<div data-l="' + l.id + '"><button type="button" class="tk-dot" style="--c:' + l.c + '" aria-label="Colour"></button><input type="text" maxlength="40" value="' + esc(l.n) + '" aria-label="Name"><button type="button" data-del aria-label="Delete">' + ic("trash") + "</button></div>"; }).join(""); d.place(); };
      d.addEventListener("click", function (e: PointerEvent) { var r = (e.target as HTMLElement).closest("[data-l]"), l = r && B.get(r.dataset.l); if (!l) return; if ((e.target as HTMLElement).closest("[data-del]")) { B.set(l.id, { x: Date.now() }); return labels().length ? list() : shut(true); } if ((e.target as HTMLElement).closest(".tk-dot")) { B.set(l.id, { c: COL[(COL.indexOf(l.c) + 1) % COL.length] }); list(); } });
      d.addEventListener("change", function (e: PointerEvent) { var r = (e.target as HTMLElement).closest("[data-l]"); if (r && (e.target as HTMLInputElement).value.trim()) B.set(r.dataset.l, { n: (e.target as HTMLInputElement).value.trim() }); }); list();
    }
    function columnMenu(btn: HTMLElement, id: string | undefined) {
      var c = B.get(id), C = cols(), i = C.findIndex(function (x: { id: string | undefined }) { return x.id === id; }), n = B.list("task").filter(function (t: Task) { return colOf(t).id === id; }).length, d = pop(btn, "tk-colm"); if (!d) return;
      d.innerHTML = '<input type="text" class="tk-q" maxlength="60" value="' + esc(c.n) + '" aria-label="Name"><div class="tk-sw">' + COL.map(function (x) { return '<button type="button" data-c="' + x + '" style="--c:' + x + '" aria-label="Colour" aria-pressed="' + (x === c.c) + '"></button>'; }).join("") + '</div><div class="tk-ops"><button type="button" data-x="end" role="checkbox" aria-checked="' + !!c.end + '">' + ic("check") + "<span>Tasks here are done</span></button>" + (window.HubClip && (HubClip.head() || {} as { kind?: string }).kind === "tasks" ? '<button type="button" data-x="paste">' + ic("copy") + "<span>Paste the copied task</span></button>" : "") + (i > 0 ? '<button type="button" data-x="left">' + ic("back") + "<span>Move left</span></button>" : "") + (i < C.length - 1 ? '<button type="button" data-x="right">' + ic("chev") + "<span>Move right</span></button>" : "") + (C.length > 1 ? '<button type="button" data-x="del">' + ic("trash") + "<span>Delete column" + (n ? "<small>Its " + (n > 1 ? n + " tasks go" : "task goes") + " to " + esc(C[i ? i - 1 : 1].n) + "</small>" : "") + "</span></button>" : "") + "</div>";
      var name = d.firstChild as HTMLInputElement, save = function () { var v = name.value.trim(); if (v && v !== c.n) B.set(id, { n: v }); }; name.addEventListener("change", save); name.addEventListener("keydown", function (e) { if (e.key === "Enter") { save(); shut(true); } });
      d.addEventListener("click", function (e: PointerEvent) {
        var b = (e.target as HTMLElement).closest("button"); if (!b) return; if (b.dataset.c) { B.set(id, { c: b.dataset.c }); return shut(true); } var x = b.dataset.x; save(); shut();
        if (x === "paste") put(id);
        if (x === "end") { var end = c.end ? 0 : 1; B.set(id, { end: end }); B.list("task").forEach(function (t: Task) { if (t.col === id && !!t.done !== !!end) B.set(t.id, { done: end ? Date.now() : 0 }); }); }
        if (x === "left" || x === "right") { var to = C[i + (x === "left" ? -1 : 1)]; C.forEach(function (k: { id: string | undefined }, j: number) { B.set(k.id, { pos: j === i ? C.indexOf(to) + 1 : k === to ? i + 1 : j + 1 }); }); }
        if (x === "del") { var near = C[i ? i - 1 : 1], moved = B.list("task").filter(function (t: Task) { return colOf(t).id === id; }).map(function (t: Task) { var was = { id: t.id, col: t.col, pos: t.pos, done: t.done }; moveTo(t.id, near.id, low(near.id)); return was; }); B.set(id, { x: Date.now() }); snack("Deleted \u201c" + c.n + "\u201d", "Undo", function () { B.set(id, { x: 0 }); moved.forEach(function (m: Task) { B.set(m.id, { col: m.col, pos: m.pos, done: m.done || 0 }); }); }); }
      }); d.place(); if (!matchMedia("(pointer:coarse)").matches) name.select();
    }
    function filters(btn: HTMLElement | null) {
      var d = pop(btn as HTMLElement, "tk-filt"); if (!d) return; var tog = function (L: (string | undefined)[], v: string | undefined) { var i = L.indexOf(v); if (i < 0) L.push(v); else L.splice(i, 1); }, chip = function (k: string, v: string, n: string, i: string, on: boolean) { return '<button type="button" data-f="' + k + '" data-id="' + esc(v) + '" aria-pressed="' + on + '">' + (i || "") + esc(n) + "</button>"; };
      function list() { var any = F.col.length || F.who.length || F.lab.length || F.pri.length || F.type.length || F.due; d.innerHTML = "<h4>Status</h4><div>" + cols().map(function (c: Folder) { return chip("col", c.id, c.n, '<i class="tk-dot" style="--c:' + c.c + '"></i>', F.col.indexOf(c.id) >= 0); }).join("") + "</div><h4>Assignee</h4><div>" + B.people.map(function (p: { key: string; name: string }) { return chip("who", p.key, p.key === B.me ? "Me" : p.name, face(p), F.who.indexOf(p.key) >= 0); }).join("") + chip("who", "-", "Nobody", "", F.who.indexOf("-") >= 0) + "</div>" + (labels().length ? "<h4>Label</h4><div>" + labels().map(function (l: Folder) { return chip("lab", l.id, l.n, '<i class="tk-dot" style="--c:' + l.c + '"></i>', F.lab.indexOf(l.id) >= 0); }).join("") + "</div>" : "") + "<h4>Priority</h4><div>" + [4, 3, 2, 1, 0].map(function (p) { return chip("pri", String(p), PRI[p], bars(p), F.pri.indexOf(String(p)) >= 0); }).join("") + "</div><h4>Type</h4><div>" + Object.keys(TYPE).map(function (x) { return chip("type", x, (TYPE as Record<string, string[]>)[x][0], sign(x), F.type.indexOf(x) >= 0); }).join("") + "</div><h4>Due</h4><div>" + [["late", "Late"], ["week", "Next 7 days"], ["none", "No date"]].map(function (x) { return chip("due", x[0], x[1], "", F.due === x[0]); }).join("") + "</div>" + (any ? '<button type="button" class="tk-clear">Clear</button>' : ""); d.place(); }
      d.addEventListener("click", function (e: PointerEvent) { var b = (e.target as HTMLElement).closest("button"); if (!b) return; if (b.className === "tk-clear") { F.col = []; F.who = []; F.lab = []; F.pri = []; F.type = []; F.due = ""; } else if (b.dataset.f === "due") F.due = (F.due === b.dataset.id ? "" : b.dataset.id); else tog(F[b.dataset.f!], b.dataset.id); list(); draw(); var n = b.dataset.f && d.querySelector('[data-f="' + b.dataset.f + '"][data-id="' + CSS.escape(b.dataset.id!) + '"]'); if (n) n.focus(); }); list();
    }
    function sorts(btn: HTMLElement | null) { choose(btn, { items: function () { var L = [["hand", "By hand"], ["due", "Due date"], ["pri", "Priority"], ["new", "Newest"]].map(function (x) { return { id: "s:" + x[0], n: x[1], on: ui.sort === x[0] }; }); return ui.v !== "list" ? L : L.concat([["col", "Group by status"], ["who", "Group by assignee"], ["pri", "Group by priority"], ["lab", "Group by label"], ["none", "No groups"]].map(function (x) { return { id: "g:" + x[0], n: x[1], on: ui.group === x[0] }; })); }, pick: function (v: any) { if (v[0] === "s") ui.sort = v.slice(2); else ui.group = v.slice(2); keepUi(); draw(); } }); }

    /* ---------- one task ---------- */
    var lines: MountLines[] = [], talkN = 0;
    function show(id: string) {
      var t = id && B.get(id), was = cur; if (was && was !== (t ? id : "")) saveOpen(); cur = t ? id : ""; veil.hidden = side.hidden = !t; $(".tk-top").inert = $(".tk-main").inert = !!t; if (!t) { side.innerHTML = ""; draw(); if (was) { var c = body.querySelector('[data-id="' + was + '"]'); if (c) c.focus({ preventScroll: true }); } return; }
      var dis = B.edit ? "" : " readonly"; lines = []; if (!was) side.dataset.tab = "in";
      side.innerHTML = '<button type="button" class="tk-x" data-a="close" aria-label="Close">' + ic("x") + '</button><header><button type="button" class="tk-tick big" role="checkbox"' + (B.edit ? "" : " disabled") + ' aria-label="Done">' + ic("check") + '</button><span class="tk-hn"></span><span class="tk-sp"></span>' + (o.link ? '<button type="button" data-a="link" aria-label="Copy link" data-tip="Copy link">' + ic("link") + "</button>" : "") + (B.edit ? '<button type="button" data-a="dup" aria-label="Duplicate" data-tip="Duplicate">' + ic("copy") + '</button><button type="button" data-a="del" aria-label="Delete" data-tip="Delete">' + ic("trash") + "</button>" : "") + '</header><div class="tk-tabs tk-two" role="tablist"><button type="button" role="tab" data-t="in">Details</button><button type="button" role="tab" data-t="chat">Chat<i hidden></i></button></div><div class="tk-pair"><div class="tk-in"><textarea class="tk-tt ta-plain" rows="1" maxlength="300" placeholder="Untitled" aria-label="Task"' + dis + '></textarea><dl class="tk-props"></dl><h4>Description</h4><div class="tk-dv" tabindex="0"></div><textarea class="tk-de ta-plain" maxlength="20000" aria-label="Description" hidden></textarea><h4>Subtasks <small class="tk-sn"></small></h4><div class="tk-subs"></div>' + (B.edit ? '<label class="tk-suba">' + ic("plus") + '<input type="text" maxlength="300" placeholder="Add a subtask"></label>' : "") + '<h4>Attachments</h4><div class="tk-files"></div></div><section class="tk-chat" aria-label="Chat"><div class="tk-box"><div class="tk-talk" aria-live="polite"></div></div><footer></footer></section></div>';
      side.querySelector<HTMLInputElement>(".tk-tt").value = t.t; foot(); tab(side.dataset.tab); paint(); hear(); draw(); if (!was) side.focus({ preventScroll: true });
    }
    /* where both sides don't fit, one shows at a time */
    function tab(k: string | undefined) { side.dataset.tab = k; side.querySelectorAll(".tk-two button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.t === k); }); }
    function read() { var said = lines.filter(function (l) { return l.what === "say"; }).length, b = side.querySelector(".tk-two i"), see = !!cur && side.querySelector(".tk-chat").offsetParent; if (see && seen[cur] !== said) { seen[cur] = said; keepUi(); } if (b) { b.hidden = !said; b.textContent = said as unknown as string; } }
    function grow(a: HTMLElement) { a.style.height = "auto"; a.style.height = Math.min(a.scrollHeight, 420) + "px"; }
    function paint() {
      var t = B.get(cur); if (!t) return show(""); var q = function <E extends Element = HTMLElement>(s: string): E { return side.querySelector(s); }, act = document.activeElement as HTMLElement, tt = q(".tk-tt"), c = colOf(t), K = kids()[cur] || { subs: [], files: [] }, dis = B.edit ? "" : " disabled", none = '<em>None</em>';
      if (act !== tt) (tt as HTMLInputElement).value = t.t; grow(tt); q(".tk-tick.big").setAttribute("aria-checked", !!t.done); side.classList.toggle("done", !!t.done);
      var had = act && act.dataset && side.contains(act) ? act.dataset.p : "", p = function (k: string, i: string, n: string, v: string) { return "<dt>" + ic(i) + n + '</dt><dd><button type="button" data-p="' + k + '"' + dis + ">" + v + "</button></dd>"; };
      q(".tk-props").innerHTML = p("col", "status", "Status", '<span class="tk-st" style="--c:' + c.c + '"><i></i>' + esc(c.n) + "</span>") + p("who", "person", "Assignee", who(t).length ? who(t).map(function (k) { return '<span class="tk-pp">' + face(person(k)) + esc(person(k).name) + "</span>"; }).join("") : none) + p("due", "cal", "Due", t.due || t.start ? (t.start ? "<span>" + when(t.start) + " \u2192</span>" : "") + (due(t) || "<em>No due date</em>") : none) + p("pri", "flag", "Priority", t.pri ? bars(t.pri) + PRI[t.pri] : none) + p("type", "file", "Type", sign(t.type) + ((TYPE as Record<string, string[]>)[t.type] || TYPE.task)[0]) + p("lab", "tag", "Labels", tags(t) || none) + p("rep", "rep", "Repeats", t.rep ? (REP as Record<string, string>)[t.rep] : "<em>Never</em>"); q(".tk-hn").textContent = t.num ? "#" + t.num : "";
      if (had) { var b = q('[data-p="' + had + '"]'); if (b) b.focus({ preventScroll: true }); }
      if (popEl && popEl._b && !(popEl._b as HTMLElement)._at.id) hold(root);
      if (q(".tk-de").hidden) q(".tk-dv").innerHTML = t.d ? rich(t.d) : B.edit ? "<em>Add more about it</em>" : none;
      if (!(act && act.closest && act.closest(".tk-subs"))) q(".tk-subs").innerHTML = K.subs.map(function (s) { return '<div data-s="' + s.id + '" class="' + (s.done ? "done" : "") + '"><button type="button" class="tk-tick" role="checkbox" aria-checked="' + !!s.done + '" aria-label="Done"' + dis + ">" + ic("check") + '</button><input type="text" maxlength="300" value="' + esc(s.t) + '" aria-label="Subtask"' + (B.edit ? "" : " readonly") + ">" + (B.edit ? '<button type="button" data-a="subx" aria-label="Delete">' + ic("x") + "</button>" : "") + "</div>"; }).join("");
      q(".tk-sn").textContent = K.subs.length ? K.subs.filter(function (s) { return s.done; }).length + " of " + K.subs.length : "";
      var fk = K.files.map(function (f) { return f.id; }).join() + B.edit; if (q(".tk-files").dataset.k !== fk) { q(".tk-files").dataset.k = fk; q(".tk-files").innerHTML = K.files.map(function (f) { return '<div class="tk-file" data-file="' + f.id + '"><button type="button" data-a="open"><span class="tk-th">' + ic("file") + "</span><span><b>" + esc(f.n) + "</b><small>" + size(f.size || 0) + "</small></span></button>" + (B.edit ? '<button type="button" data-a="filex" aria-label="Remove ' + esc(f.n) + '">' + ic("x") + "</button>" : "") + "</div>"; }).join("") + (B.edit ? '<button type="button" class="tk-drop" data-a="file">' + ic("clip") + "Add a file</button>" : K.files.length ? "" : none); K.files.forEach(function (f) { if (PIC.test(f.type)) pic(f.id).then(function (u: any) { var x = side.querySelector('[data-file="' + f.id + '"] .tk-th'); if (x) x.innerHTML = '<img src="' + u + '" alt="">'; }).catch(function () {}); }); }
    }
    var PIC = /^image\/(png|jpe?g|webp|gif|avif)$/; function pic(id: string) { return urls[id] ? Promise.resolve(urls[id]) : B.file(id).then(function (b: Blob | MediaSource) { return (urls[id] = URL.createObjectURL(b)); }); }
    function openFile(id: string) {
      var f = B.get(id); if (!f) return; pic(id).then(function (u: string) {
        if (!PIC.test(f.type)) { var a = document.createElement("a"); a.href = u; a.download = f.n; document.body.appendChild(a); a.click(); a.remove(); return; }
        var d = document.createElement("dialog"); d.className = "tk-look"; d.innerHTML = '<img src="' + u + '" alt="' + esc(f.n) + '"><button type="button" aria-label="Close">' + ic("x") + "</button>"; d.onclick = function () { d.close(); }; d.onclose = function () { d.remove(); }; document.body.appendChild(d); d.showModal();
      }, function () { snack("That file couldn\u2019t be opened. Check your connection."); });
    }
    function attach(L: FileList) { var id = cur; ([] as File[]).slice.call(L).slice(0, 10).reduce(function (p, f) { return p.then(function () { snack("Adding " + f.name); return B.attach(id, f); }).then(function () { $(".tk-snack").hidden = true; }, function (e) { snack(e && /MB|room|full/.test(e.message) ? e.message : e && e.status === 401 ? "Sign in to add files" : f.name + " couldn\u2019t be added"); }); }, Promise.resolve()); }
    /* what is being typed goes in before the task closes */
    function saveOpen() { var t = B.get(cur), a = side.querySelector<HTMLInputElement>(".tk-tt"), d = side.querySelector<HTMLInputElement>(".tk-de"); if (!t || !a || !B.edit) return; var f: { t: string; d: string } = {} as { t: string; d: string }; if (a.value.replace(/\s+/g, " ").trim() !== t.t) f.t = a.value.replace(/\s+/g, " ").trim(); if (d && !d.hidden && d.value !== t.d) f.d = d.value; if (Object.keys(f).length) B.set(cur, f); }

    /* ---------- the chat on a task ---------- */
    function foot() {
      var f = side.querySelector("footer"); if (!B.online || !B.me) { f.innerHTML = '<button type="button" class="tk-b" data-a="signin">Sign in to chat</button>'; return; }
      f.innerHTML = '<div class="tk-say">' + (B.edit ? '<button type="button" data-a="file" aria-label="Add a file">' + ic("clip") + "</button>" : "") + '<textarea class="ta-plain" rows="1" maxlength="4000" placeholder="Write a message" aria-label="Write a message"></textarea><button type="button" data-a="send" aria-label="Send">' + ic("send") + "</button></div>";
    }
    function hear() { var id = cur, n = ++talkN; if (!id || !B.online) return; B.lines(id).then(function (L: any) { if (cur !== id || n !== talkN) return; lines = L; read(); paintTalk(); }).catch(function () {}); }
    function told(l: ToldItem) {
      var a = l.arg; if (l.what === "made") return "made this task"; if (l.what === "col") return "moved it to <b>" + esc(a) + "</b>"; if (l.what === "file") return "added <b>" + esc(a) + "</b>"; if (l.what === "due") return a ? "set the due date to <b>" + when(a) + "</b>" : "took the due date off"; if (l.what === "pri") return a ? "set the priority to <b>" + PRI[a] + "</b>" : "took the priority off";
      if (l.what === "who") return a && a.length === 1 && person(a[0]).name === l.name ? "took this on" : a && a.length ? "gave it to <b>" + a.map(function (k: string) { return esc(person(k).name); }).join(", ") + "</b>" : "took everyone off"; return "changed it";
    }
    var opened: Record<string, number> = {}; function event(l: any) { return '<div class="tk-e"><i></i><span><b>' + esc(l.name) + "</b> " + told(l) + "<small>" + ago(l.t) + "</small></span></div>"; }
    function paintTalk() {
      var box = side.querySelector(".tk-talk"), inn = side.querySelector(".tk-box"); if (!box || box.querySelector("textarea")) return; var low = box.dataset.id !== cur || inn.scrollHeight - inn.scrollTop - inn.clientHeight < 60, names = B.people.map(function (p: { name: any }) { return p.name; });
      var many = lines.length && !opened[cur] ? lines.filter(function (l, i) { var j = i; if (l.what === "say") return false; while (lines[j + 1] && lines[j + 1].what !== "say") j++; return j - i > 1; }) : [], hid = 0;
      box.innerHTML = lines.map(function (l, i) { if (many.indexOf(l) >= 0) { hid++; if (many.indexOf(lines[i + 1]) >= 0) return ""; var n = hid; hid = 0; return n === 1 ? event(l) : '<div class="tk-e"><i></i><button type="button" data-a="more">' + n + " earlier changes</button></div>"; } return l.what === "say" ? '<div class="tk-l' + "" + '" data-line="' + l.id + '">' + face(l) + "<div><p><b>" + esc(l.name!) + "</b><small>" + ago(l.t) + (l.edited ? " \u00b7 edited" : "") + "</small>" + (l.mine ? '<button type="button" data-a="ledit" aria-label="Edit">' + ic("edit") + "</button>" : "") + (l.mine || B.own ? '<button type="button" data-a="ldel" aria-label="Delete">' + ic("trash") + "</button>" : "") + '</p><div class="tk-w">' + rich(l.arg, names) + "</div></div></div>" : event(l); }).join("") + (window.HubStates && lines.length && !lines.some(function (l) { return l.what === "say"; }) ? '<div class="tk-no">' + HubStates.art("chat") + "<b>No messages yet</b></div>" : ""); if (low) inn.scrollTop = inn.scrollHeight; box.dataset.id = cur;
    }
    function send() { var a = side.querySelector<HTMLInputElement>(".tk-say textarea"), id = cur, v = a ? a.value.trim() : ""; if (!v) return; var at = B.people.filter(function (p: { name: any }) { return v.indexOf("@" + p.name) >= 0; }).map(function (p: { key: string | undefined }) { return p.key; }); a.value = ""; grow(a); shut(); B.say(id, v, at).then(function () { hear(); var i = side.querySelector(".tk-box"); if (cur === id && i) setTimeout(function () { i.scrollTop = i.scrollHeight; }, 250); }, function (e: { status: number }) { if (cur === id && a.isConnected && !a.value) { a.value = v; grow(a); } snack(e.status === 403 ? "Only people who were invited can write here" : e.status === 429 ? "Too many messages. Wait a minute." : "Not sent. Check your connection."); }); }
    function mention(a: HTMLInputElement) { var m = /(^|\s)@([^\s@]{0,30})$/.exec(a.value.slice(0, a.selectionStart!)); if (!m) { if (popEl && popEl._b === a) shut(); return; } var L = B.people.filter(function (p: { key: string | undefined; wait: boolean; name: string }) { return p.key !== B.me && !p.wait && p.name.toLowerCase().indexOf(m![2].toLowerCase()) >= 0; }); if (popEl && popEl._b === a) shut(); if (!L.length) return; var d = pop(a, "tk-men"); d.innerHTML = '<div class="tk-ops">' + L.slice(0, 6).map(function (p: { name: string | (() => void) | undefined }) { return '<button type="button" data-n="' + esc(p.name!) + '">' + face(p) + "<span>" + esc(p.name!) + "</span></button>"; }).join("") + "</div>"; d.addEventListener("click", function (e: KeyboardEvent) { var b = (e.target as HTMLElement).closest("[data-n]"); if (!b) return; var s = a.selectionStart, from = s! - m![2].length; a.value = a.value.slice(0, from) + b.dataset.n + " " + a.value.slice(s!); shut(); a.focus(); a.selectionStart = a.selectionEnd = from + b.dataset.n!.length + 1; }); d.place(); }

    /* ---------- dragging a card: with a mouse at once, with a finger after a short hold ---------- */
    function down(e: PointerEvent) {
      var c = (e.target as HTMLElement).closest(".tk-card"); if (!c || !B.edit || e.button || (e.target as HTMLElement).closest("button")) return; if (drag) end(false);
      drag = { c: c, id: c.dataset.id, x: e.clientX, y: e.clientY, p: e.pointerId, on: false, touch: e.pointerType === "touch" }; if (drag.touch) drag.t = setTimeout(function () { if (drag) lift(); }, 260);
      addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", cancel);
    }
    var still = function (e: TouchEvent) { e.preventDefault(); };
    function lift() { var c = drag.c, r = c.getBoundingClientRect(), g = c.cloneNode(true) as HTMLElement; drag.on = true; drag.dx = drag.x - r.left; drag.dy = drag.y - r.top; g.classList.add("tk-ghost"); g.style.width = r.width + "px"; drag.fly = document.createElement("div"); drag.fly.className = "tk tk-fly"; drag.fly.appendChild(g); document.body.appendChild(drag.fly); drag.g = g; c.classList.add("slot"); root.classList.add("dragging"); document.addEventListener("touchmove", still, { passive: false }); if (drag.touch && navigator.vibrate) navigator.vibrate(12); at(drag.x, drag.y); roll(); }
    function move(e: PointerEvent) { if (!drag || e.pointerId !== drag.p) return; var far = Math.hypot(e.clientX - drag.x, e.clientY - drag.y); if (!drag.on) { if (drag.touch) { if (far > 8) end(false); return; } if (far < 5) return; lift(); } drag.x = e.clientX; drag.y = e.clientY; at(e.clientX, e.clientY); }
    function at(x: number, y: number) {
      (drag.g as HTMLElement).style.transform = "translate(" + (x - drag.dx!) + "px," + (y - drag.dy!) + "px)" + (reduce() ? "" : " rotate(1.5deg)"); var el = document.elementFromPoint(Math.max(1, Math.min(innerWidth - 2, x)), Math.max(1, Math.min(innerHeight - 2, y))), col = el && el.closest(".tk-col"); if (!col || !root.contains(col)) return;
      var L = col.querySelector(".tk-list"), next = ([] as HTMLElement[]).slice.call(L.querySelectorAll(".tk-card:not(.slot)")).filter(function (c) { var r = c.getBoundingClientRect(); return y < r.top + r.height / 2; })[0] || null; if (drag.c.parentNode !== L || drag.c.nextElementSibling !== next) L.insertBefore(drag.c, next); body.querySelectorAll(".tk-col.over").forEach(function (c) { if (c !== col) c.classList.remove("over"); }); col.classList.add("over");
    }
    /* near an edge the board and the column move along */
    function roll() { if (!drag || !drag.on) return; var b = body.firstChild as HTMLElement, r = b.getBoundingClientRect(), edge = 60, x = drag.x, y = drag.y; if (x < r.left + edge) b.scrollLeft -= 12; else if (x > r.right - edge) b.scrollLeft += 12; var L = drag.c.closest(".tk-list"); if (L) { var q = L.getBoundingClientRect(); if (y < q.top + 40) L.scrollTop -= 9; else if (y > q.bottom - 40) L.scrollTop += 9; } requestAnimationFrame(roll); }
    function up(e: PointerEvent) { if (drag && e.pointerId === drag.p) end(true); } function cancel(e: PointerEvent) { if (drag && e.pointerId === drag.p) end(false); }
    function end(ok: boolean) {
      var d = drag; drag = null!; clearTimeout(d.t); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", cancel); document.removeEventListener("touchmove", still); if (!d.on) return; clicked = Date.now(); d.fly!.remove(); root.classList.remove("dragging");
      var L = d.c.closest(".tk-col"), col = L && L.dataset.col, a = d.c.previousElementSibling as HTMLElement, b = d.c.nextElementSibling as HTMLElement; if (ok && col && B.get(d.id)) { var t = B.get(d.id), pa = a && B.get(a.dataset.id), pb = b && B.get(b.dataset.id); if (ui.sort !== "hand") { if (t.col !== col) moveTo(d.id!, col, low(col)); } else moveTo(d.id!, col, between(pa, pb, col)); } draw();
    }
    /* the same with the keyboard: Alt and an arrow */
    function nudge(id: string, k: string) { var t = B.get(id), C = cols(), i = C.findIndex(function (c: { id: string | undefined }) { return c.id === colOf(t).id; }); if (k === "ArrowLeft" || k === "ArrowRight") { var to = C[i + (k === "ArrowLeft" ? -1 : 1)]; if (to) moveTo(id, to.id, low(to.id)); return; } var L = shown().filter(function (x: Task) { return colOf(x).id === C[i].id; }), j = L.findIndex(function (x: { id: string }) { return x.id === id; }), u = k === "ArrowUp"; if (ui.sort !== "hand" || (u ? j < 1 : j > L.length - 2)) return; B.set(id, { pos: u ? between(L[j - 2], L[j - 1], C[i].id) : between(L[j + 1], L[j + 2], C[i].id) }); }

    /* ---------- what is pressed ---------- */
    function addAt(k: string) { adding = k; draw(); }
    root.addEventListener("click", function (e) {
      if (Date.now() - clicked < 80) return; if (e.target === veil) return show(""); var b = (e.target! as HTMLElement).closest("button"), a = b && b.dataset.a, host_ = (e.target! as HTMLElement).closest("[data-id]"), id = host_ && host_.dataset.id, inSide = side.contains(e.target as Node);
      if (b && b.dataset.v) { ui.v = b.dataset.v; adding = ""; keepUi(); return draw(); }
      if (b && b.dataset.t) { tab(b.dataset.t); if (b.dataset.t === "chat") { read(); var bx = side.querySelector(".tk-box"); bx.scrollTop = bx.scrollHeight; } return; }
      if (b && b.dataset.p) return setter(inSide ? cur : id, b.dataset.p)(b);
      if (b && b.classList.contains("tk-tick")) { var s = b.closest("[data-s]"); if (s) { var su = B.get(s.dataset.s); B.set(su.id, { done: su.done ? 0 : 1 }); s.classList.toggle("done", !su.done); b.setAttribute("aria-checked", !su.done); return; } return flip((inSide ? cur : id)!); }
      if (a === "filter") return filters(b); if (a === "sort") return sorts(b); if (a === "new") { if (ui.v !== "board") { var n = make(""); if (n) { show(n); side.querySelector(".tk-tt").focus(); } return; } return addAt(cols()[0].id); }
      if (a === "add") return addAt(b!.closest(".tk-col")!.dataset.col!); if (a === "gadd") return addAt("g" + b!.closest("section")!.dataset.g); if (a === "dadd") return addAt(b!.closest("[data-day]")!.dataset.day!); if (a === "col") return columnMenu(b!, b!.closest(".tk-col")!.dataset.col);
      if (a === "newcol") { var L = cols(), nc = B.add("col", { n: "New column", c: COL[(L.length + 1) % COL.length], pos: L.length ? L[L.length - 1].pos + 1 : 1, end: 0 }), hb = body.querySelector('[data-col="' + nc + '"] [data-a="col"]'); if (hb) { hb.scrollIntoView({ inline: "nearest" }); columnMenu(hb, nc); } return; }
      if (a === "fold") { var g = b!.closest("section")!.dataset.g; folded[g!] = !folded[g!]; return draw(); } if (a === "prev" || a === "next") { month.setMonth(month.getMonth() + (a === "next" ? 1 : -1)); return draw(); } if (a === "today") { month = null!; return draw(); }
      if (a === "close") return show(""); if (a === "del") return remove(cur); if (a === "link") { var u = o.link(cur); return navigator.clipboard.writeText(u).then(function () { snack("Link copied"); }, function () { snack(u); }); }
      if (a === "dup") { saveOpen(); var t = B.get(cur), c = make(t.t + " (copy)", { d: t.d, col: t.col, who: who(t), pri: t.pri || 0, lab: t.lab || [], type: t.type || "task", start: t.start || "", due: t.due || "" } as Task); (kids()[cur] || { subs: [] }).subs.forEach(function (s) { B.add("sub", { task: c, t: s.t, done: 0, pos: s.pos }); }); return show(c); }
      if (a === "file") { fileIn.value = ""; return fileIn.click(); } if (a === "open") return openFile(b!.closest("[data-file]")!.dataset.file!); if (a === "filex") { var fid = b!.closest("[data-file]")!.dataset.file; B.set(fid, { x: Date.now() }); return snack("File removed", "Undo", function () { B.set(fid, { x: 0 }); }); }
      if (a === "subx") { var sid = b!.closest("[data-s]")!.dataset.s; b!.blur(); return B.set(sid, { x: Date.now() }); } if (a === "signin") return o.signIn && o.signIn(); if (a === "send") return send(); if (a === "more") { opened[cur] = 1; return paintTalk(); }
      if (a === "ldel") { var dl = b!.closest("[data-line]"); dl!.hidden = true; return B.resay(cur, dl!.dataset.line, null).then(hear, function () { dl!.hidden = false; snack("Not deleted. Check your connection."); }); }
      if (a === "ledit") { var li = b!.closest("[data-line]"), l = lines.filter(function (x) { return x.id === li!.dataset.line; })[0], w = li!.querySelector(".tk-w"), x = document.createElement("textarea"); x.className = "ta-plain"; x.maxLength = 4000; x.value = l.arg; x.setAttribute("aria-label", "Edit message"); w.replaceChildren(x); grow(x); x.focus(); var over = false, fin = function (ok: boolean) { if (over) return; over = true; var v = x.value.trim(); x.remove(); if (ok && v && v !== l.arg) { l.arg = v; B.resay(cur, l.id, v).then(hear, function () { snack("Not saved. Check your connection."); hear(); }); } paintTalk(); }; x.onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); fin(true); } if (e.key === "Escape") { e.stopPropagation(); fin(false); } }; x.onblur = function () { fin(true); }; return; }
      if ((e.target! as HTMLElement).closest(".tk-dv") && B.edit && !(e.target! as HTMLElement).closest("a")) return describe(); if (!inSide && id) show(id);
    });
    function describe() { var v = side.querySelector(".tk-dv"), d = side.querySelector<HTMLInputElement>(".tk-de"); d.value = B.get(cur).d || ""; v.hidden = true; d.hidden = false; grow(d); d.focus(); d.selectionStart = d.value.length; }
    root.addEventListener("focusout", function (e) { var x = e.target as HTMLElement; if (x.classList.contains("tk-de")) { if (dead || !x.isConnected) return; saveOpen(); x.hidden = true; side.querySelector(".tk-dv").hidden = false; paint(); } if (x.classList.contains("tk-tt")) saveOpen(); if (x.closest(".tk-new")) setTimeout(function () { if (!dead && x.isConnected && document.activeElement !== x) { typed(x as HTMLInputElement); adding = ""; draw(); } }, 120); if (x.closest(".tk-subs")) setTimeout(function () { if (cur && !dead) paint(); }, 0); });
    /* a new task from what is typed. One a line, so a pasted list becomes tasks */
    function linesOf(v: string) { return v.split("\n").map(function (s: string) { return s.replace(/^\s*(([-*\u2022]|\d+[.)]|\[[ x]?\])\s+)+/i, "").trim(); }).filter(Boolean).slice(0, 100).map(function (s) { return s.slice(0, 300); }); }
    function typed(a: HTMLInputElement) { var L = linesOf(a.value), k = adding, f = {}; a.value = ""; if (ui.v === "board") f = { col: k }; else if (ui.v === "cal") f = { due: k }; else f = (groups(shown()).filter(function (g: StampedRecord) { return "g" + g.k === k; })[0] || {}).add || {}; L.forEach(function (s: string) { make(s, Object.assign({}, f)); }); }
    root.addEventListener("keydown", function (e) {
      var x = e.target as HTMLInputElement, id = x.dataset && x.dataset.id; if (e.isComposing) return;
      if (x.closest(".tk-new")) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!x.value.trim()) { adding = ""; draw(); } else typed(x); } if (e.key === "Escape") { e.stopPropagation(); x.value = ""; adding = ""; draw(); } return; }
      if (x.classList.contains("tk-tt") && e.key === "Enter") { e.preventDefault(); return x.blur(); } if (x.classList.contains("tk-de") && e.key === "Escape") { e.stopPropagation(); return x.blur(); } if (x.classList.contains("tk-dv") && e.key === "Enter" && B.edit) { e.preventDefault(); return describe(); }
      if (x.closest(".tk-suba") && e.key === "Enter" && x.value.trim()) { e.preventDefault(); var S = (kids()[cur] || { subs: [] }).subs; B.add("sub", { task: cur, t: x.value.trim(), done: 0, pos: S.length ? S[S.length - 1].pos + 1 : 1 }); x.value = ""; return; } if (x.closest(".tk-subs") && x.tagName === "INPUT" && e.key === "Enter") return x.blur();
      if (x.closest(".tk-say") && e.key === "Enter" && !e.shiftKey && x.tagName === "TEXTAREA") { e.preventDefault(); if (popEl && popEl._b === x) { var m = popEl.querySelector("button"); return m && m.click(); } return send(); } if (x.closest(".tk-say") && e.key === "ArrowDown" && popEl && popEl._b === x) { e.preventDefault(); popEl.querySelector("button").focus(); return; }
      if (e.key === "Escape" && !e.defaultPrevented) { if (shut(true)) return e.stopPropagation(); if (cur) { e.stopPropagation(); return show(""); } }
      if (id && x.tagName !== "BUTTON") { if (e.key === "Enter") { e.preventDefault(); show(id); } if (e.altKey && /^Arrow/.test(e.key) && B.edit && ui.v === "board") { e.preventDefault(); nudge(id, e.key); } if ((e.key === "Delete" || e.key === "Backspace") && B.edit) { e.preventDefault(); remove(id); } if (e.key === " ") { e.preventDefault(); if (B.edit) flip(id); } if (!e.altKey && /^Arrow(Up|Down)$/.test(e.key)) { var n = e.key === "ArrowUp" ? x.previousElementSibling : x.nextElementSibling; if (n && (n as HTMLElement).dataset.id) { e.preventDefault(); (n as HTMLElement).focus(); } } }
    });
    root.addEventListener("change", function (e) { var s = (e.target! as HTMLElement).closest("[data-s]"); if (s && (e.target! as HTMLInputElement).type === "text") { if ((e.target! as HTMLInputElement).value.trim()) B.set(s.dataset.s, { t: (e.target! as HTMLInputElement).value.trim() }); else B.set(s.dataset.s, { x: Date.now() }); } });
    root.addEventListener("input", function (e) { var x = e.target as HTMLInputElement; if (x === title) return o.onTitle && o.onTitle((title as HTMLInputElement).value); if (x.type === "search") { F.q = x.value.trim().toLowerCase(); return draw(); } if (x.tagName === "TEXTAREA" && !x.closest(".tk-new")) grow(x); if (x.closest(".tk-say")) mention(x); });
    title.addEventListener("keydown", function (e) { if (e.key === "Enter") title.blur(); }); fileIn.addEventListener("change", function () { if (cur) attach(fileIn.files!); }); body.addEventListener("pointerdown", down);
    side.addEventListener("dragover", function (e) { if (B.edit && e.dataTransfer && ([] as string[]).indexOf.call(e.dataTransfer.types, "Files") >= 0) { e.preventDefault(); e.stopPropagation(); side.classList.add("tk-over"); } }); side.addEventListener("dragleave", function (e) { if (!side.contains(e.relatedTarget as Node)) side.classList.remove("tk-over"); }); side.addEventListener("drop", function (e) { side.classList.remove("tk-over"); if (!B.edit || !e.dataTransfer!.files.length) return; e.preventDefault(); e.stopPropagation(); attach(e.dataTransfer!.files); });
    side.addEventListener("paste", function (e) { var f = e.clipboardData && e.clipboardData.files; if (B.edit && f && f.length) { e.preventDefault(); attach(f); } });

    B.on = function (what: string, x: string) {
      if (dead) return; if (what === "recs") return changed(); if (what === "people") { draw(); if (cur) { paint(); if (!B.me || !side.querySelector(".tk-say")) foot(); } return; } if (what === "talk") { if (x === cur) hear(); return; }
      if (what === "state" && B.state === "full") snack("There is no room left to save this"); if (what === "gone" && o.gone) o.gone();
    };
    var beat = setInterval(function () { if (!document.hidden && !drag && cur) paintTalk(); }, 60e3); draw(); if (o.task) show(o.task);
    if (B.own && !B.html() && o.onHtml === undefined) o.onHtml = null!;
    return { root: root, show: function (id) { show(id); }, name: function (t) { if (document.activeElement !== title) (title as HTMLInputElement).value = t as unknown as string; }, focus: function () { title.focus(); }, open: function () { return cur; }, menu: menuFor, draw: draw,
      destroy: function () { saveOpen(); var n = body.querySelector<HTMLInputElement>(".tk-new textarea"); if (n && n.value.trim()) typed(n); ["copy", "cut", "paste"].forEach(function (k) { document.removeEventListener(k, clipKey as EventListener); }); if (o.onHtml) { clearTimeout(htmlT); o.onHtml(B.html()); } dead = true; if (drag) end(false); shut(); clearInterval(beat); clearTimeout(snackT); Object.keys(urls).forEach(function (k) { URL.revokeObjectURL(urls[k]); }); B.on = null; B.close(); root.remove(); } };
  } };
})();

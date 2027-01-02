/* Home (projects.html), the first page of the app. On top: search everything from the helmet, the projects around it (orbit.ts draws them) and the way to
   everything else. Further down (#all): what was edited last, and every project as a folder to sort, move and tidy (#f=<id>: one folder of projects).
   The workspace (notes/app) shows one project at a time.
   A project is a folder at the top of hub-notes-folders marked p, so its notes, files and folders are simply what is inside it, and everything
   that knows folders (sync, backups, agents) knows projects. What is in no project belongs to the first one, "home": it has no folder,
   only a name and a colour (hub-project-home), and can't be deleted.
   Projects can be put into folders of their own (hub-project-folders: [{ id, n, c: colour }]; a project says which with g). Those only exist on this page.
   Tidy sorts loose projects into them by what their notes say (note-sort.ts). */

import type { Note, Folder } from "@/models/note.ts";
import type { CanvasItem, CanvasDoc } from "@/models/canvas.ts";
import type { FileMeta } from "@/models/file.ts";
import type { OrbitBox, ProjectCard } from "@/view-models/orbit.ts";
import type { WorkspaceFound, WorkspaceHit, WorkspaceMore } from "@/view-models/workspace-search.ts";

export interface LateArgs {
  id?: string;
  n: Note;
  c: unknown;
  g?: { id: string | undefined };
  notes?: number[][];
  files?: number;
  t: number;
  key?: string;
  ids?: string[];
  p?: ProjectCard;
  size?: number;
  sub?: string;
  href?: string;
  box?: HTMLSpanElement | null;
  rows?: { href: string; n: string; side: string; pic: string }[];
}

export interface ProjectsProjectPlanet {
  key: string;
  ids: string[];
  p: ProjectCard;
  n: any;
  c: string;
  t: number;
  size: number;
  sub: string;
  href: string;
  box: HTMLSpanElement | null;
  rows: { href: string; n: string; side: string; pic: string }[];
  g?: { id: any };
}

export interface ProjectsBoards {
  doc: () => CanvasDoc;
  view: () => { x: number; y: number; z: number };
  load: (d: CanvasDoc) => void;
  warm: (d: CanvasDoc) => Promise<any>;
  paint: (d: { items: CanvasItem[] }, w: number) => HTMLCanvasElement;
  put: (list: { id: any }[], first: any) => void;
  redraw: () => void;
  fit: (list?: any) => void;
  focus: () => void;
  exportPng: (kind: string | null, picked: boolean) => void | Promise<void>;
  size: (it: CanvasItem) => { w: number; h: number; pad: number; lines: string[] };
  preview: (on: any) => void;
  ratio: () => number;
  respell: () => void;
  busy: () => boolean;
  setTitle: (t: any) => void;
  destroy: () => void;
}

export interface SharedState {
  id: any;
  color: string | number | null;
  kind: string;
  title: string | number | null | undefined;
  from: any;
  can: number;
}

export interface Out {
  href: string;
  name: string;
  at?: string;
  side?: string | boolean;
  c?: string;
  from?: string;
  d: string;
  key?: string;
  /** what was found: the thing itself, and what to mark in its name and in the words under it */
  hit?: WorkspaceHit;
  /** or the way to more of one thing */
  more?: WorkspaceMore;
  marks?: [number, number][];
  sides?: [number, number][];
}
export interface MOODState {
  look: string;
  read: string;
  talk: string;
  done: string;
  none: string;
  bad: string;
}
export interface KINDState {
  note: string[];
  board: string[];
  deck: string[];
  lesson: string[];
  tasks: string[];
  sheet: string[];
}

(function () {
  "use strict";
  var LS = window.localStorage, FK = "hub-notes-folders", HK = "hub-project-home", GK = "hub-project-folders", SK = "hub-project-sort", PFX = "hub-note-", DPFX = "hub-deck-", COL = ["#54a9ff", "#ffc24a", "#ff8a65", "#63d39b", "#b9a0ff", "#ff93c1", "#54d1d6", "#d3cdbd"], NAMES = ["Blue", "Yellow", "Orange", "Green", "Purple", "Pink", "Teal", "Sand"];
  var grid = document.getElementById("grid"), FILES: FileMeta[] = [], menu: { m: HTMLDivElement; b: HTMLButtonElement } = null!, inG = "", $ = function <E extends HTMLElement = HTMLElement>(id: string) { return document.getElementById(id) as E; };
  function jget<T = any>(k: string, d: NoInfer<T>) { try { var v = JSON.parse(LS.getItem(k)!); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k: string, v: unknown) { try { LS.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast("Spacebar is out of room."); return false; } }
  function el<K extends keyof HTMLElementTagNameMap>(t: K, c?: string | null | false, txt?: string | number | null) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt as string; return e; }
  function svg(d: string) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true"); var p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); s.appendChild(p); return s; }
  var DOTS = "M5 12h.01M12 12h.01M19 12h.01", PLUS = "M12 5v14M5 12h14", SORT = "M7 5v14M3.5 15.5L7 19l3.5-3.5M17 19V5M13.5 8.5L17 5l3.5 3.5", TICK = "M5 12.5l4.5 4.5L19 7.5", PEN = "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4", OUT = "M12 19V6M6 11l6-6 6 6", FOLD = "M3 7.5V18a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-7L10 4.5H5a2 2 0 0 0-2 2z", FPLUS = FOLD + "M12 11v5M9.5 13.5h5", SHARE = "M12 15V4M8 7.5L12 3.5l4 4M6 11.5H5A1.5 1.5 0 0 0 3.5 13v6A1.5 1.5 0 0 0 5 20.5h14a1.5 1.5 0 0 0 1.5-1.5v-6a1.5 1.5 0 0 0-1.5-1.5h-1", BIN = "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13";
  function plural(n: number, w: string) { return n + " " + w + (n === 1 ? "" : "s"); }
  function ago(t: number) { var m = Math.round((Date.now() - t) / 6e4); return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : m < 43200 ? plural(Math.round(m / 1440), "day") + " ago" : new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* ---------- what there is ---------- */
  function folders() { var a = jget(FK, []); return Array.isArray(a) ? a.filter(function (f) { return f && f.id && typeof f.n === "string"; }) : []; }
  function notes() { var out = []; for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (k!.indexOf(PFX) !== 0) continue; var n = jget(k!, null); if (n && typeof n.id === "string" && !n.trashed && (String(n.title || "").trim() || n.kind === "deck" || words(n.html) || /<(img|table|hr)\b|class="emb"/i.test(n.html || ""))) out.push(n); } return out; }
  function groups() { var a = jget(GK, []); return Array.isArray(a) ? a.filter(function (g) { return g && g.id && typeof g.n === "string"; }) : []; }
  /* the project a folder is in ("" for home) */
  function finder(F: { id: string }[]) { var by: Record<string, { id: string ; parent?: string | null | undefined; p?: any }> = {}; F.forEach(function (f) { by[f.id] = f; }); return function (id: string) { var f = by[id], i = 0; while (f && f.parent && by[f.parent] && i++ < 50) f = by[f.parent]; return f && f.p && !(f.parent && by[f.parent]) ? f.id : ""; }; }
  function words(h: number) { var s = String(h || "").slice(0, 3000).replace(/<[^>]*>?/g, " "), t = document.createElement("textarea"); t.innerHTML = s; return t.value.replace(/\s+/g, " ").trim().slice(0, 170); }
  /* edited last, made last or by name. A project's id starts with when it was made; the first project was there before the others */
  function order() { var how = jget(SK, "edited"), made = function (p: { n: string; t: number ; id?: any }) { return p.id ? parseInt(p.id.slice(0, 8), 36) || 0 : 0; }; return function (a: { n: string; t: number }, b: { n: string; t: number }) { return how === "name" ? a.n.localeCompare(b.n) : how === "made" ? made(b) - made(a) : b.t - a.t; }; }
  function all() {
    var F = folders(), of = finder(F), h = jget(HK, {} as OrbitBox) || {}, L = [{ id: "", n: h.n || "My notes", c: h.c || COL[0], g: h.g || "", notes: [], files: 0, t: 0 }], by: Record<string, ProjectCard> = { "": L[0] };
    F.forEach(function (f) { if (f.p && of(f.id) === f.id) L.push(by[f.id] = { id: f.id, n: f.n, c: f.c || COL[0], g: f.g || "", notes: [], files: 0, t: +f.t || 0 }); });
    var G = groups(); L.forEach(function (p) { if (!G.some(function (g) { return g.id === p.g; })) p.g = ""; });
    notes().forEach(function (n) { var p = by[of(n.folder)]; p.notes.push(n); n._p = p; p.t = Math.max(p.t, +n.updated || 0); });
    FILES.forEach(function (f) { if (!f.att && !f.trashed) by[of(f.folder)].files++; });
    return L.sort(order());
  }
  /* the same, as it was read last: paint() reads it again, and everything that changes something calls that */
  var HERE: ProjectCard[] | null = null; function now() { return HERE || (HERE = all()); }
  var loadFiles = HubFiles.watch(function (a) { FILES = a.map(function (f: any) { return { id: f.id, name: f.name || "File", folder: f.folder, att: f.att, trashed: f.trashed, updated: f.updated } as FileMeta; }); paint(); });
  HubFiles.say = function (t, b, fn) { toast(t, fn, b); };

  /* ---------- the folders on the page ---------- */
  function more(b: HTMLButtonElement, p: Folder, items: () => ((string | (() => void))[] | { now: string | undefined; name: string; f: (c: any) => void; })[]) { b.type = "button"; b.setAttribute("aria-label", "More for " + p.n); b.setAttribute("data-tip", "More"); b.setAttribute("aria-haspopup", "menu"); b.appendChild(svg(DOTS)); (b.firstChild as HTMLElement).setAttribute("stroke-width", "3"); b.addEventListener("click", function () { options(b, items()); }); return b; }
  function about(p: any) { return [p.notes.length || !p.files ? plural(p.notes.length, "note") : "", p.files ? plural(p.files, "file") : "", p.notes.length ? ago(p.t) : ""].filter(Boolean).join(" \u00b7 "); }
  function front(name: any, sub: string) { var fr = el("div", "pj-fr"); fr.appendChild(typeof name === "string" ? el("b", "", name) : name.box); fr.appendChild(el("small", "", sub)); return fr; }
  /* what can be done with a project (b: the button a second menu hangs from), and with a folder of them */
  function forProject(p: Folder, b: HTMLButtonElement) { return [[PEN, "Rename", function () { rename(p, b); }], { now: p.c, name: "Colour", f: function (c: any) { recolor(p, c); } }, [SHARE, "Share", function () { share(p); }], [FOLD, "Move to folder\u2026", function () { where(b, p); }]].concat(p.id ? [[BIN, "Delete", function () { ask(p); }]] : []); }
  function forGroup(g: Folder, b: HTMLButtonElement) { return [[PEN, "Rename", function () { nameGroup(g, null!, b); }], { now: g.c || "", none: 1, name: "Colour", f: function (c: any) { var G = groups(); G.forEach(function (x) { if (x.id === g.id) { if (c) x.c = c; else delete x.c; } }); if (jset(GK, G)) paint(); } }, [BIN, "Delete folder", function () { dropGroup(g); }]]; }
  function card(p: Folder) {
    var d = el("div", "pj nb"), a = el("a"), b = el("button", "ib"), items = function () { return forProject(p, b); }, cv = front(naming && !naming.sky && naming.p && naming.p.id === p.id ? naming : p.n, about(p)), pl = el("i");
    d.style.setProperty("--c", p.c!); d.dataset.id = p.id || "home"; a.href = "notes?project=" + (p.id || "home"); a.draggable = false; a.append(el("div", "nb-pg"), el("div", "nb-rb"), cv); cv.classList.add("nb-cv"); pl.style.setProperty("--pc", p.c!); pl.innerHTML = HomeOrbit.badge(p.c, "p" + p.id); cv.prepend(pl);
    d.appendChild(a); d.appendChild(more(b, p, items));
    d.addEventListener("contextmenu", function (e) { e.preventDefault(); options(b, items()); });
    dragOf(d, p);
    return d;
  }
  /* a folder of projects */
  function groupCard(g: Folder, ps: Folder[] | { id: string; n: Note; c: any; g: string; notes: number[][]; files: number; t: number }[]) {
    var own = naming && !naming.sky && naming.g === g.id, d = el("div", "pj" + (g.c ? "" : " gr")), a = el("a"), b = el("button", "ib"), items = function () { return forGroup(g, b); };
    d.dataset.g = g.id; if (g.c) d.style.setProperty("--c", g.c); if (!own) a.href = "#f=" + g.id; a.draggable = false; a.appendChild(el("div", "pj-bk")); ps.slice(0, 4).forEach(function (p) { var m = el("span", "pj-mini"); m.style.setProperty("--p", p.c); a.appendChild(m); });
    a.appendChild(front(own ? naming : g.n, plural(ps.length, "project"))); d.appendChild(a); if (g.id === "new") return d; d.appendChild(more(b, g, items)); d.addEventListener("contextmenu", function (e) { e.preventDefault(); options(b, items()); }); dropOn(d, g.id); return d;
  }
  var drag: any = null;
  function dragOf(d: HTMLDivElement | HTMLAnchorElement, p: ProjectCard | Folder) { d.draggable = true; d.addEventListener("dragstart", function (e) { drag = p; (e as DragEvent).dataTransfer!.setData("text/x-project", p.id || "home"); (e as DragEvent).dataTransfer!.effectAllowed = "move"; setTimeout(function () { d.classList.add("drag"); }, 0); }); d.addEventListener("dragend", function () { drag = null; d.classList.remove("drag"); }); }
  function dropOn(x: HTMLDivElement | HTMLAnchorElement, gid: string) {
    x.addEventListener("dragover", function (e) { if (!drag || drag.g === gid) return; e.preventDefault(); (e as DragEvent).dataTransfer!.dropEffect = "move"; x.classList.add("over"); });
    x.addEventListener("dragleave", function (e) { if (!x.contains((e as MouseEvent).relatedTarget as Node)) x.classList.remove("over"); }); x.addEventListener("drop", function (e) { if (!drag) return; e.preventDefault(); var p = drag; drag = null; put(p, gid); });
  }
  function paint() {
    HERE = null; FIND.changed(); var L = now(), G = groups(), first = StudyHubSync.first(), none = !!first && !G.length && L.length === 1 && !L[0].notes.length, g = G.filter(function (x: any) { return x.id === inG; })[0], head = $("ph"), h = el("h2"), n = el("button", "pj-new"); if (!g) inG = "";
    if (naming && document.activeElement === naming.i) { naming.late = true; return; } /* a name is being typed: later */
    HubTabs.paint(); if (menu && !menu.m.matches(".hm-pad")) shut(); document.title = (g ? g.n + " \u00b7 " : "") + "Spacebar";
    orbit(L, G, none && first); if (document.activeElement === q || !hits.hidden) find(true); recent(L);
    if (g) { var up = el("a", "", "Projects"); up.href = "#all"; dropOn(up, ""); h.appendChild(up); h.appendChild(document.createTextNode(g.n)); } else h.textContent = "Projects";
    var tl = document.createElement("img"); tl.src = "/features/tidy/tidy.svg"; tl.alt = ""; head.replaceChildren(h); if (!g) { var nf = el("button", "btn hm-sort"); nf.type = "button"; nf.title = "New folder"; nf.setAttribute("aria-label", "New folder"); nf.appendChild(svg(FPLUS)); nf.addEventListener("click", function () { nameGroup(null); }); head.appendChild(nf); }
    var so = el("button", "btn hm-sort"); so.type = "button"; so.title = "Sort"; so.setAttribute("aria-label", "Sort projects"); so.setAttribute("aria-haspopup", "menu"); so.appendChild(svg(SORT)); head.appendChild(so);
    so.addEventListener("click", function () { var how = jget(SK, "edited"); options(so, [["edited", "Last edited"], ["made", "Created"], ["name", "Name"]].map(function (x) { return [TICK, x[1], function () { jset(SK, x[0]); paint(); }, how === x[0] ? "on" : "off"]; }).concat([[tl, "Tidy", tidy, "hm-tidy"]] as (ConcatArray<(string | (() => void))[]>))); });
    n.type = "button"; n.appendChild(svg(PLUS)); n.appendChild(el("span", "", "New project")); n.addEventListener("click", function () { make(); });
    if (none) coming(first); else grid.replaceChildren.apply(grid, (naming && naming.g === "new" ? [groupCard({ id: "new", n: "" } as Folder, naming.put ? [naming.put] : [])] : []).concat(g ? [] : G.map(function (x: any) { var ps = L.filter(function (p) { return p.g === x.id; }); return { id: x.id, n: x.n, t: Math.max.apply(null, [0].concat(ps.map(function (p) { return p.t; }))), g: x, ps: ps }; }).sort(order()).map(function (x: any) { return groupCard(x.g, x.ps); })).concat(L.filter(function (p) { return p.g === inG; }).map(card as any), [n] as any));
  }
  /* The orbit. A project opens; a folder of projects shows them in its place, with the way back, the folder and its name above the mascot. way: the folder that is open */
  var way: string[] = [];
  function sign(d: string) { var s = svg(d); s.setAttribute("class", "ic"); return s.outerHTML; }
  function late(a: LateArgs, b: LateArgs) { return b.t - a.t; }
  function go(path: string[]) { return function () { way = path; paint(); }; }
  function projectPlanet(p: ProjectCard) {
    return { key: "p" + p.id, ids: [p.id], p: p, n: p.n, c: p.c, t: p.t, size: p.notes.length + p.files, sub: about(p), href: "notes?project=" + (p.id || "home"), box: naming && naming.sky && naming.p && naming.p.id === p.id ? naming.box : null,
      rows: p.notes.sort(function (x, y) { return y.updated - x.updated; }).slice(0, 4).map(function (n) { return { href: "notes?note=" + encodeURIComponent(n.id), n: String(n.title || "").trim() || "Untitled", side: ago(n.updated), pic: pic(n.kind === "deck" || n.kind === "lesson" || n.kind === "tasks" || n.kind === "sheet" ? n.kind : n.kind === "canvas" ? "board" : "note") }; }) } as ProjectsProjectPlanet;
  }
  function groupPlanet(g: Folder, L: { id: string; n: Note; c: any; g: any; notes: number[][]; files: number; t: number }[]) {
    var ps = L.filter(function (p) { return p.g === g.id; }).sort(late); return { key: "g" + g.id, ids: ps.map(function (p) { return p.id; }), g: g, n: g.n, c: g.c || "#d3cdbd", t: ps.length ? ps[0].t : 0, size: 6, moons: ps.map(function (p) { return p.c; }), sub: plural(ps.length, "project"), href: "#f=" + g.id, box: naming && naming.sky && naming.g === g.id ? naming.box : null, go: go(["g" + g.id]),
      rows: ps.slice(0, 4).map(function (p) { return { href: "notes?project=" + (p.id || "home"), n: p.n, c: p.c }; }) };
  }
  function orbit(L: { id: string; n: any; c: any; g: any; notes: number[][]; files: number; t: number }[], G: Folder[], first: string | boolean) {
    var home = L.filter(function (p) { return !p.g; }).map(projectPlanet).concat(G.map(function (g: any) { return groupPlanet(g, L); } as any)).sort(late), it: OrbitBox = ((home.filter(function (b) { return b.g && b.key === way[0]; })[0] || null) as OrbitBox); way = it ? [it.key] : [];
    var B = it ? L.filter(function (p) { return p.g === it.g.id; }).sort(late).map(projectPlanet) : home; HomeOrbit.draw(first ? [] : B, { at: way.join(), of: it ? it.key : (orbit as any).was, rest: it ? it.href : "#all",
      wait: first === "wait", add: first ? null : function () { make(it ? it.g.id : null); }, still: function () { return !!menu; }, menu: function (b: OrbitBox, at: any) { options(at, b.p ? forProject(b.p, at) : forGroup(b.g, at)); }, ready: function (b: OrbitBox, d: any) { if (b.p) dragOf(d, b.p); else if (b.g) dropOn(d, b.g.id); } }); (orbit as any).was = it ? it.key : "";
    /* where you are, with the way back */
    var c = $("crumb"); c.hidden = !it; HomeOrbit.here($("crumb-p"), it); if (it) $("crumb-n").textContent = it.n;
    var e = $("err"); e.hidden = !first; if (first === "wait") { if (!e.querySelector(".hs-say")) e.innerHTML = '<span class="hs-say" role="status">Loading</span>'; } else if (first) e.replaceChildren(HubStates.problem(null, StudyHubSync.again));
    e.classList.toggle("bare", first === "wait");
  }
  $("crumb-b").addEventListener("click", go([]));
  document.addEventListener("keydown", function (e) { if (e.key !== "Escape" || !way.length || menu || naming || e.defaultPrevented || document.activeElement === q || $("sky").classList.contains("open") || document.querySelector("dialog[open],.ob-card") || document.querySelector(".hm-page").scrollTop > 40) return; go([])(); });
  function pic(k: string): string { return '<svg viewBox="0 0 24 24" fill="none" role="img" aria-label="' + KIND[k][0] + '">' + (KIND as Record<string, string[]>)[k][1].replace(/(\.\d)00/g, "$1") + "</svg>"; }
  /* the account's projects haven't been on this device yet */
  function coming(first: string) {
    if (first === "wait") HubStates.wait(grid, "cards", 3); else grid.replaceChildren(HubStates.problem(null, StudyHubSync.again));
    (grid.firstChild as HTMLElement).style.gridColumn = "1/-1";
  }
  addEventListener("hub-first", function () { soon(); });
  /* #all and #f= are further down the page */
  function jump(soft: boolean) { var pg = document.querySelector(".hm-page"); pg.scrollTo({ top: inG || location.hash === "#all" ? $("projects").offsetTop - document.querySelector(".hm-top").offsetHeight - 14 : 0, behavior: soft && !matchMedia("(prefers-reduced-motion:reduce)").matches ? "smooth" : "auto" }); }
  function route(e?: HashChangeEvent) { var m = /^#f=([\w-]+)$/.exec(location.hash); inG = m ? m[1] : ""; shut(); paint(); jump(!!e); }
  document.addEventListener("click", function (e) { var a = (e.target as HTMLElement).closest && (e.target as HTMLElement).closest("a[href^='#']"); if (a && (a as HTMLAnchorElement).hash.length > 1 && (a as HTMLAnchorElement).hash === location.hash && !e.defaultPrevented) { e.preventDefault(); jump(true); } }); /* the same place once more: the address doesn't change */
  addEventListener("hashchange", route);

  /* ---------- folders of projects ---------- */
  function setG(id: string, g: string) { if (id) { var F = folders(); F.forEach(function (f: any) { if (f.id === id) { if (g) f.g = g; else delete f.g; } }); return jset(FK, F); } var h = jget(HK, {} as OrbitBox) || {}; h.n = h.n || "My notes"; h.c = h.c || COL[0]; if (g) h.g = g; else delete h.g; return jset(HK, h); }
  function put(p: any, g: string) { var was = p.g, to = groups().filter(function (x) { return x.id === g; })[0]; if (was === g) return; setG(p.id, g); paint(); toast(to ? "\u201c" + p.n + "\u201d moved to " + to.n : "\u201c" + p.n + "\u201d moved out", function () { setG(p.id, was); paint(); }); }
  function where(b: HTMLButtonElement, p: Folder) { options(b, groups().filter(function (g) { return g.id !== (p as any).g; }).map(function (g) { return [FOLD, g.n, function () { put(p, g.id); }]; }).concat((p as any).g ? [[OUT, "Out of the folder", function () { put(p, ""); }]] : [], [[FPLUS, "New folder", function () { nameGroup(null, p); }]])); }
  function field(label: string, v?: string) { var i = el("input"); i.type = "text"; i.maxLength = 60; i.placeholder = label; i.setAttribute("aria-label", label); i.value = v || ""; i.autocomplete = "off"; return i; }
  /* a name is typed right on the folder: Enter or a click elsewhere keeps it, Esc doesn't. at: { p } a project, { g } a folder, g "new" one that isn't there yet. sky: it is named on its planet */
  var naming: any = null; function inSky(b: HTMLButtonElement) { return !!(b && b.closest(".ob-card")); }
  function name(at: { g?: string; put?: Folder | undefined; sky: boolean; p?: Folder; end?: (keep: boolean) => void }, was: string, done: (n: Note) => void) {
    if (naming) naming.end(true); var i = field("Name", was), box = el("span", "pj-nm"), over = false; box.appendChild(i); naming = Object.assign(at, { i: i, box: box });
    at.end = function (keep: any) {
      if (over) return; var n = i.value.replace(/\s+/g, " ").trim(); over = true; naming = null; if (keep && n && (n !== was || at.g === "new")) done(n as any); if (at.p || at.g) paint();
    };
    i.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.isComposing) return; if (e.key === "Enter") { e.preventDefault(); at.end!(true); } if (e.key === "Escape") { e.preventDefault(); at.end!(false); } });
    i.addEventListener("blur", function () { setTimeout(function () { if (document.activeElement !== i) at.end!(true); }, 0); });
    ["click", "pointerdown", "contextmenu"].forEach(function (k) { i.addEventListener(k, function (e) { e.stopPropagation(); if (k === "click") e.preventDefault(); }); });
    paint(); i.focus(); i.select(); i.closest(".pj,.ob-card")!.scrollIntoView({ block: "nearest" });
  }
  /* p: a project that goes into the new folder */
  function nameGroup(g: Folder | null, p?: Folder, b?: HTMLButtonElement) {
    if (!g) { inG = ""; history.replaceState(null, "", location.pathname + location.search + "#all"); }
    name({ g: g ? g.id : "new", put: p, sky: inSky(b!) }, g ? g.n : "New folder", function (n) {
      var G = groups(), id = g ? g.id : uid(); if (g) G.forEach(function (x: LateArgs) { if (x.id === id) x.n = n; }); else G.push((({ id: id, n: n }))); if (jset(GK, G) && p) put(p, id);
    });
  }
  /* only the folder goes: its projects come back out */
  function dropGroup(g: Folder) {
    var ids = all().filter(function (p) { return p.g === g.id; }).map(function (p) { return p.id; }); ids.forEach(function (id) { setG(id, ""); }); jset(GK, groups().filter(function (x) { return x.id !== g.id; })); paint();
    toast("Folder \u201c" + g.n + "\u201d deleted. Its projects are still here", function () { jset(GK, groups().concat([g])); ids.forEach(function (id) { setG(id, g.id); }); paint(); });
  }
  /* By what the notes say. Of a spreadsheet or slides that is what can be seen in them, read like the search does: what their note keeps may have more. One that can't be read within 2 s goes by its name */
  function tidy() {
    var ps = all().filter(function (p) { return p.id; }), say: Record<string, string> = {}, L = ([] as Note[]).concat.apply([], ps.map(function (p) { return p.notes.slice(0, 40) as Note[]; })).filter(own), t = setTimeout(go, 2000), went = false;
    function own(n: Note) { return n.kind === "sheet" || n.kind === "deck"; }
    function go() { if (went) return; went = true; clearTimeout(t); sortAll(ps, function (n) { return own(n) ? say[n.id] || "" : plain(n.html); }); }
    (function next() { var n = L.shift(); if (!n || went) return go(); Promise.resolve(WorkspaceRead.read(n, FIND.from)).then(function (x) { say[n!.id] = x.entries.map(function (e) { return e.parts.map(function (p) { return p.t; }).join(" "); }).join(" "); next(); }); })();
  }
  function sortAll(ps: ProjectCard[], words: (n: Note) => string) {
    var h = function (t: unknown): string { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]; }); };
    NoteSort.open({ word: "project", el: function (t: any, c, x) { var e = el(t, c); if (x) e.innerHTML = x; return e; }, esc: h, ic: function () { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'; }, plural: plural, toast: function (m, _, u) { toast(m, u); },
      path: function (id) { var g = groups().filter(function (x) { return x.id === id; })[0]; return g ? g.n : ""; }, show: function (id) { location.href = "notes?project=" + id; }, colors: ["#4c6ef5", "#12b886", "#fab005", "#f76707", "#e64980", "#7950f2", "#15aabf", "#82c91e"],
      folders: groups().map(function (g, i) { return { id: g.id, name: g.n, parent: "", color: ["#4c6ef5", "#12b886", "#fab005", "#f76707", "#e64980", "#7950f2"][i % 6] }; }),
      notes: ps.map(function (p) { return { id: p.id, title: p.n, text: p.notes.slice(0, 40).map(function (n) { return n.title + " " + words(n as Note).slice(0, 3000); }).join(" "), folder: p.g, html: "", deck: false }; }),
      move: function (gs) {
        var made: any[] = [], moved: string[] = [], full = false; gs.forEach(function (x) {
          var G = groups(), to = x.folder, same = !to && G.filter(function (g: any) { return g.n.toLowerCase() === x.name.toLowerCase(); })[0]; if (same) to = same.id; if (!to) { to = uid(); made.push(to); if (!jset(GK, G.concat([{ id: to, n: x.name }]))) { full = true; return; } }
          x.notes.forEach(function (id) { if (!full && setG(id, to!)) moved.push(id); else full = true; });
        }); paint();
        return { moved: moved, full: full, undo: function () { moved.forEach(function (id) { setG(id, ""); }); jset(GK, groups().filter(function (g) { return made.indexOf(g.id) < 0 || all().some(function (p) { return p.g === g.id; }); })); paint(); } };
      } });
  }

  /* ---------- the keyboard: a key for each kind of note ---------- */
  var KEYS = [
    ["blank", "Note", '<rect x="9" y="5" width="30" height="38" rx="5" fill="#fff" stroke="#04162b" stroke-width="2.5"/><path d="M16 15h16M16 22h16M16 29h9" stroke="#54a9ff" stroke-width="3.5" stroke-linecap="round"/>'],
    ["canvas", "Canvas", '<rect x="5" y="8" width="38" height="32" rx="6" fill="#ffc24a" stroke="#04162b" stroke-width="2.5"/><circle cx="17" cy="20" r="5.5" fill="#fff"/><path d="M24 33l7-14 7 14z" fill="#04162b"/><path d="M11 32c3-4 6-4 9 0" fill="none" stroke="#04162b" stroke-width="2.5" stroke-linecap="round"/>'],
    ["deck", "Slides", '<path d="M24 34v5M16 44l8-6 8 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="4" y="6" width="40" height="28" rx="5" fill="#ff8a65" stroke="#04162b" stroke-width="2.5"/><path d="M11 15h13M11 22h8" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M30 27v-6M36 27V14" stroke="#04162b" stroke-width="4" stroke-linecap="round"/>'],
    ["sheet", "Spreadsheet", '<rect x="5" y="7" width="38" height="34" rx="6" fill="#fff" stroke="#04162b" stroke-width="2.5"/><path d="M5 17V13a6 6 0 0 1 6-6h26a6 6 0 0 1 6 6v4z" fill="#54d1d6" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round"/><path d="M17 17v24M5 29h38" stroke="#04162b" stroke-width="2.5"/><path d="M23 35.500h14M23 23.500h8" stroke="#54d1d6" stroke-width="3.5" stroke-linecap="round"/>'],
    ["tasks", "Tasks", '<rect x="7" y="6" width="34" height="36" rx="6" fill="#63d39b" stroke="#04162b" stroke-width="2.5"/><path d="M13 17l3 3 5-6M13 31l3 3 5-6" fill="none" stroke="#04162b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 18h8M27 32h8" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>']
  ], REST: [string, string[][]][] = [
    ["Class", [
      ["lecture", "Lecture", '<path d="M10 9a4 4 0 0 1 4-4h24v34H14a4 4 0 0 0-4 4z" fill="#b9a0ff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 43a4 4 0 0 1 4-4h24v4z" fill="#fff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 15h13M18 22h8" stroke="#04162b" stroke-width="3" stroke-linecap="round"/>'],
      ["cornell", "Cornell notes", '<rect x="7" y="5" width="34" height="38" rx="5" fill="#fff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M7 33h34v5a5 5 0 0 1-5 5H12a5 5 0 0 1-5-5z" fill="#ffc24a" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 5h6v28H7V10a5 5 0 0 1 5-5z" fill="#ff93c1" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M24 13h11M24 20h11M24 27h7" stroke="#54a9ff" stroke-width="3" stroke-linecap="round"/>', "Cues, notes, summary"],
      ["lab", "Lab or practical", '<path d="M19 5v14L8 37a4 4 0 0 0 3.5 6h25a4 4 0 0 0 3.5-6L29 19V5z" fill="#fff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M14.5 28h19L40 38a3.5 3.5 0 0 1-3 5H11a3.5 3.5 0 0 1-3-5z" fill="#63d39b" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 5h16" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="20" cy="36" r="2.5" fill="#fff"/><circle cx="28" cy="33" r="2" fill="#fff"/>', "Aim, steps, results"],
      ["paper", "Research paper", '<rect x="6" y="5" width="30" height="38" rx="5" fill="#fff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 13h18" stroke="#b9a0ff" stroke-width="5" stroke-linecap="round"/><path d="M12 22h8M12 29h6M12 36h7" stroke="#9fb4cc" stroke-width="3" stroke-linecap="round"/><path d="M37 36l6 6" stroke="#04162b" stroke-width="5" stroke-linecap="round"/><circle cx="31" cy="29" r="8.5" fill="#8fd0ff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>', "Question, method, findings, critique"]]],
    ["Study methods", [
      ["steps", "Steps", '<path d="M5 42V32h12V22h12V12h14v30z" fill="#54a9ff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 37h28M22 28h16M34 18h4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>', "Solve it, step by step", "steps"],
      ["feynman", "Feynman technique", '<path d="M24 4a14 14 0 0 0-8 25.5c1.5 1.2 2 2.5 2 4.5h12c0-2 .5-3.3 2-4.5A14 14 0 0 0 24 4z" fill="#ffc24a" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M18.5 38h11M20.5 43h7" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M18 17a6 6 0 0 1 5-5" stroke="#fff" stroke-width="3" stroke-linecap="round"/>', "Explain it simply, find gaps"],
      ["recall", "Active recall", '<rect x="15" y="4" width="28" height="30" rx="5" fill="#54a9ff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><rect x="5" y="13" width="28" height="30" rx="5" fill="#ff93c1" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M14.5 24.5a4.5 4.5 0 1 1 6.5 4c-1.5.8-2 1.5-2 3" fill="none" stroke="#04162b" stroke-width="3.2" stroke-linecap="round"/><circle cx="19" cy="36.5" r="2" fill="#04162b"/>', "Questions to test yourself"],
      ["revision", "Exam revision", '<path d="M19 4h10M24 4v6M37 12l3-3" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="24" cy="27" r="16" fill="#ff8a65" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="24" cy="27" r="10.5" fill="#fff"/><path d="M24 20v7l5 3" fill="none" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>', "Formulas and weak spots"]]],
    ["Plan", [
      ["week", "Weekly plan", '<rect x="5" y="8" width="38" height="35" rx="6" fill="#fff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M11 8h26a6 6 0 0 1 6 6v5H5v-5a6 6 0 0 1 6-6z" fill="#ff8a65" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M15 4v7M33 4v7" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M13 27h4M22 27h4M31 27h4M13 35h4M22 35h4" stroke="#54a9ff" stroke-width="4" stroke-linecap="round"/>', "Goals and days of the week"],
      ["matrix", "Priority matrix", '<rect x="5" y="5" width="17.5" height="17.5" rx="4.5" fill="#ff8a65" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><rect x="25.5" y="5" width="17.5" height="17.5" rx="4.5" fill="#ffc24a" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><rect x="5" y="25.5" width="17.5" height="17.5" rx="4.5" fill="#54a9ff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><rect x="25.5" y="25.5" width="17.5" height="17.5" rx="4.5" fill="#fff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>', "Urgent vs important"],
      ["group", "Group work", '<path d="M3 38c0-13 17-13 17 0zM28 38c0-13 17-13 17 0z" fill="#63d39b" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="11.5" cy="20" r="5.5" fill="#fff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="36.5" cy="20" r="5.5" fill="#fff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 43c0-17 24-17 24 0z" fill="#54a9ff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="24" cy="17" r="7.5" fill="#fff" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>', "Roles and next steps"],
      ["reflect", "Reflection", '<path d="M24 33v10M18 43h12" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="24" cy="19" rx="14" ry="15" fill="#ffc24a" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="24" cy="19" rx="9" ry="10" fill="#8fe0e8" stroke="#04162b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M20 18l4-5M23 22l5-6" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>', "What happened, what next"]]]
  ];
  var PAGE = "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5";
  /* the name goes behind the #, so that it is never sent anywhere (notes/app/start.ts takes it from there) */
  function fresh(id: string, title?: string) { return "notes?project=home&new=" + id + (title ? "#title=" + encodeURIComponent(title) : ""); }
  function art(x: string) { return '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">' + x.replace(/(\.\d)00/g, "$1") + "</svg>"; }
  function key(k: string[]) { var a = el("a", "hm-k"); a.href = k[4] || fresh(k[0]); a.draggable = false; a.innerHTML = art(k[2]); a.appendChild(el("span", "", k[1])); if (k[3]) a.setAttribute("data-tip", k[3]); return a; }
  KEYS.forEach(function (k) { $("keys").appendChild(key(k)); });
  (function () { var b = el("button", "hm-k"); b.type = "button"; b.setAttribute("aria-haspopup", "menu"); b.innerHTML = art('<circle cx="10" cy="24" r="4.5" fill="currentColor"/><circle cx="24" cy="24" r="4.5" fill="currentColor"/><circle cx="38" cy="24" r="4.5" fill="currentColor"/>'); b.appendChild(el("span", "", "More")); $("keys").appendChild(b);
    b.addEventListener("click", function () { pad(b, "hm-more", function (m) { REST.forEach(function (g, i) { var s = el("div"); s.setAttribute("role", "group"); s.setAttribute("aria-label", g[0]); s.appendChild(el("b", "", g[0])); g[1].forEach(function (k) { var a = key(k); a.setAttribute("role", "menuitem"); s.appendChild(a); }); m.appendChild(s); }); }); });
  })();

  var q = $("q"), hits = $("hits"), bar = $("find"), helm = $("helm"), pick = -1,
    SIGN: Record<string, string> = { pdf: "M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 12h6M9 15.5h6", sheet: "M4 4h16v16H4zM4 9.500h16M4 15h16M10 4v16", tasks: "M4 7l1.8 1.8L9 5.5M4 16l1.8 1.8L9 14.5M12.5 7.5H20M12.5 16.5H20", deck: "M3.5 5h17v11h-17zM12 16v4M8 20h8", canvas: "M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M15.5 8.5h.01" }; /* what a note looks like in the list of what was found */
  function plain(h: string) { var t = document.createElement("textarea"); t.innerHTML = String(h || "").replace(/(src|href)="data:[^"]*"/g, "").replace(/<[^>]*>?/g, " "); return t.value.replace(/\s+/g, " ").trim(); }
  /* what is looked through, and how (find-all.ts). start: the first one shown, when there are more than fit; open: how many more of one thing were asked for. kept: the one the person chose, which stays
     chosen while more comes in, and when it has gone nothing takes its place. busy: something is still being read, and what fits best isn't known yet.
     onward: whether the last row goes on, or back to the first. turn: which of them was just asked for, until there is something to choose there; had: what was shown before it. best: the one that was chosen for
     them, which isn't swapped for another while they look at it, and when it was a passage in a PDF that has gone, nothing takes its place either. deep: more pages of PDFs were asked for; ours: what was found before that; going: counts what was clicked, and only the last one opens.
     BOTH is FIND and what is inside PDFs, when that is turned on (pdf-find.ts) */
  var FIND = HomeFind.make({ all: now, folders: folders, groups: groups, files: function () { return FILES; }, need: need }), BOTH = PdfFind.make({ words: FIND, place: FIND.place }), start = 0, kept = "", best = "", deep = false, ours: Record<string, 1> = {}, going = 0, onward = false, turn: "" | "on" | "back" = "", had: Record<string, 1> = {}, seek = false, busy = false, open: Record<string, number> = {}, told = 0, /* what Enter said when it had nothing to open. It stays until they go on, whatever is drawn meanwhile */ gone = "", last = { count: "", note: "" }, say = $("say"), HIT = new WeakMap<Element, WorkspaceHit | WorkspaceMore>(), FOUND: WorkspaceHit[] = [];
  function stopResults() {
    BOTH.stop(); FOUND = []; ours = {}; deep = false;
    HIT = new WeakMap();
    hits.replaceChildren();
    q.removeAttribute("aria-activedescendant");
  }
  function anew() { pick = -1; kept = best = turn = gone = ""; deep = false; going++; start = 0; open = {}; }
  function keyOf(x: Out) { return x.key || (x.more ? x.more.key : hitKey(x.hit, x.href)); }
  /* two passages of one PDF have a key each, whatever their address says */
  function hitKey(h: WorkspaceHit | undefined, href?: string) { return h && h.passage ? h.key : href || WorkspaceSearch.href(h!); }
  function rowKey(h: WorkspaceHit | WorkspaceMore) { return "more" in h ? h.key : hitKey(h); }
  /* again: the same words, because something may have changed. What is there stays until the first of it was read, so that nothing blinks */
  function find(again?: boolean) {
    var v = (q as HTMLInputElement).value.replace(/\s+/g, " ").trim(), out: Out[] = []; hits.hidden = document.activeElement !== q || !$("ans").hidden; q.setAttribute("aria-expanded", String(!hits.hidden)); if (hits.hidden) { stopResults(); busy = false; return tell("", ""); }
    bar.classList.toggle("long", v.length > 24); if (v) return BOTH.find(v, function (r) { var wait = again && !r.done && !r.read; again = false; busy = !r.done && !r.sure; if (!wait) found(v, r); });
    stopResults(); busy = false; tell("", ""); start = 0; open = {}; if (told === 1) told = 2; var ns = ([] as any[]).concat.apply([] as any[], now().map(function (p) { return p.notes; })).sort(function (a, b) { return b.updated - a.updated; });
    ns.slice(0, HomeOrbit.room() - 1).forEach(function (n: any) { out.push({ href: "notes?note=" + encodeURIComponent(n.id), name: String(n.title || "").trim() || "Untitled", side: ago(n.updated).replace(/ /g, "\u00a0"), c: n._p.c, from: n._p.id, d: n.kind === "lesson" ? BOOK : SIGN[n.kind as string] || PAGE }); });
    if (out.length > 5 && out.length % 2 === 0) out.pop(); /* an even ring has a planet under the foot of the helmet */ if (!ns.length) out.push({ href: fresh("blank"), key: "new", name: "New note", d: PLUS }); mood(""); pick = chosen(out); list(out); /* nothing typed yet: what was edited last */
  }
  /* where the one the person chose is now: -1 when they chose none, or it has gone */
  function chosen(out: Out[]) { return kept ? out.findIndex(function (x) { return keyOf(x) === kept; }) : -1; }
  function found(v: string, r: WorkspaceFound) {
    FOUND = r.hits; var out: Out[] = [{ href: "#ask", key: "ask", name: "Ask AI", d: ASK }], H = WorkspaceSearch.some(r.hits, open, function (h) { return rowKey(h) === kept; }), seats = HomeOrbit.seats(), flat = !!hits.closest(".flat"), by: Record<string, ProjectCard> = {}; now().forEach(function (p) { by[p.id] = p; });
    var p = r.pdf, hit = function (h: WorkspaceHit | WorkspaceMore) { return !("more" in h); }, old = kept === "new pdf" && deep; if (old) { var come = H.filter(function (h) { return hit(h) && !ours[rowKey(h)]; })[0]; if (come) { kept = rowKey(come); deep = false; } } if (r.done) deep = false;
    /* the one that is chosen stays where it can be seen, also when what comes in pushes it on */
    var at = kept ? H.findIndex(function (h) { return kept === rowKey(h); }) : -1, grown = flat ? Object.keys(open).reduce(function (n, k) { return n + open[k]; }, 0) : 0; if (!flat && (seek || at >= start + seats || (at >= 0 && at < start))) start = Math.floor(Math.max(0, at) / seats) * seats; seek = false; if (start >= H.length) start = 0;
    var end = start + seats + grown, n = 0; if (flat) end = Math.max(end, at + 1);
    if (flat && !H.slice(end).some(hit)) end = Math.max(end, H.length); /* rows that only show more of one thing don't need a step of their own */ var rest = H.slice(end, end + seats).filter(hit).length; onward = end < H.length;
    H.slice(flat ? 0 : start, end).forEach(function (h) {
      n++; var p = by[h.project]; if ("more" in h) { out.push({ href: "#more", more: h, name: h.name, side: h.title, c: p ? p.c : COL[0], from: h.project, d: h.n ? DOWN : UP }); return; }
      var own = /^(project|group)$/.test(h.kind), file = /^(file|pdf)$/.test(h.kind), t = h.title || "Untitled", x = h.passage ? WorkspaceSearch.near(h.text, h.passage.marks, 12) : h.text ? WorkspaceSearch.excerpt(h.text, r.q, 84, 12) : null;
      out.push({ href: WorkspaceSearch.href(h), hit: h, name: t, marks: WorkspaceSearch.marks(t, r.q), at: [own ? "" : h.where, WorkspaceSearch.what(h)].filter(Boolean).join(" \u00b7 "), side: x ? x.t : h.kind === "project" ? plural(p.notes.length, "note") : h.updated && !own ? ago(h.updated).replace(/ /g, "\u00a0") : "", sides: x ? x.m : [], c: own && h.kind === "group" ? (groups().filter(function (g) { return g.id === h.id; })[0] || {} as Folder).c || "#d3cdbd" : file ? "#d3cdbd" : p ? p.c : COL[0], from: h.kind === "group" || file ? undefined : h.project, d: h.kind === "lesson" ? BOOK : SIGN[({ task: "tasks", slide: "deck", slides: "deck" } as Record<string, string>)[h.kind] || h.kind] || PAGE });
    });
    if (onward || start) out.push({ href: "#more", key: "new more", name: rest ? rest + " more" : onward ? "More" : "Back to the first", d: onward ? DOWN : UP });
    /* PDFs that weren't looked through yet, or another try: there at once, as what they bring is mostly better than the end of a long list */ if (p && (p.next || deep)) out.push({ href: "#more", key: "new pdf", name: !p.next ? "Searching PDFs\u2026" : p.next === "again" ? "Try PDFs again" : "Search more PDFs", d: p.next === "again" ? RETRY : DOWN }); out.push({ href: fresh("blank", v), key: "new", name: "New note", d: PLUS }); if (n || r.done) mood(n ? "glad" : "lost");
    /* Enter opens what the person chose. With nothing chosen that is what fits best, once everything was read and when all the words are in it; the AI is only asked in its own mode, or when it was chosen */
    var to = turn ? out.filter(function (x) { return x.hit && !(turn === "on" && had[keyOf(x)]); })[0] : undefined; if (to) kept = keyOf(to); if (to || r.done) turn = "";
    pick = chosen(out); if (!kept && /^pdf\//.test(best) && !r.hits.some(function (h) { return h.key === best; })) pick = isAI() ? 0 : -1; else if (!kept) { var stays = best && !start ? out.findIndex(function (x) { return keyOf(x) === best; }) : -1; pick = isAI() ? 0 : stays >= 0 ? stays : (r.done || r.sure) && n && r.hits[0].tier < 7 ? out.findIndex(function (x) { return !!x.hit; }) : -1; if (!isAI() && pick >= 0 && !start) best = keyOf(out[pick]); } list(out); if (to || (old && kept !== "new pdf")) mark(true); if (r.done) { if (!told) told = 1; r.cover.preview += FIND.lost(); } last = WorkspaceSearch.say(r, told === 1); if (pick >= 0) gone = ""; tell(gone ? "" : last.count, gone || last.note);
  }
  /* the rest of what was found: on a phone below it, else in its place. Or the first ones again. What is chosen then is the first one that wasn't there before, or the very first: never a row that only leads somewhere */
  function further() { had = {}; ([] as HTMLElement[]).forEach.call(hits.children, function (a) { had[a.dataset.key!] = 1; }); turn = onward ? "on" : "back"; start = onward ? start + HomeOrbit.seats() : 0; kept = ""; find(); q.focus(); }
  /* more pages of PDFs, or another try. That row stays the chosen one until something new comes, which is chosen then, unless they chose something else meanwhile */
  function deeper() { ours = {}; ([] as HTMLElement[]).forEach.call(hits.children, function (a) { ours[a.dataset.key!] = 1; }); FOUND.forEach(function (h) { ours[rowKey(h)] = 1; }); deep = true; kept = "new pdf"; BOTH.more(); q.focus(); }
  /* more of one thing, in its place, or only the first ones again */
  function part(m: WorkspaceMore) { open[m.more] = m.n ? (open[m.more] || 0) + m.n : 0; kept = m.next ? hitKey(m.next) : m.key; seek = true; find(); q.focus(); }
  /* how many there are is for who can't see them; the rest is for everyone */
  function tell(count: string, note: string) { if (say.dataset.say === count + note) return; say.dataset.say = count + note; say.replaceChildren(); if (count) say.appendChild(el("span", "sr", count + " ")); if (note) say.appendChild(el("span", "", note)); }
  /* the face of the helmet: glad, lost, busy or talk */
  function mood(m: string) { helm.dataset.mood = m; }
  /* what was found flies in around the helmet (orbit.ts); what stays found stays the same planet and only moves */
  var ASK = "M4 5.5h16v11H11L6.5 20v-3.5H4zM8.5 11h.01M12 11h.01M15.5 11h.01", DOWN = "M6 9l6 6 6-6", UP = "M6 15l6-6 6 6", RETRY = "M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4v4h-4";
  function list(out: Out[]) {
    var wide = out[0].key === "ask"; hits.classList.toggle("wings", wide); var was: Record<string, HTMLElement> = {}, from: Record<string, string | undefined> = {}; ([] as HTMLElement[]).forEach.call(hits.children, function (a) { was[a.dataset.key!] = a; }); pick = Math.min(pick, out.length - 1);
    var els = out.map(function (x, i) {
      var k = keyOf(x), a = was[k] as HTMLAnchorElement; if (!a) {
        a = el("a", "ht" + (x.key ? " " + x.key : "")); a.dataset.key = k; a.tabIndex = -1; a.draggable = false; a.setAttribute("role", "option"); var s = el("span"), m = el("em"); a.addEventListener("click", function (e) { var h = HIT.get(a); if (h && !("more" in h) && h.passage) { if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) { e.preventDefault(); passage(a.href, h); } return; } going++; if (!h || "more" in h || FIND.ok(h.id, h.kind)) return; e.preventDefault(); e.stopImmediatePropagation(); toast("That isn\u2019t here any more."); paint(); }); if (!x.key) { a.style.setProperty("--c", x.c!); if (x.more) s.style.color = "var(--ink)"; else { s.style.color = over(x.c!); HomeOrbit.skin(a, s, x.c, x.from == null ? k.replace(/^#f=/, "g") : "p" + x.from, i); } } var ic = svg(x.d); ic.setAttribute("class", "ic"); s.appendChild(ic); a.appendChild(s); m.appendChild(el("b")); if (!x.key) m.appendChild(el("small")); a.appendChild(m);
        a.addEventListener("pointerdown", function (e) { e.preventDefault(); }); a.addEventListener("click", function (e) { if (k === "ask") { e.preventDefault(); return askAll(); } if (k === "new more") { e.preventDefault(); return further(); } if (k === "new pdf") { e.preventDefault(); return deeper(); } var h = HIT.get(a); if (h && "more" in h) { e.preventDefault(); return part(h); } if (a.getAttribute("href")![0] === "#") { (q as HTMLInputElement).value = ""; q.blur(); } });
      }
      a.id = "hit" + i; a.href = x.href; if (x.hit || x.more) HIT.set(a, (x.hit || x.more)!); else HIT.delete(a); if (x.href === "#more") a.querySelector(".ic path").setAttribute("d", x.d); if (k === "new more") { a.title = x.name; a.classList.toggle("back", x.d === UP); } /* next to the PDFs the way back is only its arrow (orbit.css) */ if (k === "new pdf") a.setAttribute("aria-disabled", String(x.name.slice(-1) === "\u2026")); WorkspaceSearch.paint(a.querySelector("b"), x.name, x.marks || []); if (!x.key) { var sm = a.querySelector("small"); WorkspaceSearch.paint(sm, String(x.side || ""), x.sides || []); if (x.at) sm.prepend(el("i", "", x.at)); } from[a.id] = x.from; return a;
    });
    if (els.length !== hits.children.length || els.some(function (e, i) { return hits.children[i] !== e; })) { ([] as HTMLElement[]).slice.call(hits.children).forEach(function (e) { if (els.indexOf(e as HTMLAnchorElement) < 0) e.remove(); }); els.forEach(function (e, i) { if (hits.children[i] !== e) hits.insertBefore(e, hits.children[i] || null); }); } HomeOrbit.fan(els, from, wide); mark();
  }
  /* a passage in a PDF: the file is looked at once more, and Studio goes to the words. What is in the address are numbers, which Studio takes out of it (notes/app/start.ts). The last one that was clicked counts, and none when
     they went on with something else meanwhile */
  function passage(href: string, h: WorkspaceHit) { var me = ++going; BOTH.check(h.id, h.passage!.v, true).then(function (f) { if (me !== going) return; if (f) { location.href = href; return; } toast("That isn\u2019t here any more."); paint(); }); }
  function mark(go?: boolean) { if (pick < 0) q.removeAttribute("aria-activedescendant"); ([] as HTMLElement[]).forEach.call(hits.children, function (a, i) { a.setAttribute("aria-selected", i === pick); if (i === pick) { if (go) a.scrollIntoView({ block: "nearest" }); q.setAttribute("aria-activedescendant", a.id); } }); }
  function tap() { [bar, helm].forEach(function (e) { e.classList.add("tap"); setTimeout(function () { e.classList.remove("tap"); }, 110); }); }
  /* letters that are still being put together (Chinese, Japanese) aren't searched for. A phone's keyboard says that of every word, so there it makes no difference */
  var composing = function (e: Event) { return ((e as InputEvent).isComposing || (e as KeyboardEvent).keyCode === 229) && !/Android/.test(navigator.userAgent); }, typed = function (e: Event) { if (composing(e)) return; anew(); find(); };
  q.addEventListener("input", typed); q.addEventListener("compositionend", typed); q.addEventListener("focusin", function () { HERE = null; FIND.changed(); find(); need(AI).catch(function () {}); FIND.ready(); }); q.addEventListener("focusout", function () { if (document.activeElement === q) return; /* only the window lost the focus */ hits.hidden = true; q.setAttribute("aria-expanded", "false"); going++; stopResults(); busy = false; tell("", ""); });
  q.addEventListener("keydown", function (e) { if (composing(e)) { if (e.key === "Enter") e.preventDefault(); return; } var n = hits.children.length, held = function () { turn = ""; going++; kept = pick < 0 ? "" : (hits.children[pick] as HTMLElement).dataset.key!; if (gone) { gone = ""; tell(last.count, last.note); } }; if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !hits.hidden && n) { e.preventDefault(); var wide = hits.classList.contains("wings"); /* Ask AI is the first one then, above what was found */ pick = pick < 0 ? (e.key === "ArrowDown" ? (wide ? 1 : 0) : wide ? 0 : n - 1) : (pick + (e.key === "ArrowDown" ? 1 : -1) + n) % n; held(); mark(true); } if (e.key === "Escape") { if ((q as HTMLInputElement).value) { (q as HTMLInputElement).value = ""; anew(); find(); } else if (!$("ans").hidden) ans.close(); else { ai(false); q.blur(); } } if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !(q as HTMLInputElement).value && !hits.hidden && n) { e.preventDefault(); pick = pick < 0 ? 0 : HomeOrbit.beside(pick, e.key === "ArrowRight" ? 1 : -1); held(); mark(true); } if (e.key === " " && !e.isComposing) tap(); });
  /* Enter opens the one that is chosen. With none it only says why: what was typed goes to the AI in its own mode, and never because nothing else was there. The answer, from every note and lesson, comes in a box under the bar (ask-all.ts) */
  var ans: { close: () => void; ask: (a0: string) => void } = null!; bar.addEventListener("submit", function (e) {
    e.preventDefault(); if (isAI() && (!kept || hits.hidden)) return askAll(); if (!$("ans").hidden) { ans.close(); return find(); }
    if (busy && !kept) return tell("", "Searching\u2026"); if (!hits.hidden && hits.children[pick]) return (hits.children[pick] as HTMLElement).click(); if (kept || best) tell("", gone = kept === "new pdf" ? "Nothing more was found in PDFs." : "That isn\u2019t here any more.");
  });
  var AI = ["/features/lessons/lesson-format.js", "/features/lessons/lesson-store.js", "/features/ask/ask-all.js"], asking = false, lent = false /* its mode is on only for the answer that is open */, MOOD: Record<string, string> = { look: "busy", read: "busy", talk: "talk", done: "glad", none: "lost", bad: "lost" };
  function askAll() {
    var v = (q as HTMLInputElement).value.replace(/\s+/g, " ").trim(); if (!v) return q.focus(); if (asking) return; asking = true; if (!isAI()) { lent = true; ai(true); } mood("busy");
    need(AI).then(function () { asking = false; anew(); (q as HTMLInputElement).value = ""; bar.classList.remove("long"); ans = ans || AskAll.mount($("ans"), { from: FIND.from, closed: function () { q.focus(); }, pic: source, state: function (s: string) { if (!s) ended(); mood(MOOD[s] || ""); bar.classList.toggle("busy", s === "look" || s === "read" || s === "talk"); (q as HTMLInputElement).placeholder = s ? "Ask more" : isAI() ? "Ask AI" : "Search"; } }); ans.ask(v); find(); if (matchMedia("(pointer:coarse)").matches) q.blur(); else q.focus(); }).catch(function () { asking = false; ended(); mood("lost"); toast("No connection."); });
  }
  function ended() { if (lent) ai(false); lent = false; }
  /* white or navy, whichever reads better on a planet of this colour */
  function over(c: string) { var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c); if (!m) return ""; var l = [.2126, .7152, .0722].reduce(function (t, k, i) { return t + k * Math.pow(parseInt(m![i + 1], 16) / 255, 2.2); }, 0); return 1.05 / (l + .05) > (l + .05) / .058 ? "#fff" : ""; }
  /* where an answer comes from: the planet of its project, or a book for a lesson */
  function source(s: Note, k: string | number | null | undefined) { var e = el("i", "hm-src"), p = all().filter(function (p) { return p.notes.some(function (n) { return (n as HTMLElement).id === s.id; }); })[0], c = p ? p.c : "#ffc24a"; e.style.setProperty("--c", c); e.style.color = over(c); e.innerHTML = HomeOrbit.ball(c, "s" + ((source as any).n = ((source as any).n || 0) + 1)); e.appendChild(k ? el("b", "", k) : svg((s.kind as any) === "note" ? PAGE : BOOK)); return e; }
  var BOOK = "M12 6.5C10 5 7.5 4.5 4.5 4.5v13c3 0 5.5.5 7.5 2 2-1.5 4.5-2 7.5-2v-13c-3 0-5.5.5-7.5 2zM12 6.5v13";
  bar.addEventListener("pointerdown", function (e) { if (e.target !== q) { e.preventDefault(); tap(); q.focus(); } });
  /* AI mode: a ring runs round the bar, and Enter asks */
  function ai(on: boolean) { $("ai").setAttribute("aria-pressed", String(on)); bar.classList.toggle("ai", on); (q as HTMLInputElement).placeholder = on ? "Ask AI" : "Search"; }
  function isAI() { return bar.classList.contains("ai"); }
  $("ai").addEventListener("pointerdown", function (e) { e.preventDefault(); }); $("ai").addEventListener("click", function () { ai(!isAI()); lent = false; anew(); if (document.activeElement === q) find(); else q.focus(); });
  helm.addEventListener("mousedown", function (e) { e.preventDefault(); }); helm.addEventListener("click", function () { tap(); if (!$("sky").classList.contains("open")) return q.focus(); (q as HTMLInputElement).value = ""; if (!$("ans").hidden) ans.close(); q.blur(); }); /* once to search, once more to go back. On the click: on a phone the helmet makes way, and the tap would land on what comes in its place */
  /* the space bar of the real keyboard goes there too, and so does whatever is typed on the page */
  document.addEventListener("keydown", function (e) { if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || (document.activeElement && document.activeElement !== document.body) || $("hero").hidden || document.querySelector("dialog[open]") || menu || naming) return; if (e.key === " ") { e.preventDefault(); tap(); } q.focus(); });

  /* ---------- what was edited last, as it looks ---------- */
  var KIND: any = { note: ["Note", '<rect x="4" y="3" width="16" height="18" rx="3.5" fill="#54a9ff"/><path d="M8 8.5h8M8 12h8M8 15.5h4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'], board: ["Canvas", '<rect x="3" y="3" width="18" height="18" rx="4.5" fill="#ffb020"/><circle cx="9" cy="9.5" r="2.8" fill="#fff"/><path d="M11.5 17.5l3.5-6.5 3.5 6.500z" fill="#fff"/>'], deck: ["Slides", '<rect x="2.5" y="4" width="19" height="14" rx="3" fill="#ff7a4f"/><path d="M6.5 9h7M6.5 12.5h4.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M8.5 21h7" stroke="#ff7a4f" stroke-width="1.8" stroke-linecap="round"/>'] } as KINDState;
  KIND.lesson = ["Lesson", '<path d="M12 6C9.500 4 6.500 3.500 2.500 3.500V18c4 0 7 .5 9.500 2.500 2.500-2 5.500-2.500 9.500-2.500V3.500C17.500 3.500 14.500 4 12 6z" fill="#e64980"/><path d="M12 6v14.500" stroke="#fff" stroke-width="1.800"/>'];
  KIND.tasks = ["Tasks", '<rect x="3" y="3" width="18" height="18" rx="4.500" fill="#2fa36b"/><path d="M6.500 8.500l1.500 1.500 2.500-3M6.500 15l1.500 1.500 2.500-3M13.500 8.500h4M13.500 15.200h4" stroke="#fff" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>'];
  KIND.sheet = ["Spreadsheet", '<rect x="3" y="3" width="18" height="18" rx="4.500" fill="#12a5b0"/><path d="M6.500 9.300h11M6.500 14.700h11M10.300 6.500v11" stroke="#fff" stroke-width="1.700" stroke-linecap="round"/>'];
  var shown = "", boards: ProjectsBoards[] = [];
  function boardOf(n: Note) { var m = /class="emb"[^>]*data-kind="board"[^>]*data-board="([\w-]+)"/.exec(n.html || ""), b = m && n.boards && n.boards[m[1]]; return b && Array.isArray(b.items) && b.items.length ? b : null; }
  function recent(L: ProjectCard[]) {
    var ns = ([] as any[]).concat.apply([] as any[], L.map(function (p) { return p.notes; })).sort(function (a, b) { return b.updated - a.updated; }).slice(0, 5), box = $("rc"); $("recent").hidden = !ns.length; if ($("recent").hidden) return;
    var sig = JSON.stringify(ns.map(function (n) { return [n.id, n.updated, n.title, n._p.n, n._p.c, ago(n.updated)]; })); if (sig === shown) return; shown = sig; boards.forEach(function (b) { try { b.destroy(); } catch (e) {} }); boards = [];
    box.replaceChildren.apply(box, ns.map(function (n) {
      var a = el("a", "rc"), pv = el("span", "rc-pv"), bd = n.kind !== "deck" && plain(n.html).length < 400 && boardOf(n), k = n.kind === "deck" || n.kind === "lesson" || n.kind === "tasks" || n.kind === "sheet" ? n.kind : bd || n.kind === "canvas" ? "board" : "note", sm = el("small"), dot = el("i"), nm = String(n.title || "").trim() || "Untitled"; a.href = "notes?note=" + encodeURIComponent(n.id); pv.setAttribute("aria-hidden", "true");
      if (k === "lesson") cover(pv, n); else if (k === "board" && !bd) pv.appendChild(el("span", "bd")); else if (k === "note" || k === "tasks" || k === "sheet") pv.appendChild(page(n)); else if (k === "deck") slide(pv, n); else drawing(pv, bd);
      a.appendChild(pv); a.appendChild(el("b", "", nm)); sm.innerHTML = pic(k); sm.appendChild(el("span", "", ago(n.updated))); if (L.length > 1) { dot.style.setProperty("--c", n._p.c); sm.appendChild(dot); sm.appendChild(el("span", "", n._p.n)); } a.appendChild(sm); return a;
    }));
  }
  /* the top of a note as plain blocks: only words, pictures kept in the note and small tables are taken from it, none of its own html */
  function page(n: Note) {
    var pg = el("span", "rc-pg"), left = 11, d = new DOMParser().parseFromString(String(n.html || "").slice(0, 1500000), "text/html").body, txt = function (e: HTMLElement, m?: number) { return e.textContent.replace(/\s+/g, " ").trim().slice(0, m || 240); }, add = function (t: keyof HTMLElementTagNameMap, c?: string, x?: string) { if (left-- > 0) { var e = el(t, c, x); pg.appendChild(e); return e; } };
    if (String(n.title || "").trim()) add("h4", "", n.title.trim());
    (function walk(p) {
      ([] as HTMLElement[]).forEach.call(p.children, function (e) {
        if (left <= 0) return; var im = e.matches("img") ? e : /^(P|FIGURE|DIV)$/.test(e.tagName) && !txt(e, 9) && e.querySelector("img"), src = im && im.getAttribute("src");
        if (src && /^data:image\/(png|jpe?g|webp|gif|avif);/.test(src)) { var g = add("img") as HTMLImageElement; g.alt = ""; g.decoding = "async"; g.src = src; left -= 3; }
        else if (/^H\d$/.test(e.tagName)) { if (txt(e)) add("h5", "", txt(e, 90)); }
        else if (/^[UO]L$/.test(e.tagName)) { var ck = e.classList.contains("checklist"); ([] as HTMLElement[]).slice.call(e.children, 0, 6).forEach(function (li) { if (txt(li)) add("span", "li" + (ck ? " ck" + (li.getAttribute("data-checked") === "true" ? " y" : "") : ""), txt(li, 110)); }); }
        else if (e.tagName === "TABLE") { var t = add("table"); ([] as HTMLElement[]).slice.call((e as HTMLTextAreaElement).rows, 0, 5).forEach(function (r) { var tr = el("tr"); ([] as HTMLElement[]).slice.call((r as HTMLTableRowElement).cells, 0, 4).forEach(function (c) { tr.appendChild(el("td", "", txt(c, 40))); }); t!.appendChild(tr); }); left -= 3; }
        else if (e.tagName === "PRE") { add("pre", "", e.textContent.slice(0, 260)); left -= 2; }
        else if (e.classList.contains("emb")) { return; }
        else if (/^(DIV|BLOCKQUOTE|SECTION)$/.test(e.tagName) && e.children.length) walk(e); else if (txt(e)) add("span", "", txt(e));
      });
    })(d); return pg;
  }
  /* a lesson: its name as on its first page, and how it starts */
  function cover(pv: HTMLSpanElement, n: Note) { var c = el("span", "rc-ls"); c.appendChild(el("b", "", String(n.title || "").trim() || "Untitled")); c.appendChild(el("span", "", plain(String(n.html || "").slice(0, 6000)).slice(0, 420))); pv.appendChild(c); }
  /* canvases and slides are drawn by the canvas itself, brought in only when there is one to show */
  var got: Record<string, Promise<unknown>> = {}; function need(list: string[]) { return list.reduce(function (p: any, f: string) { return p.then(function () { return got[f] || (got[f] = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = f; s.onload = ok; s.onerror = function (e) { delete got[f]; s.remove(); no(e); }; document.head.appendChild(s); })); }); }, Promise.resolve()); }
  function slide(pv: HTMLSpanElement, n: Note) { var D = jget(DPFX + n.id, null); if (!D) return; need(["/features/notes/note-fonts.js", "/features/canvas/canvas.js", "/features/focus/ambience.js", "/features/slides/present-looks.js", "/features/slides/present.js", "/features/slides/deck.js"]).then(function () { return HubDeck.pages(D); }).then(function (p: { paint: (a0: number) => any }[]) { if (!p[0]) return; var c = p[0].paint(520); c.className = "sl"; pv.appendChild(c); }).catch(function () {}); }
  function drawing(pv: HTMLSpanElement, b: CanvasDoc | boolean | null) { var h = el("span", "bd"); pv.appendChild(h); need(["/features/notes/note-fonts.js", "/features/canvas/canvas.js"]).then(function () { if (h.isConnected) boards.push(NoteCanvas.mount(h, JSON.parse(JSON.stringify(b)), { embedded: true, preview: true, readOnly: true }) as any); }).catch(function () {}); }

  /* ---------- sharing a project, and what others shared with me ---------- */
  function share(p: Folder) {
    if (!StudyHubSync.user()) return StudyHubSync.signIn();
    need(["/features/share/share-here.js", "/features/share/share-dialog.js"]).then(function () { HubShare.open({ kind: "project", item: p.id || "home", title: p.n, ready: function () { return StudyHubSync.push(); } }); }, function () { toast("That couldn\u2019t be opened. Check your connection."); });
  }
  function shared() {
    if (!StudyHubSync.user()) return; fetch("/api/share/people?mine", { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j) return; $("shared").hidden = !j.shared.length; $("sh").replaceChildren.apply($("sh"), j.shared.map(function (s: SharedState) {
        var a = el("a", "sm"), i = el("i"), t = el("span"); a.href = "/s/" + s.id; if (s.color) a.style.setProperty("--c", s.color); i.innerHTML = s.kind === "project" ? sign(FOLD) : pic((KIND as Record<string, string[]>)[s.kind] ? s.kind : s.kind === "canvas" ? "board" : "note"); t.appendChild(el("b", "", s.title)); t.appendChild(el("small", "", s.from + (s.can === 2 ? "" : " \u00b7 read only"))); a.appendChild(i); a.appendChild(t); return a; }));
    }).catch(function () {});
  }

  function shut() { if (!menu) return; menu.m.remove(); menu.b.removeAttribute("aria-expanded"); menu = null!; }
  function place() { if (!menu) return; var m = menu.m, r = menu.b.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return shut(); m.style.left = Math.max(8, r.right - m.offsetWidth) + "px"; m.style.top = Math.max(8, r.bottom + 6 + m.offsetHeight > innerHeight ? r.top - m.offsetHeight - 6 : r.bottom + 6) + "px"; }
  /* the one right above or below */
  function beside(L: HTMLElement[], at: HTMLElement, down: boolean) {
    var r = at.getBoundingClientRect(), best = at, least = 1e9; L.forEach(function (x) { var q = x.getBoundingClientRect(), dy = (q.top - r.top) * (down ? 1 : -1), d = dy + Math.abs(q.left + q.width / 2 - r.left - r.width / 2) * 3; if (dy > 8 && d < least) { least = d; best = x; } }); return best;
  }
  function options(b: HTMLButtonElement, items: any[]) {
    var was = menu && menu.b === b; shut(); if (was) return; $("toast").hidden = true;
    var m = el("div", "pop menu"); m.setAttribute("role", "menu"); m.style.minWidth = "160px";
    items.forEach(function (x) {
      if (!Array.isArray(x)) { /* a row of colours */
        var r = el("div", "pj-sw"); r.setAttribute("role", "group"); r.setAttribute("aria-label", x.name);
        (x.none ? [""] : []).concat(!x.now || COL.indexOf(x.now) >= 0 ? COL : [x.now].concat(COL)).forEach(function (c, i) { var s = el("button"); s.type = "button"; s.setAttribute("role", "menuitemradio"); s.setAttribute("aria-checked", String(c === x.now)); s.setAttribute("aria-label", c ? NAMES[COL.indexOf(c)] || "Now" : "No colour"); if (c) s.style.setProperty("--c", c); s.addEventListener("click", function () { shut(); x.f(c); }); r.appendChild(s); });
        m.appendChild(r); return;
      }
      var i = el("button", "mi"); i.type = "button"; i.setAttribute("role", "menuitem"); if (x[3]) i.classList.add(x[3]); if (x[3] === "on" || x[3] === "off") { i.setAttribute("role", "menuitemradio"); i.setAttribute("aria-checked", x[3] === "on"); } i.appendChild(((typeof x[0] === "string" ? svg(x[0]) : x[0]) as Node)); i.appendChild(el("span", "", x[1] as (string | number | null | undefined))); i.addEventListener("click", function () { shut(); (x[2])(); }); m.appendChild(i);
    });
    raise(b, m);
  }
  /* a wide menu: things side by side */
  function pad(b: HTMLButtonElement, c: string, fill: (m: HTMLElement) => void) { var was = menu && menu.b === b; shut(); if (was) return; $("toast").hidden = true; var m = el("div", "pop hm-pad " + c); m.setAttribute("role", "menu"); m.setAttribute("aria-label", (b.textContent || b.getAttribute("aria-label"))!); fill(m); raise(b, m); }
  function raise(b: HTMLButtonElement, m: HTMLDivElement) {
    document.body.appendChild(m); b.setAttribute("aria-expanded", "true"); menu = { m: m, b: b }; place(); (m.querySelector("[aria-checked=true]") || m.querySelector("a,button")).focus((({ focusVisible: false, preventScroll: true })));
    m.addEventListener("keydown", function (e) { var L = ([] as HTMLElement[]).slice.call(m.querySelectorAll("a,button")), i = L.indexOf(document.activeElement as HTMLElement), on = /^Arrow(Down|Right)$/.test(e.key); if (/^Arrow/.test(e.key)) { e.preventDefault(); (m.classList.contains("hm-pad") && /Up|Down/.test(e.key) ? beside(L, L[i], on) : L[(i + (on ? 1 : -1) + L.length) % L.length]).focus(); } if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); shut(); b.focus(); } });
  }
  document.addEventListener("pointerdown", function (e) { if (menu && !menu.m.contains(e.target as Node) && !menu.b.contains(e.target as Node)) shut(); });
  document.querySelector(".hm-page").addEventListener("scroll", place); addEventListener("resize", shut);

  /* ---------- making, changing, deleting ---------- */
  function dialog(title: string, body: (HTMLInputElement | HTMLFieldSetElement)[] | HTMLParagraphElement[], yes: string, done: () => void) {
    var d = el("dialog", "dlg pj-dlg"), f = el("form"), act = el("div", "pj-act"), no = el("button", "btn", "Cancel"), ok = el("button", "btn primary", yes); no.type = "button"; ok.type = "submit"; d.setAttribute("aria-label", title);
    f.appendChild(el("h2", "", title)); body.forEach(function (x) { f.appendChild(x); }); act.appendChild(no); act.appendChild(ok); f.appendChild(act); d.appendChild(f); document.body.appendChild(d);
    no.addEventListener("click", function () { d.close(); }); d.addEventListener("pointerdown", function (e) { if (e.target === d) d.close(); }); d.addEventListener("close", function () { d.remove(); });
    f.addEventListener("submit", function (e) { e.preventDefault(); if ((done() as any) !== false) d.close(); }); d.showModal(); return d;
  }
  function recolor(p: any, c: any) { if (!p.id) { if (!jset(HK, { n: p.n, c: c, g: p.g || undefined })) return; } else { var F = folders(); F.forEach(function (f: LateArgs) { if (f.id === p.id) f.c = c; }); if (!jset(FK, F)) return; } paint(); }
  function rename(p: Folder, b: HTMLButtonElement) { name({ p: p, sky: inSky(b) }, p.n, function (n) { if (!p.id) return jset(HK, { n: n, c: p.c, g: (p as any).g || undefined }); var F = folders(); F.forEach(function (f: LateArgs) { if (f.id === p.id) f.n = n; }); return jset(FK, F); }); }
  function make(into?: string | [into?: string | [into?: string | [into?: string | [into?: string | [into?: string | [into: any] | undefined] | undefined] | undefined] | undefined] | undefined]) {
    var name = field("Project name"), col = el("fieldset", "pj-col"), used = all().map(function (x) { return x.c; }), c = COL.filter(function (x) { return used.indexOf(x) < 0; })[0] || COL[used.length % COL.length];
    col.setAttribute("aria-label", "Colour");
    COL.forEach(function (x, i) { var r = el("input"); r.type = "radio"; r.name = "c"; r.value = x; r.checked = x === c; r.style.setProperty("--c", x); r.setAttribute("aria-label", NAMES[i]); r.addEventListener("change", function () { c = x; }); col.appendChild(r); });
    dialog("New project", [name, col], "Create", function () {
      var n = name.value.replace(/\s+/g, " ").trim(); if (!n) { name.focus(); return false; }
      var F = folders(), p = { id: uid(), n: n, c: c, parent: "", p: 1, g: (typeof into === "string" ? into : inG) || undefined, t: Date.now() }; F.push(p);
      if (!jset(FK, F)) return false; location.href = "notes?project=" + p.id;
    }); name.focus();
  }
  function ask(p: Folder) {
    if (!(p as any).notes.length && !(p as any).files) return drop(p);
    dialog("Delete \u201c" + p.n + "\u201d?", [el("p", "", [(p as any).notes.length ? plural((p as any).notes.length, "note") : "", (p as any).files ? plural((p as any).files, "file") : ""].filter(Boolean).join(" and ") + ((p as any).notes.length + (p as any).files === 1 ? " goes" : " go") + " to the trash for 30 days.")], "Delete", function () { drop(p); });
  }
  function bin(ids: string[], t: number) { FILES.forEach(function (f) { if (ids.indexOf(f.id) >= 0) f.trashed = t; }); ids.forEach(function (id) { HubFiles.meta(id, { trashed: t } as Note).catch(function () {}); }); }
  function drop(p: Folder) {
    var F = folders(), of = finder(F), now = Date.now(), gone = F.filter(function (f: any) { return of(f.id) === p.id; }), ns = notes().filter(function (n) { return of(n.folder) === p.id; }).map(function (n) { return n.id; }), fs = FILES.filter(function (f) { return !f.trashed && !f.att && of(f.folder) === p.id; }).map(function (f) { return f.id; });
    var mark = function (t: number) { ns.forEach(function (id) { var n = jget(PFX + id, null); if (n) { n.trashed = t; jset(PFX + id, n); } }); bin(fs, t); };
    mark(now); jset(FK, F.filter(function (f: any) { return gone.indexOf(f) < 0; })); paint();
    toast("\u201c" + p.n + "\u201d deleted", function () { var G = folders(); jset(FK, G.concat(gone.filter(function (f: any) { return !G.some(function (x: any) { return x.id === f.id; }); }))); mark(0); paint(); });
  }
  var tt: NodeJS.Timeout | number = 0;
  function toast(msg: string, undo?: (() => void) | undefined, label?: string) { var t = document.getElementById("toast"); t.replaceChildren(el("span", "", msg)); if (undo) { var b = el("button", "", label || "Undo"); b.type = "button"; b.addEventListener("click", function () { t.hidden = true; undo(); }); t.appendChild(b); } t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, undo ? 9000 : 4000); }

  /* ---------- changed in another tab, or on another device ---------- */
  var later: NodeJS.Timeout | number = 0, mine = function (k: string | null) { return !k || k === FK || k === HK || k === GK || k === SK || k.indexOf(PFX) === 0 || k.indexOf(DPFX) === 0; };
  function soon() { clearTimeout(later); later = setTimeout(paint, 120); }
  addEventListener("storage", function (e) { if (mine(e.key)) soon(); });
  if (window.StudyHubSync) StudyHubSync.hook = { before: function () {}, after: function (keys: any) { if (keys.some(mine)) soon(); return []; } };
  /* tasks, cells and lessons have a place of their own, which doesn't say when another tab wrote in it: they are read again when someone comes back here */
  var back = function () { if (document.hidden || hits.hidden || !(q as HTMLInputElement).value) return; HERE = null; FIND.changed(); find(true); }; document.addEventListener("visibilitychange", back); addEventListener("focus", back);
  addEventListener("hub-sheet-revision", function () {
    HERE = null; FIND.changed();
    if (!hits.hidden && (q as HTMLInputElement).value) find();
  });
  addEventListener("storage", function (e) { if (e.key && e.key.indexOf("sheet:last:") === 0) back(); }); /* what a spreadsheet leaves behind when someone goes away from it (sheet-store.ts) */
  /* signed in, out, or as someone else: nothing that was read before stays */
  var who = function () { HERE = null; FILES = []; FOUND = []; ours = {}; BOTH.clear(); anew(); find(); loadFiles(); }; new MutationObserver(who).observe(document.documentElement, { attributes: true, attributeFilter: ["data-signed-in"] }); addEventListener("storage", function (e) { if (e.key === "sync:user") who(); });
  addEventListener("pageshow", function (e) { if (e.persisted) { paint(); loadFiles(); } });
  setInterval(function () { if (!document.hidden && !menu && !drag && !naming && !document.querySelector("dialog[open]")) paint(); }, 60e3);
  setTimeout(shared, 0); addEventListener("hub-first", shared); document.addEventListener("visibilitychange", function () { if (!document.hidden) shared(); });
  HubTabs.make = function () { make(""); }; if (/[?&]new=project/.test(location.search)) { history.replaceState(null, "", location.pathname); setTimeout(make, 0, ""); }
  route(); loadFiles().then(function () { setTimeout(HubFiles.sync, 1500); });
  document.querySelectorAll(".hm-big b").forEach(function (b) { KeyBend(b as any); });
})();

/* The windows at the top of the app: home first, then a tab for each project that is open. Loaded right after <body>, so the bar is there with the first paint.
   HubTabs.at(id)   this project is on the page now ("home" is the first one, "" none): its tab is made when it has none
   HubTabs.end(el)  something at the far end of the bar: the Update button (shared/core/update.ts)
   HubTabs.go       set by the notes app: function (id), opens a project without leaving the page
   The open ones are in localStorage "sync:tabs", which stays on this device. Their names and colours come from the projects themselves. */
(function () {
  "use strict";
  var LS = window.localStorage, KEY = "sync:tabs", root = document.documentElement; if (window.top !== window.self) { root.classList.add("framed"); return; }
  var now = "", seen = "", end: HTMLElement | undefined, menu: HTMLDivElement = null!, bar = document.createElement("nav"), HOME = /^\/(projects(\.html)?)?$/.test(location.pathname); bar.className = "tabs"; bar.setAttribute("aria-label", "Open projects"); document.body.prepend(bar);
  function read<T = any>(k: string, d: NoInfer<T>) { try { var v = JSON.parse(LS.getItem(k)!); return v == null ? d : v; } catch (e) { return d; } }
  function esc(s: unknown) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]; }); }
  function svg(d: string) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var X = svg("M6.5 6.5l11 11M17.5 6.5l-11 11"), PLUS = svg("M12 5v14M5 12h14"), HOUSE = svg("M4 11.2L12 4.500l8 6.700M6.200 9.600V19a1 1 0 0 0 1 1H10v-5h4v5h2.800a1 1 0 0 0 1-1V9.600");
  function projects() {
    var h = read("hub-project-home", {} as { n?: unknown; c?: unknown }) || {}, F = read("hub-notes-folders", []); F = Array.isArray(F) ? F : [];
    return [{ id: "home", n: h.n || "My notes", c: h.c || "#54a9ff" }].concat(F.filter(function (f: any) { return f && f.p && f.id && !(f.parent && F.some(function (x: any) { return x.id === f.parent; })); }).map(function (f: any) { return { id: f.id, n: String(f.n || "Untitled"), c: f.c || "#54a9ff" }; }));
  }
  function open() { var a = read(KEY, []); return Array.isArray(a) ? a.filter(function (x) { return typeof x === "string"; }) : []; }
  function keep(a: unknown[]) { try { LS.setItem(KEY, JSON.stringify(a.slice(0, 40))); } catch (e) { /* storage is full: the tabs are only for now */ } }
  function link(id: string) { return "/notes?project=" + encodeURIComponent(id); }
  function paint() {
    var P = projects(), L = open().map(function (id) { return P.filter(function (p) { return p.id === id; })[0]; }).filter(Boolean), sig = JSON.stringify([now, L]); if (sig === seen || bar.querySelector(".tab.drag")) return; seen = sig;
    var list = bar.querySelector(".tab-l"), x = list ? list.scrollLeft : 0, back: any = document.activeElement && bar.contains(document.activeElement) && document.activeElement.closest("[data-id]");
    bar.innerHTML = '<a class="tab-h' + (HOME ? " on" : "") + '" href="/projects" aria-label="Home" title="Home"' + (HOME ? ' aria-current="page"' : "") + ">" + HOUSE + '</a><div class="tab-l">' + L.map(function (p) {
      var on = p.id === now; return '<div class="tab' + (on ? " on" : "") + '" data-id="' + esc(p.id) + '" style="--c:' + esc(p.c) + '"><a href="' + esc(link(p.id)) + '" draggable="false" title="' + esc(p.n) + '"' + (on ? ' aria-current="page"' : "") + "><i></i><span>" + esc(p.n) + '</span></a><button type="button" data-x aria-label="Close ' + esc(p.n) + '">' + X + "</button></div>";
    }).join("") + '</div><button type="button" class="tab-p" aria-label="Open a project" title="Open a project" aria-haspopup="menu" aria-expanded="false">' + PLUS + "</button>";
    list = bar.querySelector(".tab-l"); list.scrollLeft = x; var on = list.querySelector(".tab.on"); if (on) { var l = on.offsetLeft - list.offsetLeft; if (l < list.scrollLeft) list.scrollLeft = l; else if (l + on.offsetWidth > list.scrollLeft + list.clientWidth) list.scrollLeft = l + on.offsetWidth - list.clientWidth; }
    if (end) bar.appendChild(end);
    if (back) { var b = ([] as HTMLElement[]).filter.call(list.children, function (t) { return t.dataset.id === back.dataset.id; })[0]; if (b) (b.firstChild as HTMLElement).focus(); }
    tints();
  }
  /* the colour the open tab stands on: of the list of notes, or of the bar beside it */
  function tint() {
    var t = bar.querySelector(".tab.on,.tab-h.on"), r = t && t.getBoundingClientRect(), e = r && r.width && document.elementFromPoint(Math.max(1, Math.min(innerWidth - 2, r.left + r.width / 2)), bar.offsetHeight + 1), c = ""; if (!e || bar.contains(e)) return;
    for (; e && !c; e = e.parentElement) { var b = getComputedStyle(e).backgroundColor; if (/^rgb\(/.test(b) || /^(color|oklch|oklab|lab|lch)\((?!.*\/)/.test(b)) c = b; } if (c) bar.style.setProperty("--on", c); else bar.style.removeProperty("--on");
  }
  function tints() { requestAnimationFrame(tint); clearTimeout((tints as any).t); (tints as any).t = setTimeout(tint, 320); }
  addEventListener("resize", tints); addEventListener("qc-theme", tints); addEventListener("load", function () { tints(); var see = new MutationObserver(tints), app = document.querySelector(".app"), o = { attributes: true, attributeFilter: ["class", "style", "data-theme"] }; see.observe(root, o); see.observe(document.body, o); if (app) see.observe(app, o); });
  function at(id: string) { now = id || ""; if (now) { var a = open(); if (a.indexOf(now) < 0) { a.push(now); keep(a); } } paint(); }
  function visit(id: string) { if (id === now) return; if (api.go) api.go(id); else location.href = link(id); }
  function close(id: string) {
    var a = open(), i = a.indexOf(id); if (i < 0) return; a.splice(i, 1); keep(a); if (id !== now) return paint();
    var P = projects(), next = a.slice(i).concat(a.slice(0, i).reverse()).filter(function (x) { return P.some(function (p) { return p.id === x; }); })[0]; if (next) visit(next); else location.href = "/projects";
  }
  /* what else can be opened */
  function shut(back?: FocusEvent | boolean) { if (!menu) return; menu.remove(); menu = null!; removeEventListener("pointerdown", out, true); removeEventListener("blur", shut); var b = bar.querySelector(".tab-p"); if (b) { b.setAttribute("aria-expanded", "false"); if (back === true) b.focus(); } }
  function out(e: PointerEvent) { if (menu && !menu.contains(e.target as Node) && !(e.target as HTMLElement).closest(".tab-p")) shut(); }
  function more(b: HTMLElement, byKey: boolean) {
    if (menu) return shut(); var a = open(), rest = projects().filter(function (p) { return a.indexOf(p.id) < 0; }), r = b.getBoundingClientRect();
    menu = document.createElement("div"); menu.className = "tab-m"; menu.setAttribute("role", "menu"); menu.innerHTML = rest.map(function (p) { return '<button type="button" role="menuitem" data-go="' + esc(p.id) + '" style="--c:' + esc(p.c) + '"><i></i><span>' + esc(p.n) + "</span></button>"; }).join("") + (rest.length ? "<hr>" : "") + '<button type="button" role="menuitem" data-new>' + PLUS + "<span>New project</span></button>";
    document.body.appendChild(menu); menu.style.left = Math.max(8, Math.min(r.left, innerWidth - menu.offsetWidth - 8)) + "px"; menu.style.top = r.bottom + 6 + "px"; b.setAttribute("aria-expanded", "true"); addEventListener("pointerdown", out, true); addEventListener("blur", shut); if (byKey) (menu.firstChild as HTMLElement).focus();
    menu.addEventListener("click", function (e) { var t = (e.target as HTMLElement).closest("button"); if (!t) return; shut(); if ("new" in t.dataset) { if (api.make) api.make(); else location.href = "/projects?new=project"; } else visit(t.dataset.go!); });
    menu.addEventListener("keydown", function (e) { var B = ([] as HTMLElement[]).slice.call(menu.querySelectorAll("button")), i = B.indexOf(document.activeElement as HTMLElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; e.stopPropagation(); if (d) { e.preventDefault(); B[(i + d + B.length) % B.length].focus(); } if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); shut(true); } });
  }
  bar.addEventListener("click", function (e) {
    var t = (e.target as HTMLElement).closest(".tab"); if ((e.target as HTMLElement).closest(".tab-p")) return more((e.target as HTMLElement).closest(".tab-p")!, !e.detail); if (!t) return; if ((e.target as HTMLElement).closest("[data-x]")) return close(t.dataset.id!);
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); visit(t.dataset.id!);
  });
  bar.addEventListener("auxclick", function (e) { var t = (e.target as HTMLElement).closest(".tab"); if (t && e.button === 1) { e.preventDefault(); close(t.dataset.id!); } });
  bar.addEventListener("keydown", function (e) { var t = (e.target as HTMLElement).closest(".tab"); if (t && (e.key === "Delete" || e.key === "Backspace")) { e.preventDefault(); close(t.dataset.id!); } });
  bar.addEventListener("wheel", function (e) { var l = bar.querySelector(".tab-l"); if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && l.scrollWidth > l.clientWidth) { e.preventDefault(); l.scrollLeft += e.deltaY; } }, { passive: false });
  /* drag to put them in another order */
  bar.addEventListener("pointerdown", function (e) {
    var t = (e.target as HTMLElement).closest(".tab"); if (!t || e.button || (e.target as HTMLElement).closest("[data-x]")) return; var x0 = e.clientX, on = false, list = t.parentNode;
    function move(ev: PointerEvent) {
      if (!on && Math.abs(ev.clientX - x0) < 6) return; if (!on) { on = true; t!.classList.add("drag"); }
      t!.style.translate = ev.clientX - x0 + "px"; var m = t!.getBoundingClientRect(), c = m.left + m.width / 2, s = t!.previousElementSibling as HTMLElement, n = t!.nextElementSibling as HTMLElement, w = 0, q = function (o: HTMLElement) { var b = o.getBoundingClientRect(); return b.left + b.width / 2; };
      if (s && c < q(s)) { w = -s.offsetWidth; list!.insertBefore(t!, s); } else if (n && c > q(n)) { w = n.offsetWidth; list!.insertBefore(n, t); } if (w) { x0 += w; t!.style.translate = ev.clientX - x0 + "px"; }
    }
    function up() {
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); if (!on) return; t!.classList.remove("drag"); t!.style.translate = "";
      var o = ([] as HTMLElement[]).map.call(list!.children, function (c) { return c.dataset.id; }); keep(o.concat(open().filter(function (i) { return o.indexOf(i) < 0; }))); seen = ""; addEventListener("click", function no(ev) { ev.stopPropagation(); ev.preventDefault(); removeEventListener("click", no, true); }, true); setTimeout(paint, 0);
    }
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  });
  addEventListener("storage", function (e) { if (!e.key || e.key === KEY || e.key === "hub-notes-folders" || e.key === "hub-project-home") paint(); });
  addEventListener("hub-first", paint); addEventListener("pageshow", function (e) { if (e.persisted) { seen = ""; paint(); } });
  var api = window.HubTabs = { at: at, paint: paint, close: close, open: open, end: function (e: HTMLElement) { end = e; bar.appendChild(e); } } as HubTabsApi; paint();
})();

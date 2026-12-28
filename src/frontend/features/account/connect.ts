/* An agent asks to get into Spacebar: it sends the person to the page /connect?client_id=…. And the agents that already can, and how to add
   one: a section of Settings (HubConnect.into(), called by settings.ts), which /connect on its own goes to. The agent's name and address are its own words: always shown as text, never as markup. */
import type { User } from "@/models/account.ts";
(function () {
  "use strict";
  var M = document.getElementById("m"), Q = location.search, asking = /[?&]client_id=/.test(Q), D: HTMLDivElement = null!, look: Promise<unknown> = null!; /* look: its styles are there */
  function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string | null | false, text?: string | number | null) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text as string; return e; }
  function add(p: HTMLElement | ShadowRoot) { ([] as unknown[]).slice.call(arguments, 1).forEach(function (c) { if (c) p.appendChild(c as Node); }); return p; }
  function button(text: string, fn: (b: HTMLInputElement) => void, cls?: string) { var b = el("button", cls, text); b.type = "button"; b.addEventListener("click", function () { fn(b as unknown as HTMLInputElement); }); return b; }
  function face(user: User) { if (user.picture && /^https:/.test(user.picture)) { var i = el("img"); i.src = user.picture; i.alt = ""; i.referrerPolicy = "no-referrer"; return i; } return el("i", "", (user.name || "?")[0].toUpperCase()); }
  function signIn() { location.href = "/login?next=" + encodeURIComponent(D ? "/connect" : location.pathname + Q.replace(/&signin=failed/, "")); }
  function get(u: string, o?: { method: string; headers: { "content-type": string }; body: string }) { return fetch(u, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e: any = new Error(j.error || "That didn\u2019t work. Try again."); e.status = r.status; e.body = j; throw e; } return j; }); }); }
  function send(u: string, method: string, body: { yes?: boolean; scope?: string; user?: string; id?: any }) { return get(u, { method: method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); }
  function home(text?: any) { var a = el("a", "keycap m b", text || "Go to Spacebar"); a.href = "/projects"; a.style.marginTop = "20px"; return a; }
  function stop(title: string, text: string) { M.textContent = ""; (add as any)(M, el("h1", "", title), el("p", "", text), D ? null : home()); }

  /* ---------- the question ---------- */
  function ask(a: { name: string[]; place: { kind: string; name: string }; user: User; scope: string }) {
    M.textContent = ""; document.title = "Connect " + a.name + " \u00b7 Spacebar";
    var pair = el("div", "pair"), me = el("img"), arrow = document.createElementNS("http://www.w3.org/2000/svg", "svg"), path = document.createElementNS("http://www.w3.org/2000/svg", "path"); me.src = "/logo.svg"; me.className = "me"; me.alt = "";
    arrow.setAttribute("viewBox", "0 0 24 24"); arrow.setAttribute("fill", "none"); arrow.setAttribute("stroke", "currentColor"); arrow.setAttribute("stroke-width", "2"); arrow.setAttribute("stroke-linecap", "round"); arrow.setAttribute("stroke-linejoin", "round"); arrow.setAttribute("aria-hidden", "true"); path.setAttribute("d", "M4 9h15l-4-4M20 15H5l4 4"); arrow.appendChild(path);
    (add as any)(M, (add as any)(pair, el("i", "", a.name[0].toUpperCase()), arrow, me), el("h1", "", a.name + " wants to use your notes"));
    (add as (...a: any[]) => any)(M, (((el)))("p", "", a.place.kind === "local" ? "It runs on this computer." : a.place.kind === "app" ? "You\u2019ll go back to the app \u201c" + a.place.name + "\u201d." : "You\u2019ll go back to " + a.place.name + "."));
    if (!a.user) { (add as any)(M, button("Sign in", signIn, "keycap m pri big"), el("p", "note", "Only go on if you started this yourself.")); return; }
    var set = el("fieldset", "opt"); set.setAttribute("aria-label", "What it can do");
    [["write", "Can edit"], ["read", "Can read"]].forEach(function (o) { if (o[0] === "write" && a.scope === "read") return; var l = el("label"), i = el("input"); i.type = "radio"; i.name = "s"; i.value = o[0]; i.checked = !set.firstChild; (add as (...a: any[]) => any)(set, (((add)) as any)(l, i, el("b", "", o[1]))); }); (add as any)(M, set);
    (add as (...a: any[]) => any)(M, (((add)) as any)(el("div", "who"), face(a.user), (add as any)(el("span"), el("b", "", a.user.name), el("small", "", a.user.email)), button("Switch", function () { fetch("/api/auth/logout", { method: "POST" }).then(signIn, signIn); })));
    var err = el("p", "note err"), go = el("div", "go"), decide = function (yes: boolean) { ([] as HTMLElement[]).forEach.call(go.children, function (b) { (b as HTMLInputElement).disabled = true; }); err.textContent = "";
      send("/api/oauth/ask" + Q, "POST", { yes: yes, scope: ((set.querySelector(":checked") || {}) as HTMLInputElement).value, user: a.user.id }).then(function (j) { location.replace(j.to); setTimeout(function () { stop(yes ? "Connected" : "Not connected", a.place.kind === "app" ? "You can close this page and go back to the app." : "You can close this page."); }, 2500); }, function (e) { err.textContent = e.message; ([] as HTMLElement[]).forEach.call(go.children, function (b) { (b as HTMLInputElement).disabled = false; }); }); };
    (add as any)(M, (add as any)(go, button("Cancel", function () { decide(false); }, "keycap m"), button("Connect", function () { decide(true); }, "keycap m pri")), err, el("p", "note", "Only connect if you started this yourself."));
  }

  /* ---------- the ones that can get in ---------- */
  function copy(text: string) { var d = el("div", "copy"); return (add as any)(d, el("code", "", text), button("Copy", function (b) { navigator.clipboard.writeText(text).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1600); }); }, "keycap")); }
  function ago(t: any) { var m = Math.round((Date.now() - t) / 60000); return m < 2 ? "now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); }
  function list(j: { agents: { name: any; scope: string; used: string | number | Date; id: any }[]; address: string }) {
    M.textContent = "";
    if (!j.agents) { (add as (...a: any[]) => any)(M, el("p", "", "Sign in to connect agents"), (((button)))("Sign in", signIn, "keycap m pri big")); return; } /* the address is of no use without an account */
    if (j.agents.length) {
      (add as (...a: any[]) => any)(M, (((el)))("h2", "", "Connected"));
      j.agents.forEach(function (a) { var r = el("div", "ag"); (add as (...a: any[]) => any)(M, (((add)) as any)(r, el("i", "", a.name[0].toUpperCase()), (add as any)(el("span"), el("b", "", a.name), el("small", "", (/write/.test(a.scope) ? "Can edit" : "Can read") + " \u00b7 used " + ago(a.used))), button("Remove", function (b) { if (!b.dataset.sure) { b.dataset.sure = String(1); b.textContent = "Remove?"; setTimeout(function () { delete b.dataset.sure; b.textContent = "Remove"; }, 3500); return; } b.disabled = true; send("/api/agents", "DELETE", { id: a.id }).then(load, function (e) { b.disabled = false; b.textContent = e.message; }); }, "keycap"))); });
    }
    (add as any)(M, el("h2", "", "Claude Code"), copy("claude mcp add --transport http spacebar " + j.address), el("h2", "", "Claude and other apps"), copy(j.address));
  }
  function load() {
    return HubStates.load(M, { wait: "list", n: 3, small: true, get: function () { return Promise.all([get("/api/agents").catch(function (e) { if (e.status === 401) return e.body; throw e; }), look]).then(function (x) { return x[0]; }); }, show: list });
  }
  /* inside Settings, in a shadow root, so these styles and those of the page stay apart; the colours and letters are the page's (connect.css, :host) */
  function into(box: HTMLDivElement) {
    var root = box.attachShadow({ mode: "open" }), css = el("link"), on = el("div", "on"); D = on; css.rel = "stylesheet"; css.href = "/features/account/connect.css"; var kc = el("link"); kc.rel = "stylesheet"; kc.href = "/shared/styles/keycap.css"; root.appendChild(kc); HubStates.dress(root); M = el("main"); look = new Promise(function (ok) { css.onload = css.onerror = ok; }); (add as any)(root, css, (add as any)(on, M)); load();
  }
  if (!M) window.HubConnect = { into: into }; else if (!asking) location.replace("/projects#agents"); else start();
  function start() {
    M.replaceChildren(HubStates.skeleton("list", 3));
    get("/api/oauth/ask" + Q).then(ask, function (e) { if (e.status && e.status < 500) stop("This can\u2019t be connected", e.message); else M.replaceChildren(HubStates.problem(e, start, { art: "" })); });
  }
})();

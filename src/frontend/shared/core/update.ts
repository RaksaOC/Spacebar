/* The Update button: only there when something newer is out. It sits at the end of the tab bar, and among the page's own buttons where there is no bar.
   Website: a build's version is written into this file and into /version.json (scripts/offline-list.mts), so an open page sees when the two differ. A click loads the page again;
   everything saves itself as a page goes away. Nothing ever reloads on its own.
   Desktop app: it looks for a newer app itself (desktop/src/main/updates.ts) and says so here. That one goes first, since starting again brings the newest pages too. */
(function () {
  "use strict";
  if (window.top !== window.self) return;
  var MINE = "__VERSION__", app = window.spacebarDesktop && spacebarDesktop.update, local = !!(window.StudyHubSync && StudyHubSync.local), site = false, shell: DesktopUpdate = "", last = 0, busy: ReturnType<typeof setTimeout> | undefined, all: HTMLButtonElement[] = [];
  var SAY: Record<string, string> = { site: "Refresh for the newest Spacebar", restart: "Restart into the newest Spacebar", download: "Download the newest Spacebar" };
  function paint() {
    var on = shell || (site ? "site" : ""); if (!on && !all.length) return; if (!all.length) make();
    all.forEach(function (b) { b.hidden = !on; b.disabled = !!busy; b.title = SAY[on] || ""; b.textContent = busy ? "Updating\u2026" : "Update"; });
  }
  function make() {
    var st = document.createElement("style"); st.textContent =
      ".upd{flex:none;display:inline-flex;align-items:center;height:28px;min-height:0;margin:0;padding:0 13px;border:0;border-radius:999px;background:var(--ink,#111);color:var(--bg,#fff);font:650 13px/1 var(--f-body,system-ui);letter-spacing:0;text-transform:none;white-space:nowrap;cursor:pointer}.upd:hover{opacity:.86}.upd:disabled{opacity:.6;cursor:default}.upd[hidden]{display:none!important}" +
      ".tabs .upd{height:28px;margin:0 2px 7px auto!important;padding:0 13px!important;background:var(--ink,#111);color:var(--bg,#fff);font:650 13px/1 var(--f-body,system-ui)}.tabs .upd:focus-visible,.hub-ctl .upd:focus-visible{outline:2px solid var(--hi,var(--ink));outline-offset:2px}" +
      ".hub-ctl .upd{align-self:center}@media (min-width:641px){:root:has(nav.tabs) .hub-ctl .upd{display:none}}@media print{.upd{display:none!important}}";
    document.head.appendChild(st);
    var one = function () { var b = document.createElement("button"); b.type = "button"; b.className = "upd"; b.addEventListener("click", go); all.push(b); return b; };
    if (window.HubTabs) HubTabs.end(one()); var ctl = document.querySelector(".hub-ctl"); if (ctl) ctl.appendChild(one());
  }
  function go() {
    if (busy) return;
    if (shell === "download") { app!.go(); shell = ""; paint(); toast("When it\u2019s downloaded, put it in Applications."); return; }
    busy = setTimeout(function () { busy = undefined; paint(); }, 6000); /* still here: a recording or an unsaved change kept the page open */
    paint(); if (shell) app!.go(); else location.reload();
  }
  function toast(t: string) { var d = document.createElement("div"); d.className = "acct-toast"; d.setAttribute("role", "status"); d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 6000); }
  function look() {
    if (site || document.hidden || Date.now() - last < 5 * 6e4) return; last = Date.now();
    fetch("/version.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && typeof j.v === "string" && j.v !== MINE) { site = true; paint(); } }).catch(function () {}); /* no internet: next time */
  }
  if (!local && MINE.indexOf("__")) { /* a page that isn't from a build has no version */
    setTimeout(look, 20000); setInterval(look, 20 * 6e4);
    document.addEventListener("visibilitychange", look); addEventListener("online", look);
  }
  if (app) { var heard = function (k: DesktopUpdate) { shell = k; paint(); }; app.on(heard); app.now().then(heard, function () {}); }
})();

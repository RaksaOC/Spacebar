/* Other devices, people and agents, as they write (note-live.ts) */
import type { Note } from "@/models/note.ts";
import type { FileMeta } from "@/models/file.ts";
NotesApp.part(function (App) {
  "use strict";
  /* from the files before this one */
  var $ = App.$, $$ = App.$$, DOM = App.DOM, DPFX = App.DPFX, FK = App.FK, HOMEK = App.HOMEK, HPFX = App.HPFX, LS = App.LS, PFX = App.PFX,
      SHEDIT = App.SHEDIT, UIK = App.UIK, bare = App.bare, clean = App.clean, closeDeck = App.closeDeck, code = App.code, debounce = App.debounce,
      el = App.el, esc = App.esc, fileDel = App.fileDel, fontOf = App.fontOf, hydrate = App.hydrate, ic = App.ic, isCanvas = App.isCanvas,
      isDeck = App.isDeck, isLesson = App.isLesson, loadFolders = App.loadFolders, loadFont = App.loadFont, loadShared = App.loadShared,
      openCanvas = App.openCanvas, openDeck = App.openDeck, openNote = App.openNote, outlineSoon = App.outlineSoon, paintCrumb = App.paintCrumb,
      paintEmpty = App.paintEmpty, paintFootSoon = App.paintFootSoon, paintMeta = App.paintMeta, paintStatus = App.paintStatus, paneGone = App.paneGone,
      paper = App.paper, pickNext = App.pickNext, renderSide = App.renderSide, save = App.save, saveBlob = App.saveBlob, scroller = App.scroller,
      tidyNote = App.tidyNote, titleEl = App.titleEl, toast = App.toast, unhydrate = App.unhydrate, validNote = App.validNote;
  /* for the other files */
  App.agentFiles = agentFiles; App.arrived = arrived; App.deckArrived = deckArrived; App.liveRoom = liveRoom; App.sharedPics = sharedPics;

  function deckArrived() { if (isDeck() && !HubDeck.busy()) { var at = HubDeck.at(); HubDeck.drop(); openDeck(false, at); } }
  function savedForm(x: HTMLElement) { var c = document.createElement("div"); c.appendChild(x.cloneNode(true)); bare(c); return clean(c.innerHTML, true); }
  /* a note was saved somewhere else (null: deleted). What is typed here has been put together with it already */
  function arrived(id: any, str: string | null) {
    var on = App.cur && App.cur.id === id, n: Note = null!; if (str === null) { if (!App.N[id]) return; delete App.N[id]; if (on) { App.cur = null; if (App.PANE) paneGone(); else pickNext(); toast(App.PANE ? "This note was deleted" : "This note was deleted on another device"); } renderSide(); return; }
    try { n = JSON.parse(str); } catch (x) {} if (!validNote(n)) return; tidyNote(n); if (App.cur && App.cur.id === id) App.ownTop(n); var old = App.N[id]; App.N[id] = n; renderSide(); if (App.PANE && !App.cur && id === App.PANE) return openNote(id); if (!on) return;
    if (!!n.trashed !== !!old.trashed) { App.cur = n; App.dirty = false; return openNote(id); }
    var was = App.cur.html, bs = App.cur.boards || {}, sc = scroller.scrollTop; App.cur = n; App.dirty = false;
    if (titleEl.value.replace(/\s+/g, " ").trim() !== n.title) { var a = titleEl.selectionStart, act = document.activeElement === titleEl; titleEl.value = n.title; App.tasksName(n.title); App.sheetName(n.title); if (act) titleEl.setSelectionRange(a, a); }
    if (was !== n.html && (isDeck(n) || isCanvas(n) || isLesson(n) || App.isTasks(n) || App.isSheet(n))) (App.ed as HTMLElement).innerHTML = clean(n.html, true) || "<p><br></p>"; else if (was !== n.html) {
      var made = NoteMerge.patch(App.ed as HTMLElement, n.html, { key: savedForm, draw: function (L: any) { L.forEach(function (x: any) { ((x as HTMLElement).classList.contains("math") ? [x] : $$(".math", x)).forEach(function (m) { HubMath.draw(m); HubMath.pad(m); }); ((x as HTMLElement).classList.contains("emb") ? [x] : $$(".emb", x)).forEach(hydrate); }); } });
      if (made.length && made.length < 40 && !matchMedia("(prefers-reduced-motion:reduce)").matches) made.forEach(function (x: HTMLElement) { if ((x as HTMLElement).animate) (x as HTMLElement).animate([{ backgroundColor: "color-mix(in srgb,var(--acc) 16%,transparent)" }, { backgroundColor: "transparent" }], { duration: 1400, easing: "ease-out" }); });
      if (DOM.u.length + DOM.r.length <= 30 && n.html.length < 200000) [DOM.u, DOM.r].forEach(function (q) { q.forEach(function (h, i) { q[i] = NoteMerge.html(was, h, n.html); }); }); else { DOM.u = []; DOM.r = []; } if (DOM.now !== null && !DOM.busy) DOM.now = App.serialize();
      if (App.IMG) { App.IMG.refresh(); App.TBL!.refresh(); } code.refresh(); $$("[data-font]", App.ed as ParentNode).forEach(function (x) { loadFont(fontOf(x.getAttribute("data-font")!)); }); sharedPics();
    }
    if (isCanvas(n)) { if (JSON.stringify(bs) !== JSON.stringify(n.boards || {})) { closeDeck(); openCanvas(); } } else Object.keys(n.boards || {}).forEach(function (k) { if (JSON.stringify(bs[k]) !== JSON.stringify(n.boards![k])) $$('.emb[data-board="' + k + '"]', App.ed as ParentNode).forEach(function (x) { unhydrate(x); x.innerHTML = ""; hydrate(x); }); });
    scroller.scrollTop = sc; paintStatus(); paintMeta(); paintCrumb(); paintEmpty(); paintFootSoon(); outlineSoon(); HubLive.redraw();
  }
  if (window.StudyHubSync) StudyHubSync.hook = {
    before: function (keys) { if (App.cur && keys.indexOf(((PFX + App.cur.id) as number)) >= 0) save(); },
    after: function (keys) {
      return keys.filter(function (k) {
        if (k.indexOf(PFX) === 0) { arrived(k.slice(PFX.length), LS.getItem(k as unknown as string)); return false; }
        if (App.cur && (k) === DPFX + App.cur.id) { deckArrived(); return false; }
        if ((k as any) === FK || (k as any) === HOMEK) { loadFolders(); renderSide(); paintMeta(); paintCrumb(); return false; }
        return (k as any) !== UIK && k.indexOf(HPFX) !== 0 && k.indexOf(DPFX) !== 0;
      });
    }
  };
  /* who is in the note: only for notes with an edit link */
  var liveEl = el("span", "live"), agentT: NodeJS.Timeout | number = 0, faces = "", agent = ""; $(".top-r").prepend(liveEl);
  function liveShow() { liveEl.innerHTML = (agent ? '<span class="live-a">' + ic("spark") + "<span>" + esc(agent) + "</span></span>" : "") + faces; }
  /* the project that is open, when it is shared: the others see where I am, and I see them above the account */
  var HERE: Record<string, any> = {}, hereEl = el("div", "hh"); hereEl.hidden = true; $(".side-foot").prepend(hereEl);
  function space() { if (App.PANE || !App.SHARED) return; var s = App.SPACES[App.root() || "home"]; HubLive.project((s ? { share: s.id, item: App.cur && !App.cur.trashed && App.spaceOf(App.cur) === s ? App.cur.id : "" } : null)); var L = s && HERE[s.id] || []; if (!L.length && hereEl.hidden) return; App.shareParts().then(function () { HubHere.paint(hereEl, L, { title: function (i) { var x = App.N[i] || App.FILES[i]; return x ? (x.title || x.name || "").trim() || "Untitled" : ""; }, open: function (i) { if (App.N[i as string]) openNote(i); else if (App.FILES[i]) App.openFile(i); } }); }).catch(function () {}); }
  App.space = space;
  function liveRoom() {
    App.talkRoom(); if (!window.HubLive) return; space(); var sp = App.cur && App.spaceOf(App.cur), on = App.cur && !App.cur.trashed && App.SHARED && ((App.SHARED[App.cur.id] && SHEDIT[App.cur.id]) || (sp && sp.edit));
    if (on) { HubLive.join({ note: App.cur.id }); if (App.isSheet()) App.sheetAt(); else HubLive.carets(function () { return App.ed; }, paper); sharedPics(); } else { HubLive.leave(); HubLive.who([]); faces = ""; liveShow(); if (window.StudyHubSync) StudyHubSync.quick(false); }
  }
  document.addEventListener("selectionchange", function () { if (HubLive.here() && !App.isSheet() && App.ed.contains(document.activeElement)) HubLive.at(NoteMerge.spot(App.ed as HTMLElement)); });
  /* pictures other people put in a shared note, and files an agent added: this device keeps its own copy */
  var fetching: Record<string, number> = {};
  function bring(url: string, name: string, extra: any) { if (fetching[extra.id] || App.FILES[extra.id]) return Promise.resolve(); fetching[extra.id] = 1; return fetch(url, { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return saveBlob(new File([b], name, { type: extra.type || b.type }), extra); }).then(function () { $$('.emb[data-file="' + extra.id + '"]', App.ed as ParentNode).forEach(function (x) { unhydrate(x); x.innerHTML = ""; hydrate(x); }); renderSide(); }).catch(function () {}).then(function () { delete fetching[extra.id]; }); }
  function sharedPics() { if (!App.filesReady || !App.cur || !App.SHARED) return; var sp = App.spaceOf(App.cur), id = App.SHARED[App.cur.id] || (sp && sp.id + "." + App.cur.id); if (!id) return; $$('.emb[data-kind="file"]', App.ed as ParentNode).forEach(function (x) { var f = x.getAttribute("data-file"); if (!App.FILES[f!]) bring("/api/share?id=" + id + "&file=" + f, "Picture", { id: f, att: true } as FileMeta); }); }
  function agentFiles() {
    if (!App.filesReady) return; fetch("/api/files", { credentials: "same-origin", cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var have: Record<string, number> = {}; j.files.forEach(function (f: { id: string }) { have[f.id] = 1; }); Object.keys(App.FILES).forEach(function (k) { if (App.FILES[k].agent && !have[k]) { delete App.FILES[k]; fileDel(k); renderSide(); App.findChanged(); } });
      return j.files.reduce(function (p: Promise<unknown>, f: FileMeta) { return p.then(function () { return bring("/api/files?id=" + f.id, f.name, { id: f.id, type: f.type, folder: f.folder || "", created: f.created, agent: 1 as unknown as (string | boolean | undefined) }); }); }, Promise.resolve());
    }).catch(function () {});
  }
  var pullSoon = debounce(function () { StudyHubSync.pull(); }, 80), filesSoon = debounce(function () { HubFiles.sync(); }, 600), hello = 0;
  function liveMsg(m: FileMeta) {
    if ((m as any).t === "hello") { pullSoon(); if (hello++) { agentFiles(); filesSoon(); } }
    if ((m as any).t === "keys" && (m as any).by !== HubLive.id) pullSoon();
    if ((m as any).t === "files") { if (m.agent || !(m as any).by) agentFiles(); if ((m as any).by !== HubLive.id) filesSoon(); }
    if ((m as any).t === "lesson" && (m as any).by !== HubLive.id) LessonStore.sync(m.id);
    if ((m as any).t === "tasks") TaskStore.heard(m, HubLive.id);
    if ((m as any).t === "sheet") SheetStore.heard(m, HubLive.id);
    if ((m as any).t === "task" && App.tasksOn() !== (m as any).task) toast(m.name + ((m as any).what === "who" ? " gave you \u201c" : (m as any).what === "at" ? " named you in \u201c" : " wrote in \u201c") + ((m as any).title.slice(0, 40) || "Untitled") + "\u201d", (m as any).url ? "Open" : "", ((m as any).url ? function () { var q = new URLSearchParams((m as any).url.split("?")[1] || ""), id = q.get("note"); if (id && App.N[id]) { if (App.cur && App.cur.id === id) App.tasksGo(q.get("task")); else openNote(id, false, { task: q.get("task")! }); } else location.href = (m as any).url; } : null)!);
    if ((m as any).t === "who" && App.cur && m.note === App.cur.id) { var L = HubLive.who((m as any).list); App.sheetWho(L); faces = HubLive.faces(L); StudyHubSync.quick(L.length > 0); liveShow(); }
    if ((m as any).t === "talk") App.talkSaid(m);
    if ((m as any).t === "here") { HERE[(m as any).share] = (m as any).list; space(); }
    if ((m as any).t === "shared") { App.SHARED = null; loadShared().then(liveRoom, function () {}); }
    if ((m as any).t === "ask") toast(m.name + " asks to open \u201c" + (m as any).title.slice(0, 40) + "\u201d", "Answer", function () { if ((m as any).kind === "project") App.shareProject((m as any).item); else if (App.N[(m as any).item]) { openNote((m as any).item); App.shareNote(); } });
    if ((m as any).t === "agent") { agent = m.name + ((m as any).does ? " " + (m as any).does : ""); liveShow(); clearTimeout(agentT); agentT = setTimeout(function () { agent = ""; liveShow(); }, 7000); if ((m as any).made && (!App.cur || App.cur.id !== (m as any).made)) setTimeout(function () { if (App.N[(m as any).made]) toast(m.name + " made \u201c" + (App.N[(m as any).made].title.trim() || "Untitled").slice(0, 40) + "\u201d", "Open", function () { openNote((m as any).made); }); }, 900); }
  }
  setTimeout(function () { if (!window.StudyHubSync || !StudyHubSync.user()) return; HubLive.open({ on: liveMsg }); loadShared().then(liveRoom, function () {}); }, 0);
  /* once a minute: keep "edited 3 min ago" honest */
  setInterval(function () { if (!document.hidden && !App.pops.length) { renderSide(); } }, 60e3);
});

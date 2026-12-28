/* Teach it back and Turn into for the open note: what features/make needs to know about it, and where what it makes goes. Loaded when first used. */
import type { AiMessage } from "@/view-models/notes-page.ts";

export interface StartOptions {
  title: string;
  html: string;
  toast: (msg: string, action?: string, fn?: () => void) => void;
  guest?: boolean;
  words?: () => HTMLElement[];
  find?: (b: HTMLElement) => void;
  add: (h: any) => void;
  id?: string;
  slides?: () => void;
  lesson?: () => void;
  canvas?: (doc: any, t: string | undefined) => void;
  save?: (b: BlobPart, f: any) => void;
}

NotesApp.part(function (App) {
  "use strict";
  var $$ = App.$$, el = App.el, toast = App.toast;
  function guest() { try { return !(window.StudyHubSync && StudyHubSync.user()); } catch (e) { return true; } }
  function words() { return App.textOf(App.serialize()).trim(); }
  function ready() { if (!App.cur || App.cur.kind || App.cur.trashed) return false; App.save(); App.closePops(); App.hideBubble(); if (words().length < 80) { toast("Write a little more in the note first."); return false; } return true; }
  function start(file: string, o: StartOptions) { import("/features/make/" + file).then(function (m) { return m.open(o); }).catch(function () { toast("That didn\u2019t load. Check the internet."); }); }
  /* at the end of the note, on a line of its own */
  function end() { var r = document.createRange(), last = (App.ed as HTMLElement).lastElementChild; if (!last || last.tagName !== "P" || last.textContent.trim() || last.querySelector("img,.emb,.math")) { last = el("p", "", "<br>"); App.ed.appendChild(last); } r.selectNodeContents(last); r.collapse(true); return r; }
  function here(id: string) { if (App.cur && App.cur.id === id) return true; toast("That note isn\u2019t open any more."); return false; }
  function show() { var last = (App.ed as HTMLElement).lastElementChild; if (last) last.scrollIntoView({ block: "end", behavior: "smooth" }); }
  App.teachNote = function () {
    if (!ready()) return; var n = App.cur;
    start("teach.js", { title: n.title.trim() || "Untitled", html: App.forAi(App.serialize(), {} as AiMessage), toast: toast, guest: guest(),
      words: function () { return $$("p,li,h1,h2,h3,td,blockquote,.callout", App.ed as ParentNode).filter(function (b) { return !b.querySelector("p,li"); }); },
      find: function (b) { if (!b.isConnected) return; b.scrollIntoView({ block: "center", behavior: "smooth" }); if (b.animate) b.animate([{ outline: "3px solid var(--acc)", outlineOffset: "4px", borderRadius: "4px" }, { outline: "3px solid transparent", outlineOffset: "9px", borderRadius: "4px" }], { duration: 2600, easing: "ease-in" }); },
      add: function (h) { if (!here(n.id)) return; (App.ed as HTMLElement).focus({ preventScroll: true }); var r = end(); App.sel()!.removeAllRanges(); App.sel()!.addRange(r); App.insertBlockHTML(App.clean(h)); App.onEdit(); show(); toast("Added to the note"); } });
  };
  App.turnNote = function () {
    if (!ready()) return; var n = App.cur, html = App.forAi(App.serialize(), {} as AiMessage), name = n.title.trim() || "Untitled";
    start("turn.js", { id: n.id, title: name, html: html, toast: toast,
      slides: function () { var J = App.busy("Making the slides"); App.noteSlides(n).then(function () { (J.done)(); }, function (e) { J.fail(e.message || "The slides couldn\u2019t be made."); }); },
      lesson: function () { LessonStudio.fromNote((({ name: name, folder: n.folder, note: parts(html) }) as any)); },
      add: function (f) { if (!here(n.id)) return; (App.ed as HTMLElement).focus({ preventScroll: true }); var r = end(), was = $$("img,.emb", App.ed as ParentNode).length, tries = 0, t = setInterval(function () { if (App.cur && App.cur.id === n.id && $$("img,.emb", App.ed as ParentNode).length > was) setTimeout(show, 250); else if (++tries < 40) return; clearInterval(t); }, 150); App.attachFiles([f], r); },
      canvas: function (doc, t) { App.newNote("canvas", { title: t, folder: n.folder, board: doc }); },
      save: function (b, f) { App.download(f, b); } });
  };
  /* the note in parts of a page or so, cut where a heading begins */
  function parts(html: string) {
    var d = el("div", "", html), out = [], now = ""; $$("*", d).forEach(function (x) { ([] as HTMLElement[]).slice.call(x.attributes).forEach(function (a) { if ((a as HTMLInputElement).name !== "data-tex") x.removeAttribute((a as HTMLInputElement).name); }); });
    ([] as ChildNode[]).forEach.call(d.childNodes, function (x) { var h = (x as HTMLElement).outerHTML || x.textContent; if (now && (now.length + h!.length > 3500 || (/^H[12]$/.test(x.nodeName) && now.length > 700))) { out.push(now); now = ""; } now += h + "\n"; }); if (now.trim() || !out.length) out.push(now); return out;
  }
});

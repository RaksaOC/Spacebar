import type { Note } from "@/models/note.ts";
import type { FileMeta } from "@/models/file.ts";
import type { PdfView, QuoteHost, QuoteMark } from "@/view-models/cites.ts";
/* Highlights in PDFs. They live in a note of their own, as quotes that end in a link: #file=<id>/<page>/<from>-<length>/<colour>.
   The viewer paints what the note says, so undo, sync and the bin need nothing extra. The note's first line links to the file alone. */
NotesApp.part(function (App) {
  "use strict";
  var esc = App.esc, SPOT = /^#file=([\w-]+)(?:\/(\d+)\/(\d+)-(\d+)\/([a-z]))?$/, open: { id: string; view: PdfView | null } | null = null, want: { id: string; m: QuoteMark } | null = null;
  App.fileLink = fileLink; App.goFile = goFile; App.quoteNote = quoteNote; App.quotesOf = quotesOf; App.quoteView = quoteView;

  function fileLink(a: Element) { var m = SPOT.exec(a.getAttribute("href") || ""); return m ? { id: m[1], m: m[2] ? { p: +m[2], from: +m[3], len: +m[4], c: m[5] } : null } : null; }
  function hrefOf(id: string, m: QuoteMark) { return "#file=" + id + "/" + m.p + "/" + m.from + "-" + m.len + "/" + m.c; }
  function quoteNote(id: string): Note | null {
    var L = Object.keys(App.N).map(function (k) { return App.N[k] as Note; }).filter(function (n) { return !n.trashed && !n.kind && n.html; }), pick = function (k: string) { return L.filter(function (n) { return n.html.indexOf(k) >= 0; }).sort(function (a, b) { return a.created - b.created; })[0]; };
    return pick('href="#file=' + id + '"') || null;
  }
  function read(n: Note) { return new DOMParser().parseFromString("<body>" + n.html, "text/html").body; }
  function links(root: ParentNode, id: string) { return ([] as HTMLElement[]).slice.call(root.querySelectorAll('blockquote a[href^="#file=' + id + '/"]')).map(function (a) { return { a: a, m: (fileLink(a) || {} as any).m as QuoteMark }; }).filter(function (x) { return x.m; }); }
  function same(a: QuoteMark, b: QuoteMark) { return a.p === b.p && a.from === b.from && a.len === b.len; }
  function keep(n: Note, root: HTMLElement) {
    App.citeFix(root); n.html = App.clean(root.innerHTML, true); n.updated = Date.now(); App.persist(n); App.sideSoon(); button(); if (open && open.view) open.view.paint();
  }
  function edit(id: string, fn: (root: HTMLElement) => void) { var n = quoteNote(id); if (!n) return; var root = read(n); fn(root); keep(n, root); }
  function button() { var b = document.querySelector<HTMLElement>('#viewer [data-fv="quotes"]'); if (b && open) b.hidden = !quoteNote(open.id); }

  function add(f: FileMeta, m: QuoteMark, text: string) {
    var n = quoteNote(f.id), fresh = !n, name = f.name.replace(/\.pdf$/i, ""); if (!n) n = App.newNote("blank", { title: name + " \u2013 highlights", html: '<p><a href="#file=' + esc(f.id) + '">' + esc(f.name) + "</a></p>", folder: f.folder, quiet: true }) as Note | null; if (!n) return;
    var root = read(n), q = document.createElement("blockquote"), a = document.createElement("a"), src = root.querySelector('p > a[href^="#cite="]'), after = links(root, f.id).filter(function (x) { return x.m.p > m.p || (x.m.p === m.p && x.m.from > m.from); })[0], refs = root.querySelector('ul a[href^="#ref="]'), at: Element | null = after ? after.a.closest("blockquote") : refs ? refs.closest("ul") : null;
    a.href = hrefOf(f.id, m); a.textContent = "p. " + m.p; q.append(text + " ", a); if (src) q.append(" ", src.cloneNode(true)); while (at && at.parentElement !== root) at = at.parentElement; if (at && !after && at.previousElementSibling && /^H\d$/.test(at.previousElementSibling.tagName)) at = at.previousElementSibling;
    var p = document.createElement("p"); p.innerHTML = "<br>"; root.insertBefore(q, at); root.insertBefore(p, at); keep(n, root); if (fresh) source(f.id);
  }
  /* the PDF's own DOI, so its quotes can carry a citation. Only when the title that comes back is on its first page: papers name other papers' DOIs too */
  function source(id: string) {
    var v = open && open.id === id && open.view; if (!v || navigator.onLine === false) return; var flat = function (t: string) { return t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ""); };
    v.words(1).then(function (t) {
      var d = /10\.\d{4,9}\/[^\s"<>]+/.exec(t) || /arxiv:\s*\d{4}\.\d{4,5}/i.exec(t); if (!d) return;
      return App.findSource(d[0]).then(function (s) {
        if (!s.n || flat(t).indexOf(flat(s.n)) < 0) return; edit(id, function (root) {
          var top = root.querySelector('a[href="#file=' + id + '"]'); if (!top || root.querySelector('a[href^="#cite="]')) return; top.insertAdjacentHTML("afterend", " " + App.citeHtml(s)); links(root, id).forEach(function (x) { x.a.insertAdjacentHTML("afterend", " " + App.citeHtml(s)); });
        });
      });
    }).catch(function () {});
  }

  function quotesOf(f: FileMeta): QuoteHost {
    var one = function (m: QuoteMark, fn: (a: HTMLElement) => void) { edit(f.id, function (root) { links(root, f.id).forEach(function (x) { if (same(x.m, m)) fn(x.a); }); }); };
    return {
      list: function () { var n = quoteNote(f.id); return n ? links(read(n), f.id).map(function (x) { return x.m; }) : []; },
      add: function (m, text) { add(App.FILES[f.id] || f, m, text); },
      tint: function (m, c) { one(m, function (a) { a.setAttribute("href", hrefOf(f.id, { p: m.p, from: m.from, len: m.len, c: c })); }); },
      drop: function (m) { var n = quoteNote(f.id), was = n && n.html; one(m, function (a) { var q = a.closest("blockquote")!, p = q.nextElementSibling; if (p && p.tagName === "P" && !p.textContent!.trim() && !p.querySelector("img")) p.remove(); q.remove(); }); if (n) App.toast("Highlight removed", "Undo", function () { var x = App.N[n!.id] as Note; if (!x) return; x.html = was!; x.updated = Date.now(); App.persist(x); App.sideSoon(); if (open && open.view) open.view.paint(); }); },
      open: function () { var n = quoteNote(f.id); if (n) App.openNote(n.id); }
    };
  }
  function quoteView(id: string, v: PdfView | null) {
    if (!v) { if (open && open.id === id) open = null; return; } open = { id: id, view: v }; button(); if (want && want.id === id) v.spot(want.m.p, want.m.from, want.m.len); want = null;
  }
  function goFile(x: { id: string; m: QuoteMark | null }) { var f = App.FILES[x.id]; if (!f || f.trashed) return App.toast("That file isn\u2019t here any more."); want = x.m ? { id: x.id, m: x.m } : null; App.openFile(x.id); }
  addEventListener("storage", function (e) { if (open && open.view && e.key && e.key.indexOf(App.PFX) === 0) setTimeout(function () { button(); if (open && open.view) open.view.paint(); }, 0); });
});

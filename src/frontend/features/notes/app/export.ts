/* Print, export, import and backup */
NotesApp.part(function (App) {
  "use strict";
  /* from the files before this one */
  var $ = App.$, $$ = App.$$, KIND_NAME = App.KIND_NAME, U = App.U, busy = App.busy, bytes = App.bytes, clean = App.clean, download = App.download,
      downloadFile = App.downloadFile, editDiagram = App.editDiagram, el = App.el, esc = App.esc, fileIcon = App.fileIcon, fileKind = App.fileKind,
      fontOf = App.fontOf, ic = App.ic, isCanvas = App.isCanvas, isDeck = App.isDeck, isLesson = App.isLesson, mdToHtml = App.mdToHtml,
      openFile = App.openFile, openNote = App.openNote, persist = App.persist, plural = App.plural, root = App.root, save = App.save,
      serialize = App.serialize, slug = App.slug, toMd = App.toMd, toast = App.toast, toggleFull = App.toggleFull, uid = App.uid;
  /* for the other files */
  App.exportAs = exportAs; App.printNote = printNote; App.showParts = showParts;

  /* printing (and Save as PDF): the note alone, on a clean white page of its own, never the workspace around it */
  function printNote() {
    if (!App.cur) return; noteSheet().then(function (o: any) { var was = document.title, w = o.fr.contentWindow, end = function () { document.title = was; setTimeout(function () { o.fr.remove(); }, 500); }; document.title = o.title; w.addEventListener("afterprint", end, { once: true }); w.focus(); if (window.__noPrint) return window.__noPrint(o.fr); w.print(); setTimeout(end, 120000); });
  }
  function savePdf() {
    if (!App.cur) return; var title = App.cur.title.trim() || "Untitled", fail = function (e?: unknown) { if (e) console.error(e); toast("The PDF couldn't be made", "Print instead", printNote); };
    import("/features/notes/pdf-window.js").then(function (m) { m.openPdf({ title: title, sheet: function (p) { return noteSheet(p); }, save: function (blob) { download((title.replace(/[\\/:*?"<>|]+/g, "-").slice(0, 90) || "note") + ".pdf", blob); toast("PDF saved"); }, fail: function () { fail(); } }); }).catch(fail);
  }
  /* the note laid out on white paper in a hidden frame, ready to be printed or drawn */
  function noteSheet(paper?: { w: number; side: number }): Promise<{ fr: HTMLIFrameElement; title: string }> {
    save(); var title = App.cur.title.trim() || "Untitled", f = fontOf(U.font), fr = document.createElement("iframe"), c = App.ed.cloneNode(true) as HTMLElement, live = $$(".emb", App.ed as ParentNode); $$("[data-shut]", c).forEach(function (x) { x.removeAttribute("data-shut"); }); fr.style.cssText = "position:fixed;left:-10000px;top:0;width:" + (paper ? paper.w : 800) + "px;height:1100px;border:0"; fr.setAttribute("aria-hidden", "true");
    $$(".emb", c).forEach(function (x, i) {
      var k = x.getAttribute("data-kind"), L = live[i], cv = L && L.querySelector("canvas"), g = L && L.querySelector(".dg svg"), im = L && L.querySelector(".ei-wrap img"), o = null;
      if (k === "board" && cv) { o = new Image(); try { o.src = (cv as HTMLCanvasElement).toDataURL("image/png"); } catch (e) {} o.style.width = "100%"; } else if (k === "diagram" && g) { o = el("div", "emb dg"); o.appendChild(g.cloneNode(true)); }
      else if (im) { o = new Image(); o.src = (im as HTMLInputElement).src; NoteClean.look(o, x); if (!x.closest(".pics")) { o.style.width = (x.getAttribute("data-pw") || 78) + "%"; if (x.getAttribute("data-wrap")) o.setAttribute("data-wrap", x.getAttribute("data-wrap")!); } else o.style.setProperty("--ar", x.style.getPropertyValue("--ar")); }
      else { o = el("p", "fc"); if (k === "yt") { var yt = "https://www.youtube.com/watch?v=" + x.getAttribute("data-id"), ya = document.createElement("a"); ya.href = ya.textContent = yt; o.append("Video: ", ya); } else o.textContent = "File: " + (x.getAttribute("data-name") || "attachment"); } x.replaceWith(o);
    });
    $$(".ai-sug,colgroup._", c).forEach(function (x) { x.remove(); }); $$(".ai-old,.ai-dim,.nt-sel,.cur,.sel", c).forEach(function (x) { x.classList.remove("ai-old", "ai-dim", "nt-sel", "cur", "sel"); }); $$("pre", c).forEach(function (x) { x.style.marginBottom = ""; }); $$("[contenteditable]", c).forEach(function (x) { x.removeAttribute("contenteditable"); });
    $$("[data-fs]", c).forEach(function (x) { x.style.fontSize = +x.getAttribute("data-fs")! * 0.8 + "px"; }); /* a size of its own gets smaller on paper like the rest of the text */
    /* links to other notes and files open them in Spacebar */
    $$('a[href^="#note="],a[href^="#file="]', c).forEach(function (x) { var h = x.getAttribute("href")!; x.setAttribute("href", location.origin + "/notes?" + h.slice(1, 5) + "=" + encodeURIComponent(h.slice(6))); });
    var base = location.href.replace(/[^/]*([?#].*)?$/, ""), fonts = [f].concat($$("[data-font]", c).map(function (x) { return fontOf(x.getAttribute("data-font")!); }), /[\u1780-\u17ff]/.test(title + c.textContent) ? [fontOf("noto-khmer")] : [], c.querySelector("pre,code") ? [fontOf("jetbrains")] : []).filter(function (x, i, a) { return a.indexOf(x) === i; });
    fr.srcdoc = '<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><title>' + esc(title) + '</title><base href="' + esc(base) + '"><link rel="stylesheet" href="/features/share/share.css"><link rel="stylesheet" href="/features/notes/note-extra.css"><link rel="stylesheet" href="/viewers/katex/katex.min.css">' + fonts.map(function (x) { return '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=' + esc(x.css) + '&display=swap">'; }).join("") +
      "<style>@page{margin:18mm 16mm}html,body{background:#fff}main{max-width:none;padding:" + (paper ? "0 " + paper.side + "px" : "0") + "}.ed{font-family:" + f.stack + ";font-size:" + U.size * 0.8 + "px;line-height:" + (U.lh || 1.6) + (U.ls ? ";letter-spacing:" + U.ls / 1000 + "em" : "") + "}h1#title{font-size:26px;margin-bottom:18px}.math{display:inline-block}.math[data-block]{display:block;text-align:center}.ed pre{white-space:pre-wrap;font-size:11.5px}.ed table{display:table;table-layout:fixed}.fc{padding:8px 12px}" + fonts.map(function (x) { return '[data-font="' + x.v + '"]{font-family:' + x.stack + "}"; }).join("") + (U.hLine ? ".ed h2{padding-bottom:.2em;border-bottom:1px solid #ddd}" : "") + '</style></head><body><main>' + (App.cur.free ? "" : '<h1 id="title">' + esc(title) + "</h1>") + '<article class="ed">' + c.innerHTML + "</article></main></body></html>";
    var p = new Promise<{ fr: HTMLIFrameElement; title: string }>(function (ready) { fr.addEventListener("load", function () {
      var d = fr.contentDocument, w = fr.contentWindow, wait = $$("img", d).map(function (im) { return (im as HTMLImageElement).complete ? null : new Promise(function (ok) { im.onload = im.onerror = ok; }); }); if (d!.fonts) wait.push(d!.fonts.ready); if (window.HubHl) HubHl.paint($$("pre", d), HubCode.langOf, w); $$(".cols", d).forEach(function (x) { x.removeAttribute("style"); }); NoteCols.heads(d); NoteCols.fit(d); Promise.all(wait).then(function () { NoteCols.fit(d); });
      Promise.race([Promise.all(wait), new Promise(function (ok) { setTimeout(ok, 6000); })]).then(function () { NoteCols.fit(d); ready({ fr: fr, title: title }); });
    }, { once: true }); });
    document.body.appendChild(fr); return p;
  }
  /* a page that stands on its own: equations as MathML and diagrams as pictures, which browsers show without our scripts */
  function exportHtml() {
    var d = document.createElement("div"); d.innerHTML = serialize(); $$("[data-shut]", d).forEach(function (x) { x.removeAttribute("data-shut"); }); $$('a[href^="#note="],a[href^="#file="],a[href^="#cite="],a[href^="#ref="]', d).forEach(function (x) { x.replaceWith.apply(x, ([] as ChildNode[]).slice.call(x.childNodes)); });
    $$(".math", d).forEach(function (m) { m.innerHTML = HubMath.mathml(m.getAttribute("data-tex"), m.hasAttribute("data-block")); });
    var live = $$('.emb[data-kind="diagram"] .dg', App.ed as ParentNode); $$('.emb[data-kind="diagram"]', d).forEach(function (x, i) { x.innerHTML = live[i] ? live[i].innerHTML : ""; x.removeAttribute("data-src"); });
    return d.innerHTML;
  }
  function exportAs(kind: string) {
    if (!App.cur || isCanvas() || isLesson() || App.isTasks() || App.isSheet()) return; if (isDeck() && /^(pdf|print)$/.test(kind)) return HubDeck.press("pdf"); save();
    var name = slug(App.cur.title || "note"), title = App.cur.title || "Untitled", head = function (h: string) { return App.cur.free ? "" : h + title + "\n\n"; }; /* a note's name isn't part of its page */
    if (kind === "md") download(name + ".md", head("# ") + toMd(App.ed as HTMLElement), "text/markdown");
    if (kind === "txt") { var shut = $$("[data-shut]", App.ed as ParentNode); shut.forEach(function (x) { x.removeAttribute("data-shut"); }); var plain = (App.ed as HTMLElement).innerText || ""; shut.forEach(function (x) { x.setAttribute("data-shut", "1"); }); download(name + ".txt", head("") + plain, "text/plain"); }
    if (kind === "html") download(name + ".html", '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(title) + '</title><style>body{max-width:760px;margin:40px auto;padding:0 20px;font:16px/1.7 system-ui,sans-serif;color:#111}h1,h2,h3{line-height:1.25}h2{border-bottom:1px solid #ddd;padding-bottom:.2em}pre{background:#f4f4f4;padding:12px 14px;border-radius:6px;overflow:auto}code{background:#f4f4f4;padding:.1em .3em;border-radius:4px}blockquote{border-left:3px solid #999;margin:1em 0;padding-left:1em;color:#555}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px 9px;text-align:left}th{background:#f4f4f4}img{max-width:100%}ul.checklist{list-style:none;padding-left:.2em}ul.checklist li::before{content:"☐ "}ul.checklist li[data-checked=true]::before{content:"☑ "}.callout{border:1px solid #cfd8e3;background:#f3f7fb;border-radius:6px;padding:10px 14px;margin:1em 0}</style></head><body>' + (App.cur.free ? "" : "<h1>" + esc(title) + "</h1>") + exportHtml() + "</body></html>", "text/html");
    if (kind === "pdf") savePdf(); if (kind === "print") printNote();
    if (kind === "copy") { var md = head("# ") + toMd(App.ed as HTMLElement); (navigator.clipboard ? navigator.clipboard.writeText(md) : Promise.reject()).then(function () { toast("Copied as Markdown"); }, function () { toast("Couldn't copy"); }); }
  }
  function showParts() {
    if (App.cur) NoteParts.open({ ed: function () { return App.ed; }, esc: esc, ic: ic, toast: toast, bytes: bytes, file: function (id: string) { return App.FILES[id]; }, kind: function (m: HTMLInputElement) { return fileKind(m.name, m.type); }, kindName: function (k: string) { return KIND_NAME[k]; }, fileIcon: fileIcon, openFile: openFile, download: downloadFile, savePic: function (im: HTMLInputElement) { App.IMG!.save(im); }, openBoard: toggleFull, openDiagram: function (x: HTMLElement | null) { if (!App.cur.trashed) editDiagram(x!); }, boardPng: function (x: any) { x._inst.exportPng(); } });
  }
  function importFiles(files: FileList | null) {
    var list = ([] as File[]).slice.call(files || []); if (!list.length) return;
    var les = list.filter(LessonStudio.is); if (les.length) { LessonStudio.files(les); list = list.filter(function (f) { return les.indexOf(f) < 0; }); if (!list.length) return; }
    App.bringIn(list);
  }
  $("#file-imp").addEventListener("change", function (e) { importFiles((e.target as HTMLInputElement).files); (e.target as HTMLInputElement).value = ""; });
});

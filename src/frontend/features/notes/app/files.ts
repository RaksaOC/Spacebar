/* Files: what kind each is, showing one, and the code editor */

import type { Note } from "@/models/note.ts";
import type { ToolApp } from "@/view-models/file-tools.ts";
import type { FileMeta, LocalFile } from "@/models/file.ts";
import type { AiMessage, AiBox } from "@/view-models/notes-page.ts";
import type { ToolContext } from "@/view-models/file-tools.ts";

export interface Edit1Edr {
  onDidChangeModelContent: (a0: () => void) => void;
  addCommand: (a0: number, a1: () => void) => void;
  focus: () => void;
  dispose: () => void;
}

export interface AddFilesBz {
  set: (p: number, m?: any) => void;
  done: (m?: string, action?: string, fn?: () => void) => void;
  fail: (m: string, action: string, fn: () => void) => void;
}

export interface ReadyEntry {
  model: { onDidChangeContent: (a0: () => void) => any; getValue: () => any };
  edr: { getDomNode: () => any };
}

export interface MyState {
  box: HTMLElement;
  h: { destroy: () => void; start?: ((id: string) => Promise<void>); home?: (() => void); count?: number };
  off?: () => void;
}
export interface EXTState {
  image: string;
  video: string;
  audio: string;
  pdf: string;
  model: string;
  word: string;
  sheet: string;
  slides: string;
  zip: string;
  draw: string;
  map: string;
  sky: string;
  font: string;
  book: string;
  mail: string;
  nb: string;
  md: string;
  code: string;
}
export interface EXT_NAMEState {
  ics: string;
  ical: string;
  vcf: string;
  html: string;
  htm: string;
  csv: string;
  tsv: string;
  json: string;
  srt: string;
  vtt: string;
  gcode: string;
  nc: string;
  gpx: string;
  tcx: string;
  bvh: string;
  rtf: string;
  odt: string;
}
export interface KIND_COLORState {
  image: string;
  video: string;
  audio: string;
  pdf: string;
  model: string;
  word: string;
  sheet: string;
  slides: string;
  zip: string;
  draw: string;
  map: string;
  sky: string;
  font: string;
  book: string;
  mail: string;
  nb: string;
  md: string;
  code: string;
  other: string;
}
export interface TEXT_TYPEState {
  json: string;
  html: string;
  htm: string;
  css: string;
  js: string;
  mjs: string;
  md: string;
  csv: string;
  xml: string;
  svg: string;
}
export interface Edit1State {
  M: unknown;
  edr: Edit1Edr;
  model: { getValue: () => any; dispose: () => void };
  m: AiBox;
}

NotesApp.part(function (App) {
  "use strict";
  /* from the files before this one */
  var $ = App.$, $$ = App.$$, U = App.U, addRecent = App.addRecent, app = App.app, busy = App.busy, clean = App.clean, el = App.el, esc = App.esc,
      fileMenu = App.fileMenu, folderPath = App.folderPath, forever = App.forever, ic = App.ic, mdToHtml = App.mdToHtml, nameBox = App.nameBox,
      noteSort = App.noteSort, pathText = App.pathText, plural = App.plural, projOf = App.projOf, renderSide = App.renderSide, saveU = App.saveU,
      small = App.small, spot = App.spot, toProject = App.toProject, toast = App.toast, treeEl = App.treeEl, uid = App.uid;
  /* for the other files */
  App.addFiles = addFiles; App.bytes = bytes; App.closeViewer = closeViewer; App.createFile = createFile; App.downloadFile = downloadFile;
  App.extOf = extOf; App.fileDel = fileDel; App.fileGet = fileGet; App.fileIcon = fileIcon; App.fileKind = fileKind; App.fileMeta = fileMeta;
  App.loadFiles = loadFiles; App.openFile = openFile; App.pickFiles = pickFiles; App.purgeFile = purgeFile; App.renderFile = renderFile;
  App.renderBlob = function (host, blob, name) { return renderFile(host, (({ id: "", name: name, type: blob.type, size: blob.size, att: true, _b: blob }) as any), false); };
  App.saveBlob = saveBlob; App.trashFile = trashFile;

  App.FILES = {};
  function fileGet(id: string) { return HubFiles.get(id); }
  function fileDel(id: string) { return HubFiles.del(id); }
  function fileMeta(m: Note | FileMeta) { m.updated = Date.now(); return HubFiles.meta(m.id, m).catch(function () {}); }
  HubFiles.say = function (t, b, fn) { if (!App.PANE) toast(t, b, fn); };
  /* each time there is a newer list: at first, when something came from another tab or device, and when it arrived in the account. With the first one the page does what it couldn't without (start.ts) */
  var load = HubFiles.watch(function (all) {
    var was = App.FILES; App.FILES = {}; all.forEach(function (m: any) { App.FILES[m.id] = m; }); App.filesCame(); if (!App.filesReady) { App.filesReady = true; Promise.resolve().then(App.filesFirst); return; }
    renderSide(); $$('.emb[data-kind="file"]', App.ed as ParentNode).forEach(function (x) { var id = x.getAttribute("data-file"), a = was[id!], b = App.FILES[id!]; if (!!a !== !!b || (a && b && b.away && a.v !== b.v)) { App.unhydrate(x); x.innerHTML = ""; App.hydrate(x); } });
    var s = String(U.sel || ""), id = s.indexOf("file:") === 0 && s.slice(5); if (id && was[id] && !App.FILES[id] && !$("#viewer").hidden) { closeViewer(); App.pickNext(); }
  });
  function loadFiles() { return load(); }
  var EXT: Record<string, string> = {
    image: "png jpg jpeg gif webp avif bmp ico svg apng jfif tif tiff tga exr hdr psd heic heif", video: "mp4 webm mov m4v ogv mkv", audio: "mp3 wav ogg oga m4a aac flac opus weba",
    pdf: "pdf", model: "glb gltf obj stl ply fbx 3mf dae usdz usd usda usdc 3ds amf wrl vrml vox pcd xyz vtk vtp lwo md2 bvh gcode nc step stp iges igs brep brp", word: "docx odt rtf", sheet: "xlsx xlsm xlsb xls ods csv tsv numbers", slides: "pptx", zip: "zip tar gz tgz jar cbz apk",
    draw: "dxf", map: "geojson topojson kml kmz gpx tcx shp", sky: "fits fit fts", font: "ttf otf woff woff2", book: "epub", mail: "eml ics ical vcf mbox", nb: "ipynb",
    md: "md markdown mdx mkd", code: "txt text json json5 jsonc jsonl ndjson js mjs cjs ts mts cts tsx jsx py pyw pyi java c cpp cc cxx h hh hpp cs csx go rs rb php phtml html htm xhtml css scss sass less xml xsl xsd plist yaml yml toml ini cfg conf properties env sh bash zsh fish sql psql log tex sty cls bib r rmd m mm swift kt kts dart lua pl pm vue svelte astro bat cmd ps1 psm1 srt vtt " +
      "scala sc groovy gradle clj cljs cljc edn hs lhs ml mli fs fsx fsi ex exs erl hrl elm jl nim zig v sv svh vhd vhdl asm s f f90 f95 for pas pp dpr cob cbl ada adb ads lisp lsp el scm rkt pro d cr coffee tcl awk sed vb vbs bas abap apex cls sol cairo move wgsl glsl hlsl vert frag shader metal cl cu cuh proto graphql gql prisma tf tfvars hcl nix cmake mk make dockerfile rst adoc org tikz mmd mermaid puml dot gv diff patch lock gitignore editorconfig htaccess nginx pug jade haml hbs ejs liquid twig jinja j2 razor cshtml svgz qs mips pgn po reg ino pde ahk au3 applescript"
  };
  var EXT_KIND: Record<string, string> = {}; Object.keys(EXT).forEach(function (k) { EXT[k].split(" ").forEach(function (e: string) { EXT_KIND[e] = k; }); });
  var KIND_NAME: any = App.KIND_NAME = { image: "Picture", video: "Video", audio: "Audio", pdf: "PDF", model: "3D model", word: "Word document", sheet: "Spreadsheet", slides: "Slides", zip: "Archive", draw: "Drawing", map: "Map", sky: "Sky image", font: "Font", book: "Book", mail: "Mail", nb: "Notebook", md: "Markdown", code: "Text", other: "File" };
  var EXT_NAME: Record<string, string> = { ics: "Calendar", ical: "Calendar", vcf: "Contacts", html: "Web page", htm: "Web page", csv: "Table", tsv: "Table", json: "JSON", srt: "Subtitles", vtt: "Subtitles", gcode: "3D print", nc: "Machine code", gpx: "Track", tcx: "Track", bvh: "Movement", rtf: "Document", odt: "Document" };
  function kindName(m: AiBox) { return EXT_NAME[extOf(m.name)] || KIND_NAME[fileKind(m.name, m.type!)]; }
  var KIND_COLOR: Record<string, string> = { image: "#12b886", video: "#e64980", audio: "#f59f00", pdf: "#e03131", model: "#7950f2", word: "#1c7ed6", sheet: "#2f9e44", slides: "#f76707", zip: "#868e96", draw: "#1098ad", map: "#37b24d", sky: "#5f3dc4", font: "#495057", book: "#d9480f", mail: "#1971c2", nb: "#f08c00", md: "#15aabf", code: "#15aabf", other: "currentColor" };
  var KIND_ICON: Record<string, string> = { image: "fimg", video: "fvid", audio: "faud", pdf: "fdoc", model: "f3d", word: "fdoc", sheet: "fsheet", slides: "fslide", zip: "fzip", draw: "f3d", map: "fimg", sky: "fimg", font: "fdoc", book: "fdoc", mail: "fdoc", nb: "fcode", md: "fcode", code: "fcode", other: "file" };
  function extOf(name: string) { var m = /\.([a-z0-9]+)$/i.exec(name || ""); return m ? m[1].toLowerCase() : ""; }
  function fileKind(name: string, type: string) {
    var k = EXT_KIND[extOf(name)]; if (k) return k; if (/^(dockerfile|makefile|gemfile|rakefile|procfile|jenkinsfile|license|readme|\.[\w-]+rc)$/i.test(name || "")) return "code";
    type = type || "";
    if (/^image\//.test(type)) return "image"; if (/^video\//.test(type)) return "video"; if (/^audio\//.test(type)) return "audio";
    if (type === "application/pdf") return "pdf"; if (/^text\//.test(type)) return "code";
    return "other";
  }
  function fileIcon(k: string, cls?: string) { return ic(KIND_ICON[k] || "file", ' class="' + (cls || "") + '" style="color:' + KIND_COLOR[k] + '"'); }
  function bytes(n: number) { n = +n || 0; if (n < 1024) return n + " B"; if (n < 1048576) return Math.round(n / 1024) + " KB"; if (n < 1073741824) return (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + " MB"; return (n / 1073741824).toFixed(1) + " GB"; }
  var askedPersist = false;
  function saveBlob(f: any, extra?: Partial<FileMeta>) {
    if (!askedPersist && navigator.storage && navigator.storage.persist) { askedPersist = true; navigator.storage.persist().catch(function () {}); }
    var now = Date.now(), rec: any = Object.assign({ id: uid(), name: (f.name || "file").slice(0, 200), type: f.type || "", size: f.size, folder: "", created: now, updated: now, att: false, trashed: 0 }, extra || {});
    rec.blob = f;
    return HubFiles.put(rec).then(function () { var m: any = {}; for (var k in rec) if (k !== "blob") m[k] = rec[k]; App.FILES[rec.id] = m; App.findChanged(); return m; });
  }
  var MAX_FILE = App.MAX_FILE = 1024 * 1048576;
  function addFiles(list: FileList | null, folder: string) {
    var arr = ([] as HTMLElement[]).slice.call(list || []), big = arr.filter(function (f) { return (f as HTMLInputElement).size > MAX_FILE; });
    arr = arr.filter(function (f) { return (f as HTMLInputElement).size <= MAX_FILE; });
    if (big.length) toast(plural(big.length, "file") + " over 1 GB " + (big.length > 1 ? "were" : "was") + " skipped.");
    if (!arr.length || !HubGuest.room("files", arr.length)) return;
    folder = spot(folder); var bz: AddFilesBz = null!, tm = setTimeout(function () { bz = busy(arr.length > 1 ? "Adding " + plural(arr.length, "file") : "Adding " + (arr[0] as HTMLInputElement).name.slice(0, 40)); }, 250), n = 0;
    Promise.all(arr.map(function (f) { return saveBlob(f, { folder: folder } as FileMeta).then(function (m) { n++; if (bz && arr.length > 1) bz.set(n / arr.length); return m; }); })).finally(function () { clearTimeout(tm); if (bz) bz.done(); }).then(function (ms) {
      if (folder) U.open[folder] = true;
      U.folder = "all"; saveU(); renderSide();
      if (ms.length === 1) openFile(ms[0].id); else toast("Added " + plural(ms.length, "file"));
    }).catch(function () { toast("That couldn\u2019t be saved. There may be no space left."); });
  }
  var pickFolder = "";
  function pickFiles(folder: string | null | undefined) { pickFolder = spot(folder); $("#file-up").click(); }
  $("#file-up").addEventListener("change", function (e) { addFiles((e.target as HTMLInputElement).files, pickFolder); (e.target as HTMLInputElement).value = ""; });
  function downloadFile(id: string) {
    var m = App.FILES[id]; if (!m) return;
    fileGet(id).then(function (r: any) { if (!r || !r.blob) return toast(fileAway()); var a = document.createElement("a"); a.href = URL.createObjectURL(r.blob); a.download = m.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); });
  }
  function fileAway() { return (navigator.onLine === false ? "You\u2019re offline, and this file hasn\u2019t been opened on this device yet." : "This file is still only in the browser it was added in. Open Spacebar there and it will come here by itself."); }
  function trashFile(id: string) {
    var m: Note = App.FILES[id]; if (!m) return;
    m.trashed = Date.now(); fileMeta(m);
    if (U.sel === "file:" + id) { closeViewer(); App.pickNext(); }
    renderSide();
    toast("Moved to trash", "Undo", function () { m.trashed = 0; fileMeta(m); renderSide(); });
  }
  function purgeFile(id: string, btn: any) {
    var m = App.FILES[id]; if (!m) return; delete App.FILES[id]; renderSide(); forever("Deleted for good", function () { App.FILES[id] = m; renderSide(); }, function () { fileDel(id); if (m.agent) fetch("/api/files", { method: "DELETE", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: id }) }).catch(function () {}); });
  }

  /* render any file into a box. Returns a function that frees what it used */
  /* a friendly card for a file we can't show: what it is, why, and what you can do */
  function fvCard(host: HTMLElement, K: string, m: FileMeta, url: string, title: string, msg: string) {
    var ext = extOf(m.name);
    host.innerHTML = '<div class="fv-card"><div class="fvc-ic">' + fileIcon(K) + (ext ? "<span>" + esc(ext.slice(0, 5).toUpperCase()) + "</span>" : "") + "</div>" +
      "<b>" + esc(title) + "</b><p>" + esc(msg) + "</p>" +
      '<div class="fvc-meta">' + esc(m.name) + " \u00b7 " + bytes(m.size) + "</div>" +
      '<div class="fvc-acts"><a class="fvc-b pri" href="' + url + '" download="' + esc(m.name) + '">' + ic("download") + "Download</a>" +
      (m.att ? "" : '<button type="button" class="fvc-b" data-fvc="reveal">' + ic("folderOpen") + "Show in files</button>") + "</div></div>";
    var rb = host.querySelector('[data-fvc="reveal"]'); if (rb) rb.addEventListener("click", function (e) { e.stopPropagation(); App.revealFile(m.id); });
  }
  /* got(v): what the viewer can be asked to do, for the tools. has: the file, when it was just read (passages.ts) */
  function renderFile(host: HTMLElement, m: FileMeta, compact: boolean, got?: (h: any) => void, has?: LocalFile) {
    got = got || function () {};
    var dead = false, kills: (() => void)[] = [];
    var kill = function () { dead = true; kills.forEach(function (f) { try { f(); } catch (e) {} }); kills = []; };
    var away = function () { host.replaceChildren(HubStates.empty({ icon: navigator.onLine === false ? "offline" : "empty", title: navigator.onLine === false ? "You\u2019re offline" : "This file isn\u2019t here yet", text: fileAway(), small: true, go: ["Try again", function () { host.replaceChildren(HubStates.skeleton("file")); Promise.resolve(HubFiles.sync()).then(function () { if (!dead) { if (m) start(); else away(); } }); }] })); };
    host.replaceChildren(HubStates.skeleton("file"));
    if (!m) { if (App.filesReady) away(); else { var late = setTimeout(away, 4000); kills.push(function () { clearTimeout(late); }); } return kill; }
    var K = fileKind(m.name, m.type), ext = extOf(m.name);
    start(); return kill;
    function start() { ((m as any)._b ? Promise.resolve({ blob: (m as any)._b }) : has ? Promise.resolve(has) : fileGet(m.id)).then(function (r: any) {
      if (dead) return;
      if (!r || !r.blob) return away();
      var blob = r.blob, url = URL.createObjectURL(blob); kills.push(function () { URL.revokeObjectURL(url); });
      var fail = function () { if (dead) return; fvCard(host, K, m, url, "This " + (KIND_NAME as Record<string, string>)[K].toLowerCase() + " couldn\u2019t be opened here", "It may be damaged, or made by an app this browser can\u2019t read. You can still download it and open it on your computer."); };
      var view = function () { return import("/features/files/views.js").then(function (v) { if (dead) return; return v.open(host, blob, { kind: K, ext: ext, name: m.name, compact: !!compact, app: toolApp() }).then(function (h) { if (dead) return h && h.destroy && h.destroy(); if (h && h.destroy) kills.push(h.destroy); got!(h); }); }).catch(function (e) { console.warn(e); fail(); }); };
      if (K === "image") {
        var pic = function (u: string) { host.innerHTML = '<img class="fv-media" src="' + u + '" alt="' + esc(m.name) + '">'; };
        if (/^(tiff?|tga|exr|hdr|psd|heic|heif)$/.test(ext)) import("/viewers/pics.js").then(function (v) { return v.png(blob, ext); }).then(function (b) { if (dead) return; var u = URL.createObjectURL(b as Blob | MediaSource); kills.push(function () { URL.revokeObjectURL(u); }); pic(u); }).catch(fail); else { pic(url); host.firstChild!.addEventListener("error", fail); }
      }
      else if (K === "video") kills.push(HubPlayer.mount(host, { url: url, kind: "video", title: m.name, onError: fail }));
      else if (K === "audio") kills.push(HubPlayer.mount(host, { url: url, kind: "audio", title: m.name, onError: fail }));
      else if (K === "pdf") {
        host.innerHTML = '<div class="fv-pdf"></div>'; host.firstChild!.appendChild(HubStates.skeleton("page")); if (window.HubPdfSearch && !compact && App.FILES[m.id]) HubPdfSearch.opened(m.id);
        import("/viewers/pdf.js").then(function (v) { if (dead) return; var mine = !compact && !m.trashed && !!App.FILES[m.id]; return v.mount($(".fv-pdf", host), blob, { compact: !!compact, name: m.name, onError: fail, quotes: mine ? App.passageQuotes(m, HubFiles.ver(r)) : null, reads: import("/features/files/pdf-khmer.js").then(function (k) { return k.reader(blob); }) }).then(function (p) { if (dead) return p.destroy(); kills.push(p.destroy); if (mine) { App.quoteView(m.id, p); App.passageView(m.id, p); kills.push(function () { App.quoteView(m.id, null); }); } }); }).catch(fail);
      }
      else if (K === "model") {
        host.innerHTML = '<div class="fv-model"><span class="fv-hint">' + (compact ? "Drag to turn · right-drag to move · open full size to zoom" : "Drag to turn · scroll to zoom · right-drag to move") + "</span></div>";
        var box = host.firstChild;
        Promise.all([import("/viewers/model.js"), blob.arrayBuffer()]).then(function (a) { if (dead) return; return a[0].mount(box, a[1], ext, { wheel: !compact }).then(function (v) { if (dead) return v.destroy(); kills.push(v.destroy); got!(v); }); }).catch(fail);
      } else if (/^(draw|map|sky|font|book|mail|nb|zip)$/.test(K)) view();
      else if (K === "word") {
        import("/features/files/words.js").then(function (v) { return v.toHtml(blob, ext, function (t) { if (!dead) toast(t); }); }).then(function (h) { if (dead) return; host.innerHTML = '<div class="fv-doc ed">' + clean(h) + "</div>"; }).catch(fail);
      } else if (K === "sheet") {
        Promise.all([import("/viewers/office.js"), blob.arrayBuffer()]).then(function (a) { return a[0].sheets(a[1]); }).then(function (sh) {
          if (dead) return;
          var show = function (i: number) { host.innerHTML = '<div class="fv-sheet">' + (sh.length > 1 ? '<div class="fv-tabs">' + sh.map(function (s, j) { return '<button type="button" data-sheet="' + j + '" class="' + (j === i ? "on" : "") + '">' + esc(s.name) + "</button>"; }).join("") + "</div>" : "") + '<div class="fv-doc">' + clean(sh[i].html) + "</div></div>"; };
          show(0);
          host.addEventListener("click", function (e) { var b = (e.target as HTMLElement).closest("[data-sheet]"); if (b) show(+b.getAttribute("data-sheet")!); });
        }).catch(fail);
      } else if (K === "slides") {
        Promise.all([import("/viewers/office.js"), blob.arrayBuffer()]).then(function (a) { return a[0].slides(a[1]); }).then(function (sl) {
          if (dead) return;
          sl.forEach(function (s) { s.images.forEach(function (u) { kills.push(function () { URL.revokeObjectURL(u); }); }); });
          host.innerHTML = '<div class="fv-slides">' + (sl.map(function (s, i) { return '<section class="fv-slide"><h4>Slide ' + (i + 1) + "</h4>" + s.texts.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + (s.images.length ? '<div class="ims">' + s.images.map(function (u) { return '<img src="' + u + '" alt="">'; }).join("") + "</div>" : "") + "</section>"; }).join("") || '<div class="fv-load">No slides found.</div>') + "</div>";
        }).catch(fail);
      } else if (K === "md" || K === "code") {
        blob.slice(0, 2e6).text().then(function (t: string) {
          if (dead) return;
          if (K === "md") showText(host, "md", ext, t, compact);
          else if (ext === "csv" || ext === "tsv") host.innerHTML = '<pre class="fv-code"></pre>', host.firstChild!.textContent = t;
          else { host.innerHTML = '<pre class="fv-code"></pre>'; host.firstChild!.textContent = t + (blob.size > 2e6 ? "\n\n… (only the first 2 MB is shown)" : ""); }
        }).catch(fail);
      } else {
        /* an unknown kind: if it is really text (a .log, .ini, .env…), show the text; otherwise a clear card with what you can do */
        blob.slice(0, 4096).arrayBuffer().then(function (ab: any) {
          if (dead) return;
          var b = new Uint8Array(ab), bin = 0; for (var i = 0; i < b.length; i++) if (b[i] === 0 || (b[i] < 9) || (b[i] > 13 && b[i] < 32)) bin++;
          if (b.length && bin / b.length < 0.02) return blob.slice(0, 2e6).text().then(function (t: any) { if (dead) return; host.innerHTML = '<pre class="fv-code"></pre>'; host.firstChild!.textContent = t + (blob.size > 2e6 ? "\n\n\u2026 (only the first 2 MB is shown)" : ""); });
          fvCard(host, K, m, url, "No preview for " + (ext ? "." + ext + " files" : "this kind of file"), "It\u2019s saved in your files. Download it to open it with an app on your computer.");
        }).catch(fail);
      }
      if (compact && (K === "word" || K === "md" || K === "code" || K === "zip" || K === "slides")) host.classList.add("fv-clip");
    }).catch(function () { if (!dead) host.replaceChildren(HubStates.error({ title: "This file couldn\u2019t be read", small: true, go: ["Try again", start] })); }); }
  }

  /* new code or text files, made from the tree */
  var TEXT_TYPE: Record<string, string> = { json: "application/json", html: "text/html", htm: "text/html", css: "text/css", js: "text/javascript", mjs: "text/javascript", md: "text/markdown", csv: "text/csv", xml: "application/xml", svg: "image/svg+xml" };
  function createFile(name: string, parent: string) {
    if (!HubGuest.room("files")) return;
    name = name.replace(/[\\/:*?"<>|]/g, "-");
    if (!/\.[a-z0-9]+$/i.test(name)) name += ".txt";
    var type = TEXT_TYPE[extOf(name)] || "text/plain";
    saveBlob(new Blob([""], { type: type }), { name: name, type: type, folder: parent } as FileMeta).then(function (m) {
      if (parent) U.open[parent] = true;
      U.folder = "all"; saveU(); renderSide(); openFile(m.id);
    }).catch(function () { toast("That couldn\u2019t be saved. There may be no space left."); });
  }
  /* Monaco (the VS Code editor), loaded the first time a code file opens */
  /* TypeScript without its types, by the code editor's own TypeScript */
  if (window.HubCode) HubCode.toJs = function (code: any) { return loadMonaco().then(function (M: any) {
    var T = M.languages.typescript, m = M.editor.createModel(code, "typescript", M.Uri.parse("inmemory://run/" + uid() + ".ts")); T.typescriptDefaults.setCompilerOptions(Object.assign({}, T.typescriptDefaults.getCompilerOptions(), { target: 99, module: 99, removeComments: false }));
    return T.getTypeScriptWorker().then(function (w: (a0: any) => any) { return w(m.uri); }).then(function (c: { getEmitOutput: (a0: any) => any }) { return c.getEmitOutput(m.uri.toString()); }).then(function (o: { outputFiles: { text: string }[] }) { return o.outputFiles[0].text.replace(/^export \{\};?\s*$/m, ""); }).finally(function () { m.dispose(); });
  }); };
  var MONACO = "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min", monacoP: Promise<unknown> = null!;
  function loadMonaco() {
    if (monacoP) return monacoP;
    monacoP = new Promise(function (ok, no) {
      window.MonacoEnvironment = { getWorkerUrl: function () { return URL.createObjectURL(new Blob(["self.MonacoEnvironment={baseUrl:'" + MONACO + "/'};importScripts('" + MONACO + "/vs/base/worker/workerMain.js');"], { type: "text/javascript" })); } };
      var sc = document.createElement("script"); sc.src = MONACO + "/vs/loader.js";
      sc.onload = function () {
        (window.require as any).config({ paths: { vs: MONACO + "/vs" } });
        (window.require as any)(["vs/editor/editor.main"], function () {
          import("/features/files/langs.js").then(function (l) { l.register(window.monaco); }).catch(function () {}).then(function () { ok(window.monaco); });
          /* the AMD loader's define.amd would make the file viewers' bundled libraries register with it instead of loading */
          if (window.define && window.define.amd) window.define.amd = undefined;
        }, no);
      };
      sc.onerror = no; document.head.appendChild(sc);
    });
    monacoP.catch(function () { monacoP = null!; });
    return monacoP;
  }
  function darkUi() { var a = document.documentElement.getAttribute("data-theme"); return a ? a === "dark" : !!((window.matchMedia as unknown) && matchMedia("(prefers-color-scheme: dark)").matches); }
  /* the code editor wears the page's theme: same background, text and code colours as the notes */
  function hubTheme(M: any) {
    var p = el("i"); p.style.display = "none"; document.body.appendChild(p); var cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    var hex = function (v: string) { p.style.color = ""; p.style.color = v; cv!.clearRect(0, 0, 1, 1); cv!.fillStyle = getComputedStyle(p).color; cv!.fillRect(0, 0, 1, 1); var d = cv!.getImageData(0, 0, 1, 1).data; return "#" + [d[0], d[1], d[2]].map(function (x) { return x.toString(16).padStart(2, "0"); }).join(""); };
    var c = function (n: string) { return hex("var(--" + n + ")").slice(1); }, mix = function (a: string, n: number, b: string) { return hex("color-mix(in srgb," + a + " " + n + "%," + b + ")"); }, bg = hex("var(--bg)"), ink = hex("var(--ink)"), acc = "var(--acc)", R = [];
    [["keyword", "hl-kw"], ["tag", "hl-kw"], ["type", "hl-typ"], ["string", "hl-str"], ["attribute.value", "hl-str"], ["number", "hl-num"], ["constant", "hl-num"], ["comment", "hl-com"], ["attribute.name", "hl-fn"], ["key", "hl-fn"], ["function", "hl-fn"], ["predefined", "hl-fn"], ["delimiter", "hl-op"], ["operator", "hl-op"], ["variable", "ink"], ["identifier", "ink"], ["", "ink"]].forEach(function (x) { R.push({ token: x[0], foreground: c(x[1]) }); }); R.push({ token: "comment", foreground: c("hl-com"), fontStyle: "italic" });
    M.editor.defineTheme("hub", { base: darkUi() ? "vs-dark" : "vs", inherit: true, rules: R, colors: { "editor.background": bg, "editor.foreground": ink, "editorLineNumber.foreground": mix("var(--ink)", 34, "var(--bg)"), "editorLineNumber.activeForeground": ink, "editor.lineHighlightBackground": mix("var(--ink)", 5, "var(--bg)"), "editor.lineHighlightBorder": mix("var(--ink)", 5, "var(--bg)"), "editorCursor.foreground": hex(acc), "editor.selectionBackground": mix(acc, 32, "var(--bg)"), "editor.inactiveSelectionBackground": mix(acc, 18, "var(--bg)"), "editorIndentGuide.background1": mix("var(--ink)", 12, "var(--bg)"), "editorIndentGuide.activeBackground1": mix("var(--ink)", 30, "var(--bg)"), "editorGutter.background": bg, "minimap.background": bg, "editorWidget.background": hex("var(--surface-2)"), "editorWidget.border": hex("var(--nb)"), "editorSuggestWidget.background": hex("var(--surface-2)"), "editorSuggestWidget.selectedBackground": mix(acc, 30, "var(--surface-2)"), "editorHoverWidget.background": hex("var(--surface-2)"), "input.background": bg, "input.foreground": ink, "focusBorder": hex(acc), "scrollbarSlider.background": mix("var(--ink)", 20, "var(--bg)") + "99", "scrollbarSlider.hoverBackground": mix("var(--ink)", 34, "var(--bg)") + "aa", "editorOverviewRuler.border": bg, "editorBracketMatch.background": mix(acc, 26, "var(--bg)"), "editorBracketMatch.border": hex(acc), "editorBracketHighlight.foreground1": mix(acc, 70, "var(--ink)"), "editorBracketHighlight.foreground2": hex("var(--hl-typ)"), "editorBracketHighlight.foreground3": hex("var(--hl-num)") } });
    p.remove(); M.editor.setTheme("hub");
  }
  function editFile(host: ChildNode | null, m: AiBox, K: string, ready?: (e: ReadyEntry, t?: string) => void) {
    var dead = false, mon = null, edr: Edit1Edr = null!, model: { getValue: () => any; dispose: () => void } = null!, t0: NodeJS.Timeout | number = 0, pending: (() => any) | null = null, ob: MutationObserver = null!;
    (host as HTMLElement).classList.add("fv-edit");
    var state = function (t: string) { var x = $("#viewer .fv-state"); if (x) x.textContent = t; };
    function write(text: BlobPart) {
      return HubFiles.write(m.id, new Blob([text], { type: m.type || "text/plain" })).then(function (r) {
          if (!r) return; var f = App.FILES[m.id]; if (f) { f.size = r.size; f.updated = r.updated; f.v = r.v; }
          var sz = $('.tr-file[data-id="' + m.id + '"] .sz', treeEl); if (sz) sz.textContent = bytes(r.size);
          var sm = $("#viewer .fv-head small"); if (sm && !dead) sm.textContent = kindName(m) + " · " + bytes(r.size) + (pathText(m.folder!) ? " · " + pathText(m.folder!) : "");
          if (!dead) state("Saved");
      }).catch(function () { state("Couldn\u2019t save"); });
    }
    function changed(get: () => any) { state("Saving…"); clearTimeout(t0); pending = get; t0 = setTimeout(function () { pending = null; write(get()); }, 600); }
    function flush() { if (pending) { clearTimeout(t0); var g = pending; pending = null; write(g()); } }
    var open = function () {
      (host as HTMLElement).replaceChildren(HubStates.skeleton("page")); (host!.firstChild as HTMLElement).classList.add("pad");
      fileGet(m.id).then(function (r: any) { if (!r || !r.blob) throw 0; return r.blob.text(); }).then(function (text: string) {
      if (dead) return; if (ready) ready(null!, text);
      loadMonaco().then(function (M: any) {
        if (dead) return;
        mon = M; hubTheme(M); (host as HTMLElement).innerHTML = '<div class="fv-mon"></div>';
        model = M.editor.createModel(text, undefined, M.Uri.parse("file:///" + m.id + "/" + encodeURIComponent(m.name)));
        edr = M.editor.create(host!.firstChild, { model: model, theme: "hub", automaticLayout: true, fontSize: 13.5, fontFamily: '"JetBrains Mono", ui-monospace, Menlo, monospace', minimap: { enabled: !LIVE.test(extOf(m.name)) }, scrollBeyondLastLine: false, wordWrap: K === "md" ? "on" : "off", tabSize: 4, padding: { top: 12 }, smoothScrolling: true });
        edr.onDidChangeModelContent(function () { changed(function () { return model.getValue(); }); });
        edr.addCommand(M.KeyMod.CtrlCmd | M.KeyCode.KeyS, function () { flush(); state("Saved"); });
        ob = new MutationObserver(function () { requestAnimationFrame(function () { if (!dead) hubTheme(M); }); });
        ob.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-look"] });
        edr.focus(); edit1 = { M: M, edr: edr, model: model, m: m }; if (ready) ready(edit1 as any);
      }).catch(function () {
        if (dead) return;
        (host as HTMLElement).innerHTML = '<textarea class="fv-ta" spellcheck="false" aria-label="' + esc(m.name) + '"></textarea>';
        var ta = host!.firstChild as HTMLInputElement; ta.value = text;
        ta.addEventListener("input", function () { changed(function () { return ta.value; }); if (ready) ready(null!, ta.value); });
        ta.addEventListener("keydown", function (e) { if (e.key === "Tab") { e.preventDefault(); document.execCommand("insertText", false, "    "); } });
      });
    }).catch(function () { if (!dead) (host as HTMLElement).replaceChildren(HubStates.empty({ icon: navigator.onLine === false ? "offline" : "empty", art: navigator.onLine === false ? "offline" : "away", title: navigator.onLine === false ? "You\u2019re offline" : "This file isn\u2019t here yet", text: fileAway(), go: ["Try again", open] })); });
    }; open();
    return function () { flush(); dead = true; if (ob) ob.disconnect(); if (edr) edr.dispose(); if (model) model.dispose(); };
  }

  /* ---------- text next to how it looks ---------- */
  var LIVE = /^(md|markdown|mdx|mkd|html?|xhtml|csv|tsv|mmd|mermaid|jsonl?|ndjson)$/, live: { look: (v: string, quiet?: boolean) => void } = null!, edit1: Edit1State = null!, view1: any = null, tools: { box: HTMLElement; h: any ; off?: () => void } = null!;
  function prefs() { try { return JSON.parse(localStorage.getItem("hub-file-view") || "{}"); } catch (e) { return {}; } }
  function keepPref(k: string, v: string | number) { var p = prefs(); p[k] = v; try { localStorage.setItem("hub-file-view", JSON.stringify(p)); } catch (e) {} }
  function showText(host: HTMLElement, K: string, ext: string, t: string, compact?: boolean) { return import("/features/files/views.js").then(function (v) { return v.text(host, t, { ext: K === "md" ? "md" : ext, compact: !!compact, app: toolApp() }); }).catch(function (e) { console.warn(e); }); }
  function editLive(host: HTMLElement, m: FileMeta, K: string) {
    var ext = extOf(m.name), can = LIVE.test(ext); if (!can) return editFile(host, m as unknown as AiBox, K);
    host.classList.add("fv-live"); host.innerHTML = '<div class="fv-l"></div><div class="fv-r"></div>'; var L = host.firstChild, R = host.lastChild as HTMLElement, last: string | null = null, t0: NodeJS.Timeout | number = 0, sub: { dispose: () => void } = null!, how = "";
    var show = function () { if (how !== "edit" && last != null) showText(R, K, ext, last); }, kill = editFile(L, m as unknown as AiBox, K, function (e, t: any) {
      if (e) { sub = e.model.onDidChangeContent(function () { last = e.model.getValue(); clearTimeout(t0); t0 = setTimeout(show, 260); }); if (how === "view") e.edr.getDomNode().blur && document.activeElement && (document.activeElement as HTMLElement).blur(); return; }
      var first = last == null; last = t; clearTimeout(t0); t0 = setTimeout(show, first ? 0 : 260);
    });
    live = { look: function (v, quiet) { if (small() && v === "both") v = "view"; how = v; host.setAttribute("data-look", v); $$('#viewer [data-fv="look"]').forEach(function (b) { b.setAttribute("aria-checked", b.dataset.v === v); }); if (!quiet) keepPref("look", v); show(); } };
    live.look(prefs().look || (small() ? "view" : "both"), true);
    return function () { clearTimeout(t0); if (sub) sub.dispose(); kill(); if (R._end) R._end(); };
  }

  /* ---------- the tools of a file (features/files) ---------- */
  var asTool: ToolApp = null!;
  function toolApp() {
    if (asTool) return asTool; asTool = Object.create(App);
    asTool.KIND_IC = function (m) { return (KIND_ICON as Record<string, string>)[fileKind(m.name, m.type!)] || "file"; };
    asTool.HubFilesWrite = function (id, blob) { return HubFiles.write(id as string, blob).then(function (r) { var f = App.FILES[id as string]; if (r && f) { f.size = r.size; f.updated = r.updated; f.v = r.v; } return r; }); };
    asTool.makeFolder = function (n: any, parent) { var f = { id: uid(), n: String(n).slice(0, 60), c: App.nextColor(), parent: spot(parent) }; App.FOLDERS.push(f); App.saveFolders(); U.open[f.id] = true; if (f.parent) U.open[f.parent] = true; saveU(); return f.id; };
    /* a picture of text, written down as Markdown */
    asTool.readPhoto = function (f) { return NoteMedia.photo(f).then(function (p: any) { var m: AiMessage = { last: { action: "photo", opt: {} }, out: "" } as AiMessage; return App.aiFetch(m, null, "/api/photo-text", { data: p.data, mime: p.mime }).then(function () { var d = el("div"); d.innerHTML = clean(m.out); return App.toMd(d); }); }); };
    return asTool;
  }
  function openTools(id?: string | undefined) {
    var fid = String(U.sel || "").replace(/^file:/, ""), m = App.FILES[fid], v = $("#viewer"), b = $('[data-fv="tools"]', v); if (!m || !b || tools) return;
    var box = el("aside"), body = $(".fv-body", v), stage: HTMLDivElement = null!, my: MyState = tools = { box: box, h: null! }; box.setAttribute("aria-label", "Tools"); box.className = "ft"; v.appendChild(box); v.classList.add("has-ft"); b.classList.add("on"); b.setAttribute("aria-pressed", "true"); box.appendChild(HubStates.skeleton("list"));
    var ctx: ToolContext = { m: m, kind: fileKind(m.name, m.type), ext: extOf(m.name).replace("jpeg", "jpg"), app: toolApp(), stage: body, view: function () { return view1; }, editor: function () { return edit1 && edit1.m === m ? edit1 : null; }, close: function () { closeTools(); keepPref("tools", 0); b.focus(); },
      blob: function () { if (edit1 && (edit1.m) === m) return Promise.resolve(new Blob([edit1.model.getValue()], { type: m.type || "text/plain" })); return fileGet(fid).then(function (r: Response) { if (!r || !r.blob) throw new Error("This file isn\u2019t here yet."); return r.blob; }); },
      stageOn: function (x: string | Node | null) { if (!stage) { stage = el("div"); stage.className = "ft-stage"; body.appendChild(stage); body.classList.add("staged"); body.scrollTop = 0; } if (stage.firstChild !== x) stage.replaceChildren(x!); return stage; }, stageOff: function () { if (stage) { stage.remove(); stage = null!; body.classList.remove("staged"); } } } as ToolContext;
    my.off = ctx.stageOff; if (/^(tiff?|tga|exr|hdr|psd|heic|heif)$/.test(ctx.ext)) ctx.decode = function (b: File) { return import("/viewers/pics.js").then(function (p) { return p.canvas(b, ctx.ext); }); };
    import("/features/files/tools.js").then(function (t) { if (tools !== my) return; box.innerHTML = ""; return t.mount(box, ctx); }).then(function (h) { if (!h) return; if (tools !== my) return h.destroy(); my.h = h; if (id) h.start!(id); })
      .catch(function (e) { console.warn(e); if (tools === my) box.replaceChildren(HubStates.error({ title: "The tools couldn\u2019t load", small: true, go: ["Try again", function () { closeTools(); openTools(id); }] })); });
  }
  function closeTools() { if (!tools) return; var t = tools, v = $("#viewer"), b = $('[data-fv="tools"]', v); tools = null!; if (t.h) t.h.destroy(); t.off!(); t.box.remove(); v.classList.remove("has-ft"); if (b) { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); } }
  App.fileTools = function (id: string) { if (U.sel !== "file:" + id || $("#viewer").hidden) openFile(id); if (!tools) openTools(); };

  /* a file opened from the tree fills the page */
  var viewerKill: (() => void) = null!, backNote: string | null = null;
  function leaveFile() { var b = backNote; closeViewer(); if (b && App.N[b] && !App.N[b].trashed) App.openNote(b); else App.pickNext(); }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && app.classList.contains("file-mode") && !App.pops.length && !document.fullscreenElement && !document.querySelector("dialog[open],.hp.fs") && !/^(INPUT|TEXTAREA)$/.test((e.target! as HTMLElement).tagName) && !(e.target! as HTMLElement).closest(".fv-edit")) { e.preventDefault(); leaveFile(); } });
  function closeViewer() {
    if (App.passageEnd) App.passageEnd(); closeTools(); if (viewerKill) { viewerKill(); viewerKill = null!; } view1 = live = edit1 = null!;
    var v = $("#viewer"); if (!v.hidden) { v.hidden = true; v.innerHTML = ""; }
    app.classList.remove("file-mode");
  }
  function openFile(id: string, has?: LocalFile) {
    var m: AiBox = App.FILES[id] as AiBox; if (!m) return; if (App.tileShow) App.tileShow("note"); if (App.cur) backNote = App.cur.id;
    if (App.cur) App.leaveCurrent();
    App.cur = null!; App.teardownEmbeds(); closeViewer(); App.closeFind && App.closeFind();
    addRecent("file:" + id); U.sel = "file:" + id; if (!m.att && !m.trashed) toProject(projOf(m.folder!)); App.lastIn("file:" + id); U.cwd = spot(m.folder); folderPath(m.folder!).forEach(function (f) { U.open[f.id] = true; }); saveU();
    $("#blank").hidden = true; app.classList.remove("no-note"); app.classList.add("file-mode");
    var K = fileKind(m.name, m.type), v = $("#viewer");
    v.hidden = false;
    v.innerHTML = '<div class="fv-head">' + fileIcon(K, "fi") + '<h2 data-fv="name" data-tip="Rename">' + esc(m.name) + "</h2><small>" + esc(kindName(m)) + " · " + bytes(m.size!) + (pathText(m.folder!) ? " · " + esc(pathText(m.folder!)) : "") + (HubFiles.only(m) ? " · " + HubFiles.only(m) : "") + '</small><span class="sp"></span>' +
            (K === "pdf" && !m.trashed ? '<button type="button" class="ib" data-fv="quotes" aria-label="Highlights" data-tip="Highlights"' + (App.quoteNote(id) ? "" : " hidden") + ">" + ic("marker") + "</button>" : "") + (m.trashed ? "" : '<button type="button" class="btn ft-open" data-fv="tools" aria-pressed="false">' + ic("wand") + "<span>Tools</span></button>") + '<button type="button" class="ib" data-fv="download" aria-label="Download" data-tip="Download">' + ic("download") + "</button>" +
      '<button type="button" class="ib" data-fv="more" aria-label="More" data-tip="More">' + ic("more") + '</button><button type="button" class="ib" data-fv="close" aria-label="Close" data-tip="Close (Esc)">' + ic("x") + '</button></div><div class="fv-body"></div>';
    var editable = (K === "code" || K === "md") && m.size! < 5e6;
    if (editable) {
      $(".fv-head .sp", v).insertAdjacentHTML("afterend", '<span class="fv-state"></span>' + (LIVE.test(extOf(m.name)) ? '<span class="fv-seg" role="radiogroup" aria-label="View">' + [["edit", "edit", "Edit"], ["both", "split", "Side by side"], ["view", "eye", "Preview"]].map(function (x) { return '<button type="button" role="radio" data-fv="look" data-v="' + x[0] + '" aria-label="' + x[2] + '" data-tip="' + x[2] + '">' + ic(x[1]) + "</button>"; }).join("") + "</span>" : ""));
      viewerKill = editLive($(".fv-body", v), m as unknown as FileMeta, K);
    } else viewerKill = renderFile($(".fv-body", v), m as unknown as FileMeta, false, function (h: any) { view1 = h; }, has);
    if (!m.trashed && (App.PANE || innerWidth < 1200 ? false : prefs().tools !== 0)) openTools();
    renderSide(); App.paintStatus();
    if (small()) app.classList.remove("side-open");
  }
  $("#viewer").addEventListener("click", function (e) {
    var b = (e.target! as HTMLElement).closest("[data-fv]"); if (!b) return;
    var id = String(U.sel || "").replace(/^file:/, ""), a = b.getAttribute("data-fv");
    if (a === "close") return leaveFile();
    if (a === "download") downloadFile(id);
    if (a === "quotes") { var qn = App.quoteNote(id); if (qn) App.openNote(qn.id); return; }
    if (a === "more") fileMenu(b, id);
    if (a === "name") { var h2 = b, nm = App.FILES[id]; if (nm && !nm.trashed) nameBox("file", id, h2, function () { h2.textContent = (App.FILES[id] || nm).name; renderSide(); }); return; }
    if (a === "tools") { var on = !tools; closeTools(); if (on) openTools(); keepPref("tools", on ? 1 : 0); }
    if (a === "look" && live) live.look(b.dataset.v!);
    if (a === "embed") {
      var notes = Object.keys(App.N).map(function (k) { return App.N[k]; }).filter(function (n) { return !n.trashed; }).sort(noteSort).slice(0, 12);
      App.menuAt(b, ["Put it in"].concat([["plus", "A new note", function () { var n = App.newNote("blank", { title: App.FILES[id].name.replace(/\.[^.]+$/, ""), folder: App.FILES[id].folder }); if (n) setTimeout(function () { if (App.cur && App.cur.id === n.id) App.embedFile(id); }, 0); }]] as any).concat(notes.map(function (n: AiBox) { return ["notes", n.title || "Untitled", function () { App.openNote(n.id); App.embedFile(id); }]; } as any)), { right: true });
    }
  });
});

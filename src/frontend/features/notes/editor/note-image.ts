/* Pictures in notes. A bar sits on top of a picture (move, place left / alone / right, crop, download, remove) and its corners resize it.
   Drag a picture anywhere: between lines, under a bullet, beside a paragraph (the text flows around it) or next to another picture,
   which puts them in one row with the same height. Double-click to crop; the whole picture is kept, so a crop can be changed later.
   Works the same for pasted pictures (<img>) and ones from the files list (.emb blocks).
   NoteImage.attach(api) -> { pick, picked, refresh, remove, row } */

export interface NoteImageLists {
  sweep: (a0: ParentNode) => void;
  item: (a0: any) => any;
  own: (a0: ParentNode) => any;
  out: (a0: any) => void;
  undot: (a0: ParentNode) => void;
  dot: (a0: ParentNode) => void;
}

export interface CroppedA {
  canvas?: HTMLCanvasElement;
  blob: Blob | MediaSource;
  orig: string | null;
  crop?: string;
  whole: boolean;
  plain?: boolean;
}

export interface NoteImageAttachArgs {
  ed: () => any;
  lists: NoteImageLists;
  onPick: (a0: HTMLElement) => void;
  locked: () => unknown;
  align: (a0: EventTarget) => any;
  esc: (a0: any) => any;
  scroller: HTMLElement;
  paper: HTMLElement;
  open: (a0: any) => any;
  change: (a0: () => void) => void;
  wrap: (a0: HTMLElement, a1: string) => void;
  setAlign: (a0: HTMLElement, a1: string) => void;
  toast: (a0: string) => any;
  blob: (a0: any) => any;
  cropped: (a0: { src: string | URL | undefined } | EventTarget | null, a1: HTMLElement, a2: CroppedA) => any;
  before: () => any;
  width: (a0: HTMLImageElement, a1: number) => void;
  done: (a0: ParentNode) => void;
}


export interface ICState {
  fx: string;
  fit: string;
  grip: string;
  wl: string;
  wr: string;
  al: string;
  ac: string;
  ar: string;
  crop: string;
  less: string;
  dot: string;
  dl: string;
  trash: string;
  open: string;
  file: string;
}
export interface SpotState {
  how: string;
  at: any;
  side?: string;
  r: number[];
  area?: number;
}

(function () {
  "use strict";
  var IC: Record<string, string> = {
    fx: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
    fit: '<rect x="3.500" y="6" width="17" height="12" rx="1.500"/><path d="M9 9.500L6.500 12 9 14.500M15 9.500l2.500 2.500-2.500 2.500"/>',
    grip: '<circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/>',
    wl: '<rect x="3.5" y="5" width="8" height="8" rx="1.2"/><path d="M15 6h5.5M15 9.500h5.500M15 13h5.500M3.500 17h17M3.500 20.500h12"/>', wr: '<rect x="12.5" y="5" width="8" height="8" rx="1.2"/><path d="M3.500 6H9M3.500 9.500H9M3.500 13H9M3.500 17h17M3.500 20.500h12"/>',
    al: '<path d="M3.500 4h17"/><rect x="3.500" y="7.500" width="10" height="9" rx="1.2"/><path d="M3.500 20h17"/>', ac: '<path d="M3.500 4h17"/><rect x="7" y="7.500" width="10" height="9" rx="1.2"/><path d="M3.500 20h17"/>', ar: '<path d="M3.500 4h17"/><rect x="10.500" y="7.500" width="10" height="9" rx="1.2"/><path d="M3.500 20h17"/>',
    crop: '<path d="M7 2.500V17h14.500M2.500 7H17v14.500"/>', less: '<path d="M3.500 5h17M11 12h9.500M3.500 19h17M7 9l-3 3 3 3"/>', dot: '<circle cx="5" cy="12" r="1.8" fill="currentColor"/><path d="M10 12h10.500"/>', dl: '<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 19.500h14"/>', trash: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13"/>', open: '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>', file: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'
  };
  var svg = function (k: string) { return '<svg viewBox="0 0 24 24" fill="' + (k === "grip" ? "currentColor" : "none") + '" stroke="' + (k === "grip" ? "none" : "currentColor") + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k].replace(/\.500/g, ".5") + "</svg>"; };
  function css() {
    if (document.getElementById("ni-css")) return; var s = document.createElement("style"); s.id = "ni-css";
    s.textContent = ".ni-b{position:fixed;z-index:44;display:flex;align-items:center;gap:1px;height:34px;padding:0 4px;border-radius:10px;background:color-mix(in srgb,var(--bg) 88%,transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid var(--nb);box-shadow:0 4px 16px rgba(0,0,0,.22);color:var(--ink);font:650 12px var(--f-body,system-ui);user-select:none;-webkit-user-select:none}.ni-b[hidden]{display:none}.ni-b span{min-width:0;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 6px 0 2px}.ni-b .g{cursor:grab;touch-action:none;color:var(--muted)}.ni-b button{display:grid;place-items:center;width:27px;height:27px;flex:none;border:0;border-radius:7px;background:none;color:inherit;cursor:pointer;padding:0}.ni-b button:hover{background:color-mix(in srgb,var(--ink) 12%,transparent)}.ni-b button.on{color:var(--acc)}.ni-b svg{width:16px;height:16px}.ni-b i{width:1px;height:16px;background:var(--nb);margin:0 3px;flex:none}" +
      ".ni-c{position:fixed;z-index:43;width:13px;height:13px;border-radius:50%;background:var(--bg);border:2.5px solid var(--acc);box-shadow:0 1px 4px rgba(0,0,0,.35);touch-action:none}.ni-c[hidden]{display:none}.ni-c.nw,.ni-c.se{cursor:nwse-resize}.ni-c.ne,.ni-c.sw{cursor:nesw-resize}.ni-c.n,.ni-c.s{width:26px;height:9px;border-radius:9px;cursor:ns-resize}.ni-c.e,.ni-c.w{width:9px;height:26px;border-radius:9px;cursor:ew-resize}" +
      ".ni-g{position:fixed;z-index:130;pointer-events:none;opacity:.72;border-radius:10px;box-shadow:0 14px 40px rgba(0,0,0,.4);max-width:220px;max-height:180px;object-fit:cover}.ni-d{position:fixed;z-index:46;pointer-events:none;background:var(--acc);border-radius:3px}.ni-d[hidden]{display:none}.ni-d.area{background:color-mix(in srgb,var(--acc) 22%,transparent);border:2px dashed var(--acc);border-radius:10px}.ed .ni-out{opacity:.35}body.ni-move,body.ni-move *{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}" +
      ".ni-crop{position:fixed;inset:0;z-index:140;background:rgba(0,0,0,.72);display:grid;grid-template-rows:1fr auto;touch-action:none}.ni-st{position:relative;min-height:0}.ni-st>img{position:absolute;user-select:none;-webkit-user-drag:none}.ni-w{position:absolute;box-shadow:0 0 0 9999px rgba(0,0,0,.6);outline:2px solid #fff;cursor:move}.ni-w::before,.ni-w::after{content:\"\";position:absolute;pointer-events:none}.ni-w::before{left:33.33%;right:33.33%;top:0;bottom:0;border:solid rgba(255,255,255,.5);border-width:0 1px}.ni-w::after{top:33.33%;bottom:33.33%;left:0;right:0;border:solid rgba(255,255,255,.5);border-width:1px 0}" +
      ".ni-w b{position:absolute;width:30px;height:30px;z-index:1}.ni-w b::after{content:\"\";position:absolute;inset:8px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.5)}.ni-w .n,.ni-w .s{left:calc(50% - 15px);cursor:ns-resize}.ni-w .e,.ni-w .w{top:calc(50% - 15px);cursor:ew-resize}.ni-w .n,.ni-w .nw,.ni-w .ne{top:-15px}.ni-w .s,.ni-w .sw,.ni-w .se{bottom:-15px}.ni-w .w,.ni-w .nw,.ni-w .sw{left:-15px}.ni-w .e,.ni-w .ne,.ni-w .se{right:-15px}.ni-w .nw,.ni-w .se{cursor:nwse-resize}.ni-w .ne,.ni-w .sw{cursor:nesw-resize}.ni-w .n::after,.ni-w .s::after{inset:12px 4px;border-radius:4px}.ni-w .e::after,.ni-w .w::after{inset:4px 12px;border-radius:4px}" +
      ".ni-bar{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;padding:12px 14px calc(env(safe-area-inset-bottom,0px) + 16px);position:relative;z-index:2}.ni-bar>div{display:flex;gap:4px;align-items:center;padding:5px;border-radius:14px;background:var(--bg);color:var(--ink);box-shadow:0 8px 30px rgba(0,0,0,.4);flex-wrap:wrap}.ni-bar button{height:34px;padding:0 12px;border:0;border-radius:9px;background:none;color:inherit;font:650 13px var(--f-body,system-ui);cursor:pointer}.ni-bar button:hover{background:var(--surface-2)}.ni-bar button[aria-pressed=true]{background:color-mix(in srgb,var(--acc) 18%,transparent);color:var(--acc)}.ni-bar .pri{background:var(--acc)!important;color:var(--on-acc,#fff)}.ni-bar i{width:1px;height:20px;background:var(--nb);margin:0 4px}";
    document.head.appendChild(s);
  }
  function attach(A: NoteImageAttachArgs) {
    css(); var sel: HTMLElement = null!, hov: EventTarget = null!, bar = document.createElement("div"), corners: Record<string, HTMLDivElement> = {}, line = document.createElement("div"), busy = false, raf = 0;
    bar.className = "ni-b"; bar.hidden = true; line.className = "ni-d"; line.hidden = true; document.body.append(bar, line);
    ["nw", "ne", "sw", "se", "n", "s", "e", "w"].forEach(function (k) { var c = document.createElement("div"); c.className = "ni-c " + k; c.hidden = true; document.body.appendChild(c); corners[k] = c; c.addEventListener("pointerdown", function (e) { size(e, k); }); });
    var imgOf = function (u: HTMLElement) { return u.tagName === "IMG" ? u : u.querySelector("img"); }, unit = function (im: any) { return im.closest(".emb") || im; }, row = function (u: HTMLElement) { return u.parentNode && (u.parentNode as HTMLElement).classList && (u.parentNode as HTMLElement).classList.contains("pics") ? u.parentNode : null; };
    /* the block that moves with it: a row member is itself; a picture alone in its paragraph is the paragraph */
    var hollow = function (p: HTMLElement) { return !p.textContent.replace(/[\u200b\s]/g, "") && !p.querySelector("img,.emb,.math,table,hr"); };
    var valid = function (im: HTMLElement) { return im && im.isConnected && A.ed().contains(im) && !im.closest(".ai-sug,.math,.dg,.emb[data-kind=board]"); };

    /* rows: each picture as wide as its shape asks for, so they all come out the same height */
    function layRow(r: HTMLElement) { ([] as HTMLElement[]).forEach.call(r.children, function (u) { var im = imgOf(u) as HTMLImageElement; if (!im) return; var set = function () { var ra = +u.getAttribute("data-ra")!; if (im.naturalWidth) u.style.setProperty("--ar", (ra ? 100 / ra : im.naturalWidth / im.naturalHeight).toFixed(3)); }; if (im.complete) set(); else im.addEventListener("load", set, { once: true }); }); r.contentEditable = "false"; r.style.width = r.hasAttribute("data-pw") ? r.getAttribute("data-pw") + "%" : ""; if (r.hasAttribute("data-pw")) { r.style.marginLeft = r.style.marginRight = "auto"; } }
    function refresh() { ([] as HTMLElement[]).forEach.call(A.ed().querySelectorAll(".pics"), function (r) { if (r.children.length < 2) return dissolve(r); layRow(r); }); place(); }
    function wrapUp(u: HTMLElement) { if (u.classList.contains("emb")) return u; var p = document.createElement("p"); p.appendChild(u); return p; }
    function plain(u: HTMLElement) { u.removeAttribute("data-wrap"); u.removeAttribute("data-al"); u.style.removeProperty("--ar"); }
    function dissolve(r: ParentNode) { var u = r.firstElementChild as HTMLElement; if (!u) return (r as HTMLElement).remove(); u.style.removeProperty("--ar"); if (u.tagName === "IMG") { u.setAttribute("data-w", "l"); } if (!u.getAttribute("style")) u.removeAttribute("style"); (r as HTMLElement).replaceWith(wrapUp(u)); }
    function takeOut(u: HTMLElement) { var p = u.parentNode, r = row(u); u.remove(); if (r) { if (r.children.length < 2) dissolve(r); } else if (p && p !== A.ed()) A.lists.sweep(p); }

    /* ---------- the bar and corners ---------- */
    function pick(im: HTMLElement) { if (sel && sel !== im) { sel.classList.remove("sel"); var o = sel.closest(".emb"); if (o) o.classList.remove("picked"); if (!sel.className) sel.removeAttribute("class"); } sel = im || null; if (im) { im.classList.add("sel"); var e = im.closest(".emb"); if (e) e.classList.add("picked"); } paint(); if (A.onPick) A.onPick(sel); }
    var shown: HTMLElement = null!;
    function paint() {
      var im = valid(sel) ? sel : valid(hov as HTMLElement) ? hov : null; if (!im || A.locked()) { shown = null!; bar.hidden = true; Object.keys(corners).forEach(function (k) { corners[k].hidden = true; }); return; }
      var u = unit(im as HTMLElement), r = row(u), w = u.getAttribute("data-wrap"), al = A.align(im), file = u !== im, li = A.lists.item(r || u) ? (A.lists.own(r || u) ? 2 : 1) : 0, key = [file ? u.getAttribute("data-file") : "", li, w, al, !!r, u.hasAttribute("data-ra"), u.hasAttribute("data-fx")].join("|");
      if (shown !== im || bar._k !== key) {
        shown = im as HTMLElement; bar._k = key; var B = function (k: string, ic: string, tip: string, on?: boolean) { return '<button type="button" data-i="' + k + '" data-tip="' + tip + '" aria-label="' + tip + '"' + (on ? ' class="on"' : "") + ">" + svg(ic) + "</button>"; };
        bar.innerHTML = '<button type="button" class="g" data-tip="Drag to move" aria-label="Move">' + svg("grip") + "</button>" + (file ? "<span>" + A.esc(u.getAttribute("data-name") || "Picture") + "</span>" : "") + (r ? B("alone", "ac", "Out of the row") : B("left", "wl", "Text on the right", w === "left") + B("al", al === "left" ? "al" : al === "right" ? "ar" : "ac", "On its own line: move left, middle or right", !w) + B("right", "wr", "Text on the left", w === "right")) + (li ? "<i></i>" + B("out", "less", "Out of the bullet") + B("dot", "dot", li > 1 ? "Remove the bullet" : "Give it a bullet", li > 1) : "") + "<i></i>" + (u.hasAttribute("data-ra") ? B("shape", "fit", "Back to its own shape") : "") + B("fx", "fx", "Edit picture") + B("crop", "crop", "Crop (double-click)") + (file ? B("open", "open", "Open full size") : "") + B("dl", "dl", "Download") + B("del", "trash", "Remove");
      }
      place();
    }
    function place() {
      if (!shown || !valid(shown)) { if (shown) paint(); return; } var r = shown.getBoundingClientRect(), s = A.scroller.getBoundingClientRect(), off = r.bottom < s.top + 20 || r.top > s.bottom - 10 || r.width < 5; bar.hidden = off || busy; 
      if (!bar.hidden) { var bw = bar.offsetWidth, bh = 34, inside = r.width > bw + 16 && r.height > 90; bar.style.left = Math.max(s.left + 6, Math.min(s.right - bw - 6, inside ? r.right - bw - 8 : r.left + r.width / 2 - bw / 2)) + "px"; bar.style.top = Math.max(s.top + 6, Math.min(s.bottom - bh - 6, inside ? r.top + 8 : r.top - bh - 6)) + "px"; }
      Object.keys(corners).forEach(function (k) { var c = corners[k], edge = k.length === 1, x = /w/.test(k) ? r.left : /e/.test(k) ? r.right : r.left + r.width / 2, y = /n/.test(k) ? r.top : /s/.test(k) ? r.bottom : r.top + r.height / 2; c.hidden = off || shown !== sel || y < s.top || y > s.bottom || edge && (!!row(unit(shown)) || (k === "n" || k === "s" ? r.width : r.height) < 70); if (c.hidden) return; c.style.left = x - c.offsetWidth / 2 + "px"; c.style.top = y - c.offsetHeight / 2 + "px"; });
    }
    var soon = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; place(); }); };
    addEventListener("scroll", soon, true); addEventListener("resize", soon); if (window.ResizeObserver) new ResizeObserver(soon).observe(A.paper);
    A.scroller.addEventListener("pointermove", function (e) { if (busy || e.pointerType === "touch") return; var im = (e.target as HTMLElement).tagName === "IMG" ? e.target : null; if (im && !valid(im as HTMLElement)) im = null; if (im !== hov) { hov = im!; paint(); } });
    document.addEventListener("pointermove", function (e) { if (hov && !busy && !bar.contains(e.target as Node) && e.target !== hov && !A.scroller.contains(e.target as Node)) { hov = null!; paint(); } });
    bar.addEventListener("mousedown", function (e) { e.preventDefault(); });
    bar.addEventListener("click", function (e) {
      var b = (e.target as HTMLElement).closest("[data-i]"), im = shown; if (!b || !im) return; var k = b.dataset.i, u = unit(im);
      if (k === "crop") return crop(im); if (k === "fx") return edit(im); if (k === "shape") return shape(im); if (k === "open") return A.open(u.getAttribute("data-file")); if (k === "dl") return save(im as HTMLInputElement); if (k === "del") return remove(im);
      if (k === "out" || k === "dot") { var th = row(u) || u; A.change(function () { if (k === "out") A.lists.out(th); else if (A.lists.own(th)) A.lists.undot(th); else A.lists.dot(th); }); bar._k = ""; pick(im); return refresh(); }
      A.change(function () { if (k === "alone") { var r = row(u), p; takeOut(u); plain(u); if (u.tagName === "IMG") u.setAttribute("data-w", "l"); p = wrapUp(u); var ref = r!.isConnected ? r : A.ed().lastElementChild; ref.after(p); } if (k === "left" || k === "right") A.wrap(im, u.getAttribute("data-wrap") === k ? "" : k); if (k === "al") { if (u.hasAttribute("data-wrap")) A.setAlign(im, "center"); else { var o = ["left", "center", "right"]; A.setAlign(im, o[(o.indexOf(A.align(im)) + 1) % 3]); } } }); pick(im); refresh();
    });
    function remove(im: { src: any } | EventTarget) { im = im || sel; if (!im) return; A.change(function () { takeOut(unit(im)); }); sel = hov = null!; paint(); refresh(); }
    /* what is downloaded is what you see: stretched and filtered the same way */
    /* as it looks in the note, with its filter and shape */
    function drawn(im: any, own?: boolean) { var u = unit(im), css = NoteClean.fxCss(u.getAttribute("data-fx")), ra = own ? 0 : +u.getAttribute("data-ra"), c = document.createElement("canvas"), g = c.getContext("2d"); c.width = im.naturalWidth; c.height = ra ? Math.round(c.width * ra / 100) : im.naturalHeight; if (css) g!.filter = css; g!.drawImage(im as CanvasImageSource, 0, 0, c.width, c.height); return new Promise(function (ok, no) { c.toBlob(function (x) { if (x) ok(x); else no(new Error("")); }, "image/png"); }); }
    /* the picked picture to the clipboard, as a real picture: here, or in any other app */
    function copy(im: { src: any } | EventTarget, cut: boolean) {
      im = im || sel; if (!im) return; var p; try { p = navigator.clipboard.write([new ClipboardItem({ "image/png": drawn(im) as (string | Blob | PromiseLike<string | Blob>) })]); } catch (e) { p = Promise.reject(e); }
      p.then(function () { if (cut) remove(im); else A.toast("Picture copied"); }, function () { A.toast("This picture can\u2019t be copied. Try downloading it instead."); });
    }
    ["copy", "cut"].forEach(function (t) { document.addEventListener(t, function (e) {
      if (!sel || !valid(sel) || e.defaultPrevented || document.querySelector("dialog[open],.ni-crop") || ((e.target as HTMLElement).closest && (e.target as HTMLElement).closest("input,textarea,hub-select"))) return; var s = getSelection(); if (s && String(s).trim()) return;
      e.preventDefault(); copy(sel, t === "cut" && !A.locked());
    }); });
    /* the file behind a picture. One written in the note itself, or already loaded, is read here: shared pages let nothing but the server be fetched */
    function bytes(im: HTMLImageElement | null) {
      var m = /^data:([^;,]*)(;base64)?,(.*)$/i.exec(im!.src); if (m) { try { var t = m[2] ? atob(decodeURIComponent(m[3])) : unescape(m[3]), d = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) d[i] = t.charCodeAt(i); return Promise.resolve(new Blob([d], { type: m[1] || "image/png" })); } catch (e) { return Promise.reject(e); } }
      return fetch(im!.src).then(function (r) { return r.blob(); }).catch(function () { return new Promise(function (ok, no) { var c = document.createElement("canvas"); c.width = im!.naturalWidth; c.height = im!.naturalHeight; c.getContext("2d")!.drawImage(im as CanvasImageSource, 0, 0); c.toBlob(function (b) { if (b) ok(b); else no(); }, "image/png"); }); });
    }
    function save(im: HTMLInputElement) { var u = unit(im), css = NoteClean.fxCss(u.getAttribute("data-fx")), ra = +u.getAttribute("data-ra"); bytes(im as unknown as HTMLImageElement).then(function (b) { return !css && !ra ? b : drawn(im).catch(function () { return b; }); }).then(function (b: any) { var a = document.createElement("a"); a.href = URL.createObjectURL(b as Blob | MediaSource); var ext = (b.type.split("/")[1] || "png").replace("jpeg", "jpg").replace(/\+.*/, ""); a.download = (u.getAttribute("data-name") || "picture").replace(/\.[a-z0-9]{2,5}$/i, "") + "." + ext; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5e3); }, function () { window.open(im.src, "_blank", "noopener"); }); }
    /* back to the picture's own shape */
    function shape(im: HTMLElement) { A.change(function () { var u = unit(im); u.removeAttribute("data-ra"); NoteClean.look(im, u); }); pick(im); refresh(); }
    /* the photo editor (src/frontend/features/files/photo.ts): light and colour, filters, crop and straighten, drawing on it.
       It works on the picture as it is now; the one from before stays, for "Back to the original" */
    function edit(im: HTMLElement) {
      if (busy) return; var u = unit(im), fx = u.hasAttribute("data-fx"), had = (u.getAttribute("data-crop") || "").split(",").map(Number), cut = had.length === 4 && had[2] * had[3] < 0.99 && !fx, oid = u.getAttribute("data-orig") || (u !== im ? u.getAttribute("data-file") : "");
      if (!document.querySelector('link[href*="features/files/files.css"]')) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/features/files/files.css"; document.head.appendChild(l); }
      busy = true; bar.hidden = true; Promise.all([import("/features/files/photo.js"), (oid ? A.blob(oid) : Promise.resolve(null)).then(function (b: any) { return b || null; }, function () { return null; })]).then(function (R) {
        var whole = R[1]; if (!whole) oid = ""; var now = fx ? drawn(im, true) : cut && whole ? Promise.resolve(whole) : bytes(im as HTMLImageElement);
        return now.then(function (b) { return R[0].editPhoto(b, { wide: u === im ? 1600 : 4096, state: (cut && whole ? { crop: had } : null)! }).then(function (q: any) { busy = false; if (!q) return paint(); return A.cropped(im, u, { canvas: q.canvas, blob: whole || b, orig: oid, crop: "0,0,1,1", whole: false, plain: true }).then(function (n: any) { refresh(); pick(n || im); }); }); });
      }).catch(function () { busy = false; paint(); A.toast("This picture can\u2019t be edited here."); });
    }
    /* the picture as it was before any crop or edit */
    function original(im: { src: string | URL | undefined } | EventTarget | null) { var u = unit(im), oid = u.getAttribute("data-orig"); if (oid) A.blob(oid).then(function (b: Blob | MediaSource) { if (!b) return A.toast("The original isn\u2019t on this device."); return A.cropped(im, u, { blob: b, orig: oid, whole: true, plain: true }).then(function (n: any) { refresh(); pick(n || im); }); }); }
    /* how wide the place it stands in is: a column is only as wide as the column */
    function room(u: HTMLElement, r: HTMLElement) { var h = (r || u).parentNode as HTMLElement, c = h.closest && h.closest(".cols"), li = h.closest && h.closest("li,td,th,.callout,blockquote"); if (c && !(li && c.contains(li))) { var n = getComputedStyle(c), k = parseInt(n.columnCount, 10) || 1; return (c.getBoundingClientRect().width - (k - 1) * (parseFloat(n.columnGap) || 0)) / k; } return h.getBoundingClientRect().width; }
    /* corners keep the shape and the opposite side stays put (Shift: any shape); the sides stretch or squash it; a row resizes as one */
    function size(e: PointerEvent, k: string) {
      var im = sel as HTMLImageElement; if (!im || e.button) return; e.preventDefault(); e.stopPropagation(); var u = unit(im), r = row(u) as HTMLElement, box = (r || im).getBoundingClientRect(), full = Math.max(80, room(u, r)), x0 = e.clientX, y0 = e.clientY, tall = /^[ns]$/.test(k), side = k.length === 1, was = A.before(), c = corners[k], mid = !r && !u.hasAttribute("data-wrap") && A.align(im) === "center" || !!r; c.setPointerCapture(e.pointerId); busy = true; bar.hidden = true;
      var stretch = function (w: number, h: number) { var ra = Math.max(5, Math.min(2500, h / w * 100)), own = im.naturalHeight / im.naturalWidth * 100; if (Math.abs(ra / own - 1) < 0.025) u.removeAttribute("data-ra"); else u.setAttribute("data-ra", String(+ra.toFixed(1))); NoteClean.look(im, u); };
      var mv = function (ev: PointerEvent) { var d = (ev.clientX - x0) * (/w/.test(k) ? -1 : 1) * (mid ? 2 : 1), dy = (ev.clientY - y0) * (/n/.test(k) ? -1 : 1); if (tall && !r) { stretch(box.width, Math.max(20, box.height + dy)); busy = false; place(); busy = true; bar.hidden = true; return; } var pw = Math.max(8, Math.min(100, Math.round((box.width + d) / full * 100))); if (Math.abs(pw - 100) < 3) pw = 100; if (r) { if (pw >= 100) r.removeAttribute("data-pw"); else r.setAttribute("data-pw", Math.max(20, pw)); layRow(r); } else { A.width(im, pw); if (side) stretch(pw / 100 * full, box.height); else if (ev.shiftKey) stretch(pw / 100 * full, Math.max(20, box.height + dy)); } busy = false; place(); busy = true; bar.hidden = true; };
      var up = function () { c.removeEventListener("pointermove", mv); c.removeEventListener("pointerup", up); c.removeEventListener("pointercancel", up); busy = false; A.done(was); paint(); }; c.addEventListener("pointermove", mv); c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    }

    /* ---------- drag to move ---------- */
    function start(e: PointerEvent, im: HTMLInputElement) {
      if (e.button || A.locked()) return; var x0 = e.clientX, y0 = e.clientY, on = false, ghost: HTMLImageElement = null!, spot: SpotState = null!, u = unit(im), t: NodeJS.Timeout | number = 0, sp = 0;
      var go = function () { on = true; busy = true; bar.hidden = true; pick(im as HTMLElement); bar.hidden = true; Object.keys(corners).forEach(function (k) { corners[k].hidden = true; }); ghost = new Image(); ghost.src = im.src; ghost.className = "ni-g"; document.body.appendChild(ghost); u.classList.add("ni-out"); document.body.classList.add("ni-move"); };
      var mv = function (ev: PointerEvent) { if (!on) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return; go(); } ev.preventDefault(); ghost.style.left = ev.clientX + 14 + "px"; ghost.style.top = ev.clientY + 14 + "px"; spot = find(ev.clientX, ev.clientY, u)!; show(spot); var s = A.scroller.getBoundingClientRect(); sp = ev.clientY < s.top + 50 ? -12 : ev.clientY > s.bottom - 50 ? 12 : 0; if (sp && !t) t = setInterval(function () { if (sp) A.scroller.scrollTop += sp; }, 16); };
      var end = function (ev?: PointerEvent) { document.removeEventListener("pointermove", mv, true); document.removeEventListener("pointerup", end, true); document.removeEventListener("pointercancel", end, true); document.removeEventListener("keydown", esc, true); clearInterval(t); if (!on) return; busy = false; ghost.remove(); line.hidden = true; u.classList.remove("ni-out"); if (!u.className) u.removeAttribute("class"); document.body.classList.remove("ni-move"); if (ev && ev.type === "pointerup" && spot) A.change(function () { drop(u, spot); }); refresh(); pick(im as HTMLElement); addEventListener("click", function f(c) { c.stopPropagation(); c.preventDefault(); removeEventListener("click", f, true); }, true); setTimeout(function () { }, 0); };
      var esc = function (k: KeyboardEvent) { if (k.key === "Escape") { spot = null!; end(); k.preventDefault(); k.stopPropagation(); } };
      document.addEventListener("pointermove", mv, true); document.addEventListener("pointerup", end, true); document.addEventListener("pointercancel", end, true); document.addEventListener("keydown", esc, true);
    }
    A.scroller.addEventListener("dragstart", function (e) { if ((e.target as HTMLElement).tagName === "IMG" && valid(e.target as HTMLElement)) { e.preventDefault(); e.stopPropagation(); } }, true); /* our own dragging instead of the browser's */
    A.scroller.addEventListener("pointerdown", function (e) { if ((e.target as HTMLElement).tagName === "IMG" && valid(e.target as HTMLElement) && e.pointerType !== "touch") start(e, e.target as HTMLInputElement); }, true);
    bar.addEventListener("pointerdown", function (e) { if ((e.target as HTMLElement).closest(".g") && shown) { e.preventDefault(); start(e, shown as HTMLInputElement); } });
    /* where a picture would land: { how, at, r } */
    function find(x: number, y: number, me: Node | null) {
      var ed = A.ed(), t = document.elementFromPoint(x, y); if (!t) return null; var E = ed.getBoundingClientRect(), im = t.tagName === "IMG" && valid(t as HTMLElement) ? t : t.closest && t.closest(".emb-img") && t.closest(".emb-img")!.querySelector("img");
      if (im && im.tagName === "IMG" && ed.contains(im)) { var v = unit(im as HTMLElement); if (v === me) return null; var r = im.getBoundingClientRect(), side = x < r.left + r.width / 2 ? "before" : "after", rw = row(v); if (rw && rw.children.length >= 4 && row(me as HTMLElement) !== rw) return null; return { how: "beside", at: v, side: side, r: side === "before" ? [r.left - 8, r.top, 4, r.height] : [r.right + 4, r.top, 4, r.height] }; }
      if (!ed.contains(t)) { if (x < E.left - 60 || x > E.right + 60) return null; }
      var b = null, li = t.closest && t.closest("li"); if (li && ed.contains(li) && !li.closest(".callout,td,th")) { var L = li.getBoundingClientRect(); if (x > L.left + L.width * 0.2 && x < L.left + L.width * 0.8) { var sub = li.querySelector("ul,ol"), yb = sub ? sub.getBoundingClientRect().top : L.bottom; if (!li.contains(me) || li.children.length > 1 || li.textContent.trim()) return { how: "li", at: li, r: [L.left, yb - 2, L.width, 4] }; } }
      for (var n = t; n && n !== ed && n.parentNode; n = n.parentNode as Element) if (n.parentNode === ed || ((n.parentNode as HTMLElement).classList && (n.parentNode as HTMLElement).classList.contains("cols"))) { b = n; break; }
      if (!b) { b = ([] as HTMLElement[]).filter.call(ed.children, function (k) { return k.getBoundingClientRect().top < y; }).pop() || ed.firstElementChild; } if (!b) return null; var R = null, off = function (q: any) { return Math.max(0, q.left - x, x - q.right) * 3 + Math.max(0, q.top - y, y - q.bottom); };
      if (b.classList.contains("cols")) { var bd = 1e9; ([] as HTMLElement[]).forEach.call(b.children, function (c) { ([] as HTMLElement[]).forEach.call(c.getClientRects(), function (q) { var z = off(q); if (z < bd) { bd = z; R = q; b = c; } }); }); if (!R) return null; } else { var qs = ([] as HTMLElement[]).slice.call(b.getClientRects()); R = qs.length > 1 ? qs.sort(function (p, q) { return off(p) - off(q); })[0] : b.getBoundingClientRect(); }
      if (/^(P|UL|OL|H1|H2|H3|BLOCKQUOTE)$/.test(b.tagName) && b.textContent.trim().length > 40 && !b.contains(me) && !b.parentNode.classList.contains("cols")) { if (x < E.left + E.width * 0.2) return { how: "left", at: b, r: [E.left, R.top, E.width * 0.4, Math.max(60, Math.min(R.height, 200))], area: 1 }; if (x > E.right - E.width * 0.2) return { how: "right", at: b, r: [E.right - E.width * 0.4, R.top, E.width * 0.4, Math.max(60, Math.min(R.height, 200))], area: 1 }; }
      var up = y < R.top + R.height / 2; return { how: up ? "above" : "below", at: b, r: [R.left, (up ? R.top : R.bottom) - 2, R.width, 4] };
    }
    function show(s: SpotState) { line.hidden = !s; if (!s) return; line.className = "ni-d" + (s.area ? " area" : ""); line.style.cssText = "left:" + s.r[0] + "px;top:" + s.r[1] + "px;width:" + s.r[2] + "px;height:" + s.r[3] + "px"; }
    function drop(u: HTMLElement, s: SpotState) {
      var im = imgOf(u), at = s.at; if (at === u || (u.parentNode === at && s.how !== "li" && s.how !== "beside" && hollow2(at, u))) return;
      if (s.how === "beside") { var r: ParentNode | null = row(at) as HTMLElement; if (r && row(u) === r) { if (s.side === "before") at.before(u); else at.after(u); return; } takeOut(u); r = row(at); if (!r) { r = document.createElement("div"); (r as HTMLElement).className = "pics"; var h = at.parentNode as HTMLElement; if (at.tagName === "IMG" && h !== A.ed() && h.tagName === "P" && ([] as ChildNode[]).every.call(h.childNodes, function (n) { return n === at || !n.textContent!.replace(/[\u200b\s]/g, "") && n.nodeName !== "IMG"; })) h.replaceWith(r); else at.before(r); r.appendChild(at); plain(at); bare(at); } plain(u); bare(u); if (s.side === "before") at.before(u); else at.after(u); return; }
      var mark = document.createComment(""); if (s.how === "above") at.before(mark); else if (s.how === "below") at.after(mark); /* the list it leaves may go with it */
      takeOut(u); plain(u); if (!at.isConnected) at = A.ed().lastElementChild; if (u.tagName === "IMG" && !u.hasAttribute("data-pw") && !u.hasAttribute("data-w")) u.setAttribute("data-w", "l");
      if (s.how === "li") { var sub = at.querySelector(":scope>ul,:scope>ol"); if (sub) sub.before(u); else at.appendChild(u); return; }
      if (s.how === "left" || s.how === "right") { at.before(wrapUp(u)); A.wrap(im, s.how); return; }
      mark.replaceWith(wrapUp(u));
    }
    function hollow2(p: HTMLElement, u: HTMLElement) { return p.children.length === 1 && p.firstElementChild === u && !p.textContent.trim(); }
    function bare(u: HTMLElement) { ["data-pw", "data-w", "data-al"].forEach(function (a) { u.removeAttribute(a); }); if (u.tagName === "IMG") u.style.width = ""; else { u.style.removeProperty("--pw"); var w = u.querySelector(".ei-wrap"); if (w) w.style.width = ""; } if (!u.getAttribute("style")) u.removeAttribute("style"); }

    /* ---------- crop ---------- */
    A.scroller.addEventListener("dblclick", function (e) { if ((e.target as HTMLElement).tagName === "IMG" && valid(e.target as HTMLElement) && !A.locked()) { e.preventDefault(); e.stopPropagation(); crop(e.target); } }, true);
    function crop(im: EventTarget | null) {
      var u = unit(im), oid = u.getAttribute("data-orig") || (u !== im ? u.getAttribute("data-file") : ""), had = (u.getAttribute("data-crop") || "").split(",").map(Number); if (had.length !== 4) had = [0, 0, 1, 1];
      var edited = u.hasAttribute("data-orig") && had[2] * had[3] > 0.99; (oid && !edited ? A.blob(oid) : Promise.resolve(null)).then(function (b: any) { if (b) return b; if (!edited) oid = ""; had = [0, 0, 1, 1]; return bytes(im as HTMLImageElement); }).then(function (b: Blob | MediaSource) { editor(im, u, b, oid, had, edited); }, function () { A.toast("This picture can't be cropped here."); });
    }
    function editor(im: { src: any } | EventTarget | null, u: EventTarget | null, blob: Blob | MediaSource, oid: string | null, c: number[], edited: number) {
      var url = URL.createObjectURL(blob), o = document.createElement("div"), ar = 0, I: HTMLImageElement, st: ChildNode | null, w: HTMLElement, B: { w: number; h: number; x: number; y: number } = null!, bg; o.className = "ni-crop"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Crop the picture"); o.tabIndex = -1;
      o.innerHTML = '<div class="ni-st"><img alt=""><div class="ni-w">' + ["nw", "n", "ne", "e", "se", "s", "sw", "w"].map(function (k) { return '<b class="' + k + '" data-k="' + k + '"></b>'; }).join("") + '</div></div><div class="ni-bar"><div>' + [["0", "Free"], ["o", "Original"], ["1", "Square"], ["1.3333", "4:3"], ["1.7778", "16:9"], ["0.75", "3:4"]].map(function (x) { return '<button type="button" data-r="' + x[0] + '" aria-pressed="' + (x[0] === "0") + '">' + x[1] + "</button>"; }).join("") + '<i></i><button type="button" data-x="reset">Reset</button><button type="button" data-x="no">Cancel</button><button type="button" class="pri" data-x="ok">Done</button></div></div>';
      document.body.appendChild(o); st = o.firstChild; I = (st as HTMLElement).querySelector("img"); w = (st as HTMLElement).querySelector(".ni-w"); o.focus();
      var paintC = function () { w.style.cssText = "left:" + (B.x + c[0] * B.w) + "px;top:" + (B.y + c[1] * B.h) + "px;width:" + c[2] * B.w + "px;height:" + c[3] * B.h + "px"; };
      var fit = function () { var W = (st as HTMLElement).clientWidth - 60, H = (st as HTMLElement).clientHeight - 60, k = Math.min(W / I.naturalWidth, H / I.naturalHeight, 3); B = (({ w: I.naturalWidth * k, h: I.naturalHeight * k }) as { w: number; h: number; x: number; y: number; }); B.x = ((st as HTMLElement).clientWidth - B.w) / 2; B.y = ((st as HTMLElement).clientHeight - B.h) / 2; I.style.cssText = "left:" + B.x + "px;top:" + B.y + "px;width:" + B.w + "px;height:" + B.h + "px"; paintC(); };
      I.onload = fit; I.onerror = function () { close(); A.toast("This picture can't be cropped here."); }; I.src = url; addEventListener("resize", fit);
      var close = function () { removeEventListener("resize", fit); o.remove(); URL.revokeObjectURL(url); };
      var shape = function () { if (!ar) return; var a = ar * B.h / B.w, cw = c[2], ch = cw / a; if (ch > 1) { ch = 1; cw = a; } if (ch > c[3] && cw * c[3] / ch > 0.05) { ch = c[3]; cw = ch * a; } c = [Math.min(c[0] + (c[2] - cw) / 2, 1 - cw), Math.min(c[1] + (c[3] - ch) / 2, 1 - ch), cw, ch].map(function (v) { return Math.max(0, v); }); paintC(); };
      w.addEventListener("pointerdown", function (e) {
        e.preventDefault(); var k = (e.target as HTMLElement).dataset.k || "", x0 = e.clientX, y0 = e.clientY, s = c.slice(), min = 0.04; w.setPointerCapture(e.pointerId);
        var mv = function (ev: PointerEvent) { var dx = (ev.clientX - x0) / B.w, dy = (ev.clientY - y0) / B.h, l = s[0], t = s[1], r = s[0] + s[2], b = s[1] + s[3]; if (!k) { c = [Math.max(0, Math.min(1 - s[2], l + dx)), Math.max(0, Math.min(1 - s[3], t + dy)), s[2], s[3]]; return paintC(); }
          if (/w/.test(k)) l = Math.max(0, Math.min(r - min, l + dx)); if (/e/.test(k)) r = Math.min(1, Math.max(l + min, r + dx)); if (/n/.test(k)) t = Math.max(0, Math.min(b - min, t + dy)); if (/s/.test(k)) b = Math.min(1, Math.max(t + min, b + dy));
          if (ar) { var a = ar * B.h / B.w, cw = r - l, ch = b - t; if (k === "n" || k === "s") cw = ch * a; else ch = cw / a; if (cw > 1) { cw = 1; ch = cw / a; } if (ch > 1) { ch = 1; cw = ch * a; } if (/w/.test(k)) l = r - cw; else r = l + cw; if (/n/.test(k)) t = b - ch; else b = t + ch; if (l < 0) { r -= l; l = 0; } if (t < 0) { b -= t; t = 0; } if (r > 1) { l -= r - 1; r = 1; } if (b > 1) { t -= b - 1; b = 1; } l = Math.max(0, l); t = Math.max(0, t); }
          c = [l, t, r - l, b - t]; paintC(); };
        var up = function () { w.removeEventListener("pointermove", mv); w.removeEventListener("pointerup", up); w.removeEventListener("pointercancel", up); }; w.addEventListener("pointermove", mv); w.addEventListener("pointerup", up); w.addEventListener("pointercancel", up);
      });
      var done = function () {
        var whole = c[2] > 0.995 && c[3] > 0.995; if (whole) c = [0, 0, 1, 1]; var W = Math.max(1, Math.round(I.naturalWidth * c[2])), H = Math.max(1, Math.round(I.naturalHeight * c[3])), k = Math.min(1, (u === im ? 1600 : 4096) / Math.max(W, H)), cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(W * k)); cv.height = Math.max(1, Math.round(H * k)); cv.getContext("2d")!.drawImage(I, I.naturalWidth * c[0], I.naturalHeight * c[1], W, H, 0, 0, cv.width, cv.height); var cr = c.map(function (v) { return String(+v.toFixed(4)); }).join(","); close(); if (edited) { if (whole) return; cr = "0,0,1,1"; }
        A.cropped(im as HTMLElement, u as HTMLElement, { canvas: cv, blob: blob, orig: oid, crop: cr, whole: whole }).then(function (n: any) { refresh(); pick(n || im); }, function () { A.toast("Your browser wouldn't save that. It may be out of space."); });
      };
      o.addEventListener("click", function (e) { var b = (e.target as HTMLElement).closest("button"); if (!b) return; if (b.dataset.r) { ar = b.dataset.r === "o" ? I.naturalWidth / I.naturalHeight : +b.dataset.r; o.querySelectorAll("[data-r]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); shape(); } if (b.dataset.x === "reset") { c = [0, 0, 1, 1]; ar = 0; o.querySelectorAll("[data-r]").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.r === "0"); }); paintC(); } if (b.dataset.x === "no") close(); if (b.dataset.x === "ok") done(); });
      o.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") { e.preventDefault(); close(); } if (e.key === "Enter") { e.preventDefault(); done(); } });
    }
    return { pick: pick, picked: function () { return valid(sel) ? sel : null; }, paint: paint, place: soon, refresh: refresh, remove: remove, crop: crop, copy: copy, save: save, shape: shape, edit: edit, original: original };
  }
  window.NoteImage = { attach: attach };
})();

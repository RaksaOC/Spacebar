/* Makes a PDF file without the print window. HubPdf.fromPage(doc, o) takes a page laid out in a hidden frame (white paper, W wide) and
   returns a PDF Blob: each sheet is drawn by the browser from the page's own CSS, so fonts, maths and pictures match the note, and the
   words go on top as invisible text, so they can be selected, searched and copied. Links and headings (as bookmarks) work too.
   HubPdf.fromSheets(list, o): sheets that are canvases already, like slides. */

export interface FromPageOptions {
  title: string;
  W?: any;
  H?: number;
  top?: number;
  bottom?: number;
  pw?: number;
  bg?: string;
  onStep?: (i: number, n: number) => void;
  side?: number;
  marks?: (i: number, n: number) => PageMark[];
  over?: (i: number, n: number) => string;
  under?: (i: number) => string;
  sheets?: { w: number; h: number; parts: { sx: number; y: number; w: number; h: number; x: number; top: number }[]; rules: { x: number; top: number; w: number }[] }[];
}
export interface PageMark { s: string; at: "l" | "c" | "r"; top: boolean }
export interface PageSet { n: number; size: (i: number) => { w: number; h: number }; draw: (i: number, scale: number) => Promise<{ canvas: HTMLCanvasElement; words: Out[]; links: Link[] }>; heads: () => { t: string; p: number; y: number }[] }


export interface Out {
  on?: boolean;
  s: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface WState {
  id: () => number;
  obj: (id: number, body: string, stream?: any) => void;
  put: (p: { length: any; size: any; }) => void;
  wide: (ch: string) => number;
  code: (ch: string) => number[];
  fontRes: () => string;
  end: (pages: string[], marks: { t: string; p: number; y: number; }[]) => Blob;
}
export interface Link {
  x: number;
  y: number;
  w: number;
  h: number;
  u: string;
}

(function () {
  "use strict";
  var WEBKIT = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent);
  var pause = function (n: number) { return new Promise(function (ok) { setTimeout(ok, n); }); }, all = function <E extends Element = HTMLElement>(q: string, r?: ParentNode | null) { return ([] as HTMLElement[]).slice.call(r!.querySelectorAll(q)) as unknown as E[]; };
  function dataUrl(u: string) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return new Promise(function (ok, no) { var f = new FileReader(); f.onload = function () { ok(f.result); }; f.onerror = no; f.readAsDataURL(b); }); }); }

  /* ---------- the page as one self-contained picture ---------- */
  async function styles(doc: Document) {
    var out = "", faces: { url: string; css: string }[] = [], have: string[] = [], same = function (s: string) { return String(s || "").replace(/["'\s]/g, "").toLowerCase(); }, span = function (s: string) { return same(s).split(",").map(function (x) { var p = x.replace("u+", "").split("-"); return parseInt(p[0].replace(/\?/g, "0"), 16) + "-" + parseInt((p[1] || p[0]).replace(/\?/g, "f"), 16); }).join(); }; doc.fonts.forEach(function (f) { if (f.status === "loaded") have.push([same(f.family), same(f.weight).replace("normal", "400").replace("bold", "700"), same(f.style), span(f.unicodeRange)].join("|")); });
    for (var i = 0; i < doc.styleSheets.length; i++) {
      var s = doc.styleSheets[i], base = s.href || doc.baseURI, css = "";
      try { css = ([] as CSSRule[]).map.call(s.cssRules, function (r) { return r.cssText; }).join("\n"); } catch (e) { css = await fetch(s.href!).then(function (r) { return r.text(); }).catch(function () { return ""; }); }
      css = css.replace(/@font-face\s*\{[^}]*\}/g, function (m) { var g = function (k: string) { var x = new RegExp(k + "\\s*:\\s*([^;}]+)", "i").exec(m); return x ? x[1].trim() : ""; }, u = /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(m), id = [same(g("font-family")), same(g("font-weight") || "400").replace("normal", "400").replace("bold", "700"), same(g("font-style") || "normal"), span(g("unicode-range") || "U+0-10FFFF")].join("|"); if (u && have.indexOf(id) >= 0) faces.push({ url: new URL(u[1], base).href, css: "@font-face{font-family:" + g("font-family") + ";font-weight:" + (g("font-weight") || "400") + ";font-style:" + (g("font-style") || "normal") + ";" + (g("unicode-range") ? "unicode-range:" + g("unicode-range") + ";" : "") + "src:url(@@)}" }); return ""; }).replace(/@import[^;]+;/g, "");
      out += css + "\n";
    }
    var fs = await Promise.all(faces.map(function (f) { return dataUrl(f.url).then(function (d) { return f.css.replace("@@", d as string); }, function () { return ""; }); })); return fs.join("\n") + out;
  }
  /* The page is measured in the document and drawn from `css`. Both must use the same styles and fonts: a font that couldn't be embedded would
     otherwise be measured but not drawn, so lines get cut and the end of the note goes missing. */
  async function settle(doc: Document, css: string) {
    all("link[rel=stylesheet],style", doc).forEach(function (x) { x.remove(); }); var st = doc.createElement("style"); st.textContent = css; doc.head.appendChild(st);
    await Promise.all(Array.from(doc.fonts).map(function (f) { return f.load().catch(function () {}); })); await doc.fonts.ready; if (window.NoteCols) NoteCols.fit(doc);
  }
  function xmlOf(el: Element) { return new XMLSerializer().serializeToString(el).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, ""); }
  /* code colours are painted by the browser and don't come along: turn them into real colours */
  function inkCode(doc: Document) { var hl = doc.defaultView!.CSS && doc.defaultView!.CSS.highlights; if (!hl) return; var by = new Map(); hl.forEach(function (h, name) { if (!/^hl-/.test(name)) return; h.forEach(function (r) { var t = r.startContainer; if (t !== r.endContainer || t.nodeType !== 3) return; if (!by.has(t)) by.set(t, []); by.get(t).push([r.startOffset, r.endOffset, name]); }); }); by.forEach(function (l, t) { l.sort(function (a: number[], b: number[]) { return b[0] - a[0]; }).forEach(function (x: number[]) { var e = t.splitText(x[0]); e.splitText(x[1] - x[0]); var s = doc.createElement("span"); s.style.color = "var(--" + x[2] + ")"; e.replaceWith(s); s.appendChild(e); }); }); }

  /* ---------- where the sheets end: never through a line, a picture or a table row, and never right under a heading ---------- */
  function many(c: Element) { return (parseInt(c.ownerDocument.defaultView!.getComputedStyle(c).columnCount, 10) || 1) > 1; }
  function breaker(doc: Document, H: number) {
    var win = doc.defaultView!, oy = win.scrollY, atoms: number[][] = [], add = function (r: DOMRect, keep?: any) { if (r.height > 0 && r.width > 0) atoms.push([r.top + oy, r.bottom + oy, keep ? 1 : 0]); }, w = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT), t, blocks = all(".cols", doc.body).filter(many), inside = function (x: Element) { return blocks.some(function (b) { return b.contains(x); }); };
    while ((t = w.nextNode())) { if (!t.nodeValue!.trim() || t.parentElement!.closest(".math,svg,style") || inside(t.parentElement!)) continue; var r = doc.createRange(); r.selectNodeContents(t); var lh = parseFloat(win.getComputedStyle(t.parentElement!).lineHeight) || 1e4; ([] as DOMRect[]).forEach.call(r.getClientRects(), function (x) { var over = Math.max(0, x.height - lh); add(new DOMRect(x.left, x.top + over / 2, x.width, x.height - over)); }); }
    blocks.concat(all("img,.math,.pics,svg,canvas,tr,.fc", doc.body)).forEach(function (x) { add(x.getBoundingClientRect()); }); all("h1,h2,h3", doc.body).forEach(function (x) { if (x.closest("[data-own]")) return; var q = x.getBoundingClientRect(); atoms.push([q.top + oy, q.bottom + oy + 34, 0]); });
    /* a Word file says itself what stays with the paragraph after it ("Keep with next"); a run of them longer than a page is let go, as Word does */
    all("[data-own] [data-next]", doc.body).forEach(function (x) { var p = x.previousElementSibling, n = x.nextElementSibling; if (p && p.hasAttribute("data-next") && !x.hasAttribute("data-break")) return; while (n && n.hasAttribute("data-next") && !n.hasAttribute("data-break")) n = n.nextElementSibling; if (!n || n.hasAttribute("data-break")) return; var a = x.getBoundingClientRect().top + oy, b = n.getBoundingClientRect().top + oy + 12; if (b - a < H * 0.9) atoms.push([a, b, 0]); }); all("pre,.callout,blockquote", doc.body).forEach(function (x) { var q = x.getBoundingClientRect(); if (q.height < H * 0.4) add(q); });
    all("p,li", doc.body).forEach(function (x) { if (inside(x) || x.closest("[data-own]")) return; var r = doc.createRange(), sub = x.querySelector("ul,ol"); r.selectNodeContents(x); if (sub) r.setEndBefore(sub); var s = r.toString().trim(), q = r.getBoundingClientRect(); if (/[:\uff1a]$/.test(s) && s.length < 160) atoms.push([q.top + oy, q.bottom + oy + 34, 0]); else if (s && q.height < 84) add(q); });
    all("[data-own] p", doc.body).forEach(function (x) { var r = doc.createRange(); r.selectNodeContents(x); var L: number[][] = []; ([] as DOMRect[]).forEach.call(r.getClientRects(), function (q) { var l = L[L.length - 1]; if (!q.width || !q.height) return; if (l && q.top + q.height / 2 < l[1]) { l[0] = Math.min(l[0], q.top); l[1] = Math.max(l[1], q.bottom); } else L.push([q.top, q.bottom]); }); var n = L.length; if (n > 1) atoms.push([L[0][0] + oy, L[1][1] + oy, 0], [L[n - 2][0] + oy, L[n - 1][1] + oy, 0]); });
    var breaks = all("[data-break]", doc.body).map(function (x) { return { y: Math.floor(x.getBoundingClientRect().top + oy), col: x.getAttribute("data-break") === "col" }; });
    return { atoms: atoms, breaks: breaks, next: function (y: number, h: number, most: number, fresh?: boolean) { var c = y + h, n = 0, moved = true; while (moved && n++ < 60) { moved = false; for (var i = 0; i < atoms.length; i++) { var a = atoms[i]; if (a[0] < c - 0.5 && a[1] > c + 0.5 && a[1] - a[0] <= most) { if (a[0] > y + 1) { c = a[0]; moved = true; } else if (!fresh) return y; } } } return Math.floor(c); } };
  }
  function cuts(doc: Document, H: number, total: number) {
    var K = breaker(doc, H), out = [0], y = 0, B = K.breaks.map(function (b) { return b.y; }).filter(function (v) { return v > 1 && v < total - 1; }), must = function () { return B.filter(function (v) { return v > y + 1 && v <= y + H + 1; })[0]; }; while (y + H + 5 < total || must() != null) { var stop = must(); if (stop != null) { out.push(stop); y = stop; continue; } var c = K.next(y, H, H, true); out.push(c); y = c; } return out;
  }
  /* ---------- columns that don't fit on their sheet go on in columns on the next one ---------- */
  var WHOLE = "img,.math,svg,canvas,tr,.fc,hr";
  function firstPast(n: Node, limit: number): { n: Node; i: number } | null {
    if (n.nodeType === 3) {
      if (!n.nodeValue!.trim()) return null; var r = n.ownerDocument!.createRange(), over = function (len: number) { r.setStart(n, 0); r.setEnd(n, len); return Array.from(r.getClientRects()).some(function (q) { return q.width > 0 && q.left >= limit; }); }, lo = 0, hi = n.nodeValue!.length; if (!over(hi)) return null;
      while (hi - lo > 1) { var m = (lo + hi) >> 1; if (over(m)) hi = m; else lo = m; } return { n: n, i: lo };
    }
    if (n.nodeType !== 1) return null; if ((n as Element).matches(WHOLE)) return (n as Element).getBoundingClientRect().left >= limit ? { n: n, i: -1 } : null;
    for (var k = n.firstChild; k; k = k.nextSibling) { var x = firstPast(k, limit); if (x) return x; } return null;
  }
  /* takes what comes after the limit out of the block, and gives it back */
  function takeRest(c: HTMLElement, nodes: Node[], limit: number): Node[] {
    var at = null; for (var i = 0; i < nodes.length && !at; i++) at = firstPast(nodes[i], limit); if (!at) return [];
    var doc = c.ownerDocument, r = doc.createRange(), before = doc.createRange(); if (at.i < 0) r.setStartBefore(at.n); else r.setStart(at.n, at.i);
    for (var p = at.i < 0 ? at.n.parentNode! : at.n; p !== c; p = p.parentNode!) { before.setStart(p, 0); before.setEnd(r.startContainer, r.startOffset); var f = before.cloneContents(); if (f.textContent!.trim() || f.querySelector(WHOLE)) break; r.setStartBefore(p); }
    var cut: { li: HTMLElement; n: number }[] = []; for (var q: Node | null = r.startContainer; q && q !== c; q = q.parentNode) if ((q as Element).nodeName === "OL") { var li = Array.from(q.childNodes).filter(function (x) { return x.nodeName === "LI"; }), done = r.startContainer === q ? li.filter(function (x) { return r.comparePoint(x, 0) < 0; }).length : li.findIndex(function (x) { return x.contains(r.startContainer); }); cut.unshift({ li: q as HTMLElement, n: ((q as HTMLOListElement).start || 1) + done }); }
    r.setEndAfter(nodes[nodes.length - 1]); var deep = 0; for (var u: Node | null = r.startContainer; u && u !== c; u = u.parentNode) if (u.nodeType === 1) deep++; var rest = r.extractContents(), e = rest.firstElementChild as HTMLElement | null;
    while (deep-- > 0 && e) { if (e.nodeName === "OL") (e as HTMLOListElement).start = cut.shift()!.n; e.setAttribute("data-cont", ""); e.removeAttribute("data-br"); e = e.firstElementChild as HTMLElement | null; }
    return Array.from(rest.childNodes);
  }
  function splitCols(c: HTMLElement, room: number) {
    var doc = c.ownerDocument, cs = doc.defaultView!.getComputedStyle(c), n = parseInt(cs.columnCount, 10) || 1, gap = parseFloat(cs.columnGap) || 0, kids = Array.from(c.childNodes), parts: Node[][] = [[]];
    kids.forEach(function (x) { if (x.nodeType === 1 && (x as Element).hasAttribute("data-br") && parts[parts.length - 1].length) parts.push([]); parts[parts.length - 1].push(x); });
    c.style.height = room + "px"; c.style.columnFill = "auto"; var box = c.getBoundingClientRect(), step = (box.width + gap) / n, side = parts.length > 1 && parts.length <= n, rest: Node[][] = side ? parts.map(function (p, i) { return takeRest(c, p, box.left + (i + 1) * step - gap / 2); }) : [takeRest(c, kids, box.left + n * step - gap / 2)];
    if (!rest.some(function (x) { return x.length; })) return null;
    var next = c.cloneNode(false) as HTMLElement; next.removeAttribute("data-h"); next.style.height = next.style.columnFill = ""; c.style.marginBottom = next.style.marginTop = "0"; while (rest.length > 1 && !rest[rest.length - 1].length) rest.pop();
    rest.forEach(function (x, i) { var first = x[0] as HTMLElement; if (!first || first.nodeType !== 1) { first = doc.createElement("div"); first.append.apply(first, x.splice(0, 1)); x.unshift(first); } if (side && i) first.setAttribute("data-br", ""); next.append.apply(next, x); }); c.after(next); return next;
  }
  function flow(doc: Document, H: number) {
    var top = function (x: Element) { return x.getBoundingClientRect().top + doc.defaultView!.scrollY; }; all("img", doc.body).forEach(function (x) { if (x.getBoundingClientRect().height > H) x.style.cssText += ";max-height:" + (H - 2) + "px;object-fit:contain"; });
    var todo = all(".cols", doc.body).filter(function (x) { return !x.parentElement!.closest(".cols") && many(x); });
    for (var i = 0; i < todo.length && i < 500; i++) {
      var c = todo[i], y = top(c), h = c.getBoundingClientRect().height, from = 0; cuts(doc, H, Math.ceil(doc.body.getBoundingClientRect().bottom + doc.defaultView!.scrollY)).forEach(function (v) { if (v < y - 1) from = v; });
      var room = Math.floor(from + H - y) - 1; if (h <= room) continue; var tall = all(WHOLE, c).reduce(function (m, x) { return Math.max(m, x.getBoundingClientRect().height); }, 0);
      if (room < 110 || tall > room || (h <= H && room < H * 0.35)) { if (h <= H) continue; var p = c.previousElementSibling, lead = p && /^H[1-3]$/.test(p.nodeName) ? p : c; if (from || y > 1) lead.setAttribute("data-break", ""); room = Math.floor(H - (y - top(lead))) - 1; }
      var next = splitCols(c, room); if (next) todo.splice(i + 1, 0, next);
    }
  }
  function words(doc: Document, root: HTMLElement = doc.body) {
    var oy = doc.defaultView!.scrollY, out: Out[] = [], w = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT), t, put = function (s: string, r: DOMRect, on?: boolean) { if (r && r.width > 0.5 && r.height > 1) out.push({ on: on, s: s, x: r.left, y: r.top + oy, w: r.width, h: r.height }); };
    while ((t = w.nextNode())) { if (t.parentElement!.closest(".math,style")) continue; var re = /\S+/g, m; while ((m = re.exec(t.nodeValue!))) { var r = doc.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); var q = r.getClientRects(); if (q.length === 1) put(m[0], q[0]); else if (q.length) { var last = null, s = "", i, c; for (i = 0; i < m[0].length; i++) { c = doc.createRange(); c.setStart(t, m.index + i); c.setEnd(t, m.index + i + 1); c = c.getBoundingClientRect(); if (last && Math.abs(c.top - last.top) > 2) { put(s, last, true); last = null; s = ""; } s += m[0][i]; last = last ? new DOMRect(last.left, last.top, c.right - last.left, last.height) : c; } if (last) put(s, last); } } }
    all(".math", root).forEach(function (x) { put(x.getAttribute("data-tex") || "", (x.querySelector(".katex") || x).getBoundingClientRect()); }); return out;
  }

  /* ---------- the file ---------- */
  function hex(s: string) { var h = ""; for (var i = 0; i < s.length; i++) h += ("000" + s.charCodeAt(i).toString(16)).slice(-4); return h; }
  function txt(s: string) { return "<FEFF" + hex(s) + ">"; }
  function blobOf(c: HTMLCanvasElement, type: string, q: number) { return new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(b); else no(new Error("memory")); }, type, q); }); }
  /* text and lines stay sharp without loss; a sheet with photos is smaller as a JPEG */
  async function picture(c: HTMLCanvasElement) {
    var j: any = await blobOf(c, "image/jpeg", 0.93), out = { data: j, f: "/DCTDecode" }; if (!window.CompressionStream) return out;
    var d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height, o = new Uint8Array(n * 3); for (var i = 0, k = 0; i < n * 4; i += 4) { o[k++] = d[i]; o[k++] = d[i + 1]; o[k++] = d[i + 2]; }
    var z = await new Response(new Blob([o]).stream().pipeThrough(new CompressionStream("deflate"))).blob(); return z.size < j.size * 1.5 ? { data: z, f: "/FlateDecode" } : out;
  }
  function Writer(title: string) {
    var parts: any = [], pos = 0, offs: number[] = [], n = 4, W: WState = { id: function () { return n++; }, obj: function (id, body, stream) { offs[id] = pos; W.put(((id + " 0 obj\n" + body + "\n") as any)); if (stream != null) { W.put("stream\n" as any); W.put(stream); W.put("\nendstream\n" as any); } W.put("endobj\n" as any); }, put: function (p) { parts.push(p); pos += typeof p === "string" ? (p as HTMLSelectElement).length : p.size; } } as WState;
    /* the invisible letters: a font of empty shapes, each about as wide as the real letter, with a table that says which letter each one is */
    var ruler = document.createElement("canvas").getContext("2d"), wide: Record<string, number> = {}, used: Record<number, number> = {}; ruler!.font = "100px Inter,system-ui,sans-serif"; W.wide = function (ch) { if (wide[ch] == null) { wide[ch] = /[\p{Mn}\p{Cf}]/u.test(ch) ? 0 : Math.max(40, Math.min(1400, Math.round(ruler!.measureText(ch).width / 4) * 40)); used[wide[ch]] = 1; } return wide[ch]; };
    var codes: Record<string, number[]> = {}, fonts: { id: number; list: any[] }[] = []; W.code = function (ch) { if (codes[ch] == null) { if (!fonts.length || fonts[fonts.length - 1].list.length > 250) fonts.push({ id: W.id(), list: [] }); var f = fonts[fonts.length - 1]; codes[ch] = [fonts.length - 1, f.list.length]; f.list.push(ch); } return codes[ch]; };
    W.fontRes = function () { return "/Font << " + fonts.map(function (f, i) { return "/T" + i + " " + f.id + " 0 R"; }).join(" ") + " >>"; };
    W.end = function (pages, marks) {
      var glyph: Record<string, number> = {}, h2 = function (v: number) { return ("0" + v.toString(16)).slice(-2); }; Object.keys(used).forEach(function (w) { glyph[w] = W.id(); W.obj(glyph[w], "<< /Length " + (w.length + 5) + " >>", w + " 0 d0"); });
      fonts.forEach(function (f) { var u = W.id(), cm = "/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /U def /CMapType 2 def 1 begincodespacerange <00> <FF> endcodespacerange\n"; for (var i = 0; i < f.list.length; i += 100) { var s = f.list.slice(i, i + 100); cm += s.length + " beginbfchar\n" + s.map(function (c, k) { return "<" + h2(i + k) + "> <" + hex(c) + ">"; }).join("\n") + "\nendbfchar\n"; } cm += "endcmap end end"; W.obj(u, "<< /Length " + cm.length + " >>", cm); W.obj(f.id, "<< /Type /Font /Subtype /Type3 /FontBBox [0 0 500 1000] /FontMatrix [0.001 0 0 0.001 0 0] /CharProcs << " + Object.keys(used).map(function (w) { return "/g" + w + " " + glyph[w] + " 0 R"; }).join(" ") + " >> /Encoding << /Type /Encoding /Differences [0 " + f.list.map(function (c) { return "/g" + W.wide(c); }).join(" ") + "] >> /FirstChar 0 /LastChar " + (f.list.length - 1) + " /Widths [" + f.list.map(W.wide).join(" ") + "] /Resources << >> /ToUnicode " + u + " 0 R >>"); });
      var first = marks.length ? n : 0, root = 0; if (first) { n += marks.length; root = W.id(); marks.forEach(function (m, i) { (W.obj)(first + i, "<< /Title " + txt(m.t) + " /Parent " + root + " 0 R" + (i ? " /Prev " + (first + i - 1) + " 0 R" : "") + (i < marks.length - 1 ? " /Next " + (first + i + 1) + " 0 R" : "") + " /Dest [" + pages[m.p] + " 0 R /XYZ 0 " + m.y.toFixed(1) + " null] >>"); }); (W.obj)(root, "<< /Type /Outlines /Count " + marks.length + " /First " + first + " 0 R /Last " + (first + marks.length - 1) + " 0 R >>"); }
      (W.obj)(1, "<< /Type /Catalog /Pages 2 0 R" + (root ? " /Outlines " + root + " 0 R" : "") + " >>"); (W.obj)(2, "<< /Type /Pages /Count " + pages.length + " /Kids [" + pages.map(function (p) { return p + " 0 R"; }).join(" ") + "] >>"); (W.obj)(3, "<< /Title " + txt(title || "") + " /Producer (Spacebar) >>");
      var x = "xref\n0 " + n + "\n0000000000 65535 f \n", at = pos; for (var i = 1; i < n; i++) x += ("000000000" + (offs[i] || 0)).slice(-10) + " 00000 n \n"; W.put(((x + "trailer\n<< /Size " + n + " /Root 1 0 R /Info 3 0 R >>\nstartxref\n" + at + "\n%%EOF\n") as any)); return new Blob(parts, { type: "application/pdf" });
    };
    W.put("%PDF-1.5\n%~~~~\n" as any); return W;
  }
  /* one sheet: its picture, the invisible words and the links. All sizes in px on the sheet, k turns them into points */
  async function sheet(W: WState, c: HTMLCanvasElement, pw: number, ph: number, k: number, list: (Out & { y: number; } | Link & { y: number; })[], links: (Out & { y: number; } | Link & { y: number; })[]) {
    var im = await picture(c), I = W.id(), C = W.id(), P = W.id(), s = "q " + pw.toFixed(2) + " 0 0 " + ph.toFixed(2) + " 0 0 cm /I Do Q\n";
    if (list && list.length) { s += "BT 3 Tr\n"; list.forEach(function (w: any) { var size = Math.max(1, w.h * 0.8 * k), str = w.s + (w.on ? "" : " "), run = "", font = -1, y = ph - (w.y + w.h * 0.8) * k; s += "1 0 0 1 " + (w.x * k).toFixed(2) + " " + y.toFixed(2) + " Tm " + Math.max(1, Math.min(2000, w.w * k / (Math.max(40, w.s.split("").reduce(function (n: number, c: string) { return n + W.wide(c); }, 0)) / 1000 * size) * 100)).toFixed(1) + " Tz\n"; for (var i = 0; i < str.length; i++) { var q = W.code(str[i]); W.wide(str[i]); if (q[0] !== font) { if (run) s += "<" + run + "> Tj\n"; run = ""; font = q[0]; s += "/T" + font + " " + size.toFixed(2) + " Tf\n"; } run += ("0" + q[1].toString(16)).slice(-2); } if (run) s += "<" + run + "> Tj\n"; }); s += "ET\n"; }
    var body = new Blob([s]), enc = ""; if (window.CompressionStream) { body = await new Response(body.stream().pipeThrough(new CompressionStream("deflate"))).blob(); enc = " /Filter /FlateDecode"; }
    W.obj(I, "<< /Type /XObject /Subtype /Image /Width " + c.width + " /Height " + c.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter " + im.f + " /Length " + (im.data).size + " >>", im.data); W.obj(C, "<< /Length " + body.size + enc + " >>", body);
    return { id: P, make: function () { (W.obj)(P, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pw.toFixed(2) + " " + ph.toFixed(2) + "] /Resources << /XObject << /I " + I + " 0 R >> " + W.fontRes() + " >> /Contents " + C + " 0 R" + (links && links.length ? " /Annots [" + links.map(function (l: any) { return "<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [" + [l.x * k, ph - (l.y + l.h) * k, (l.x + l.w) * k, ph - l.y * k].map(function (v) { return v.toFixed(1); }).join(" ") + "] /A << /S /URI /URI (" + l.u.replace(/[^\x21-\x7e]/g, encodeURIComponent).replace(/[()\\]/g, "\\$&") + ") >> >>"; }).join(" ") + "]" : "") + " >>"); } };
  }

  /* the lines of a table that goes on over the end of a sheet: along the top of its next part, and under a merged cell that is cut in two */
  interface Edge { x: number; w: number; h: number; color: string; end: boolean }
  function edgesAt(doc: Document, y: number): Edge[] {
    var win = doc.defaultView!, oy = win.scrollY, out: Edge[] = [], add = function (r: DOMRect, w: string, style: string, color: string, end: boolean) { var h = parseFloat(w) || 0; if (h && style !== "none" && style !== "hidden") out.push({ x: r.left, w: r.width, h: h, color: color, end: end }); };
    all<HTMLTableElement>("table", doc.body).forEach(function (t) { var b = t.getBoundingClientRect(); if (b.top + oy > y - 2 || b.bottom + oy < y + 2) return; Array.from(t.rows).forEach(function (row) { Array.from(row.cells).forEach(function (c) { var r = c.getBoundingClientRect(), from = r.top + oy, cs; if (from > y + 1.5 || r.bottom + oy < y + 2) return; cs = win.getComputedStyle(c); add(r, cs.borderTopWidth, cs.borderTopStyle, cs.borderTopColor, false); if (from < y - 2) add(r, cs.borderBottomWidth, cs.borderBottomStyle, cs.borderBottomColor, true); }); }); });
    return out;
  }

  /* o: { title, W, H (the sheet in px), top, bottom, side, bg, marks(i, n): what stands in the margins, onStep(done, of) } */
  async function pages(doc: Document, o: FromPageOptions): Promise<PageSet> {
    var W0 = o.W || 794, H0 = o.H || 1123, top = o.top == null ? 64 : o.top, bot = o.bottom == null ? 60 : o.bottom, side = o.side == null ? 60 : o.side, H = Math.floor(H0 - top - bot); inkCode(doc);
    var css = (await styles(doc)) + "\n[data-cont]{margin-top:0!important;text-indent:0!important}li[data-cont]{list-style:none!important}li[data-cont]::before{content:none!important}.cols *{widows:1;orphans:1;text-wrap:wrap}";
    /* measured as wide as it is drawn: a scrollbar in the frame (Windows) makes the page narrower, so lines would wrap in other places, and cuts and links would be off */
    if (!o.sheets) { doc.body.style.margin = "0"; doc.body.style.width = W0 + "px"; } await settle(doc, css); flow(doc, H);
    var total = Math.ceil(doc.documentElement.scrollHeight), last = all("body *", doc).reduce(function (m, x) { return Math.max(m, x.getBoundingClientRect().bottom); }, 0); total = Math.min(total, Math.ceil(last + 2)) || total;
    var SH = o.sheets, cs = SH ? SH.map(function () { return 0; }) : cuts(doc, H, total), ws = words(doc), body = doc.body.cloneNode(true) as HTMLElement; all("script,link,style", body).forEach(function (x) { x.remove(); });
    await Promise.all(all("img", body).map(function (im) { var u = im.getAttribute("src"); im.removeAttribute("loading"); im.removeAttribute("srcset"); if (!u || /^data:/.test(u)) return null; return dataUrl(new URL(u, doc.baseURI).href).then(function (d) { im.setAttribute("src", d as string | number | boolean); }, function () { im.removeAttribute("src"); }); }));
    var bs = doc.defaultView!.getComputedStyle(doc.body); var pics: { u: string; t: number; b: number }[] = []; if (SH) { var live = all("img", doc.body), oy0 = doc.defaultView!.scrollY; all("img", body).forEach(function (im, j) { var u = im.getAttribute("src"), r = live[j] && live[j].getBoundingClientRect(); if (!u || !r || u.length < 4000) return; im.setAttribute("src", "@@" + pics.length + "@@"); im.style.width = r.width + "px"; im.style.height = r.height + "px"; pics.push({ u: u, t: r.top + oy0, b: r.bottom + oy0 }); }); }
    body.setAttribute("style", (body.getAttribute("style") || "") + ";margin:0;width:" + W0 + "px;background:none;font-size:" + bs.fontSize);
    var xml = xmlOf(body), attrs = ([] as Attr[]).map.call(doc.documentElement.attributes, function (a) { return /^(data-|class)/.test(a.name) ? " " + a.name + '="' + a.value.replace(/[<&"]/g, "") + '"' : ""; }).join("");
    var svg = function (y: number, h: number, x = 0, w = W0) { return '<svg xmlns="http://www.w3.org/2000/svg"' + attrs + ' width="' + w + '" height="' + h + '" viewBox="' + x + " " + y + " " + w + " " + h + '"><style>' + css.replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</style><foreignObject x="0" y="0" width="' + W0 + '" height="' + (total + 40) + '">' + (pics.length ? xml.replace(/@@(\d+)@@/g, function (_, j) { var q = pics[+j]; return q.b > y - 2 && q.t < y + h + 2 ? q.u : "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"; }) : xml) + "</foreignObject></svg>"; };
    var edges = cs.map(function (v, j) { return SH || !j ? [] : edgesAt(doc, v); });
    var N = cs.length, oy = doc.defaultView!.scrollY, links: Link[] = []; all("a[href]", doc.body).forEach(function (a) { if (!/^(https?:|mailto:)/.test((a as HTMLAnchorElement).href)) return; ([] as DOMRect[]).forEach.call(a.getClientRects(), function (r) { links.push({ x: r.left, y: r.top + oy, w: r.width, h: r.height, u: (a as HTMLAnchorElement).href }); }); });
    var heads = all("h1,h2,h3", doc.body).map(function (x) { var t = x.getBoundingClientRect().top + oy, p = 0; if (SH) { var up = 0; SH.forEach(function (s, j) { s.parts.forEach(function (q) { if (t >= q.y - 1 && t < q.y + q.h) { p = j; up = t - q.y + q.top; } }); }); return { t: x.textContent.replace(/\u200b/g, "").trim().slice(0, 120), p: p, y: up - 8 }; } cs.forEach(function (v, j) { if (t >= v - 1) p = j; }); return { t: x.textContent.replace(/\u200b/g, "").trim().slice(0, 120), p: p, y: t - cs[p] + top - 8 }; }).filter(function (m) { return m.t; });
    var load = async function (src: string) { var im = new Image(); await new Promise(function (ok, no) { im.onload = ok; im.onerror = function () { no(new Error("draw")); }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(src); }); if (im.decode) await im.decode().catch(function () {}); return im; };
    return { n: N, size: function (i) { return SH ? { w: SH[i].w, h: SH[i].h } : { w: W0, h: H0 }; }, heads: function () { return heads; }, draw: async function (i, scale) {
      if (SH) {
        var s = SH[i], cv = document.createElement("canvas"), q = cv.getContext("2d", { willReadFrequently: true })!, said: Out[] = [], hot: Link[] = [], ims = await Promise.all(s.parts.map(function (p) { return load(svg(p.y, Math.max(1, p.h), p.sx, p.w)); })), top2 = o.over ? o.over(i, N) : "", back = o.under ? o.under(i) : ""; cv.width = Math.round(s.w * scale); cv.height = Math.round(s.h * scale); 
        var layer = async function (top2: string) { var bx = doc.createElement("div"); bx.setAttribute("style", "position:absolute;left:0;top:0;width:" + s.w + "px;height:" + s.h + "px"); bx.innerHTML = top2; doc.body.appendChild(bx); said = said.concat(words(doc, bx).map(function (r) { return Object.assign({}, r, { y: r.y - oy }); })); var bxml = xmlOf(bx); bx.remove(); return load('<svg xmlns="http://www.w3.org/2000/svg"' + attrs + ' width="' + s.w + '" height="' + s.h + '"><style>' + css.replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</style><foreignObject x="0" y="0" width="' + s.w + '" height="' + s.h + '">' + bxml + "</foreignObject></svg>"); };
        var im0 = back ? await layer(back) : null, im2 = top2 ? await layer(top2) : null;
        var paint = function () { q.fillStyle = o.bg || "#fff"; q.fillRect(0, 0, cv.width, cv.height); if (im0) q.drawImage(im0, 0, 0, s.w * scale, s.h * scale); s.parts.forEach(function (p, j) { q.drawImage(ims[j], p.x * scale, p.top * scale, p.w * scale, Math.max(1, p.h) * scale); }); q.fillStyle = "#000"; s.rules.forEach(function (r) { q.fillRect(r.x * scale, r.top * scale, r.w * scale, Math.max(1, scale)); }); if (im2) q.drawImage(im2, 0, 0, s.w * scale, s.h * scale); }; paint(); if (WEBKIT) { await pause(150); paint(); await pause(100); paint(); }
        s.parts.forEach(function (p) { var has = function (r: Out | Link) { var m = r.y + r.h / 2; return m >= p.y && m < p.y + p.h; }, go = function <T extends Out | Link>(r: T): T { return Object.assign({}, r, { x: r.x - p.sx + p.x, y: r.y - p.y + p.top }); }; said = said.concat(ws.filter(has).map(go)); hot = hot.concat(links.filter(has).map(go)); });
        return { canvas: cv, words: said, links: hot };
      }
      var y = cs[i], h = Math.max(1, (i + 1 < N ? cs[i + 1] : Math.min(total, y + H)) - y), im = new Image(); await new Promise(function (ok, no) { im.onload = ok; im.onerror = function () { no(new Error("draw")); }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(y, h)); }); if (im.decode) await im.decode().catch(function () {});
      var c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true })!, extra: Out[] = [], marks = (o.marks && o.marks(i, N)) || [], draw = function () {
        g.fillStyle = o.bg || "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, top * scale, W0 * scale, h * scale); extra = [];
        edges[i].forEach(function (e) { if (!e.end) { g.fillStyle = e.color; g.fillRect(e.x * scale, top * scale, e.w * scale, Math.max(1, e.h * scale)); } }); (edges[i + 1] || []).forEach(function (e) { if (e.end) { g.fillStyle = e.color; g.fillRect(e.x * scale, (top + h - e.h) * scale, e.w * scale, Math.max(1, e.h * scale)); } });
        g.save(); g.scale(scale, scale); g.font = '12px Inter,"Noto Sans Khmer",system-ui,sans-serif'; g.fillStyle = "#6b7480"; g.textBaseline = "middle";
        marks.forEach(function (m) { if (!m.s) return; var w = Math.min(g.measureText(m.s).width, W0 - side * 2), x = m.at === "l" ? side : m.at === "r" ? W0 - side - w : (W0 - w) / 2, my = m.top ? top / 2 : H0 - bot / 2; g.fillText(m.s, x, my, w + 0.5); extra.push({ s: m.s, x: x, y: my - 8, w: w, h: 16 }); }); g.restore();
      }; c.width = Math.round(W0 * scale); c.height = Math.round(H0 * scale); draw(); if (WEBKIT) { await pause(150); draw(); await pause(100); draw(); }
      var over = o.over && o.over(i, N); if (over) { var box = doc.createElement("div"); box.setAttribute("style", "position:absolute;left:0;top:0;width:" + W0 + "px;height:" + H0 + "px"); box.innerHTML = over; doc.body.appendChild(box); extra = extra.concat(words(doc, box).map(function (q) { return Object.assign({}, q, { y: q.y - oy }); })); var top1 = xmlOf(box), im1 = new Image(); box.remove(); await new Promise(function (ok, no) { im1.onload = ok; im1.onerror = function () { no(new Error("draw")); }; im1.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg"' + attrs + ' width="' + W0 + '" height="' + H0 + '"><style>' + css.replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</style><foreignObject x="0" y="0" width="' + W0 + '" height="' + H0 + '">' + top1 + "</foreignObject></svg>"); }); g.drawImage(im1, 0, 0, W0 * scale, H0 * scale); }
      var inY = function (r: Out | Link) { return r.y + r.h / 2 >= y && r.y + r.h / 2 < y + h; }, mv = function <T extends Out | Link>(r: T): T { return Object.assign({}, r, { y: r.y - y + top }); };
      return { canvas: c, words: ws.filter(inY).map(mv).concat(extra), links: links.filter(inY).map(mv) };
    } };
  }
  /* 300 dots an inch, like print; a very big sheet gets a little less, because phones and tablets don't draw more than 16 million dots at once */
  function sharp(q: { w: number; h: number }, k: number) { return Math.min(300 / 72 * k, Math.sqrt(1.6e7 / (q.w * q.h))); }
  async function fromPage(doc: Document, o: FromPageOptions) {
    var step = o.onStep || function () {}; step(0, 1); var S = await pages(doc, o), W0 = o.W || 794, k = o.sheets ? 0.75 : (o.pw || 595.28) / W0, tall = function (i: number) { return S.size(i).h * k; }, W = Writer(o.title), out = [];
    for (var i = 0; i < S.n; i++) { var p = await S.draw(i, sharp(S.size(i), k)); out.push(await sheet(W, p.canvas, S.size(i).w * k, tall(i), k, p.words, p.links)); p.canvas.width = 1; step(i + 1, S.n); await pause(0); }
    out.forEach(function (p) { p.make(); }); return W.end(out.map(function (p) { return p.id; }) as any, S.heads().map(function (m) { return { t: m.t, p: m.p, y: tall(m.p) - m.y * k }; }));
  }
  /* sheets drawn already: [{ canvas, title }], all the same shape */
  async function fromSheets(list: any[], o: { title: string; pw?: number; onStep?: (i: number, n: number) => void }) { var W = Writer(o && o.title), pages = [], marks = []; for (var i = 0; i < list.length; i++) { var it = typeof list[i] === "function" ? await list[i]() : list[i], pw = (o && o.pw) || 960, ph = pw * it.canvas.height / it.canvas.width; pages.push(await sheet(W, it.canvas, pw, ph, 1, [], [])); if (it.title) marks.push({ t: it.title, p: i, y: ph }); if (o && o.onStep) o.onStep(i + 1, list.length); await pause(0); } pages.forEach(function (p) { p.make(); }); return W.end(pages.map(function (p) { return p.id; }) as any, marks); }
  /* one element of this page, w by h, drawn on a see-through canvas (css: what styles() gave) */
  async function shot(el: HTMLElement, css: string, w: number, h: number, sc: number) {
    var b = el.cloneNode(true) as HTMLElement, im = new Image(); all(".dc,script", b).forEach(function (x) { x.remove(); }); b.style.background = "none"; b.style.transform = "none"; await Promise.all(all("img", b).map(function (i) { var u = (i as HTMLInputElement).src; if (!u || /^data:/.test(u)) return null; return dataUrl(u).then(function (d) { i.setAttribute("src", d as string | number | boolean); }, function () { i.removeAttribute("src"); }); }));
    var attrs = ([] as Attr[]).map.call(document.documentElement.attributes, function (a) { return /^(data-|class)/.test(a.name) ? " " + a.name + '="' + a.value.replace(/[<&"]/g, "") + '"' : ""; }).join("");
    var s = '<svg xmlns="http://www.w3.org/2000/svg"' + attrs + ' width="' + w + '" height="' + h + '"><style>' + css.replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</style><foreignObject width="' + w + '" height="' + h + '">' + xmlOf(b) + "</foreignObject></svg>";
    await new Promise(function (ok, no) { im.onload = ok; im.onerror = no; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); }); if (im.decode) await im.decode().catch(function () {}); if (WEBKIT) await pause(200);
    var c = document.createElement("canvas"); c.width = w * sc; c.height = h * sc; c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height); return c;
  }
  window.HubPdf = { cuts: cuts, breaker: breaker, pages: pages, fromPage: fromPage, fromSheets: fromSheets, styles: styles, shot: shot };
})();

import type { CiteSource } from "@/view-models/cites.ts";
/* Citations. A mark in the text is a link, #cite=<the source as JSON>, so it survives copying, sharing and syncing.
   The reference list is worked out from the marks on every edit: its entries start with a link #ref=<apa or ieee>. */
NotesApp.part(function (App) {
  "use strict";
  var $ = App.$, $$ = App.$$, el = App.el, esc = App.esc, ic = App.ic, CITE = 'a[href^="#cite="]', REF = 'a[href^="#ref="]', MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  App.askCite = askCite; App.citeClick = citeClick; App.citeFix = citeFix; App.citeHtml = citeHtml; App.citeLater = citeLater; App.findSource = findSource; App.paintCites = paintCites; App.sourceOf = sourceOf;

  /* ---------- a source, and the link that holds it ---------- */
  function str(v: unknown, n?: number) { return String(v == null ? "" : v).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, n || 400); }
  function plain(v: unknown) { var d = new DOMParser().parseFromString(String(v == null ? "" : v), "text/html"); return str(d.body.textContent); }
  function sourceOf(a: Element): CiteSource | null {
    try {
      var j = JSON.parse(decodeURIComponent((a.getAttribute("href") || "").slice(6))); if (!j || typeof j !== "object" || !j.i) return null;
      var s: CiteSource = { i: str(j.i), k: /^[acbw]$/.test(j.k) ? j.k : "w", n: str(j.n), a: (Array.isArray(j.a) ? j.a : []).slice(0, 20).map(function (x: unknown) { return Array.isArray(x) ? [str(x[0], 120), str(x[1], 120)] : [str(x, 120), ""]; }).filter(function (x: string[]) { return x[0]; }) };
      (["y", "j", "p", "v", "s", "g", "o", "u", "x", "l"] as const).forEach(function (f) { var v = str(j[f]); if (v) s[f] = v; }); if (+j.m >= 1 && +j.m <= 12) s.m = Math.floor(+j.m); if (+j.d >= 1 && +j.d <= 31) s.d = Math.floor(+j.d); if (+j.c > s.a.length) s.c = Math.floor(+j.c);
      if (s.u && !/^https?:\/\//i.test(s.u)) delete s.u; return s;
    } catch (e) { return null; }
  }
  function hrefOf(s: CiteSource) { return "#cite=" + encodeURIComponent(JSON.stringify(s)); }
  function citeHtml(s: CiteSource) { return '<a href="' + esc(hrefOf(s)) + '">(' + esc(who(s)) + ")</a>"; }

  /* ---------- how it is written ---------- */
  function initials(g: string, gap: string) { return g.split(/[\s.]+/).filter(Boolean).map(function (w) { return w.split("-").filter(Boolean).map(function (x) { return Array.from(x)[0].toUpperCase() + "."; }).join("-"); }).join(gap); }
  function many(s: CiteSource) { return Math.max(s.c || 0, s.a.length); }
  function who(s: CiteSource) {
    var a = s.a; if (!a.length) { var w = s.n.split(" "); return "\u201c" + w.slice(0, 5).join(" ") + (w.length > 5 ? "\u2026" : "") + "\u201d"; }
    return many(s) > 2 ? a[0][0] + " et al." : a.map(function (x) { return x[0]; }).join(" & ");
  }
  function end(t: string) { return /[.?!\u2026]$/.test(t) ? t : t + "."; }
  function dash(g: string) { return g.replace(/\s*[-\u2010-\u2015]+\s*/g, "\u2013"); }
  function web(s: CiteSource) { var u = s.o ? "https://doi.org/" + s.o : s.u || ""; return u ? '<a href="' + esc(u) + '">' + esc(u) + "</a>" : ""; }
  function it(t: string) { return "<em>" + esc(t) + "</em>"; }
  function first(t: string, style: string) { return '<a href="#ref=' + style + '">' + esc(t) + "</a>"; }
  function apa(s: CiteSource, let1: string) {
    var L = s.a.map(function (x) { return x[0] + (x[1] ? ", " + initials(x[1], " ") : ""); }), n = L.length, by = !n ? "" : n === 1 ? L[0] : many(s) > 20 ? L.slice(0, 19).join(", ") + ", \u2026 " + L[n - 1] : L.slice(0, -1).join(", ") + ", & " + L[n - 1];
    var when = "(" + (s.y || "n.d.") + (let1 ? (s.y ? "" : "-") + let1 : "") + (s.k === "w" && s.y && s.m ? ", " + MON[s.m - 1] + (s.d ? " " + s.d : "") : "") + ").", J = s.j || "", P = s.p || "", g = dash(s.g || ""), h: string[] = [];
    if (by) h.push(first(end(by) + " " + when, "apa")); else h.push(first(end(s.n) + " " + when, "apa"));
    if (by) h.push(s.k === "b" || s.k === "w" ? "<em>" + esc(end(s.n)) + "</em>" : esc(end(s.n)));
    if (s.k === "a" && J) h.push(it(J) + (s.v ? ", " + it(s.v) : "") + (s.s ? (s.v ? "" : ", ") + "(" + esc(s.s) + ")" : "") + (g ? ", " + esc(g) : "") + ".");
    if (s.k === "c" && J) h.push("In " + it(J) + (g ? " (" + (/\u2013/.test(g) ? "pp. " : "p. ") + esc(g) + ")" : "") + ".");
    var from = s.k === "w" ? J || P : s.k === "a" ? "" : P; if (from && !(s.a.length === 1 && s.a[0][0] === from)) h.push(esc(end(from)));
    var u = web(s); if (u) h.push(u); return h.join(" ");
  }
  function ieee(s: CiteSource, n: number) {
    var L = s.a.map(function (x) { return (x[1] ? initials(x[1], " ") + " " : "") + x[0]; }), c = many(s), by = !c ? "" : c > 6 ? L[0] + " et al." : c === 1 ? L[0] : c === 2 ? L.join(" and ") : L.slice(0, -1).join(", ") + ", and " + L[L.length - 1], g = dash(s.g || ""), q = "\u201c" + esc(s.n) + (/[?!]$/.test(s.n) ? "" : ",") + "\u201d", b: string[] = [], J = s.j || "", P = s.p || "", net = "";
    if (g) g = /\u2013/.test(g) ? "pp. " + g : /^\d+$/.test(g) ? "p. " + g : "Art. no. " + g;
    if (s.k === "a") b = [J && it(J), s.v && "vol. " + esc(s.v), s.s && "no. " + esc(s.s), esc(g), esc(s.y)] as string[]; else if (s.k === "c") b = [J && "in " + it(J), esc(P), esc(s.y), esc(g)] as string[]; else if (s.k === "b") b = [esc(P), esc(s.y)] as string[]; else b = [esc(J || P), esc((s.m && s.y ? MON[s.m - 1].slice(0, 3) + (s.m === 5 ? " " : ". ") + (s.d ? s.d + ", " : "") : "") + (s.y || ""))] as string[];
    b = b.filter(Boolean); if (s.o) b.push('doi: <a href="https://doi.org/' + esc(s.o) + '">' + esc(s.o) + "</a>");
    else if (s.u) { var x = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s.x || ""); net = (x ? " Accessed: " + MON[+x[2] - 1].slice(0, 3) + (+x[2] === 5 ? " " : ". ") + +x[3] + ", " + x[1] + "." : "") + " [Online]. Available: " + web(s); }
    return first("[" + n + "]", "ieee") + " " + (by ? esc(by) + ", " : "") + (s.k === "b" ? "<em>" + esc(s.n) + "</em>" + (b.length ? ". " : "") : q + (b.length ? " " : "")) + b.join(", ") + (b.length || s.k === "b" ? "." : "") + net;
  }

  /* ---------- the marks and the list, put right ---------- */
  function pref() { return localStorage.getItem("hub-cite") === "ieee" ? "ieee" : "apa"; }
  function listIn(root: ParentNode) { var a = root.querySelector("ul " + REF); return a ? a.closest("ul") : null; }
  function styleIn(root: ParentNode) { var u = listIn(root), a = u && u.querySelector(REF); return a ? (a.getAttribute("href") === "#ref=ieee" ? "ieee" : "apa") : pref(); }
  function marks(root: ParentNode) { return ($$(CITE, root) as HTMLElement[]).map(function (a) { return { a: a, s: sourceOf(a)! }; }).filter(function (x) { return x.s; }); }
  function sources(root: ParentNode, style: string) {
    var by: Record<string, CiteSource> = {}, L: CiteSource[] = []; marks(root).forEach(function (m) { if (!by[m.s.i]) L.push(by[m.s.i] = m.s); });
    if (style === "apa") L.sort(function (a, b) { var k = function (s: CiteSource) { return s.a.length ? s.a.map(function (x) { return x.join(" "); }).join(" ") : s.n.replace(/^(the|an?)\s+/i, ""); }; return k(a).localeCompare(k(b)) || (a.y || "").localeCompare(b.y || "") || a.n.localeCompare(b.n); });
    return L;
  }
  function plainOf(e: Element) { var c = e.cloneNode(true) as HTMLElement; $$("[contenteditable]", c).forEach(function (x) { x.removeAttribute("contenteditable"); }); return c.innerHTML; }
  function citeFix(root: HTMLElement, to?: string) {
    var M = marks(root), list = listIn(root); if (!M.length && !list) return;
    if (!M.length) { var h = list!.previousElementSibling; if (h && /^H\d$/.test(h.tagName) && h.textContent!.trim() === "References") h.remove(); list!.remove(); if (!root.firstChild) root.innerHTML = "<p><br></p>"; return; }
    var style = to || styleIn(root), L = sources(root, style), same: Record<string, CiteSource[]> = {}, tail: Record<string, string> = {}, at: Record<string, number> = {};
    L.forEach(function (s, i) { var k = who(s) + "|" + (s.y || ""); (same[k] = same[k] || []).push(s); at[s.i] = i + 1; });
    Object.keys(same).forEach(function (k) { if (same[k].length > 1) same[k].forEach(function (s, i) { tail[s.i] = String.fromCharCode(97 + i % 26); }); });
    M.forEach(function (m) {
      var s = m.s, p = s.l ? ", " + (/[-\u2013,]/.test(s.l) ? "pp. " : "p. ") + dash(s.l) : "", t = style === "ieee" ? "[" + at[s.i] + p + "]" : "(" + who(s) + ", " + (s.y || "n.d.") + (tail[s.i] ? (s.y ? "" : "-") + tail[s.i] : "") + p + ")";
      if (m.a.textContent !== t || m.a.children.length) m.a.textContent = t;
    });
    if (!list) { list = document.createElement("ul"); var t2 = document.createElement("h2"); t2.textContent = "References"; root.append(t2, list); }
    var want = L.map(function (s, i) { return style === "ieee" ? ieee(s, i + 1) : apa(s, tail[s.i] || ""); }), probe = document.createElement("ul"); probe.innerHTML = want.map(function (x) { return "<li>" + x + "</li>"; }).join("");
    if (plainOf(list) !== probe.innerHTML) list.innerHTML = probe.innerHTML;
  }
  function paintCites() {
    if (!App.cur || App.cur.kind) return; ($$(CITE, App.ed as ParentNode) as HTMLElement[]).forEach(function (a) { if (a.contentEditable !== "false") a.contentEditable = "false"; });
    var u = listIn(App.ed as HTMLElement); if (u && u.contentEditable !== "false") u.contentEditable = "false";
  }
  function citeLater() { if (!App.cur || App.cur.kind || App.cur.trashed) return; citeFix(App.ed as HTMLElement); paintCites(); }

  /* ---------- looking one up ---------- */
  function get(u: string) { return fetch(u, { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(15e3) }).then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); }); }
  function doiIn(t: string) { var m = /10\.\d{4,9}\/[^\s"<>?#]+/.exec(t); if (!m) { var x = /arxiv(?:\.org\/(?:abs|pdf|html)\/|:\s*)(\d{4}\.\d{4,5})/i.exec(t); return x ? "10.48550/arXiv." + x[1] : ""; } var d = m[0].replace(/[.,;:'\]}]+$/, ""); while (/\)$/.test(d) && d.split("(").length < d.split(")").length) d = d.slice(0, -1); return d; }
  function crew(s: CiteSource, L: string[][]) { L = L.filter(function (x) { return x[0]; }); if (L.length > 20) { s.c = L.length; L = L.slice(0, 19).concat([L[L.length - 1]]); } s.a = L; return s; }
  function crossref(m: any): CiteSource {
    var K: Record<string, CiteSource["k"]> = { "journal-article": "a", "proceedings-article": "c", "book-chapter": "c", "book-section": "c", "book-part": "c", "reference-entry": "c", book: "b", monograph: "b", "edited-book": "b", "reference-book": "b" }, d = ((m.issued || {})["date-parts"] || [[]])[0] || [], t = plain((m.title || [])[0]), sub = plain((m.subtitle || [])[0]);
    if (sub && t.toLowerCase().indexOf(sub.toLowerCase()) < 0) t += ": " + sub; var s: CiteSource = { i: String(m.DOI).toLowerCase(), k: K[m.type] || "w", n: t, a: [], y: str(d[0]), j: plain((m["container-title"] || [])[0]), p: plain(m.publisher), v: str(m.volume), s: str(m.issue), g: str(m.page || m["article-number"]), o: str(m.DOI) };
    return crew(s, (m.author && m.author.length ? m.author : m.editor || []).map(function (x: any) { return x.family ? [plain(x.family), plain(x.given)] : [plain(x.name), ""]; }));
  }
  function datacite(m: any): CiteSource {
    var c = m.container || {}, T = (m.types || {}).citeproc, book = T === "book"; var s: CiteSource = { i: String(m.doi).toLowerCase(), k: book ? "b" : c.title && /article-journal/.test(T) ? "a" : "w", n: plain(((m.titles || [])[0] || {}).title), a: [], y: str(m.publicationYear), j: plain(c.title), p: plain(m.publisher && m.publisher.name || m.publisher), v: str(c.volume), s: str(c.issue), g: c.firstPage ? str(c.firstPage) + (c.lastPage ? "-" + str(c.lastPage) : "") : "", o: str(m.doi) };
    return crew(s, (m.creators || []).map(function (x: any) { return x.familyName ? [plain(x.familyName), plain(x.givenName)] : x.nameType !== "Organizational" && /,/.test(x.name) ? [plain(x.name.split(",")[0]), plain(x.name.split(",").slice(1).join(","))] : [plain(x.name), ""]; }));
  }
  function byDoi(d: string): Promise<CiteSource> {
    var p = d.split("/").map(encodeURIComponent).join("/"), other = function () { return get("https://api.datacite.org/dois/" + p).then(function (r) { return datacite(r.data.attributes); }); };
    if (/^10\.48550\//.test(d)) return other(); return get("https://api.crossref.org/works/" + encodeURIComponent(d)).then(function (r) { return crossref(r.message); }).catch(function (e) { if (e.message !== "404") throw e; return other(); });
  }
  function person(t: string) { t = plain(t).replace(/^by\s+/i, ""); if (/,/.test(t)) return [t.split(",")[0].trim(), t.split(",").slice(1).join(",").trim()]; var w = t.split(" "); return w.length > 1 && w.length < 5 ? [w[w.length - 1], w.slice(0, -1).join(" ")] : [t, ""]; }
  function today() { return HubDue.iso(HubDue.day()); }
  function bare(u: string): CiteSource { return { i: u, k: "w", n: "", a: [], u: u, x: today() }; }
  function fromPage(html: string, url: string): { s: CiteSource; doi: string } {
    var doc = new DOMParser().parseFromString(html, "text/html"), all = function (n: string) { return ([] as HTMLElement[]).slice.call(doc.querySelectorAll('meta[name="' + n + '" i],meta[property="' + n + '" i]')).map(function (m) { return plain(m.getAttribute("content")); }).filter(Boolean); }, one = function (L: string[]) { for (var i = 0; i < L.length; i++) { var v = all(L[i])[0]; if (v) return v; } return ""; };
    var ld: any[] = []; doc.querySelectorAll('script[type="application/ld+json"]').forEach(function (x) { try { var j = JSON.parse(x.textContent!), L = Array.isArray(j) ? j : j["@graph"] || [j]; ld = ld.concat(L); } catch (e) {} }); var art = ld.filter(function (x) { return x && x.headline && (x.author || x.datePublished); })[0] || {};
    var s = bare(url), au = all("citation_author").map(person); if (!au.length && art.author) au = (Array.isArray(art.author) ? art.author : [art.author]).map(function (x: any) { return x && x["@type"] === "Organization" ? [plain(x.name), ""] : person(x && x.name || (typeof x === "string" ? x : "")); }); if (!au.length) au = all("author").concat(all("article:author")).filter(function (x) { return !/^https?:|^@/.test(x); }).slice(0, 1).map(person);
    s.n = one(["citation_title", "og:title"]) || plain(art.headline) || plain(doc.title); s.j = one(["citation_journal_title", "og:site_name"]) || new URL(url).hostname.replace(/^www\./, "");
    var d = /(\d{4})(?:[-/](\d{1,2}))?(?:[-/](\d{1,2}))?/.exec(one(["citation_publication_date", "citation_date", "article:published_time", "date"]) || str(art.datePublished)); if (d) { s.y = d[1]; if (d[2]) s.m = +d[2]; if (d[3]) s.d = +d[3]; }
    if (all("citation_journal_title").length) { s.k = "a"; s.v = one(["citation_volume"]); s.s = one(["citation_issue"]); var f = one(["citation_firstpage"]), l = one(["citation_lastpage"]); s.g = f + (l && l !== f ? "-" + l : ""); }
    return { s: crew(s, au), doi: doiIn(one(["citation_doi", "dc.identifier", "prism.doi"])) };
  }
  function byPage(u: string): Promise<CiteSource> {
    return App.pageOf(u).then(function (j: { html: string; url: string }) { var r = fromPage(j.html, j.url || u); return r.doi ? byDoi(r.doi).catch(function () { return r.s; }) : r.s; });
  }
  /* a DOI, or the address of a page */
  function findSource(t: string): Promise<CiteSource> {
    var d = doiIn(t), url = /^https?:\/\//i.test(t) ? t : ""; if (d) { try { d = decodeURIComponent(d); } catch (e) {} } if (!d) return url ? byPage(url) : Promise.reject(new Error("what")); return byDoi(d).catch(function (e) { if (url && !/(^|\.)doi\.org$/.test(new URL(url).hostname)) return byPage(url); throw e; });
  }

  /* ---------- asking for one ---------- */
  function askCite() {
    var r = App.rangeIn(); if (!r || !App.cur || App.cur.trashed) return; var at = r.cloneRange(), box = el("div", "linkp cite-p"), i = el("input"), row = el("div", "cite-r"), go = el("button", "btn primary", ic("search")), hand = el("button", "btn", ic("edit")), busy = false, had = sources(App.ed as HTMLElement, "apa");
    i.type = "text"; i.placeholder = "DOI or link"; i.setAttribute("aria-label", "DOI or link"); i.spellcheck = false; [[go, "Find it"], [hand, "Type it in"]].forEach(function (x) { var b = x[0] as HTMLButtonElement; b.type = "button"; b.setAttribute("aria-label", x[1] as string); b.setAttribute("data-tip", x[1] as string); }); row.append(i, go, hand); box.append(row);
    if (had.length) { var L = el("div", "cite-l"); had.slice(0, 30).forEach(function (s) { var b = el("div", "cite-i", "<b>" + esc(who(s)) + (s.y ? ", " + esc(s.y) : "") + "</b><small>" + esc(s.n) + "</small>"); b.tabIndex = 0; b.setAttribute("role", "option"); var pick = function () { var c = Object.assign({}, s); delete c.l; App.closePops(); put(c, at); }; b.addEventListener("click", pick); b.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); pick(); } }); L.append(b); }); L.setAttribute("role", "listbox"); L.setAttribute("aria-label", "Sources in this note"); box.append(L); }
    var note = App.cur.id, here = function () { return App.cur && App.cur.id === note; };
    var find = function () {
      var t = i.value.trim(); if (!t || busy) return i.focus(); if (!/^https?:/i.test(t) && !doiIn(t) && /^[\w-]+(\.[\w-]+)+(\/|$)/.test(t)) t = "https://" + t; busy = true; go.disabled = true; box.classList.add("wait");
      findSource(t).then(function (s) { if (!here() || !box.isConnected) return; App.closePops(); if (s.n && s.a.length && s.y) put(s, at); else form(s, function (x) { put(x, at); }); }).catch(function (e) {
        if (!here() || !box.isConnected) return; busy = false; go.disabled = false; box.classList.remove("wait"); if (e.message === "what") { App.toast("That isn\u2019t a DOI or a link."); return i.select(); }
        App.closePops(); App.toast(navigator.onLine === false ? "You\u2019re offline. Type it in." : "Not found. Type it in."); var d = doiIn(t), s = bare(/^https?:/i.test(t) ? t : ""); if (d) { s.o = d; s.i = d.toLowerCase(); delete s.u; delete s.x; } form(s, function (x) { put(x, at); });
      });
    };
    go.addEventListener("click", find); i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); find(); } }); hand.addEventListener("click", function () { App.closePops(); form({ i: "", k: "b", n: "", a: [] }, function (x) { put(x, at); }); });
    App.popAt(App.rangeRect ? App.rangeRect(r) : r, box, { up: true }); setTimeout(function () { i.focus(); }, 0);
  }
  function put(s: CiteSource, at: Range) {
    var ed = App.ed as HTMLElement, sel = App.sel()!; if (!s.i) s.i = App.uid(); Object.keys(s).forEach(function (k) { if (!(s as any)[k]) delete (s as any)[k]; });
    marks(ed).some(function (m) { if (m.s.i !== s.i) return false; s = Object.assign({}, m.s, { l: s.l }); if (!s.l) delete s.l; return true; });
    ed.focus({ preventScroll: true }); if (!ed.contains(at.startContainer)) { at = document.createRange(); at.selectNodeContents(ed); at.collapse(false); } at.collapse(false);
    App.change(function () {
      var t = document.createElement("template"), z = document.createTextNode("\u200b"); t.innerHTML = citeHtml(s); var a = t.content.firstElementChild!; at.insertNode(z); z.before(a); var b = a.previousSibling; if (b && b.nodeType === 3 && /[^\s(\[\u200b]$/.test(b.nodeValue!)) a.before(" ");
      citeFix(ed); paintCites(); sel.removeAllRanges(); var r = document.createRange(); r.setStart(z, 1); r.collapse(true); sel.addRange(r);
    });
  }
  function citeClick(a: HTMLElement) {
    var ed = App.ed as HTMLElement, h = a.getAttribute("href") || "", list = a.closest("ul"), mine = !!list && list === listIn(ed); if (!/^#(cite|ref)=/.test(h)) { if (mine) window.open((a as HTMLAnchorElement).href, "_blank", "noopener"); return mine; }
    var s = /^#cite=/.test(h) ? sourceOf(a) : mine ? sources(ed, styleIn(ed))[([] as Element[]).indexOf.call(list!.children, a.closest("li")!)] : null; if (!s || App.cur.trashed || !ed.isContentEditable) return true;
    var one = /^#cite=/.test(h) ? a : null, id = s.i; if (!one) { s = Object.assign({}, s); delete s.l; }
    form(s, function (x, style) {
      App.change(function () { marks(ed).forEach(function (m) { if (m.s.i !== id) return; var y = Object.assign({}, x), l = m.a === one ? x.l : m.s.l; if (l) y.l = l; else delete y.l; m.a.setAttribute("href", hrefOf(y)); }); citeFix(ed, style); paintCites(); });
    }, function () { App.change(function () { marks(ed).forEach(function (m) { if (one ? m.a === one : m.s.i === id) m.a.remove(); }); citeFix(ed); paintCites(); }); }, !!one); return true;
  }

  /* ---------- the form: made up of what each kind of source has ---------- */
  function form(s: CiteSource, ok: (s: CiteSource, style: string) => void, drop?: () => void, spot?: boolean) {
    var d = document.createElement("dialog"), F: [string, string, string, string][] = [["a", "Authors", "acbw", "Last name, First name"], ["n", "Title", "acbw", ""], ["j", "Journal", "a", ""], ["j", "In", "c", ""], ["j", "Website", "w", ""], ["p", "Publisher", "cb", ""], ["y", "Year", "acbw", ""], ["v", "Volume", "a", ""], ["s", "Issue", "a", ""], ["g", "Pages", "ac", ""], ["u", "DOI or link", "acbw", ""], ["l", "Page you cite", "acbw", ""]], ed = App.ed as HTMLElement;
    d.className = "dlg cite-d"; d.setAttribute("aria-label", "Source"); var v: Record<string, string> = { a: s.a.map(function (x) { return x[0] + (x[1] ? ", " + x[1] : ""); }).join("\n"), n: s.n, j: s.j || (s.k === "w" ? s.p : "") || "", p: s.p || "", y: s.y || "", v: s.v || "", s: s.s || "", g: s.g || "", u: s.o || s.u || "", l: s.l || "" };
    var opt = function (L: string[][], on: string) { return L.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === on ? " selected" : "") + ">" + x[1] + "</option>"; }).join(""); }, B = function (k: string, icon: string, t: string, c: string) { return '<button type="' + (k === "ok" ? "submit" : "button") + '" class="' + c + '" data-k="' + k + '" aria-label="' + t + '" data-tip="' + t + '">' + ic(icon) + "</button>"; };
    d.innerHTML = '<form><div class="dlg-h"><h3>Source</h3>' + B("x", "x", "Close", "ib") + '</div><div class="dlg-b"><label class="half"><span>Kind</span><select name="k">' + opt([["a", "Article"], ["b", "Book"], ["c", "Chapter or paper"], ["w", "Web page"]], s.k) + '</select></label><label class="half"><span>Style</span><select name="style">' + opt([["apa", "APA"], ["ieee", "IEEE"]], styleIn(ed)) + "</select></label>" +
      F.filter(function (f) { return f[0] !== "l" || spot || !drop; }).map(function (f) { var big = /^[anjpu]$/.test(f[0]); return "<label" + (big ? "" : ' class="half"') + ' data-for="' + f[2] + '"><span>' + f[1] + "</span>" + (f[0] === "a" ? '<textarea class="ta-plain" name="a" rows="2" placeholder="' + f[3] + '"></textarea>' : '<input name="' + f[0] + '" autocomplete="off">') + "</label>"; }).join("") + '</div><div class="cite-f">' + (drop ? B("drop", "trash", "Remove", "btn") : "") + '<span class="sp"></span>' + B("ok", "tick", "Save", "btn primary") + "</div></form>";
    document.body.appendChild(d); var fm = $("form", d) as HTMLFormElement, kind = $('[name="k"]', d) as HTMLSelectElement, at = function (n: string) { return ($$('[name="' + n + '"]', d) as HTMLInputElement[]).filter(function (x) { return !x.closest("label")!.hidden; })[0]; };
    ($$("input,textarea", d) as HTMLInputElement[]).forEach(function (x) { x.value = v[x.name]; });
    var show = function () { ($$("[data-for]", d) as HTMLElement[]).forEach(function (x) { x.hidden = x.dataset.for!.indexOf(kind.value) < 0; }); }; show(); kind.addEventListener("change", show);
    d.addEventListener("input", function (e) { var t = e.target as HTMLInputElement; if (t.name === "j") ($$('[name="j"]', d) as HTMLInputElement[]).forEach(function (x) { x.value = t.value; }); t.setCustomValidity && t.setCustomValidity(""); });
    fm.addEventListener("submit", function (e) {
      e.preventDefault(); var n = at("n"); if (!n.value.trim()) return n.focus(); var g = function (k: string) { var x = at(k); return x ? str(x.value) : ""; }, style = (at("style") as unknown as HTMLSelectElement).value, u = g("u"), doi = doiIn(u), x: CiteSource = { i: s.i, k: kind.value as CiteSource["k"], n: g("n"), a: [] };
      var A = at("a").value.split("\n").map(function (t) { return str(t, 240); }).filter(Boolean).map(function (t) { return [t.split(",")[0].trim(), t.split(",").slice(1).join(",").trim()]; }); if (s.c && A.length === s.a.length) { x.a = A; x.c = s.c; } else crew(x, A);
      (["j", "p", "y", "v", "s", "g", "l"] as const).forEach(function (k) { var t = g(k); if (t) x[k] = t; }); if (s.m && x.y === s.y) { x.m = s.m; if (s.d) x.d = s.d; } if (!spot && drop && s.l) x.l = s.l;
      if (doi) x.o = doi; else if (u) { x.u = /^https?:\/\//i.test(u) ? u : "https://" + u; x.x = s.u === x.u && s.x ? s.x : today(); } if (!x.i) x.i = doi.toLowerCase() || x.u || App.uid();
      try { localStorage.setItem("hub-cite", style); } catch (e) { /* out of room: asked again next time */ } var other = style !== styleIn(ed); d.close(); ok(x, style); if (other && !drop) App.change(function () { citeFix(ed, style); paintCites(); });
    });
    d.addEventListener("click", function (e) { var b = (e.target as HTMLElement).closest("[data-k]") as HTMLElement; if (e.target === d || (b && b.dataset.k === "x")) d.close(); if (b && b.dataset.k === "drop") { d.close(); drop!(); } }); d.addEventListener("close", function () { d.remove(); }); d.showModal(); (at(s.n ? (s.a.length ? "l" : "a") : "a") || at("a")).focus();
  }
});

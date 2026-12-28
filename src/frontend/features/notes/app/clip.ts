NotesApp.part(function (App) {
  "use strict";
  var JUNK = "script,style,noscript,template,nav,aside,footer,form,button,input,select,textarea,iframe,dialog,svg,canvas,video,audio,[hidden],[aria-hidden=true],[role=navigation],[role=banner],[role=complementary],[role=dialog],.mw-editsection,.reference,.navbox,.sidebar,.toc,#toc,.noprint,.printfooter,.catlinks";
  var NOISE = /(^|[-_ ])(share|sharing|social|comments?|related|recommend\w*|newsletter|subscribe|cookies?|consent|advert\w*|ads?|promo|breadcrumbs?|popup|modal|skip-link|menu|pagination)([-_ ]|$)/i;
  App.askClip = askClip; App.clipPage = clipPage; App.readPage = readPage; App.copyPage = copyPage; App.readFail = readFail; App.pageOf = getPage;
  function words(e: HTMLElement) { return e.textContent.replace(/\s+/g, " ").trim().length; }
  function main(doc: Document) {
    var best: HTMLElement = null!, top = 0; doc.querySelectorAll("article,main,[role=main],#mw-content-text .mw-parser-output,[itemprop=articleBody]").forEach(function (x) { var n = words(x); if (n > top) { top = n; best = x; } });
    if (best && top > 250) { var inner = ([] as HTMLElement[]).filter.call(best.querySelectorAll("article,.mw-parser-output,[itemprop=articleBody]"), function (x) { return words(x) > top * 0.7; })[0]; return inner || best; }
    var score = new Map(); doc.querySelectorAll("p").forEach(function (p) { var n = words(p); if (n < 40) return; for (var e = p.parentElement, k = 1; e && e !== doc.body && k > 0.2; e = e.parentElement, k /= 2) score.set(e, (score.get(e) || 0) + n * k); }); best = null!; top = 0; score.forEach(function (n, e) { if (n > top) { top = n; best = e; } }); return best || doc.body;
  }
  function read(j: { html: string; url: string | URL | undefined }) {
    var doc = new DOMParser().parseFromString(j.html, "text/html"), meta = function (q: string) { var m = doc.querySelector(q); return m ? (m.getAttribute("content") || "").trim() : ""; }, h1 = doc.querySelector("h1"), title = (meta('meta[property="og:title"]') || (h1 && h1.textContent) || doc.title || "").replace(/\s+/g, " ").trim().slice(0, 200);
    doc.querySelectorAll(".mwe-math-element").forEach(function (x) { var t = x.querySelector("annotation"); if (!t) return; var s = doc.createElement("span"); s.className = "math"; s.setAttribute("data-tex", t.textContent.replace(/^\s*\{\\displaystyle\s*([\s\S]*)\}\s*$/, "$1").trim()); s.textContent = s.getAttribute("data-tex"); x.replaceWith(s); });
    var body = main(doc); body.querySelectorAll(JUNK).forEach(function (x) { x.remove(); }); body.querySelectorAll("[class],[id]").forEach(function (x) { if (x.isConnected && NOISE.test(x.className + " " + x.id) && words(x) < words(body) * 0.3) x.remove(); });
    var abs = function (u: string) { try { return new URL(u, j.url).href; } catch (e) { return ""; } };
    body.querySelectorAll("img").forEach(function (i) { var set = i.getAttribute("srcset") || i.getAttribute("data-srcset") || "", s = i.getAttribute("data-src") || i.getAttribute("data-original") || i.getAttribute("src") || ""; if ((!s || /^data:/.test(s)) && set) s = set.trim().split(/\s+/)[0]; s = abs(s); var w = +i.getAttribute("width")!; if (!/^https:/.test(s) || (w && w < 40)) return i.remove(); i.setAttribute("src", s); });
    body.querySelectorAll("a[href]").forEach(function (a) { var h = a.getAttribute("href"), u = abs(h!); if (h![0] === "#" || !/^(https?|mailto):/.test(u)) a.replaceWith.apply(a, ([] as ChildNode[]).slice.call(a.childNodes)); else a.setAttribute("href", u); });
    var f = body.querySelector("h1"); if (f && title.toLowerCase().indexOf(f.textContent.replace(/\s+/g, " ").trim().toLowerCase()) === 0) f.remove();
    var inside = App.clean(body.innerHTML, true); return { title: title || new URL(j.url!).hostname, text: words(body), body: inside, html: '<p><a href="' + App.esc(j.url) + '">' + App.esc(new URL(j.url!).hostname.replace(/^www\./, "")) + "</a></p>" + inside };
  }
  /* the words and pictures of a page, cleaned. body: without the line that says where it is from */
  /* the page read last is kept for a moment: its words may be wanted right after its copy */
  var last: { url: string; at: number; j: any } | null = null;
  function getPage(url: string): Promise<any> {
    if (last && last.url === url && Date.now() - last.at < 15e3) return Promise.resolve(last.j);
    return fetch("/api/clip", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: url }) }).then(function (r) { if (!r.ok) { var e: any = new Error(); e.status = r.status; throw e; } return r.json(); }).then(function (j) { last = { url: url, at: Date.now(), j: j }; return j; });
  }
  function readPage(url: string) {
    return getPage(url).then(function (j) { var p = read(j); if (p.text < 40) throw new Error(); if (p.html.length > 15e5) { var e: any = new Error(); e.long = true; throw e; } return p; });
  }
  /* a page as our own copy, for the browser panel: it looks the same, but what is on it can be dragged out. Null when it is not a page to read (an app, a sign-in).
     Nothing in it may run: the frame it goes in has scripts off (split.ts), and so do the rules written into it here */
  function copyPage(url: string): Promise<{ url: string; html: string; busy: boolean } | null> {
    last = null; return getPage(url).then(function (j) {
      var doc = new DOMParser().parseFromString(j.html, "text/html"), at = String(j.url), top = document.createElement("div"), busy = doc.querySelectorAll("script").length > 5; if (!/^https:/.test(at) || doc.querySelector("frameset") || words(main(doc.cloneNode(true) as Document)) < 800) return null;
      doc.querySelectorAll("script,base,iframe,object,embed,portal,input[type=password],meta[http-equiv],link:not([rel~=stylesheet])").forEach(function (x) { x.remove(); });
      doc.querySelectorAll("*").forEach(function (x) { ([] as Attr[]).slice.call(x.attributes).forEach(function (a) { if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) x.removeAttribute(a.name); }); });
      doc.querySelectorAll("img").forEach(function (i) { var s = i.getAttribute("data-src") || i.getAttribute("data-original"), set = i.getAttribute("data-srcset"); if (s) i.setAttribute("src", s); if (set) i.setAttribute("srcset", set); });
      top.innerHTML = '<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src https: data:; media-src https:; style-src https: \'unsafe-inline\'; font-src https: data:; form-action \'none\'"><meta name="referrer" content="no-referrer"><base href="' + App.esc(at) + '"><style>@media (max-width:1119px){#mw-panel-toc{display:none!important}}</style>'; /* Wikipedia puts its contents list away in a narrow window, but with a script */
      doc.head.prepend.apply(doc.head, ([] as ChildNode[]).slice.call(top.childNodes)); return { url: at, busy: busy, html: "<!doctype html>" + doc.documentElement.outerHTML };
    });
  }
  function readFail(e: any) { if (e.status === 401) App.toast("Sign in to save web pages.", "Sign in", function () { location.href = "/login"; }); else App.toast(e.long ? "That page is too long." : e.status === 429 ? "Wait a minute, then try again." : "That page couldn\u2019t be read."); }
  function clipPage(url: string, folder?: string) {
    url = url.trim(); if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) url = "https://" + url; try { if (!/^https?:$/.test(new URL(url).protocol)) throw 0; } catch (e) { App.toast("That isn\u2019t a web address."); return Promise.resolve(); }
    if (!HubGuest.room("notes")) return Promise.resolve(); var bz = App.busy("Saving the page");
    return readPage(url).then(function (p) { (bz.done)(); App.newNote("blank", { title: p.title, html: p.html, folder: folder }); }).catch(function (e) { (bz.done)(); readFail(e); });
  }
  function askClip(at: HTMLElement, url?: string) {
    var box = App.el("div", "linkp"), i = App.el("input"), b = App.el("button", "btn primary", App.ic("download")); i.type = "url"; i.placeholder = "https://"; i.value = url || ""; i.setAttribute("aria-label", "Web address"); b.type = "button"; b.setAttribute("aria-label", "Save the page"); b.setAttribute("data-tip", "Save the page"); box.append(i, b);
    var go = function () { if (!i.value.trim()) return i.focus(); var v = i.value; App.closePops(); clipPage(v); }; b.addEventListener("click", go); i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } }); App.popAt(at, box, { up: true }); setTimeout(function () { i.focus(); }, 0);
  }
});

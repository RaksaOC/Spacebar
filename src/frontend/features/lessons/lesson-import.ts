/* Reads an HTML page into a lesson (lesson-format.ts). A page written like Spacebar's lessons (main, header.hero, section.chapter, section.sub, .call, .fig, .lab …)
   comes in whole: each part becomes a block only if drawing that block gives the same HTML back, and stays as it was (a block of type html) if not.
   Any other page is read by its headings, takes the look of Spacebar's lessons, and keeps its scripts.
   LessonImport.read(html, { get(url) -> Promise<text>, image(url) -> Promise<name> }) -> Promise<{ lesson, kept: how many blocks stayed html, blocks, missing: [urls] }> */
import type { Lesson, LessonBlock, LessonChapter } from "@/models/lesson.ts";
(function () {
  "use strict";
  var F = window.LessonFormat, all = function (r: HTMLElement | Document | DocumentFragment, s: string) { return ([] as HTMLElement[]).slice.call(r.querySelectorAll(s)); };
  var KINDS = ["key", "real", "warn", "analogy", "use"], SZ = ["xs", "sm", "md", "lg"];
  var INLINE = /^(A|ABBR|B|BR|CODE|EM|I|KBD|MARK|S|SMALL|SPAN|STRONG|SUB|SUP|U|WBR)$/;
  /* one way to write some HTML, so two pieces can be compared: attributes in order, spaces between blocks gone */
  function canon(node: ChildNode) {
    var out = "";
    (function go(n, pre) {
      if (n.nodeType === 3) { out += pre ? n.nodeValue : n.nodeValue!.replace(/\s+/g, " "); return; } if (n.nodeType !== 1) return;
      out += "<" + (n as HTMLElement).localName + ([] as HTMLElement[]).map.call((n as HTMLElement).attributes, function (a) { return (a as HTMLInputElement).name; }).sort().map(function (a) { var v = (n as HTMLElement).getAttribute(a as string); if (a === "class") v = v!.trim().split(/\s+/).sort().join(" "); if (a === "loading" || a === "decoding" || (a === "class" && !v)) return ""; return " " + a + "=" + JSON.stringify(v); }).join("") + ">";
      ([] as ChildNode[]).forEach.call(n.childNodes, function (k) { go(k, pre || (n as HTMLElement).localName === "pre"); }); out += "</" + (n as HTMLElement).localName + ">";
    })(node, false);
    return out.replace(/> | </g, function (m) { return m.trim(); }).replace(/ +/g, " ").trim();
  }
  function parse(h: string) { var t = document.createElement("template"); t.innerHTML = h; return t.content; }
  /* a block with blocks in it is judged by its own shell: what is inside has been judged already */
  function same(b: any, el: HTMLElement) { if (b.blocks) { var sh = el.cloneNode(false), f = el.firstElementChild; if (f && (b.type === "box" ? b.label : b.type === "section" || b.type === "recap" ? b.title : "")) sh.appendChild(f.cloneNode(true)); el = sh as HTMLElement; b = Object.assign({}, b, { blocks: [] }); } var c = parse(F.one(b)), k = ([] as ChildNode[]).filter.call(c.childNodes, function (n) { return n.nodeType === 1 || (n.nodeType === 3 && n.nodeValue!.trim()); }); return k.length === 1 && canon(k[0]) === canon(el as ChildNode); }
  var kids = function (el: HTMLElement) { return ([] as ChildNode[]).filter.call(el.childNodes, function (n) { return n.nodeType === 1 || (n.nodeType === 3 && n.nodeValue!.trim()); }); }, txt = function (el: ChildNode) { return (el as HTMLElement).innerHTML.trim(); };
  function common(b: any, el: ChildNode, own: string[]) { var c = ((el as HTMLElement).getAttribute("class") || "").split(/\s+/).filter(function (x) { return x && own.indexOf(x) < 0; }).join(" "); if (c) b["class"] = c; if ((el as HTMLElement).id) b.anchor = (el as HTMLElement).id; if ((el as HTMLElement).getAttribute("style")) b.style = (el as HTMLElement).getAttribute("style"); return b; }
  var cellOf = function (c: HTMLElement) { var o: any = {} as { text: any }; ["class", "style", "colspan", "rowspan"].forEach(function (k) { if (c.getAttribute(k)) o[k] = c.getAttribute(k); }); if (!Object.keys(o).length) return txt(c); o.text = txt(c); return o; };
  function pic(i: HTMLElement) { var o = { image: i.getAttribute("src"), alt: i.getAttribute("alt") || "" } as LessonBlock; if (i.getAttribute("width")) o.w = +i.getAttribute("width")!; if (i.getAttribute("height")) o.h = +i.getAttribute("height")!; return o; }
  /* the block an element could be; null: it stays html */
  function guess(el: ChildNode, S: { n: number; kept: number; exam?: number }) {
    var t = (el as HTMLElement).tagName, c = (el as HTMLElement).classList, h = function (x: string) { return c.contains(x); }, f;
    if (t === "P") { if ((el as HTMLElement).querySelector('a[href^="exam-"]')) { S.exam = 1; return { type: "exam", _ok: 1 } as { type: string; _ok: number; items?: string }; } var look = h("lede") ? "lede" : h("small") && h("muted") ? "small" : ""; return common(look ? { type: "paragraph", look: look, text: txt(el) } : { type: "paragraph", text: txt(el) }, el, look === "lede" ? ["lede"] : look ? ["small", "muted"] : []); }
    if (t === "H3" || t === "H4") return common({ type: "heading", level: +t[1], text: txt(el) }, el, []);
    if (t === "UL" || t === "OL") return common(Object.assign({ type: "list" }, t === "OL" ? { ordered: true } : {}, { items: ([] as HTMLElement[]).map.call((el as HTMLElement).children, txt) }), el, []);
    if (t === "SECTION" && h("sub")) { f = (el as HTMLElement).firstElementChild; var s = { type: "section" } as LessonBlock; if ((el as HTMLElement).id) s.anchor = (el as HTMLElement).id; var hd = f && f.tagName === "H3" && !f.attributes.length ? f : null; if (hd) s.title = txt(hd as HTMLElement); s.blocks = list(el, S, ((hd ? [hd] : [] as HTMLElement[]) as HTMLElement[])) as LessonBlock[] | undefined; return s; }
    if (h("tbl")) { var tb = (el as HTMLElement).querySelector<HTMLTableElement>("table"), hr = tb && tb.tHead && tb.tHead.rows[0], bd = tb && tb.tBodies[0]; if (!bd) return null; var b = common({ type: "table" }, el, ["tbl"]); if (hr) b.head = ([] as HTMLElement[]).map.call(hr.cells, cellOf); b.rows = ([] as HTMLElement[]).map.call(bd.rows, function (r) { return ([] as HTMLElement[]).map.call((r as HTMLTableRowElement).cells, cellOf); }); return b; }
    if (t === "DIV" && h("call")) { var k = KINDS.filter(h)[0] || ""; f = (el as HTMLElement).firstElementChild; var tag = f && f.matches("span.tag") && !f.id && !f.getAttribute("style") ? f : null; return common({ type: "box", kind: k, label: tag ? txt(tag as HTMLElement) : "", blocks: list(el, S, ((tag ? [tag] : [] as HTMLElement[]) as HTMLElement[])) as LessonBlock[] | undefined }, el, ["call", k]); }
    if (t === "DIV" && h("recap")) { f = (el as HTMLElement).firstElementChild; var rh = f && f.tagName === "H3" && !f.attributes.length ? f : null; return common({ type: "recap", title: rh ? txt(rh as HTMLElement) : "", blocks: list(el, S, ((rh ? [rh] : [] as HTMLElement[]) as HTMLElement[])) as LessonBlock[] | undefined }, el, ["recap"]); }
    if (t === "FIGURE" && h("fig")) {
      var im = all(el as HTMLElement, ".frame>img"), size = SZ.filter(h)[0] || "", cap = (el as HTMLElement).querySelector("figcaption"), rf = cap && cap.querySelector(":scope>.ref"), fb = common({}, el, ["fig", size]); if (!im.length) return null;
      if (size) fb.size = size; if (rf) fb.ref = txt(rf);
      if ((el as HTMLElement).hasAttribute("data-flip")) { var caps = ((el as HTMLElement).getAttribute("data-caps") || "").split("||"); fb.type = "slides"; fb.images = im.map(function (i, n) { return Object.assign(pic(i), { caption: caps[n] || "" }); }); if (cap && cap.querySelector("[data-cap]")) { var c3 = cap.cloneNode(true) as HTMLElement; ([] as HTMLElement[]).forEach.call(c3.querySelectorAll(":scope>.ref,:scope>[data-cap]"), function (x) { x.remove(); }); if (txt(c3)) fb.caption = txt(c3); } fb._ok = !!(el as HTMLElement).querySelector(".flipnav"); return fb; }
      fb.type = "figure"; Object.assign(fb, pic(im[0])); if (cap) { var cc = cap.cloneNode(true) as HTMLElement, r2 = cc.querySelector(":scope>.ref"); if (r2) r2.remove(); var ct = txt(cc); if (ct) fb.caption = ct; } return fb;
    }
    if (t === "DIV" && h("math")) return common({ type: "formula", text: txt(el) }, el, ["math"]);
    if (t === "PRE" && (h("code") || h("out"))) { var o = h("out"); return common(Object.assign({ type: "code" }, o ? { look: "output" } : {}, (el as HTMLElement).children.length ? { html: (el as HTMLElement).innerHTML } : { text: el.textContent }), el, [o ? "out" : "code"]); }
    if (t === "DIV" && h("refs")) return { type: "refs", items: ([] as HTMLElement[]).map.call((el as HTMLElement).children, function (r) { return r.classList.contains("g") ? { text: txt(r), kind: "general" } : txt(r); }) };
    if (t === "DIV" && h("kpis") && (el as HTMLElement).children.length && !(el as HTMLElement).id) return common({ type: "numbers", items: ([] as HTMLElement[]).map.call((el as HTMLElement).children, function (x) { return { value: x.querySelector("b") ? txt(x.querySelector("b")) : "", label: x.querySelector("span") ? txt(x.querySelector("span")) : "" }; }) }, el, ["kpis"]);
    if (t === "DIV" && h("lab")) { var lh = (el as HTMLElement).querySelector(":scope>.lab-head"), lb = (el as HTMLElement).querySelector(":scope>.lab-body"), lt = lh && lh.querySelector(".tag"), h4 = lh && lh.querySelector("h4"); if (!lh || !lb || !h4) return null; var d = common({ type: "demo" }, el, ["lab", "nb"]); if (h("nb")) d.look = "notebook"; if (lt) d.label = txt(lt); d.title = txt(h4); d.html = lb.innerHTML.replace(/^\n/, "").replace(/\s+$/, ""); return d; }
    if (t === "DIV" && (el as HTMLElement).hasAttribute("data-xq")) return common({ type: "quiz", quiz: (el as HTMLElement).getAttribute("data-xq") }, el, []);
    if (t === "DIV" && h("grid2")) return common({ type: "columns", blocks: list(el, S, []) as LessonBlock[] | undefined }, el, ["grid2"]);
    if (t === "DIV" && !(el as HTMLElement).className && !(el as HTMLElement).id && ([] as Attr[]).every.call((el as HTMLElement).attributes, function (a) { return a.name === "style"; }) && (el as HTMLElement).children.length && !([] as HTMLElement[]).some.call((el as HTMLElement).children, function (x) { return INLINE.test(x.tagName); })) return common({ type: "group", blocks: list(el, S, []) as LessonBlock[] | undefined }, el, []);
    return null;
  }
  function list(el: ChildNode, S: { n: number; kept: number; exam?: number ; why?: any }, skip: HTMLElement[]) {
    var out: Partial<LessonBlock & { _ok: number }>[] = [], loose: { type: string; id: string; html: string } = null!, flush = function () { if (loose && loose.html.trim()) { loose.html = loose.html.trim(); S.n++; S.kept++; out.push(loose); } loose = null!; };
    ([] as ChildNode[]).forEach.call(el.childNodes, function (n) {
      if (skip.indexOf(n as HTMLElement) >= 0 || n.nodeType === 8) return;
      if (n.nodeType === 3 || (n.nodeType === 1 && INLINE.test((n as HTMLElement).tagName))) { if (n.nodeType === 3 && !n.nodeValue!.trim() && !loose) return; loose = loose || { type: "html", id: F.newId(), html: "" }; loose.html += n.nodeType === 3 ? F.esc(n.nodeValue) : (n as HTMLElement).outerHTML; return; }
      if (n.nodeType !== 1) return; flush(); if (/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test((n as HTMLElement).tagName)) return;
      var was = [S.n, S.kept], b = guess(n, S); S.n = b ? S.n : was[0]; if (b) { b = Object.assign({ type: b.type, id: F.newId() }, b); var ok = b._ok || same(b, n as HTMLElement); delete b._ok; if (!ok) { b = null; S.n = was[0]; S.kept = was[1]; } }
      if (!b) { b = { type: "html", id: F.newId(), html: (n as HTMLElement).outerHTML }; S.kept++; (S.why = S.why || []).push((n as HTMLElement).tagName + "." + (n as HTMLElement).className); } S.n++; out.push(b);
    });
    flush(); return out;
  }

  /* ================================================================ its scripts */
  /* a script that is one big (function(){ … })() around everything is opened up, so its parts can be told apart */
  function unwrap(s: string) { var m = /^\s*(?:\/\*(?:(?!\*\/)[\s\S])*\*\/\s*)*(?:"use strict";|'use strict';)?\s*\(function\s*\(\)\s*\{\s*\n([\s\S]*)\n\}\)\(\);?\s*$/.exec(s); return m && !/\n\}\)\(\);?\s*\n[^\s]/.test(m[1].slice(0, 400)) && (m[1].match(/^\(function/gm) || []).length > 1 ? m[1].replace(/^\s*['"]use strict['"];?/, "").replace(/^(const|let) /gm, "var ") : s; }
  var PAGE = /^\/\*[-= ]*\s*(Theme|TOC|theme switch|reading progress|Figures: tap|Phones and tablets|Course materials|figure zoom|zoom)/i;
  /* the pieces of a script: a function that runs once and only touches one demo belongs to that demo, the rest is shared */
  function pieces(src: string) {
    var L = unwrap(src).split("\n"), out = [], buf = [], head: string | undefined = "", i = 0;
    var push = function (p: { text: string }) { if (p.text.trim()) out.push(p); };
    while (i < L.length) {
      if (/^\(function\s*\w*\s*\(\)\s*\{/.test(L[i])) {
        while (buf.length && /^\s*$/.test(buf[buf.length - 1])) buf.pop(); if (buf.length && /^\/\*.*\*\/\s*$/.test(buf[buf.length - 1])) head = buf.pop(); push({ text: buf.join("\n") }); buf = [];
        var a = i; if (!/\}\)\(\);?\s*$/.test(L[i])) while (++i < L.length && !/^\}\)\(\);?/.test(L[i])); var body = L.slice(a, i + 1).join("\n"); out.push({ head: head, once: true, text: body.replace(/^\(function\s*\w*\s*\(\)\s*\{\n?/, "").replace(/\n?\}\)\(\);?\s*(\/\/.*)?$/, ""), whole: body }); head = ""; i++;
      } else buf.push(L[i++]);
    }
    push({ text: buf.join("\n") }); return out;
  }
  function fns(q: unknown) { return JSON.parse(JSON.stringify(q, function (k, v) { return typeof v === "function" ? { $fn: v.toString() } : v; })); }
  function bankOf(src: string) { var w = (({}) as any); new Function("window", src)(w); return w.QUIZ_BANK || null; }

  function read(html: string, o: { known?: ((a0: string) => unknown); get?: ((a0: string) => any); image?: ((a0: string) => any) }) {
    o = o || {}; var doc = new DOMParser().parseFromString(html, "text/html"), S: { n: number; kept: number; exam: number ; why?: string } = { n: 0, kept: 0 } as { n: number; kept: number; exam: number }, missing: (string | null)[] = [], main = doc.querySelector("main") || doc.body, ours = !!main.querySelector("section.chapter .chapter-head");
    all(doc, 'meta,base,noscript').forEach(function (x) { x.remove(); });
    /* its scripts, in the order they run: taken before the text is moved about */
    var run = all(doc, "script").filter(function (s) { return !(s as HTMLInputElement).type || /javascript|^module$/.test((s as HTMLInputElement).type); });
    var L: Lesson = { format: "spacebar-lesson", v: 1, title: "", course: "", label: "", intro: [], chapters: [], quiz: {} } as Lesson;
    if (ours) {
      var hero = main.querySelector("header.hero"), bar = hero && hero.querySelector(".slidebar"), h1 = main.querySelector("h1"); L.title = h1 ? txt(h1) : F.esc(doc.title);
      if (bar) { var sp = bar.querySelectorAll("span"); L.course = sp[0] ? txt(sp[0]) : ""; L.label = sp[1] ? txt(sp[1]) : ""; } if (hero) L.intro = list(hero, S, [bar, h1]) as LessonBlock[] | undefined;
      all(main, ":scope>section.chapter").forEach(function (c) { var hd = c.querySelector(":scope>.chapter-head"), h3 = hd ? null : c.querySelector(":scope>h3"), num = hd && hd.querySelector(".num"), h2 = hd && hd.querySelector("h2"), rf = hd && hd.nextElementSibling; rf = rf && rf.matches(".refs") ? rf : null; L.chapters.push(Object.assign({ id: c.id, num: num ? txt(num) : "", title: h2 ? txt(h2) : h3 ? txt(h3) : c.id }, rf ? { refs: (guess(rf, S)).items } : {}, { blocks: list(c, S, [hd, rf as HTMLElement, h3!]) }) as LessonChapter); });
      /* names in the contents list that aren't simply the heading */
      var menu: Record<string, string> = {}; all(doc, "#toc-nav a[href^='#']").forEach(function (a) { menu[a.getAttribute("href")!.slice(1)] = txt(a); }); if (Object.keys(menu).length) {
        if (menu.start) L.startMenu = menu.start; var plain = parse(F.menu(L)), auto: Record<string, string> = {}; all(plain, "a").forEach(function (a) { auto[a.getAttribute("href")!.slice(1)] = txt(a); });
        L.chapters.forEach(function (c) { if (menu[c.id] && menu[c.id] !== auto[c.id]) c.menu = menu[c.id]; }); F.each(L, function (b) { var k = b.anchor; if (!k || (b.type !== "section" && b.type !== "heading")) return; if (menu[k] == null) b.menu = ""; else if (menu[k] !== auto[k]) b.menu = menu[k]; });
      }
      var css = all(doc, "style").map(function (s) { return s.textContent; }).join("\n");
      (L as any)._css = css;
    } else { run.forEach(function (x) { x.remove(); }); generic(main, L, S, doc); }
    if (S.exam) S.exam = 1;

    return run.reduce(function (p, s) {
      return p.then(function (acc: { url?: string; text: string | null }[]) { var u = s.getAttribute("src"); if (!u) { acc.push((({ text: s.textContent }))); return acc; } if (o.known && o.known(u)) return acc; if (!o.get) { missing.push(u); return acc; } return o.get(u).then(function (t: string) { acc.push((({ url: u, text: t }) as { url?: string; text: string | null; })); return acc; }, function () { missing.push(u); return acc; }); });
    }, Promise.resolve([])).then(function (scripts) {
      var demos: { b: LessonBlock; ids: Record<string, number> }[] = []; F.each(L, function (b) { if (b.type === "demo") { var ids: Record<string, number> = {}; all(parse(b.html || ""), "[id]").forEach(function (x) { ids[x.id] = 1; }); if (b.anchor) ids[b.anchor] = 1; demos.push({ b: b, ids: ids }); } });
      var share: string[] = [];
      scripts.forEach(function (s: { text: string }) {
        if (/QUIZ_BANK\s*=/.test(s.text)) { var B = bankOf(s.text); if (B) { if (B.chapters) Object.keys(B.chapters).forEach(function (k) { L.quiz![k] = fns(B.chapters[k]); }); if (B.exam) L.exam = fns(B.exam); } return; }
        if (/window\.MathJax\s*=|getItem\(["']qc-theme/.test(s.text) && s.text.length < 1500) return; /* the page's own set-up */
        pieces(s.text).forEach(function (p) {
          if (p.once && (PAGE.test(p.head || "") || /toc-nav|theme-btn|theme-lbl|data-flip|data-dl/.test(p.whole))) return;
          if (!p.once) { share.push(p.text.trim()); return; }
          var lits: Record<string, number> = {}; p.text.replace(/["'`]#?([A-Za-z][\w-]*)["'`]/g, function (_, k) { lits[k] = 1; return _; }); p.text.replace(/["'`][^"'`\n]*#([A-Za-z][\w-]*)/g, function (_, k) { lits[k] = 1; return _; });
          var hit = demos.filter(function (d) { return Object.keys(lits).some(function (k) { return d.ids[k]; }); });
          if (hit.length === 1) { var b = hit[0].b; b.js = (b.js ? b.js + "\n\n" : "") + p.text.replace(/^\n+|\s+$/g, ""); } else share.push((p.head ? p.head + "\n" : "") + p.whole);
        });
      });
      var code = share.filter(Boolean).join("\n\n"); if (code) L.code = code;
      /* pictures: each gets the name it has in Spacebar */
      var urls: Record<string, number> = {}; F.each(L, function (b) { if (b.image) urls[b.image] = 1; (b.images || []).forEach(function (x) { urls[x.image] = 1; }); if (b.html) all(parse(b.html), "img[src]").forEach(function (i) { urls[i.getAttribute("src")!] = 1; }); if (b.js) (b.js.match(/["'][^"'\s]+\.(webp|png|jpe?g|gif|svg)["']/g) || []).forEach(function (x) { urls[x.slice(1, -1)] = 1; }); });
      var names = Object.keys(urls).filter(function (u) { return u && !/^image:/.test(u); }); if (!o.image) return {};
      return names.reduce(function (p, u) { return p.then(function (m) { return o.image!(u).then(function (n: any) { if (n) (m as Record<string, any>)[u] = "image:" + n; else missing.push(u); return m; }, function () { missing.push(u); return m; }); }); }, Promise.resolve({}));
    }).then(function (map) {
      var swap = function (s: string) { Object.keys(map).forEach(function (u) { s = s.split('"' + u + '"').join('"' + (map as Record<string, any>)[u] + '"').split("'" + u + "'").join("'" + (map as Record<string, any>)[u] + "'"); }); return s; };
      F.each(L, function (b) { if ((map as Record<string, any>)[b.image!]) b.image = (map as Record<string, any>)[b.image!]; (b.images || []).forEach(function (x) { if ((map as Record<string, any>)[x.image]) x.image = (map as Record<string, any>)[x.image]; }); if (b.html) b.html = swap(b.html); if (b.js) b.js = swap(b.js); if (b.code) b.code = swap(b.code); }); if (L.code) L.code = swap(L.code);
      var css = (L as any)._css || ""; delete (L as any)._css; if (!Object.keys(L.quiz!).length) delete L.quiz; if (!L.exam) F.each(L, function (b, at, i) { if (b.type === "exam") at[i] = { type: "paragraph", id: b.id, text: "The final exam isn\u2019t in this lesson." }; }); if (!L.quiz) F.each(L, function (b, at, i) { if (b.type === "quiz") at.splice(i, 1); });
      return { lesson: L, css: css, blocks: S.n, kept: S.kept, why: S.why || [], missing: missing };
    });
  }
  /* any other page: h1 is the title, each h2 a chapter, each h3 a section */
  function generic(main: HTMLElement, L: Lesson, S: { n: number; kept: number; exam: number }, doc: Document) {
    all(main, "nav,style,link").forEach(function (x) { x.remove(); }); var h1 = main.querySelector("h1"), one = h1 ? main.querySelectorAll("h1").length === 1 : true; L.title = h1 && one ? h1.innerHTML.trim() : F.esc(doc.title || "Untitled lesson"); if (h1 && one) h1.remove();
    var top = one ? "H2" : "H1", sub = one ? "H3" : "H2", flat: ChildNode[] = []; /* wrappers around headings are opened, everything else stays whole */
    (function go(el) { ([] as ChildNode[]).forEach.call(el.childNodes, function (n) { if (n.nodeType === 1 && !/^H[1-6]$/.test((n as HTMLElement).tagName) && (n as HTMLElement).querySelector(top + "," + sub)) go(n as HTMLElement); else flat.push(n); }); })(main);
    var ch: LessonChapter = null!, sec = null, holder = doc.createElement("div"), k = 0, m = 0, target = L.intro, flush = function () { var b = list(holder, S, []); b.forEach(function (x: any) { target!.push(x); }); holder = doc.createElement("div"); };
    flat.forEach(function (n) {
      if (n.nodeType === 1 && (n as HTMLTableElement).tagName === top) { flush(); k++; m = 0; ch = { id: "ch" + k, num: "Chapter " + k, title: (n as HTMLTableElement).innerHTML.trim(), blocks: [] }; L.chapters.push(ch); target = ch.blocks; }
      else if (n.nodeType === 1 && (n as HTMLTableElement).tagName === sub && ch) { flush(); m++; var t = (n as HTMLTableElement).innerHTML.trim(); sec = { type: "section", id: F.newId(), title: /^\d/.test(F.bare(t)) ? t : k + "." + m + " " + t, blocks: [] }; ch.blocks.push(sec); target = sec.blocks; }
      else { if (n.nodeType === 1) { if ((n as HTMLTableElement).tagName === "TABLE") { var w = doc.createElement("div"); w.className = "tbl"; (n as HTMLTableElement).removeAttribute("class"); (n as HTMLTableElement).removeAttribute("border"); if ((n as HTMLTableElement).rows[0] && !(n as HTMLTableElement).tHead && (n as HTMLTableElement).rows[0].querySelector("th")) { var th = (n as HTMLTableElement).createTHead(); th.appendChild((n as HTMLTableElement).rows[0]); } w.appendChild(n); n = w; } else if ((n as HTMLTableElement).tagName === "PRE") { (n as HTMLTableElement).className = "code"; var co = (n as HTMLTableElement).querySelector("code"); if (co) n.textContent = co.textContent; } else if ((n as HTMLTableElement).tagName === "BLOCKQUOTE") { var q = doc.createElement("div"); q.className = "call key"; q.innerHTML = '<span class="tag">Note</span>' + (n as HTMLTableElement).innerHTML; n = q; } else if ((n as HTMLTableElement).tagName === "IMG" || ((n as HTMLTableElement).tagName === "FIGURE" && (n as HTMLTableElement).querySelector("img"))) { var i = (n as HTMLTableElement).tagName === "IMG" ? n : (n as HTMLTableElement).querySelector("img"), c = (n as HTMLTableElement).querySelector && (n as HTMLTableElement).querySelector("figcaption"), fg = doc.createElement("figure"); fg.className = "fig md"; fg.innerHTML = '<span class="frame"></span>' + (c ? "<figcaption>" + c.innerHTML + "</figcaption>" : ""); ["class", "style", "id", "srcset", "sizes"].forEach(function (a) { (i as HTMLElement).removeAttribute(a); }); fg.firstChild!.appendChild(i); n = fg; } else if (/^(P|UL|OL|H4)$/.test((n as HTMLTableElement).tagName)) { (n as HTMLTableElement).removeAttribute("class"); (n as HTMLTableElement).removeAttribute("style"); } } holder.appendChild((n.cloneNode as any) ? n : n); }
    });
    flush(); if (!L.chapters.length) { L.chapters.push({ id: "ch1", num: "Chapter 1", title: L.title, blocks: L.intro! }); L.intro = []; }
  }
  window.LessonImport = { read: read, canon: canon };
})();

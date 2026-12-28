
import type { Note } from "@/models/note.ts";
import type { FileMeta } from "@/models/file.ts";
import type { ImportFile } from "@/view-models/import.ts";

export interface MarksField {
  path: (href: string, dir: string) => ImportFile;
  name: (t: string, dir: string) => ImportFile;
}

export interface PageSum {
  inline: number;
  files: number;
  lost: number;
  notes: ImportFile[];
}

export interface PICState {
  png: string;
  jpg: string;
  jpeg: string;
  gif: string;
  webp: string;
  avif: string;
  bmp: string;
  svg: string;
}
export interface KINDState {
  tip: string;
  hint: string;
  success: string;
  check: string;
  done: string;
  warning: string;
  caution: string;
  attention: string;
  danger: string;
  error: string;
  bug: string;
  failure: string;
  fail: string;
  missing: string;
  question: string;
  help: string;
  faq: string;
}

NotesApp.part(function (App) {
  "use strict";
  var esc = App.esc, uid = App.uid, U = App.U, toast = App.toast;
  App.bringIn = bringIn;

  var PIC: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", avif: "image/avif", bmp: "image/bmp", svg: "image/svg+xml" };
  var TYPE = Object.assign({ pdf: "application/pdf", mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", mp4: "video/mp4", webm: "video/webm" }, PIC);
  var KIND: Record<string, string> = { tip: "tip", hint: "tip", success: "tip", check: "tip", done: "tip", warning: "warn", caution: "warn", attention: "warn", danger: "warn", error: "warn", bug: "warn", failure: "warn", fail: "warn", missing: "warn", question: "q", help: "q", faq: "q" };
  var SMALL = 120000, ROOM = 1500000, MOST = 5000, BIG = 800 * 1048576;
  function ext(p: string) { var m = /\.([a-z0-9]+)$/i.exec(p); return m ? m[1].toLowerCase() : ""; }
  function bare(s: string) { return s.replace(/\.[^.\/]+$/, "").replace(/\s+[0-9a-f]{32}(_all)?$/i, "").trim(); }
  function last(p: string) { return p.slice(p.lastIndexOf("/") + 1); }
  function up(p: string) { var i = p.lastIndexOf("/"); return i < 0 ? "" : p.slice(0, i); }

  async function unzip(blob: Blob, into: ImportFile[], left: { n: number; size: number; deep: number }) {
    var size = blob.size, tail = new DataView(await blob.slice(Math.max(0, size - 65557)).arrayBuffer()), at = tail.byteLength - 22;
    while (at >= 0 && tail.getUint32(at, true) !== 0x06054b50) at--; if (at < 0) throw new Error("That zip couldn’t be read.");
    var dv = new DataView(await blob.slice(tail.getUint32(at + 16, true), tail.getUint32(at + 16, true) + tail.getUint32(at + 12, true)).arrayBuffer()), o = 0, dec = new TextDecoder();
    while (o + 46 <= dv.byteLength && dv.getUint32(o, true) === 0x02014b50) {
      var flag = dv.getUint16(o + 8, true), how = dv.getUint16(o + 10, true), packed = dv.getUint32(o + 20, true), full = dv.getUint32(o + 24, true), n = dv.getUint16(o + 28, true), name = dec.decode(new Uint8Array(dv.buffer, dv.byteOffset + o + 46, n)).replace(/\\/g, "/"), pos = dv.getUint32(o + 42, true);
      o += 46 + n + dv.getUint16(o + 30, true) + dv.getUint16(o + 32, true);
      if (/\/$/.test(name) || /(^|\/)(__MACOSX|\.[^\/]*)(\/|$)/.test(name) || (how !== 0 && how !== 8)) continue; if (flag & 1) throw new Error("That zip has a password. Unlock it first.");
      left.n--; left.size -= full; if (left.n < 0 || left.size < 0) throw new Error("That zip is too big. Import it in parts.");
      var h = new DataView(await blob.slice(pos, pos + 30).arrayBuffer()), from = pos + 30 + h.getUint16(26, true) + h.getUint16(28, true), raw = blob.slice(from, from + packed);
      var out = how ? await inflate(raw, full) : raw;
      if (ext(name) === "zip" && left.deep-- > 0) await unzip(out, into, left); else into.push({ path: name, blob: out });
    }
  }
  /* no more than the zip says it holds, so a small file can't unpack into an endless one */
  async function inflate(raw: Blob, full: number) {
    var rd = raw.stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), parts = [], n = 0, x;
    while (!(x = await rd.read()).done) { n += x.value.length; if (n > full) { rd.cancel(); throw new Error("That zip couldn’t be read."); } parts.push(x.value); } return new Blob(parts);
  }

  function finder(all: ImportFile[]) {
    var byPath: Record<string, ImportFile> = {}, byName: Record<string, any[]> = {}; all.forEach(function (e) { byPath[e.path.toLowerCase()] = e; var k = last(e.path).toLowerCase(); (byName[k] = byName[k] || []).push(e); });
    var near = function (L: { path: string }[], dir: string) { return L && (L.filter(function (e) { return up(e.path) === dir; })[0] || L[0]); };
    return {
      path: function (href: string, dir: string) { var p = href.replace(/[?#].*$/, ""); try { p = decodeURIComponent(p); } catch (e) {} var out = p[0] === "/" ? [] : dir ? dir.split("/") : []; p.split("/").forEach(function (s) { if (s === "..") out.pop(); else if (s && s !== ".") out.push(s); }); return byPath[out.join("/").toLowerCase()] || null; },
      name: function (t: string, dir: string) { t = t.trim().toLowerCase(); return byPath[t] || byPath[t + ".md"] || near(byName[last(t)], dir) || near(byName[last(t) + ".md"], dir) || null; }
    };
  }
  function marks(md: string, e: ImportFile, F: MarksField, files: { path: any; blob: any }[]) {
    var dir = up(e.path), file = function (x: ImportFile) { var i = files.indexOf(x); if (i < 0) i = files.push(x) - 1; return "https://file.invalid/" + i; };
    var one = function (t: string) {
      return t.replace(/%%[\s\S]*?%%/g, "").replace(/(!?)\[\[([^\[\]|#\\\n]*)(#[^\[\]|\\\n]*)?(?:\\?\|([^\[\]\n]*))?\]\]/g, function (m, pic, name, head, as) {
        var x = name.trim() && F.name(name, dir), label = (as || "").trim(); if (x && x.id) return "[" + (pic || !label ? last(name).replace(/\.md$/i, "").trim() : label) + "](#note=" + x.id + ")"; if (x) return (pic ? "!" : "") + "[" + (label && !/^\d+(x\d+)?$/.test(label) ? label : last(x.path)) + "](" + file(x) + ")"; return !name.trim() && head ? label || head.slice(1) : m;
      }).replace(/(!?)\[([^\]\n]*)\]\((<[^>\n]+>|(?:[^()\n]|\([^()\n]*\))+)\)/g, function (m, pic, label, href) {
        href = href.replace(/^<|>$/g, "").replace(/\s+"[^"]*"$/, "").trim(); if (/^([a-z][a-z0-9+.-]*:|#)/i.test(href)) return pic + "[" + label + "](" + href.replace(/\(/g, "%28").replace(/\)/g, "%29") + ")";
        var x = F.path(href, dir); if (x && x.id) return "[" + (label || x.title) + "](#note=" + x.id + ")"; if (x) return (pic ? "!" : "") + "[" + (label || last(x.path)) + "](" + file(x) + ")"; return label;
      }).replace(/[ \t]+\^[\w-]+[ \t]*$/gm, "");
    };
    return md.split(/(^[ \t]*```[\s\S]*?^[ \t]*```[^\n]*$)/m).map(function (s, i) { return i % 2 ? s : s.split(/(`[^`\n]+`)/).map(function (q, k) { return k % 2 ? q : one(q); }).join(""); }).join("");
  }
  function front(md: string) {
    var m = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(md), tags: string[] = []; if (!m || !/^[\w -]+:/m.test(m[1])) return { md: md, tags: tags };
    var t = /^tags?:[ \t]*(.*)((?:\r?\n[ \t]*-[ \t]+.*)*)/mi.exec(m[1]); if (t) tags = t[1].replace(/^\[|\]$/g, "").split(/[,\s]+/).concat(t[2].split(/\r?\n[ \t]*-[ \t]+/)).map(function (x) { return x.replace(/^["'#]+|["']+$/g, "").trim().slice(0, 24); }).filter(function (x, i, L) { return x && L.indexOf(x) === i; }).slice(0, 12);
    return { md: md.slice(m[0].length), tags: tags };
  }
  function csv(t: string) {
    var rows: any[][] = [[]], cell = "", q = false; t = t.replace(/^\uFEFF/, "");
    for (var i = 0; i < t.length; i++) { var c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; } else if (c === '"') q = true; else if (c === ",") { rows[rows.length - 1].push(cell); cell = ""; } else if (c === "\n") { rows[rows.length - 1].push(cell.replace(/\r$/, "")); cell = ""; rows.push([]); } else cell += c; }
    rows[rows.length - 1].push(cell); return rows.filter(function (r) { return r.length > 1 || r[0].trim(); }).slice(0, 1000);
  }
  function box(doc: Document, kind: string, shut: boolean) { var d = doc.createElement("div"); d.className = "callout"; d.setAttribute("data-kind", kind); if (shut) d.setAttribute("data-shut", "1"); return d; }
  function boxes(doc: Document) {
    ([] as HTMLElement[]).slice.call(doc.querySelectorAll("blockquote")).forEach(function (b) {
      var p = b.firstElementChild, t = p && p.firstChild, m = t && t.nodeType === 3 && /^\s*\[!([\w-]+)(?:\|[^\]]*)?\]([+-]?)[ \t]*/.exec(t.nodeValue!); if (!m) return;
      t!.nodeValue = t!.nodeValue!.slice(m[0].length); var d = box(doc, m[2] ? "fold" : KIND[m[1].toLowerCase()] || "key", m[2] === "-"), cut = p!.querySelector("br"), head = doc.createElement("p");
      while (p!.firstChild && p!.firstChild !== cut) head.appendChild(p!.firstChild); if (cut) cut.remove(); if (!p!.firstChild) p!.remove();
      if (!head.textContent.trim() && m[2]) head.textContent = m[1][0].toUpperCase() + m[1].slice(1); if (head.textContent.trim()) { if (!m[2]) { var s = doc.createElement("strong"); while (head.firstChild) s.appendChild(head.firstChild); head.appendChild(s); } d.appendChild(head); }
      while (b.firstChild) d.appendChild(b.firstChild); b.replaceWith(d);
    });
  }
  function days(doc: Document) { doc.querySelectorAll("ul.checklist>li").forEach(function (li) { ([] as ChildNode[]).forEach.call(li.childNodes, function (t) { var m = t.nodeType === 3 && /\s*\u{1F4C5}\s*(\d{4}-\d\d-\d\d)/u.exec(t.nodeValue!); if (m) { li.setAttribute("data-due", m[1]); t.nodeValue = t.nodeValue!.replace(m[0], ""); } }); }); }
  function web(doc: Document, e: ImportFile, F: MarksField, files: { path: any; blob: any }[]) {
    var dir = up(e.path); doc.querySelectorAll("script,style,.page-title,.page-header-icon,.page-cover-image").forEach(function (x) { x.remove(); });
    ([] as HTMLElement[]).slice.call(doc.querySelectorAll("details")).reverse().forEach(function (x) { var d = box(doc, "fold", !(x as HTMLDialogElement).open), s = x.querySelector(":scope>summary"), p = doc.createElement("p"); if (s) { while (s.firstChild) p.appendChild(s.firstChild); s.remove(); } d.appendChild(p); while (x.firstChild) d.appendChild(x.firstChild); x.replaceWith(d); });
    doc.querySelectorAll("ul.to-do-list").forEach(function (u) { u.className = "checklist"; ([] as HTMLElement[]).forEach.call(u.children, function (li) { var c = li.querySelector(".checkbox"); li.setAttribute("data-checked", c && c.classList.contains("checkbox-on") ? "true" : "false"); if (c) c.remove(); }); });
    doc.querySelectorAll("a[href],img[src]").forEach(function (x) {
      var k = x.tagName === "A" ? "href" : "src", h = x.getAttribute(k); if (/^([a-z][a-z0-9+.-]*:|#)/i.test(h!)) return; var to = F.path(h!, dir); if (!to) return;
      if (to.id) x.setAttribute("href", "#note=" + to.id); else { var i = files.indexOf(to); if (i < 0) i = files.push(to) - 1; if (k === "href" && x.querySelector("img")) x.replaceWith.apply(x, ([] as ChildNode[]).slice.call(x.childNodes)); else x.setAttribute(k, "https://file.invalid/" + i); }
    });
  }
  function dataUrl(b: Blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(b); }); }
  async function page(doc: Document, e: { path: string[]; blob: any; id?: string; title?: string; tags?: string[] }, files: any[], sum: PageSum) {
    var tail = new Map(), L = ([] as HTMLElement[]).slice.call(doc.querySelectorAll('img[src^="https://file.invalid/"],a[href^="https://file.invalid/"]'));
    for (var i = 0; i < L.length; i++) {
      var x = L[i], f = files[+(x.getAttribute("src") || x.getAttribute("href"))!.split("/").pop()!], name = last(f.path), type = TYPE[ext(name)] || "", pic = !!PIC[ext(name)];
      if (x.tagName === "IMG" && pic && ext(name) !== "svg" && f.blob.size <= SMALL && sum.inline + f.blob.size < ROOM) { sum.inline += f.blob.size; x.setAttribute("src", ((await dataUrl(new Blob([f.blob], { type: type }))) as string | number | boolean)); continue; }
      var emb = null; if (sum.files > 0) { sum.files--; var m = await App.saveBlob(new File([f.blob], name, { type: type }), { att: true, note: e.id } as FileMeta).catch(function () { return null; }); if (m) { emb = doc.createElement("div"); emb.className = "emb"; emb.setAttribute("data-kind", "file"); emb.setAttribute("data-file", m.id); emb.setAttribute("data-name", name); } }
      if (!emb) sum.lost++; var top: ParentNode = x; while (top.parentNode && top.parentNode !== doc.body) top = top.parentNode;
      if (x.tagName === "A") x.replaceWith.apply(x, ([] as ChildNode[]).slice.call(x.childNodes)); else x.remove(); if (emb) { var after = tail.get(top) || top; if (after.parentNode) after.after(emb); else doc.body.appendChild(emb); tail.set(top, emb); }
      if (top.parentNode && /^P$/.test((top as HTMLElement).tagName) && !top.textContent!.trim() && !top.querySelector("img")) (top as HTMLElement).remove();
    }
  }
  async function make(e: { path: any; blob: any; id?: string; title?: string; tags?: string[] ; cutHead?: boolean }, F: any, inZip: number, sum: { inline: number; files: number; lost: number; notes: ImportFile[] }) {
    var files: { path: string[]; blob: any }[] = [], t = await e.blob.text(), k = ext(e.path), parse = function (h: string) { return new DOMParser().parseFromString("<body>" + h + "</body>", "text/html"); }, doc;
    if (k === "csv") {
      var rows = csv(t), dir = e.path.replace(/(_all)?\.csv$/i, ""), dir2 = (up(e.path) ? up(e.path) + "/" : "") + bare(last(e.path)), cell = function (c: string, i: number, r: number) { var to = i === 0 && r > 0 && c.trim() && sum.notes.filter(function (n) { return (up(n.path) === dir || up(n.path) === dir2) && n.title === c.trim(); })[0]; return to ? '<a href="#note=' + to.id + '">' + esc(c) + "</a>" : esc(c); };
      doc = parse("<table>" + rows.map(function (r, i) { var g = i ? "td" : "th"; return (i ? "" : "<thead>") + "<tr>" + r.map(function (c, j) { return "<" + g + ">" + cell(c, j, i) + "</" + g + ">"; }).join("") + "</tr>" + (i ? "" : "</thead><tbody>"); }).join("") + "</tbody></table>");
    } else if (/^html?$/.test(k)) { doc = new DOMParser().parseFromString(t, "text/html"); web(doc, e, F, files); }
    else {
      var fm = front(t), md = fm.md; e.tags = fm.tags;
      if (e.cutHead) md = md.replace(/^\s*#\s+.+(\r?\n|$)/, ""); if (k !== "txt") md = marks(md, e, F, files);
      var h = App.mdToHtml(md, inZip || k === "txt" || /^\s*>\s*\[!/m.test(md)); if (/\\\(|\\\[|\$\$|\$[^$\n]*[\\^_=][^$\n]*\$/.test(md)) h = HubMath.fromAi(h); doc = parse(h); boxes(doc); days(doc);
    }
    await page(doc, e, files, sum); return App.clean(doc.body.innerHTML, true).replace(/^(<p>\s*<\/p>)+/, "") || "<p><br></p>";
  }
  async function name(e: { path: string; blob: Blob; id?: string; title?: string; tags?: string[] ; cutHead?: boolean }, inZip: number) {
    var k = ext(e.path), t = bare(last(e.path)); e.title = t;
    if (k === "md" || k === "markdown") { var m = /^\s*#\s+(.+?)\s*#*\s*(\r?\n|$)/.exec(front(await e.blob.slice(0, 4000).text()).md), h = m && m[1].replace(/[*_`]/g, "").trim(), notion = /\s[0-9a-f]{32}\.\w+$/i.test(e.path); if (h && (notion || !inZip || h.toLowerCase() === t.toLowerCase())) { e.title = h; e.cutHead = true; } }
    if (/^html?$/.test(k)) { var d = /<title>([^<]*)<\/title>/i.exec(await e.blob.slice(0, 200000).text()); if (d && d[1].trim()) { var x = document.createElement("textarea"); x.innerHTML = d[1]; e.title = x.value.trim(); } }
    e.title = (e.title || "Untitled").replace(/\s+/g, " ").slice(0, 200);
  }
  async function bringIn(list: File[]) {
    var bz = App.busy("Importing"), all = [], zips = 0, top = "";
    try {
      var left = { n: MOST, size: BIG, deep: 20 };
      for (var i = 0; i < list.length; i++) { var f = list[i]; if (ext(f.name) === "zip") { zips++; top = bare(f.name); await unzip(f, all, left); } else all.push({ path: f.name, blob: f } as ImportFile); }
      var notes = all.filter(function (e) { return /^(md|markdown|txt|html?|csv)$/.test(ext(e.path)); });
      notes = notes.filter(function (e) { if (!/_all\.csv$/i.test(e.path)) return true; var v = notes.filter(function (x) { return x.path.toLowerCase() === e.path.toLowerCase().replace(/_all\.csv$/, ".csv"); })[0]; if (v) v.blob = e.blob; return !v; });
      if (!notes.length) { (bz.done)(); return toast("No notes in there. It takes Markdown, text, web pages, and zips from Notion or Obsidian."); }
      if (!HubGuest.room("notes", notes.length)) return (bz.done)();
      if (zips) { var r0 = notes[0].path.split("/")[0], same = notes.every(function (e) { return e.path.indexOf(r0 + "/") === 0; }); if (same) { top = bare(r0 + ".x"); all.forEach(function (e) { e.path = e.path.indexOf(r0 + "/") === 0 ? e.path.slice(r0.length + 1) : e.path; }); } if (/^(export(block)?-)?[0-9a-f-]{30,}/i.test(top)) top = "Notion"; }
      for (i = 0; i < notes.length; i++) { notes[i].id = uid() + i.toString(36); await name(notes[i], zips); }
      var F = finder(all), made = 0, first = null, now = Date.now(), home = App.root(), dirs: Record<string, any> = {}, sum = { inline: 0, files: HubGuest.on() && !StudyHubSync.local ? 0 : 1000, lost: 0, notes: notes };
      var folder = function (p: string) { if (!zips) return home; if (dirs[p]) return dirs[p]; var f: any = { id: uid() + Object.keys(dirs).length.toString(36), n: (p ? bare(last(p) + ".x") : top || "Imported").slice(0, 60), c: App.nextColor(), parent: p ? folder(up(p)) : home }; App.FOLDERS.push(f); return (dirs[p] = f.id); };
      for (i = 0; i < notes.length; i++) {
        var e = notes[i], html = await make(e, F, zips, sum), n: Note = { id: e.id, title: e.title, html: html, subject: "", folder: folder(up(e.path)), tags: e.tags || [], pinned: false, created: now, updated: now - i, trashed: 0 } as Note;
        App.N[n.id] = n; if (!App.persist(n)) { delete App.N[n.id]; break; } made++; first = first || n.id; bz.set((i + 1) / notes.length);
      }
      if (zips) { App.saveFolders(); if (dirs[""]) U.open[dirs[""]] = true; } U.folder = "all"; (bz.done)(); if (first) App.openNote(first); else App.renderSide();
      toast("Imported " + App.plural(made, "note") + (sum.lost ? ". " + App.plural(sum.lost, "file") + " couldn’t come along" : ""));
    } catch (x) { console.error(x); (bz.done)(); if (zips) App.saveFolders(); App.renderSide(); toast(/zip/.test((x as Error).message) ? (x as Error).message : "That couldn’t be imported."); }
  }
});

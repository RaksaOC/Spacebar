/* Markdown to a note and back */

export interface FENCEState {
  python: string;
  javascript: string;
  jsx: string;
  typescript: string;
  tsx: string;
  "c++": string;
  "c#": string;
  csharp: string;
  bash: string;
  shell: string;
  zsh: string;
  golang: string;
  rs: string;
  rb: string;
  kt: string;
  yml: string;
  ps1: string;
  hs: string;
  jl: string;
  pl: string;
  dockerfile: string;
  makefile: string;
  svg: string;
  tex: string;
  assembly: string;
  "f#": string;
}

NotesApp.part(function (App) {
  "use strict";
  /* from the files before this one */
  var esc = App.esc, safeUrl = App.safeUrl;
  /* for the other files */
  App.mdToHtml = mdToHtml; App.toMd = toMd;

  function mdInline(s: string) {
    var codes: any[] = [];
    s = s.replace(/`([^`]+)`/g, function (m, c) { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
    s = esc(s);
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (m, a, u) { u = u.replace(/&amp;/g, "&"); return safeUrl(u, true) ? '<img src="' + esc(u) + '" alt="' + a + '">' : m; });
    s = s.replace(/\[\[([^\[\]|#]+)(#[^\[\]|]*)?(?:\|([^\[\]]+))?\]\]/g, function (m, t, h, as) { var d = document.createElement("textarea"); d.innerHTML = t; var n = App.noteByTitle(d.value); return n ? '<a href="#note=' + n.id + '">' + (as || t) + "</a>" : m; });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) { u = u.replace(/&amp;/g, "&"); return safeUrl(u) ? '<a href="' + esc(u) + '">' + t + "</a>" : m; });
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, '$1<a href="$2">$2</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/__([^_]+)__/g, "<strong>$1</strong>")
      .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, "$1<em>$2</em>").replace(/(^|[^\w])_([^_\s][^_]*?)_(?!\w)/g, "$1<em>$2</em>")
      .replace(/~~([^~]+)~~/g, "<s>$1</s>").replace(/==([^=]+)==/g, "<mark>$1</mark>");
    return s.replace(/\u0000(\d+)\u0000/g, function (m, i) { return "<code>" + esc(codes[+i]) + "</code>"; });
  }
  /* the language written after ``` */
  var FENCE: Record<string, string> = { python: "py", javascript: "js", jsx: "js", typescript: "ts", tsx: "ts", "c++": "cpp", "c#": "cs", csharp: "cs", bash: "sh", shell: "sh", zsh: "sh", golang: "go", rs: "rust", rb: "ruby", kt: "kotlin", yml: "yaml", ps1: "powershell", hs: "haskell", jl: "julia", pl: "perl", dockerfile: "docker", makefile: "make", svg: "xml", tex: "latex", assembly: "asm", "f#": "fsharp" };
  function fence(ln: string) { var l = (ln.replace(/^\s*`+\s*/, "").match(/^[\w#+-]+/) || [""])[0].toLowerCase(); l = FENCE[l] || l; return window.HubCode && HubCode.names[l] ? l : ""; }
  function mdToHtml(md: string, breaks: number | boolean): unknown {
    var L = String(md).replace(/\r\n?/g, "\n").split("\n"), out = [], i = 0, para: string[] = [];
    function flush() { if (para.length) { out.push("<p>" + para.map(mdInline).join(breaks ? "<br>" : " ") + "</p>"); para = []; } }
    var listRe = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
    while (i < L.length) {
      var ln = L[i], m;
      if (/^\s*```/.test(ln)) { flush(); var code = [], cl = fence(ln); i++; while (i < L.length && !/^\s*```/.test(L[i])) code.push(L[i++]); i++; out.push("<pre" + (cl ? ' data-lang="' + cl + '"' : "") + ">" + esc(code.join("\n")) + "</pre>"); continue; }
      if ((m = ln.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/))) { flush(); var n = Math.min(3, m[1].length); out.push("<h" + n + ">" + mdInline(m[2]) + "</h" + n + ">"); i++; continue; }
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(ln)) { flush(); out.push("<hr>"); i++; continue; }
      if (/^\s*>/.test(ln)) { flush(); var q = []; while (i < L.length && /^\s*>/.test(L[i])) q.push(L[i++].replace(/^\s*>\s?/, "")); var al = q[0].match(/^\s*\[!(\w+)\]\s*(.*)$/), k = al && ({ note: "key", info: "key", important: "key", tip: "tip", success: "tip", warning: "warn", caution: "warn", danger: "warn", question: "q" } as Record<string, string>)[al[1].toLowerCase()]; if (k) { q[0] = al![2]; out.push('<div class="callout" data-kind="' + k + '">' + (mdToHtml(q.join("\n"), breaks) || "<p><br></p>") + "</div>"); continue; } out.push("<blockquote>" + mdToHtml(q.join("\n"), breaks) + "</blockquote>"); continue; }
      if (/\|/.test(ln) && i + 1 < L.length && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(L[i + 1])) {
        flush();
        var cells = function (r: string) { return r.trim().replace(/^\||\|$/g, "").split("|").map(function (c) { return mdInline(c.trim()); }); };
        var hd = cells(ln), rows = []; i += 2;
        while (i < L.length && /\|/.test(L[i]) && L[i].trim()) rows.push(cells(L[i++]));
        out.push("<table><thead><tr>" + hd.map(function (c) { return "<th>" + (c || "<br>") + "</th>"; }).join("") + "</tr></thead><tbody>" +
          rows.map(function (r) { return "<tr>" + hd.map(function (_, j) { return "<td>" + (r[j] || "<br>") + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>");
        continue;
      }
      if (listRe.test(ln)) {
        flush(); var items = [];
        while (i < L.length && (listRe.test(L[i]) || (/^\s{2,}\S/.test(L[i]) && items.length))) {
          var mm = L[i].match(listRe);
          if (!mm) { items[items.length - 1].text += " " + L[i].trim(); i++; continue; }
          var txt = mm[3], ck = null, cm = txt.match(/^\[( |x|X)\]\s+(.*)$/);
          if (cm) { ck = cm[1] !== " "; txt = cm[2]; }
          items.push({ ind: mm[1].replace(/\t/g, "    ").length, ord: /\d/.test(mm[2]), text: txt, check: ck }); i++;
        }
        out.push(listHtml(items)); continue;
      }
      if (!ln.trim()) { flush(); i++; continue; }
      para.push(ln.trim()); i++;
    }
    flush();
    return out.join("");
  }
  function listHtml(items: { ind: number; ord: boolean; text: string; check: boolean | null }[]) {
    var h = "", st: { ind: number; tag: string; chk: boolean }[] = [];
    items.forEach(function (it) {
      while (st.length && it.ind < st[st.length - 1].ind) h += "</li></" + st.pop()!.tag + ">";
      var top: { ind: number; tag: string; chk: boolean } | null = st[st.length - 1];
      /* a tick box after a plain point starts a list of its own */
      if (top && it.ind === top.ind && !it.ord && (it.check != null) !== top.chk) { h += "</li></" + st.pop()!.tag + ">"; top = null; }
      if (!top || it.ind > top.ind) { var tag = it.ord ? "ol" : "ul"; h += "<" + tag + (it.check != null && !it.ord ? ' class="checklist"' : "") + ">"; st.push({ ind: it.ind, tag: tag, chk: it.check != null && !it.ord }); }
      else h += "</li>";
      h += "<li" + (it.check != null ? ' data-checked="' + it.check + '"' : "") + ">" + mdInline(it.text);
    });
    while (st.length) h += "</li></" + st.pop()!.tag + ">";
    return h;
  }
  var CALLOUT_NAME: Record<string, string> = { key: "Key idea", warn: "Careful", tip: "Tip", q: "Question" };
  function toMd(root: Node) { return mdBlocks(root, 0).replace(/\n{3,}/g, "\n\n").trim() + "\n"; }
  function mdBlocks(node: Node, depth: number) {
    var s = "", inl = "";
    var flushInl = function () { if (inl.trim()) s += inl.trim() + "\n\n"; inl = ""; };
    for (var c: ChildNode | null = node.firstChild as HTMLElement; c; c = c.nextSibling) {
      if (c.nodeType === 3) { inl += c.nodeValue; continue; }
      if (c.nodeType !== 1) continue;
      var t = (c as HTMLElement).tagName;
      if (t === "DIV" && (c as HTMLElement).getAttribute("data-kind") === "yt") { flushInl(); s += "https://www.youtube.com/watch?v=" + (c as HTMLElement).getAttribute("data-id") + "\n\n"; continue; }
      if (t === "DIV" && (c as HTMLElement).getAttribute("data-kind") === "diagram") { flushInl(); s += "```mermaid\n" + (c as HTMLElement).getAttribute("data-src") + "\n```\n\n"; continue; }
      if (/^H[1-3]$/.test(t)) { flushInl(); s += "#".repeat(+t[1]) + " " + mdInl(c).trim() + "\n\n"; }
      else if (t === "P") { flushInl(); var p = mdInl(c).trim(); if (p) s += p + "\n\n"; }
      else if (t === "UL" || t === "OL") { flushInl(); s += mdList(c, depth) + "\n"; }
      else if (t === "BLOCKQUOTE") { flushInl(); s += mdBlocks(c, depth).trim().split("\n").map(function (l) { return "> " + l; }).join("\n") + "\n\n"; }
      else if (t === "DIV" && (c as HTMLElement).classList.contains("callout")) { flushInl(); s += (((c as HTMLElement).getAttribute("data-kind") === "fold" ? "" : "**" + (CALLOUT_NAME[(c as HTMLElement).getAttribute("data-kind")!] || "Note") + ":** ") + mdBlocks(c, depth).trim()).split("\n").map(function (l) { return "> " + l; }).join("\n") + "\n\n"; }
      else if (t === "PRE") { flushInl(); s += "```" + (/^[a-z]+$/.test((c as HTMLElement).getAttribute("data-lang") || "") && (c as HTMLElement).getAttribute("data-lang") !== "text" ? (c as HTMLElement).getAttribute("data-lang") : "") + "\n" + c.textContent!.replace(/\n$/, "") + "\n```\n\n"; }
      else if (t === "HR") { flushInl(); s += "---\n\n"; }
      else if (t === "TABLE") { flushInl(); s += mdTable(c) + "\n\n"; }
      else if (t === "IMG") { flushInl(); s += "![" + ((c as HTMLElement).getAttribute("alt") || "") + "](" + ((c as HTMLElement).getAttribute("src") || "") + ")\n\n"; }
      else if (t === "DIV") { flushInl(); s += mdBlocks(c, depth); }
      else inl += mdInl({ firstChild: c as HTMLElement, nextSibling: null, childNodes: [c] }, true);
    }
    flushInl();
    return s;
  }
  function mdInl(node: { firstChild?: HTMLElement; nextSibling?: unknown; childNodes: ChildNode[] } | ChildNode, single?: boolean) {
    var s = "", kids = single ? [node.firstChild] : node.childNodes;
    for (var i = 0; i < kids.length; i++) {
      var c = kids[i] as HTMLElement;
      if (c.nodeType === 3) { s += c.nodeValue!.replace(/\s+/g, " "); continue; }
      if (c.nodeType !== 1) continue;
      var t = c.tagName, inner = function () { return mdInl(c); };
      if (c.classList.contains("math")) { var dd = c.hasAttribute("data-block") ? "$$" : "$"; s += dd + c.getAttribute("data-tex") + dd; }
      else if (t === "STRONG" || t === "B") s += wrapMd("**", inner());
      else if (t === "EM" || t === "I") s += wrapMd("*", inner());
      else if (t === "S" || t === "STRIKE" || t === "DEL") s += wrapMd("~~", inner());
      else if (t === "CODE") s += "`" + c.textContent + "`";
      else if (t === "A" && App.linkedNote(c)) { var ln = App.N[App.linkedNote(c)], lt = ln && ln.title.trim(), li = c.textContent; s += "[[" + (lt && lt !== li ? lt + "|" : "") + li + "]]"; }
      else if (t === "A" && /^#(cite|ref|file)=/.test(c.getAttribute("href") || "")) s += inner();
      else if (t === "A") s += "[" + inner() + "](" + (c.getAttribute("href") || "") + ")";
      else if (t === "BR") s += "  \n";
      else if (t === "IMG") s += "![" + (c.getAttribute("alt") || "") + "](" + (c.getAttribute("src") || "") + ")";
      else if (t === "MARK" || (t === "SPAN" && c.style.backgroundColor && !/transparent/.test(c.style.backgroundColor))) s += wrapMd("==", inner());
      else if (t === "UL" || t === "OL") s += "\n" + mdList(c, 1);
      else if (t === "SUP" || t === "SUB") s += raised(inner(), t);
      else s += inner();
    }
    return s;
  }
  var RAISED = { SUP: "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207a\u207b\u207c\u207d\u207e\u207f", SUB: "\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208a\u208b\u208c\u208d\u208e\u2099" };
  function raised(x: string, t: "SUP" | "SUB") { return /^[0-9+=()n-]+$/.test(x) ? x.replace(/./g, function (c) { return RAISED[t]["0123456789+-=()n".indexOf(c)]; }) : x; }
  function wrapMd(m: string, x: string) { var a = x.match(/^\s*/)![0], b = x.match(/\s*$/)![0], core = x.trim(); return core ? a + m + core + m + b : x; }
  function mdList(list: ChildNode, depth: number) {
    var s = "", n = parseInt((list as HTMLElement).getAttribute("start")!, 10) || 1, chk = (list as HTMLElement).classList.contains("checklist");
    ([] as HTMLElement[]).forEach.call((list as HTMLElement).children, function (li) {
      if (li.tagName !== "LI") return;
      var nested = "", text = "";
      ([] as ChildNode[]).forEach.call(li.childNodes, function (c) {
        if (c.nodeType === 1 && ((c as HTMLElement).tagName === "UL" || (c as HTMLElement).tagName === "OL")) nested += mdList(c, depth + 1);
        else if (c.nodeType === 1 && (c as HTMLElement).tagName === "P") text += mdInl(c) + " ";
        else text += c.nodeType === 3 ? c.nodeValue!.replace(/\s+/g, " ") : mdInl({ childNodes: [c] });
      });
      var day = chk && li.getAttribute("data-due"), mark = (list as HTMLElement).tagName === "OL" ? (n++) + ". " : chk ? "- [" + (li.getAttribute("data-checked") === "true" ? "x" : " ") + "] " : "- ";
      s += "  ".repeat(depth) + mark + text.trim() + (day ? " \u{1F4C5} " + day : "") + "\n" + nested;
    });
    return s;
  }
  function mdTable(t: ChildNode) {
    var rows: string[][] = [];
    ([] as HTMLTableRowElement[]).slice.call((t as HTMLTableElement).rows).forEach(function (r, y) {
      var x = 0, row = rows[y] = rows[y] || [];
      ([] as HTMLTableCellElement[]).slice.call(r.cells).forEach(function (c) {
        while (row[x] !== undefined) x++;
        for (var j = 0; j < Math.max(1, c.rowSpan); j++) for (var k = 0; k < Math.max(1, c.colSpan); k++) { if (y + j < (t as HTMLTableElement).rows.length) (rows[y + j] = rows[y + j] || [])[x + k] = ""; }
        row[x] = mdInl(c).trim().replace(/\|/g, "\\|").replace(/\s*\n/g, " ");
      });
    });
    if (!rows.length) return "";
    var w = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    var line = function (r: string[]) { var a = []; for (var i = 0; i < w; i++) a.push(r[i] || ""); return "| " + a.join(" | ") + " |"; };
    return [line(rows[0]), "| " + new Array(w).fill("---").join(" | ") + " |"].concat(rows.slice(1).map(line)).join("\n");
  }
});

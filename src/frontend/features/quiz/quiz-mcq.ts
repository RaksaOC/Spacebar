/* Quiz bank questions as multiple choice, for the random quiz and, only the quick ones, for Class battle.
   src/backend/battle/battle.ts runs this file on the server too, so it can't use the DOM. */

export interface MixedQuery {
  why: string;
  t: string;
  q: string;
  o: unknown[];
  a: any;
  s: unknown[][];
  blanks: { opts: string[]; a: number; num: any; ans: string[] }[];
  text: string;
  pairs: string[][];
  extra: string;
  buckets: string[];
  items: number[][];
}

export interface AsMCQQuery {
  why: string;
  t: string;
  q: string;
  o: any[];
  a: number[];
  s: any[][];
  blanks: { opts: string[]; a: number; num: number; ans: string[] }[];
  text: string;
  pairs: string[][];
  extra: string;
  buckets: string[];
  items: number[][];
}

export interface QuickQuery {
  why: string;
  t: string;
  q: string;
  o: unknown[];
  a: number[];
  s: unknown[][];
  blanks: { opts: string[]; a: number; num: any; ans: string[] }[];
  text: string;
  pairs: string[][];
  extra: string;
  buckets: string[];
  items: number[][];
}


export interface ENTState {
  amp: string;
  lt: string;
  gt: string;
  quot: string;
  nbsp: string;
}
export interface KEEPState {
  B: number;
  I: number;
  EM: number;
  STRONG: number;
  CODE: number;
  SUB: number;
  SUP: number;
  BR: number;
  SPAN: number;
  U: number;
  P: number;
  UL: number;
  OL: number;
  LI: number;
  PRE: number;
  SMALL: number;
}

(function () {
  "use strict";
  var shuffle = function <T>(a: T[]) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var pick = function (a: number[]) { return a[Math.floor(Math.random() * a.length)]; };
  var ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };
  var plain = function (h: string | any[]) { return String(h).replace(/<[^>]*>/g, "").replace(/&(amp|lt|gt|quot|nbsp);/g, function (m, e) { return ENT[e]; }).replace(/\s+/g, " ").trim(); };
  var esc = function (s: unknown) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]; }); };
  /* up to 3 wrong answers that differ from the right one (compared as text) */
  function wrong(right: string, cands: string[]) {
    var seen: Record<string, number> = {}, out: any[] = []; seen[plain(right).toLowerCase()] = 1;
    shuffle(cands).forEach(function (c) { var k = plain(c).toLowerCase(); if (!seen[k] && out.length < 3) { seen[k] = 1; out.push(c); } });
    return out;
  }
  function mcq(q: string, right: string, cands: string[], why: string) {
    var w = wrong(right, cands);
    if (!w.length) return null;
    var opts = shuffle([right].concat(w));
    return { q: q, opts: opts, a: opts.indexOf(right), why: why } as { q: string; opts: string[]; a: number; why: string; sum?: boolean };
  }
  /* believable wrong numbers: same number of decimals, near the right one, never equal to it */
  function numbers(x: number) {
    var dec = (String(x).split(".")[1] || "").length, f = function (v: number) { return Number(v.toFixed(dec)); }, out: number[] = [];
    [0.5, 0.75, 1.25, 1.5, 2, 0.9, 1.1, 10, 0.1].forEach(function (k) { var v = f(x * k); if (v !== x && out.indexOf(v) < 0) out.push(v); });
    if (x === 0) out = [1, -1, 0.5];
    if (Number.isInteger(x) && Math.abs(x) < 10) out = [x + 1, x - 1, x + 2, x * 2].filter(function (v) { return v !== x; });
    return out.map(function (v) { return v.toLocaleString("en-US", { maximumFractionDigits: dec }); });
  }
  var fmtNum = function (x: number) { var dec = (String(x).split(".")[1] || "").length; return Number(x).toLocaleString("en-US", { maximumFractionDigits: dec }); };
  var task = function (t: string) { return t ? '<span class="rq-k">' + t + "</span>" : ""; };
  /* true/false statements share one explanation, which may only be about some of them */
  function about(s: string | number[], why: string | number[]) { var w = plain(why).toLowerCase(); return (plain(s).toLowerCase().match(/[\p{L}\p{N}-]{5,}/gu) || []).some(function (x) { return !/^(which|their|there|these|those|about|after|before|every|first|other|under|would|could|should)$/.test(x) && w.indexOf(x.slice(0, 7)) > -1; }); }
  /* "Judge each statement about X." asked about one of them: "Which is true about X?" */
  function which(q: string, word: string) {
    var m = /(?:judge|decide whether) each (?:statement|claim|outcome)( [^.?]*)?[.?]?\s*$/i.exec(q); if (m) return q.slice(0, m.index) + "Which is " + word + (m[1] || "").replace(/ is true$/i, "") + "?";
    var t = q.replace(/true or false\??/i, function (x, at) { return (at ? "which" : "Which") + " is " + word + "?"; }).replace(/\?( (?:about|for|of|in) [^.?]*)[.?]?$/, "$1?"); return t !== q ? t : task(q) + "Which is " + word + "?";
  }
  /* options such as "Neither of them" read best at the end */
  function mixed(q: MixedQuery) { var right = q.o[q.a], o: any = shuffle(q.o), last = function (x: string | number[]) { return /\b(all|none|both|neither) of (the |these|them)/i.test(plain(x)); }; o = o.filter(function (x: string | any[]) { return !last(x); }).concat(o.filter(last)); return { q: q.q, opts: o, a: o.indexOf(right), why: q.why || "" } as { q: string; opts: string[]; a: number; why: string; sum?: boolean }; }
  /* Every way to ask a question with one right answer. Two options only where there is nothing else to choose from. sum: it has to be worked out. */
  function asMCQ(q: AsMCQQuery) {
    var why = q.why || "", out = [];
    switch (q.t) {
      case "mc": out.push(mixed(q)); break;
      case "ms": {
        var ask1 = q.q.replace(/\s*\(?(choose|select|pick|tick|mark) (all|every|two|three|four)\b[^.?)]*[.?)]*\s*$/i, ""), bad = q.o.filter(function (o, i) { return q.a.indexOf(i) < 0; }), good = q.a.map(function (i) { return q.o[i]; });
        if (bad.length > 1) good.forEach(function (o) { out.push(mcq(task("Only one is right.") + ask1, o, bad, why)); });
        else if (good.length > 1) bad.forEach(function (o) { out.push(mcq(task(ask1) + "Which one does not fit?", o, good, why)); });
        break;
      }
      case "tf": {
        var yes = q.s.filter(function (x) { return x[1]; }).map(function (x) { return x[0]; }), no = q.s.filter(function (x) { return !x[1]; }).map(function (x) { return x[0]; });
        if (no.length > 1) yes.forEach(function (x) { out.push(mcq(which(q.q, "true"), x, no, why)); });
        if (yes.length > 1) no.forEach(function (x) { out.push(mcq(which(q.q, "false"), x, yes, why)); });
        if (!out.length) q.s.forEach(function (x) { out.push({ q: task(/true or false/i.test(q.q) ? q.q : q.q + " True or false?") + x[0], opts: ["True", "False"], a: x[1] ? 0 : 1, why: q.s.length < 2 || about(x[0], why) ? why : "" }); });
        break;
      }
      case "fill": {
        var vals = q.blanks.map(function (b) { return b.opts ? b.opts[b.a] : b.num !== undefined ? fmtNum(b.num) : (b.ans || [""])[0]; }), words = q.blanks.map(function (b) { return b.num === undefined && !b.opts; });
        q.blanks.forEach(function (b, k) {
          /* the other words are the wrong options here, so they are not given away in the text */
          var text = q.text.replace(/\{(\d+)\}/g, function (m, n) { return +n === k ? '<span class="rq-blank">?</span>' : words[k] && words[+n] ? "___" : "<b>" + esc(vals[+n]) + "</b>"; });
          var cands = b.opts ? b.opts.filter(function (o, i) { return i !== b.a; }) : b.num !== undefined ? numbers(b.num) : vals.filter(function (v, i) { return i !== k && words[i]; });
          var m = mcq(q.q + '<span class="rq-fill">' + text + "</span>", esc(vals[k]), cands.map(function (c) { return esc(String(c)); }), why); if (m) { m.sum = b.num !== undefined; out.push(m); }
        });
        break;
      }
      case "match": {
        var rights = q.pairs.map(function (p) { return p[1]; }).concat(q.extra || []);
        q.pairs.forEach(function (p) { out.push(mcq(task(q.q) + p[0], p[1], rights, why)); });
        break;
      }
      case "bucket":
        q.buckets.forEach(function (b, k) { var inn: (string | number[])[] = [], not: string | any[] = []; q.items.forEach(function (it) { ((it[1] === k ? inn : not) as any).push(it[0]); }); if (not.length > 1) inn.forEach(function (x) { out.push(mcq(task(q.q) + "Which one belongs to \u201c" + b + "\u201d?", x as string, not as string[], why)); }); });
        if (q.buckets.length > 2 || !out.length) q.items.forEach(function (it) { out.push(mcq(task(q.q) + it[0], q.buckets[it[1]], q.buckets, why)); });
        break;
      case "order": {
        var it = q.items, k = it.length < 4 ? pick([0, it.length - 1]) : Math.floor(Math.random() * it.length);
        var topic = plain(q.q).replace(/^(put|arrange|order|sort)\s+/i, "").replace(/\s+in (the right |the correct |historical )?order.*$/i, "").replace(/[.:]\s*$/, "");
        var lead = k === 0 ? "What comes first" : k === it.length - 1 ? "What comes last" : "What comes right after \u201c" + plain(it[k - 1]) + "\u201d";
        var ask = /\.\s/.test(topic) || topic === plain(q.q).replace(/[.:]\s*$/, "") ? plain(q.q) + " " + lead + "?" : lead + " in " + topic.charAt(0).toLowerCase() + topic.slice(1) + "?";
        out.push(mcq(esc(ask), (it as unknown as string[])[k], (it as unknown as string[]).filter(function (x, i) { return k === 0 || k === it.length - 1 || i !== k - 1; }), why));
        break;
      }
    }
    return out.filter(Boolean);
  }
  /* The ones to answer against the clock: short, and nothing to calculate. */
  var LONG = 220, WIDE = 110;
  function quick(q: QuickQuery) {
    return asMCQ(q).filter(function (x) {
      var t = plain(x!.q), n = (t.match(/\d+(?:[.,]\d+)*/g) || []).length, sums = x!.opts.filter(function (o) { return /^\D{0,8}\d[\d.,]*\D{0,8}$/.test(plain(o)); }).length;
      return !x!.sum && x!.q.split(/\n|<br/).length < 6 && n < 4 && !(n > 1 && sums > 2) && t.length <= LONG && x!.opts.every(function (o) { return plain(o).length <= WIDE; });
    });
  }
  /* Questions are HTML, and a lesson can come from someone else: only plain formatting is left when they are shown on this site's own pages. */
  var KEEP: any = { B: 1, I: 1, EM: 1, STRONG: 1, CODE: 1, SUB: 1, SUP: 1, BR: 1, SPAN: 1, U: 1, P: 1, UL: 1, OL: 1, LI: 1, PRE: 1, SMALL: 1 };
  function safe(h: string) {
    var d = new DOMParser().parseFromString("<body>" + String(h == null ? "" : h), "text/html").body;
    (function walk(n) {
      ([] as ChildNode[]).slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) return; if (c.nodeType !== 1 || /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|SVG|MATH|NOSCRIPT|TEXTAREA|TITLE)$/i.test((c as HTMLElement).tagName)) return c.remove();
        walk(c as HTMLElement); if (!KEEP[(c as HTMLElement).tagName]) return c.replaceWith.apply(c, ([] as ChildNode[]).slice.call(c.childNodes));
        ([] as Attr[]).slice.call((c as HTMLElement).attributes).forEach(function (a) { if (a.name !== "class" || !/^rq-[a-z]+$/.test(a.value)) (c as HTMLElement).removeAttribute(a.name); });
      });
    })(d);
    return d.innerHTML;
  }
  window.QuizMCQ = { safe: safe, from: asMCQ, quick: quick, pick: pick, shuffle: shuffle };
})();

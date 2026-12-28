/* Runnable code blocks: a bar on every code block of a note (language, copy, Run) and what the code printed under it.
   Python (numpy, pandas, matplotlib and more come along when imported), JavaScript, Lua, Ruby, PHP, R, C and C++ run in this browser, in
   runner.html: a sandboxed frame that can't touch the page or the account. Nothing is sent to our server. HubCode.cad reads CAD drawings there too.
   The bars and output sit in a layer over the note, never in its text, so they are not saved, copied or undone.
   HubCode.attach({ ed: function () { return element; }, paper, readOnly, onLang(pre), onDelete(pre), toast }) -> { refresh, clear } */

export interface AttachOptions {
  ed: () => Node;
  paper: HTMLElement;
  toast: (msg: string, action?: string | boolean | undefined, fn?: (() => void) | undefined) => { set: (x: string) => void; done: (x?: string) => void } | void;
  onLang: (a0?: HTMLElement) => void;
  onDelete?: (pre: HTMLElement) => void;
  readOnly?: boolean;
}


export interface NAMESState {
  py: string;
  js: string;
  ts: string;
  html: string;
  css: string;
  json: string;
  sql: string;
  java: string;
  c: string;
  cpp: string;
  sh: string;
  php: string;
  go: string;
  rust: string;
  text: string;
  cs: string;
  kotlin: string;
  swift: string;
  dart: string;
  ruby: string;
  scala: string;
  r: string;
  lua: string;
  perl: string;
  julia: string;
  matlab: string;
  haskell: string;
  elixir: string;
  erlang: string;
  ocaml: string;
  fsharp: string;
  clojure: string;
  lisp: string;
  racket: string;
  pascal: string;
  fortran: string;
  vb: string;
  objc: string;
  groovy: string;
  zig: string;
  solidity: string;
  asm: string;
  verilog: string;
  vhdl: string;
  glsl: string;
  powershell: string;
  xml: string;
  yaml: string;
  toml: string;
  ini: string;
  graphql: string;
  docker: string;
  make: string;
  latex: string;
}
export interface RUNSState {
  py: number;
  js: number;
  sql: number;
  lua: number;
  ruby: number;
  php: number;
  c: number;
  cpp: number;
  r: number;
  ts: number;
  html: number;
}
export interface ICState {
  play: string;
  stop: string;
  copy: string;
  x: string;
  trash: string;
}
export interface GotState {
  t: string;
  s: string;
  parts: string[][];
  src: string;
  r: string;
}

(function () {
  "use strict";
  var PY = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/", CACHE = "hub-python-314.0.8", NPM = "https://cdn.jsdelivr.net/npm/";
  /* what may be fetched for the frame, and nothing else: one version of each, so a kept file is always the right one */
  var KITS = ["@bjorn3/browser_wasi_shim@0.4.2", "wasmoon@1.16.0", "@ruby/wasm-wasi@2.11.0", "@ruby/4.0-wasm-wasi@2.11.0", "php-wasm@0.2.0", "@yowasp/clang@22.0.0-git20695-13", "webr@0.6.1", "occt-import-js@0.0.23"];
  function shelf(url: string) { if (typeof url !== "string" || url.indexOf("..") >= 0) return ""; if (url.indexOf(PY) === 0) return CACHE; for (var i = 0; i < KITS.length; i++) if (url.indexOf(NPM + KITS[i] + "/") === 0) return "hub-run-" + KITS[i]; return ""; }
  var NAMES: Record<string, string> = { py: "Python", js: "JavaScript", ts: "TypeScript", html: "HTML", css: "CSS", json: "JSON", sql: "SQL", java: "Java", c: "C", cpp: "C++", sh: "Terminal", php: "PHP", go: "Go", rust: "Rust", text: "Plain text",
    cs: "C#", kotlin: "Kotlin", swift: "Swift", dart: "Dart", ruby: "Ruby", scala: "Scala", r: "R", lua: "Lua", perl: "Perl", julia: "Julia", matlab: "MATLAB", haskell: "Haskell", elixir: "Elixir", erlang: "Erlang", ocaml: "OCaml", fsharp: "F#", clojure: "Clojure", lisp: "Lisp", racket: "Racket", pascal: "Pascal", fortran: "Fortran", vb: "Visual Basic", objc: "Objective-C", groovy: "Groovy", zig: "Zig", solidity: "Solidity", asm: "Assembly", verilog: "Verilog", vhdl: "VHDL", glsl: "GLSL", powershell: "PowerShell", xml: "XML", yaml: "YAML", toml: "TOML", ini: "INI", graphql: "GraphQL", docker: "Dockerfile", make: "Makefile", latex: "LaTeX" }, COMMON = 15, SHARE = location.pathname.indexOf("/s/") === 0;
  var RUNS: any = { py: 1, js: 1, sql: 1, lua: 1, ruby: 1, php: 1, c: 1, cpp: 1, r: 1 } as RUNSState; if (!SHARE) RUNS.ts = RUNS.html = 1;
  /* SQL runs in Python's own small database: every statement in turn, a table for what it finds */
  var SQL = 'import sqlite3 as _s\ndef _go(src):\n    db = _s.connect(":memory:"); buf = ""\n    def show(c):\n        if not c.description: return\n        h = [d[0] for d in c.description]; R = c.fetchmany(501); n = len(R); R = [["NULL" if v is None else str(v) for v in r] for r in R[:500]]\n        w = [min(60, max([len(h[i])] + [len(r[i]) for r in R])) for i in range(len(h))]; line = lambda r: "  ".join(v[:60].ljust(w[i]) for i, v in enumerate(r)).rstrip()\n        print(line(h)); print("  ".join("-" * x for x in w)); [print(line(r)) for r in R]; print("(%s row%s)\\n" % ("more than 500" if n > 500 else n, "" if n == 1 else "s"))\n    for ch in src:\n        buf += ch\n        if ch == ";" and _s.complete_statement(buf):\n            if buf.strip(" \\n\\t;"): show(db.execute(buf))\n            buf = ""\n    if buf.strip(" \\n\\t;"): show(db.execute(buf))\ntry:\n    _go(__SRC__)\nexcept _s.Error as e:\n    import sys; print("SQL: " + str(e), file=sys.stderr)\n';
  var IC: Record<string, string> = { play: '<path d="M7 4.5l12 7.5-12 7.5z" fill="currentColor" stroke="none"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>', copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V5.5a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>' };
  var svg = function (k: string) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + "</svg>"; };
  var esc = function (s: unknown) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]; }); };
  function css() {
    if (document.getElementById("cr-css")) return;
    var s = document.createElement("style"); s.id = "cr-css";
    s.textContent = ".cr-on pre:not(.emb pre,.ai-sug pre){padding-top:46px!important;position:relative}.cr-layer{position:absolute;left:0;top:0;width:0;height:0;z-index:2}.cr-bar{position:absolute;box-sizing:border-box;height:36px;display:flex;align-items:center;gap:4px;padding:0 6px 0 8px;border-bottom:1px solid color-mix(in srgb,currentColor 14%,transparent);color:var(--code-ink,var(--ink));font:600 12px var(--f-body,system-ui)}" +
      ".cr-bar button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 8px;border-radius:7px}.cr-bar button:hover{background:color-mix(in srgb,currentColor 12%,transparent)}.cr-bar svg,.cr-out svg{width:13px;height:13px}.cr-bar .sp{flex:1}" +
      ".cr-lang{position:relative;display:inline-flex;align-items:center;gap:3px;border-radius:7px;height:26px;padding:0 6px;opacity:.8}.cr-lang:hover{opacity:1;background:color-mix(in srgb,currentColor 12%,transparent)}.cr-lang[role]{min-height:0;border:0;background:none;font:inherit;gap:4px}.cr-lang::part(arrow){width:12px;height:12px}" +
      ".cr-bar .cr-run{background:var(--acc,#06c);color:var(--on-acc,#fff)}.cr-bar .cr-run:hover{background:var(--acc,#06c);filter:brightness(1.1)}.cr-bar .cr-run.stop{background:#e03131;color:#fff}" +
      ".cr-out{position:absolute;box-sizing:border-box;border:1px solid var(--nb,rgba(128,128,128,.3));border-radius:12px;background:var(--bg);color:var(--ink);overflow:hidden;font:13px/1.55 var(--f-mono,monospace)}.cr-oh{display:flex;align-items:center;gap:8px;padding:5px 6px 5px 12px;font:650 11.5px var(--f-body,system-ui);color:var(--muted);border-bottom:1px solid var(--nb,rgba(128,128,128,.2))}.cr-oh span{flex:1}.cr-oh button{border:0;background:none;color:inherit;cursor:pointer;width:24px;height:24px;border-radius:6px;display:grid;place-items:center;padding:0}.cr-oh button:hover{background:var(--surface-2)}" +
      ".cr-ob{max-height:600px;overflow:auto;padding:10px 12px;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}.cr-ob .err{color:#e03131}:root[data-theme=dark] .cr-ob .err{color:#ff8787}.cr-ob img{display:block;max-width:100%;height:auto;background:#fff;border-radius:8px;margin:6px 0}.cr-web{display:block;width:calc(100% + 24px);height:340px;margin:-10px -12px;border:0;background:#fff;resize:vertical}.cr-ob .none{color:var(--muted)}" +
      ".cr-in{display:inline-flex;gap:6px;margin:4px 0;max-width:100%}.cr-in input{font:inherit;color:var(--ink);background:var(--surface-2);border:1px solid var(--acc,#06c);border-radius:7px;padding:3px 8px;min-width:0;width:220px}.cr-in button{font:650 12px var(--f-body,system-ui);border:0;border-radius:7px;background:var(--acc,#06c);color:var(--on-acc,#fff);padding:0 12px;cursor:pointer}@media print{.cr-bar{display:none}.cr-on pre:not(.emb pre){padding-top:14px!important}}";
    document.head.appendChild(s);
  }

  /* ---------- the frame ---------- */
  var frame: HTMLIFrameElement = null!, ready: Promise<unknown> = null!, jobs: any = {}, seq = 0;
  function getFrame() {
    if (ready) return ready;
    ready = new Promise(function (ok) {
      frame = document.createElement("iframe"); frame.setAttribute("sandbox", "allow-scripts"); frame.title = "Code runner"; frame.hidden = true; frame.tabIndex = -1;
      window.addEventListener("message", function (e) {
        if (!frame || e.source !== frame.contentWindow) return; var m = e.data || {};
        if (m.t === "ready") return ok(frame.contentWindow);
        if (m.t === "get") return file(m.url).then(function (buf) { frame.contentWindow!.postMessage({ t: "got", id: m.id, lang: m.lang, buf: buf }, "*", buf ? [buf] : []); });
        if (m.t === "crash") { Object.keys(jobs).forEach(function (k) { var j = jobs[k]; if ((j.lang === "cpp" ? "c" : j.lang) === m.lang) { delete (jobs)[k]; j.on({ t: "out", parts: [["err", m.m || "The code stopped unexpectedly."]] as [string, any][] }); j.on({ t: "done", r: "error" }); } }); return; }
        var j = jobs[m.run]; if (!j) return; if (m.t === "done") { if (j.lang !== "js" || m.r === "input") delete jobs[m.run]; } j.on(m);
      });
      /* the share page only allows frames with an address; elsewhere the page is put in directly, which also works offline */
      if (location.pathname.indexOf("/s/") === 0) { frame.src = "/runner.html"; document.body.appendChild(frame); }
      else fetch("/runner.html").then(function (r) { return r.text(); }).then(function (h) { frame.srcdoc = h; document.body.appendChild(frame); }, function () { ready = null!; });
    });
    return ready;
  }
  /* the files of a language: from the CDN once, then from this browser */
  function file(url: string) {
    var on = shelf(url); if (!on) return Promise.resolve(null);
    var store = window.caches ? caches.open(on).catch(function () { return null; }) : Promise.resolve(null);
    return store.then(function (c) {
      return (c ? c.match(url) : Promise.resolve(null)).then(function (hit) {
        if (hit) return hit.arrayBuffer();
        return fetch(url, { credentials: "omit" }).then(function (r) { if (!r.ok) return null; if (c) c.put(url as URL | RequestInfo, r.clone()).catch(function () {}); return r.arrayBuffer(); });
      });
    }).catch(function () { return null; });
  }
  function run(lang: string, code: string, answers: string[], on: (m: { t: string; s: string; parts: string[][]; src: string; r: string; }) => void) {
    if (lang === "sql") return run("py", SQL.replace("__SRC__", function () { return JSON.stringify(code).replace(/[\u007f-\uffff]/g, function (c) { return "\\u" + ("000" + c.charCodeAt(0).toString(16)).slice(-4); }).replace(/(\\ud[89ab]\w\w)(\\ud[c-f]\w\w)/g, function (x, a, b) { return "\\U" + ("0000000" + ((parseInt(a.slice(2), 16) - 0xd800) * 1024 + parseInt(b.slice(2), 16) - 0xdc00 + 0x10000).toString(16)).slice(-8); }); }), answers, on);
    if (lang === "ts") { var n = ++seq; jobs[n] = { lang: "js", on: on }; on((({ t: "state", s: "Getting TypeScript ready…" }) as { t: string; s: string; parts: string[][]; src: string; r: string; })); HubCode.toJs(code).then(function (js) { if (jobs[n]) getFrame().then(function (w: any) { if (jobs[n]) { on((({ t: "state", s: "Running…" }) as { t: string; s: string; parts: string[][]; src: string; r: string; })); w.postMessage({ t: "run", run: n, lang: "js", code: js, answers: answers || [] }, "*"); } }); }, function (e) { if (!jobs[n]) return; delete jobs[n]; on((({ t: "out", parts: [["err", e && e.message || "TypeScript couldn\u2019t be loaded."]] as [string, any][] }) as any)); on((({ t: "done", r: "error" }) as { t: string; s: string; parts: string[][]; src: string; r: string; })); }); return n; }
    var id = ++seq; jobs[id] = { lang: lang, on: on }; getFrame().then(function (w: any) { if (jobs[id]) w.postMessage({ t: "run", run: id, lang: lang, code: code, answers: answers || [] }, "*"); }); return id;
  }
  /* a CAD drawing as meshes: kind step, iges or brep -> { L: [{ n, c, p, q, i, f }], tree } */
  function cad(buf: any, kind: string) {
    return new Promise(function (ok, no) { var id = ++seq, err = "", got: GotState | null = null; jobs[id] = { lang: "cad", on: function (m: GotState) { if (m.t === "cad") got = m; if (m.t === "out") err += m.parts.map(function (p: any) { return p[1]; }).join(""); if (m.t === "done") { if (got) ok(got); else no(new Error(err.trim() || "This drawing couldn\u2019t be read.")); } } }; getFrame().then(function (w: any) { w.postMessage({ t: "run", run: id, lang: "cad", code: kind, buf: buf, answers: [] }, "*", [buf]); }); });
  }
  function stop(id: number) { var j = jobs[id]; if (!j) return; delete jobs[id]; if (frame && frame.contentWindow) frame.contentWindow.postMessage({ t: "stop", lang: j.lang }, "*"); }

  function guess(c: string) {
    var t = c.trim(); if (/^<(!doctype|html|head|body|div|p|a|ul|table|script|style|section|span|h\d|img|form|button|nav)\b/i.test(t)) return "html"; if (/^<\?php/.test(t)) return "php";
    if (/^[[{]/.test(t) && /"\s*:/.test(t)) { try { JSON.parse(t); return "json"; } catch (e) {} }
    if (/^\s*(select\s[\s\S]+\sfrom|insert into|create (table|database|view)|update\s\w+\sset|delete from|alter table)\b/i.test(t)) return "sql";
    if (/^\s*#include\b/m.test(c)) return /\b(cout|cin|std::|class |using namespace)/.test(c) ? "cpp" : "c"; if (/\bpublic\s+(static\s+)?(class|void|int)\b|System\.out\./.test(c)) return "java";
    if (/^package \w+|\bfunc \w*\(.*\{/m.test(c) && /:=|\bfmt\./.test(c)) return "go"; if (/\bfn \w+\(.*\{|\blet mut\b|println!/.test(c)) return "rust";
    if (/^\s*(\$ |#!\/bin|sudo |npm |npx |pip3? |git |docker |cd |mkdir |curl |ssh |apt )/m.test(c)) return "sh"; if (/^[\w.#:*\s,>-]+\{\s*[\w-]+\s*:[^{}]*;?\s*\}/m.test(c)) return "css";
    if (/^\s*(def |class \w+.*:|import \w|from \w+ import|print\(|for .+ in .+:|while .+:|if .+:\s*$|elif |@\w)/m.test(c) && !/\b(const|let|function)\b.*[{;=]/.test(c)) return "py";
    if (/\b(const|let|var)\s+\w+\s*=|\bfunction\b|=>|console\.\w+\(/.test(c)) return "js";
    return "text";
  }
  var langOf = function (pre: any) { var l = pre.getAttribute("data-lang"); return NAMES[l] ? l : guess(pre.textContent); };
  /* the text of a block as typed: line breaks can be <br> or real ones */
  function codeOf(pre: HTMLElement) { var c = pre.cloneNode(true) as HTMLElement; ([] as HTMLElement[]).forEach.call(c.querySelectorAll("br"), function (b) { b.replaceWith("\n"); }); return c.textContent.replace(/[\u200b\ufeff]/g, "").replace(/\u00a0/g, " "); }

  function attach(o: AttachOptions) {
    css(); var layer = document.createElement("div"); layer.className = "cr-layer"; layer.contentEditable = "false"; o.paper.appendChild(layer);
    if (getComputedStyle(o.paper).position === "static") o.paper.style.position = "relative";
    var S = new Map(), raf = 0;
    function make(pre: HTMLElement) {
      var bar = document.createElement("div"), s = { bar: bar, out: null, job: 0, answers: [], lang: "" };
      bar.className = "cr-bar"; layer.appendChild(bar);
      bar.addEventListener("mousedown", function (e) { if ((e.target as HTMLElement).closest("button")) e.preventDefault(); });
      bar.addEventListener("click", function (e) {
        var b = (e.target as HTMLElement).closest("[data-c]"); if (!b) return;
        if (b.dataset.c === "copy") { navigator.clipboard && navigator.clipboard.writeText(codeOf(pre)).then(function () { o.toast("Copied"); }); }
        if (b.dataset.c === "del") { halt(pre, s); o.onDelete!(pre); }
        if (b.dataset.c === "run") { if (s.job) halt(pre, s); else { s.answers = []; go(pre, s); } }
      });
      bar.addEventListener("change", function (e) { if ((e.target as HTMLElement).tagName !== "HUB-SELECT") return; pre.setAttribute("data-lang", (e.target as HTMLInputElement).value); if (o.onLang) o.onLang(pre); s.lang = ""; refresh(); });
      S.set(pre, s); return s;
    }
    function paintBar(pre: HTMLElement, s: { job: number; lang: string; bar: HTMLElement }) {
      var l = langOf(pre), k = l + (s.job ? 1 : 0); if (s.lang === k) return; s.lang = k;
      s.bar.innerHTML = (o.readOnly ? '<span class="cr-lang">' + (NAMES as Record<string, string>)[l] + "</span>" : '<hub-select class="cr-lang" aria-label="Language">' + ["Common", "More"].map(function (g, i) { var K = Object.keys(NAMES); return '<optgroup label="' + g + '">' + (i ? K.slice(COMMON).sort(function (a, b) { return (NAMES as Record<string, string>)[a].localeCompare((NAMES as Record<string, string>)[b]); }) : K.slice(0, COMMON)).map(function (x) { return '<option value="' + x + '"' + (x === l ? " selected" : "") + ">" + (NAMES as Record<string, string>)[x] + "</option>"; }).join("") + "</optgroup>"; }).join("") + "</hub-select>") + '<span class="sp"></span><button type="button" data-c="copy" aria-label="Copy the code" title="Copy">' + svg("copy") + "</button>" + (o.onDelete && !o.readOnly ? '<button type="button" data-c="del" aria-label="Delete the code block" title="Delete">' + svg("trash") + "</button>" : "") +
        (!RUNS[l] ? "" : '<button type="button" class="cr-run' + (s.job ? " stop" : "") + '" data-c="run" title="' + (s.job ? "Stop" : "Run (Ctrl/\u2318 + Enter)") + '">' + svg(s.job ? "stop" : "play") + (s.job ? "Stop" : "Run") + "</button>");
    }
    function outBox(pre: Node, s: { bar: HTMLDivElement; out: any; job: number; answers: string[]; lang: string }) {
      if (!s.out) {
        s.out = document.createElement("div"); s.out.className = "cr-out"; s.out.innerHTML = '<div class="cr-oh"><span></span><button type="button" aria-label="Close the output" title="Close">' + svg("x") + '</button></div><div class="cr-ob"></div>'; layer.appendChild(s.out);
        s.out.querySelector("button").addEventListener("click", function () { halt(pre as HTMLElement, s); s.out.remove(); s.out = null; refresh(); });
      }
      return s.out;
    }
    function halt(pre: HTMLElement, s: { bar: HTMLDivElement; out: any; job: number; answers: string[]; lang: string }) { if (!s.job) return; stop(s.job); s.job = 0; if (s.out) s.out.querySelector(".cr-oh span").textContent = "Stopped"; refresh(); }
    function go(pre: Node, s: { bar: HTMLDivElement; out: any; job: number; answers: string[]; lang: string }) {
      var l = langOf(pre as HTMLElement), code = codeOf(pre as HTMLElement); if (!(RUNS as Record<string, number>)[l] || !code.trim()) return;
      var box = outBox(pre, s), head = box.querySelector(".cr-oh span"), body = box.querySelector(".cr-ob"), t0 = 0, any = false;
      head.textContent = "Starting…"; body.textContent = "";
      /* a web page is shown, not printed: in a frame that can't reach this one */
      if (l === "html") { var fr = document.createElement("iframe"); fr.setAttribute("sandbox", "allow-scripts allow-modals allow-forms allow-popups"); fr.title = "Preview"; fr.className = "cr-web"; fr.srcdoc = code; body.appendChild(fr); head.textContent = "Preview"; refresh(); return; }
      var put = function (n: HTMLSpanElement) { any = true; var end = body.scrollTop + body.clientHeight > body.scrollHeight - 30; body.appendChild(n); if (end) body.scrollTop = body.scrollHeight; refresh(); };
      s.job = run(l, code, s.answers, function (m) {
        if (m.t === "state") { head.textContent = m.s; if (m.s === "Running…") t0 = performance.now(); }
        if (m.t === "out") m.parts.forEach(function (p) { var x = document.createElement("span"); if (p[0] === "err") x.className = "err"; x.textContent = p[1]; put(x); });
        if (m.t === "img" && /^data:image\/png;base64,[\w+/=]+$/.test(m.src)) { var im = document.createElement("img"); im.alt = "Plot"; im.onload = refresh; im.src = m.src; put(im); }
        if (m.t === "done") {
          s.job = 0;
          if (m.r === "input") {
            head.textContent = "Waiting for you to type";
            var f = document.createElement("form"); f.className = "cr-in"; f.innerHTML = '<input aria-label="Input" autocomplete="off"><button>Enter</button>';
            f.addEventListener("submit", function (e) { e.preventDefault(); s.answers.push((f.firstChild as HTMLInputElement).value); go(pre, s); }); put(f); (f.firstChild as HTMLElement).focus();
          } else { head.textContent = m.r === "error" ? "Error" : "Output" + (t0 ? " \u00b7 " + ((performance.now() - t0) / 1000).toFixed(2) + " s" : ""); if (!any) { body.innerHTML = '<span class="none">It ran and printed nothing.</span>'; } }
          refresh();
        }
      });
      refresh();
    }
    /* colours: every block in the note, also in an AI suggestion */
    var hlKey: { k: string; p: HTMLElement[] } = null!; function paintSoon(ed: HTMLElement) { if (!window.HubHl) return; var ps = ([] as HTMLElement[]).slice.call(ed.querySelectorAll("pre")), k = ps.map(function (p) { return langOf(p) + p.textContent; }).join("\u0001"); if (hlKey && hlKey.k === k && hlKey.p.length === ps.length && hlKey.p.every(function (x, i) { return x === ps[i]; })) return; hlKey = { k: k, p: ps }; HubHl.paint(ps, langOf); }
    function place() {
      raf = 0; var ed = o.ed(); if (!ed) return; (ed as HTMLElement).classList.add("cr-on");
      paintSoon(ed as HTMLElement); var L = layer.getBoundingClientRect(), z = parseFloat(getComputedStyle(o.paper).zoom) || 1, seen = new Set();
      var pres = ([] as HTMLElement[]).slice.call((ed as HTMLElement).querySelectorAll("pre")).filter(function (p) { return !p.closest(".emb,.ai-sug,.ai-old"); });
      pres.forEach(function (pre) {
        seen.add(pre); var s = S.get(pre) || make(pre); paintBar(pre, s);
        var mb = s.out ? s.out.offsetHeight + 24 + "px" : ""; if (pre.style.marginBottom !== mb) { pre.style.marginBottom = mb; if (!pre.getAttribute("style")) pre.removeAttribute("style"); }
      });
      pres.forEach(function (pre) {
        var s = S.get(pre), r = pre.getBoundingClientRect(), x = (r.left - L.left) / z, y = (r.top - L.top) / z, w = r.width / z;
        s.bar.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + w + "px";
        if (s.out) { s.out.style.cssText = "left:" + x + "px;top:" + (y + r.height / z + 8) + "px;width:" + w + "px"; var h = s.out.offsetHeight + 24 + "px"; if (pre.style.marginBottom !== h) { pre.style.marginBottom = h; later(); } }
      });
      S.forEach(function (s, pre) { if (!seen.has(pre)) { if (s.job) stop(s.job); s.bar.remove(); if (s.out) s.out.remove(); S.delete(pre); } });
    }
    function later() { if (!raf) raf = requestAnimationFrame(place); }
    function refresh() { later(); }
    if (window.ResizeObserver) { var ro = new ResizeObserver(refresh); ro.observe(o.paper); }
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey)) return; var q = getSelection(), n = q && q.anchorNode, pre = n && (n.nodeType === 1 ? n : n.parentElement); pre = pre && (pre as HTMLElement).closest("pre");
      if (!pre || !S.has(pre)) return; e.preventDefault(); e.stopPropagation(); var s = S.get(pre); if (!s.job) { s.answers = []; go(pre, s); }
    }, true);
    return { refresh: refresh, clear: function () { S.forEach(function (s) { if (s.job) stop(s.job); s.bar.remove(); if (s.out) s.out.remove(); }); S.clear(); refresh(); } };
  }
  window.HubCode = { runs: RUNS, toJs: function () { return Promise.reject(new Error("TypeScript can\u2019t run here.")); }, names: NAMES, attach: attach, codeOf: codeOf, langOf: langOf, run: run, stop: stop, cad: cad };
})();

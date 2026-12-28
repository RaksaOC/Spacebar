/* Colours for code blocks. The words are coloured by the browser's highlight API, so the note's text itself is never touched:
   nothing extra is saved, copied or undone. HubHl.paint(list of <pre>, langOf, window) colours them; the colours are in note-extra.css. */

export interface MoreState {
  cs: string;
  kotlin: string;
  swift: string;
  dart: string;
  scala: string;
  groovy: string;
  ruby: string;
  lua: string;
  r: string;
  perl: string;
  julia: string;
  matlab: string;
  elixir: string;
  erlang: string;
  haskell: string;
  ocaml: string;
  fsharp: string;
  clojure: string;
  lisp: string;
  pascal: string;
  solidity: string;
  verilog: string;
  vhdl: string;
  fortran: string;
  asm: string;
  powershell: string;
  docker: string;
  yaml: string;
  toml: string;
  ini: string;
  make: string;
  graphql: string;
  glsl: string;
  latex: string;
  vb: string;
}
export interface MARKState {
  py: string;
  sh: string;
  php: string;
  ruby: string;
  r: string;
  perl: string;
  julia: string;
  elixir: string;
  powershell: string;
  docker: string;
  yaml: string;
  toml: string;
  ini: string;
  make: string;
  graphql: string;
  sql: string;
  lua: string;
  haskell: string;
  vhdl: string;
  matlab: string;
  latex: string;
  erlang: string;
  clojure: string;
  lisp: string;
  racket: string;
  asm: string;
  fortran: string;
  vb: string;
}
export interface NOCASEState {
  sql: number;
  docker: number;
  pascal: number;
  fortran: number;
  vb: number;
  powershell: number;
  asm: number;
  vhdl: number;
}

(function () {
  "use strict";
  var C = "abstract as async await break case catch class const continue debugger default delete do else enum export extends finally for from function if implements import in instanceof interface let new of package private protected public return static super switch this throw throws try typeof var void while with yield";
  var KW: Record<string, string> = {
    py: "and as assert async await break class continue def del elif else except finally for from global if import in is lambda match case nonlocal not or pass raise return try while with yield None True False self",
    js: C + " null undefined true false NaN", ts: C + " null undefined true false type readonly keyof declare namespace satisfies string number boolean any unknown never",
    java: C + " null true false int long double float boolean char byte short final native synchronized transient volatile record var String",
    c: "auto break case char const continue default do double else enum extern float for goto if inline int long register return short signed sizeof static struct switch typedef union unsigned void volatile while include define ifdef ifndef endif NULL bool true false",
    sql: "select from where insert into values update set delete create table drop alter add primary key foreign references not null unique default index view join left right inner outer full on group by order having limit offset as and or in is like between distinct union all case when then else end exists count sum avg min max with asc desc int integer text varchar date boolean",
    sh: "if then else elif fi for while do done in case esac function return exit export local echo cd ls mkdir rm cp mv sudo npm npx node git docker pip python python3 curl ssh cat grep sed awk chmod source set",
    php: C + " echo null true false array foreach endforeach endif use namespace require require_once include isset empty fn match",
    go: "break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var nil true false string int int64 float64 bool byte rune error make new append len",
    rust: "as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while i32 i64 u8 u32 u64 usize f64 bool str String Vec Option Some None Result Ok Err",
    json: "true false null"
  };
  KW.cpp = KW.c + " class namespace using template typename public private protected new delete this virtual override try catch throw nullptr std string vector cout cin endl auto constexpr";
  var SLASH: Record<string, number> = {};
  /* the other languages: their words, and how a comment starts */
  var more: any = { cs: "abstract as async await base bool break byte case catch char class const continue decimal default delegate do double else enum event explicit false finally float for foreach get if implicit in int interface internal is lock long namespace new null object operator out override params partial private protected public readonly record ref return sealed set short static string struct switch this throw true try typeof uint using var virtual void where while yield",
    kotlin: "abstract annotation as break by catch class companion const constructor continue data do else enum false final finally for fun if import in inline interface internal is it lateinit null object open operator override package private protected public return sealed super suspend this throw true try typealias val var vararg when where while Int String Boolean Double Float Long List Map Unit",
    swift: "actor as associatedtype async await break case catch class continue default defer deinit do else enum extension fallthrough false fileprivate for func guard if import in init inout internal is let nil open operator override private protocol public repeat rethrows return self Self some static struct subscript super switch throw throws true try typealias var weak where while Int String Bool Double Float Array Dictionary",
    dart: C + " null true false final late required factory mixin on part show hide sealed dynamic int double num String bool List Map Future", scala: C + " null true false def val given then match object trait lazy implicit override sealed type with Int String Boolean Double Unit", groovy: C + " null true false def boolean int long double String trait as in",
    ruby: "alias and begin break case class def defined do else elsif end ensure false for if in module next nil not or redo rescue retry return self super then true undef unless until when while yield require require_relative attr_accessor attr_reader puts print lambda proc", lua: "and break do else elseif end false for function goto if in local nil not or repeat return then true until while print require", r: "if else repeat while function for next break TRUE FALSE NULL Inf NaN NA in library require return",
    perl: "and cmp continue do else elsif eq exit for foreach ge gt if last le local lt my ne next no not or our package print printf redo ref require return say shift sub undef unless until use while xor", julia: "abstract baremodule begin break catch const continue do else elseif end export false finally for function global if import in let local macro module mutable nothing primitive quote return struct true try type using where while println", matlab: "break case catch classdef continue else elseif end for function global if otherwise parfor persistent return spmd switch try while true false inf nan pi disp fprintf zeros ones",
    elixir: "after alias and case catch cond def defimpl defmacro defmodule defp defprotocol defstruct do else end false fn for if import in nil not or quote raise receive require rescue true try unless unquote use when with", erlang: "after and andalso begin case catch end fun if not of or orelse receive try when module export import record spec", haskell: "case class data default deriving do else foreign if import in infix infixl infixr instance let module newtype of then type where forall qualified as hiding True False Just Nothing Int String Bool IO Maybe", ocaml: "and as begin class do done downto else end exception external false for fun function functor if in include inherit lazy let match method module mutable new object of open or private rec sig struct then to true try type val virtual when while with", fsharp: "and as begin class do done elif else end exception false finally for fun function if in inherit inline interface let match member module mutable namespace new null of open or override rec return static struct then true try type use val when while with yield printfn",
    clojure: "def defn defmacro defmulti defmethod defrecord fn let loop recur if when cond case do ns require true false nil map filter reduce", lisp: "defun defvar defparameter defmacro let lambda if cond when unless case progn loop do dolist dotimes return setq setf quote and or not nil t define begin", pascal: "and array as begin case class const constructor destructor div do downto else end except false finally for function if implementation in inherited interface is mod nil not object of or procedure program record repeat set string then to true try type unit until uses var while with xor integer real boolean char writeln readln",
    solidity: "address bool break bytes case constant constructor continue contract do else emit enum error event external fallback false for function if immutable import indexed interface internal is library mapping memory modifier new override payable pragma private public pure receive require return returns revert storage string struct true uint uint256 using view virtual while int", verilog: "always always_comb always_ff assign begin case default else end endcase endfunction endmodule endtask for function if initial input inout integer localparam logic module negedge or output parameter posedge reg task wire", vhdl: "architecture begin case component constant downto else elsif end entity for function generate generic if in is library map of out package port process signal std_logic std_logic_vector then to type use variable wait when while with", fortran: "program end subroutine function module use implicit none integer real double precision complex character logical parameter dimension allocatable allocate deallocate do while if then else elseif endif enddo call return print write read stop contains intent in out inout",
    asm: "mov add addi sub mul div and or xor not shl shr cmp test jmp je jne jz jnz jg jge jl jle call ret push pop lea int syscall lw sw lb sb li la move beq bne blt bgt j jal jr nop section global data text db dw dd dq", powershell: "begin break catch class continue data do dynamicparam else elseif end exit filter finally for foreach from function if in param process return switch throw trap try until using while true false null", docker: "from run cmd label expose env add copy entrypoint volume user workdir arg onbuild stopsignal healthcheck shell as", yaml: "true false null yes no on off", toml: "true false inf nan", ini: "true false on off", make: "ifeq ifneq ifdef ifndef else endif include define endef export override", graphql: "query mutation subscription fragment on type input enum interface union scalar schema extend implements directive true false null Int Float String Boolean ID", glsl: "attribute const uniform varying layout in out inout if else for while do break continue return discard struct void bool int uint float double vec2 vec3 vec4 mat2 mat3 mat4 sampler2D precision highp mediump lowp true false", latex: "", vb: "and as boolean byref byval case class const dim do double each else elseif end enum exit false for friend function get if imports in inherits integer is loop me mod module namespace new next not nothing of or private property protected public return select set shared step string structure sub then throw to true try until while with" };
  Object.keys(more).forEach(function (k) { KW[k] = more[k]; }); KW.objc = KW.c + " @interface @implementation @end @property @selector @protocol id self super nil YES NO nonatomic strong weak"; KW.zig = KW.rust + " var comptime defer errdefer try catch orelse switch test undefined null void"; KW.racket = KW.lisp;
  var MARK: Record<string, string> = { py: "#", sh: "#", php: "#", ruby: "#", r: "#", perl: "#", julia: "#", elixir: "#", powershell: "#", docker: "#", yaml: "#", toml: "#", ini: "[#;]", make: "#", graphql: "#", sql: "--", lua: "--", haskell: "--", vhdl: "--", matlab: "%", latex: "%", erlang: "%", clojure: ";", lisp: ";", racket: ";", asm: "[;#]", fortran: "!", vb: "'" }, NOCASE: any = { sql: 1, docker: 1, pascal: 1, fortran: 1, vb: 1, powershell: 1, asm: 1, vhdl: 1 };
  ["js", "ts", "java", "c", "cpp", "php", "go", "rust", "css", "json", "cs", "kotlin", "swift", "dart", "scala", "groovy", "solidity", "verilog", "objc", "fsharp", "zig", "glsl", "pascal"].forEach(function (k) { SLASH[k] = 1; });
  var SETS: Record<string, Set<unknown>> = {}; Object.keys(KW).forEach(function (k) { SETS[k] = new Set((NOCASE[k] ? (KW as Record<string, any>)[k].toLowerCase() : (KW as Record<string, any>)[k]).split(" ")); });
  function tokens(l: string, s: string) {
    var out: (string | number)[][] = [], m, re;
    if (l === "text" || s.length > 60000) return out;
    if (l === "html" || l === "xml") {
      re = /(<!--[\s\S]*?(?:-->|$))|(<\/?)([\w:-]+)|([\w:-]+)(?==["'])|("[^"]*"|'[^']*')|(\/?>)|(&[\w#]+;)/g; var inTag = false;
      while ((m = re.exec(s))) {
        if (m[1]) out.push([m.index, re.lastIndex, "com"]); else if (m[2]) { inTag = true; out.push([m.index, m.index + m[2].length, "op"], [m.index + m[2].length, re.lastIndex, "kw"]); }
        else if (m[4] && inTag) out.push([m.index, re.lastIndex, "fn"]); else if (m[5] && inTag) out.push([m.index, re.lastIndex, "str"]); else if (m[6]) { inTag = false; out.push([m.index, re.lastIndex, "op"]); } else if (m[7]) out.push([m.index, re.lastIndex, "num"]);
      } return out;
    }
    if (l === "css") {
      re = /(\/\*[\s\S]*?(?:\*\/|$))|("[^"\n]*"|'[^'\n]*')|(@[\w-]+)|(--?[\w-]+|[\w-]+)(?=\s*:[^{}]*[;}\n])|(#[\da-f]{3,8}\b|-?\d*\.?\d+(?:%|[a-z]+)?)|([.#]?[\w-]+)(?=[^{};]*\{)/gi;
      while ((m = re.exec(s))) out.push([m.index, re.lastIndex, m[1] ? "com" : m[2] ? "str" : m[3] ? "kw" : m[4] ? "fn" : m[5] ? "num" : "typ"]); return out;
    }
    var parts = ["(" + (l === "py" ? "\"\"\"[\\s\\S]*?(?:\"\"\"|$)|'''[\\s\\S]*?(?:'''|$)|" : "") + (l === "js" || l === "ts" ? "`(?:\\\\[\\s\\S]|[^`\\\\])*(?:`|$)|" : "") + "\"(?:\\\\.|[^\"\\\\\\n])*\"?" + (/^(lisp|clojure|racket|haskell|ocaml|latex|vb|rust)$/.test(l) ? "|'\\\\?[^'\\\n]'" : /^(matlab|verilog|yaml)$/.test(l) ? "|'[^'\\\n]*'" : "|'(?:\\\\.|[^'\\\\\\n])*'?") + ")"];
    var com = []; if (MARK[l]) com.push((MARK as Record<string, string>)[l] + "[^\\n]*"); if (l === "haskell") com.push("\\{-[\\s\\S]*?(?:-\\}|$)"); if (/^(pascal|ocaml|fsharp)$/.test(l)) com.push("\\(\\*[\\s\\S]*?(?:\\*\\)|$)"); if (SLASH[l]) com.push("\\/\\/[^\\n]*", "\\/\\*[\\s\\S]*?(?:\\*\\/|$)"); if (l === "sql") com.push("\\/\\*[\\s\\S]*?(?:\\*\\/|$)");
    parts.unshift("(" + (com.length ? com.join("|") : "(?!)") + ")"); parts.push("(\\b0x[\\da-f]+\\b|\\b\\d[\\d_]*(?:\\.\\d+)?(?:e[+-]?\\d+)?\\w?\\b)", "([@$]?[A-Za-z_][\\w]*)", "([-+*/%=<>!&|^~?:]+)");
    re = new RegExp(parts.join("|"), "gi"); var set = SETS[l] || SETS.js, ci = !!(NOCASE as Record<string, number>)[l], last = "";
    while ((m = re.exec(s))) {
      var t = "", w = m[4], e = re.lastIndex;
      if (m[1]) t = "com"; else if (m[2]) t = l === "json" && /^\s*:/.test(s.slice(e, e + 20)) ? "fn" : "str"; else if (m[3]) t = "num"; else if (m[5]) t = "op";
      else if (set.has(ci ? w.toLowerCase() : w)) t = "kw"; else if (/^@/.test(w)) t = "typ"; else if (/^\$/.test(w)) t = "typ"; else if (last === "class" || last === "def" || last === "function" || last === "fn" || last === "func") t = last === "class" ? "typ" : "fn"; else if (/^\s*\(/.test(s.slice(e, e + 8))) t = "fn"; else if (/^[A-Z][a-z]\w*$/.test(w)) t = "typ";
      if (w) last = w; if (t) out.push([m.index, e, t]); if (re.lastIndex === m.index) re.lastIndex++;
    }
    return out;
  }
  var KINDS = ["kw", "fn", "str", "num", "com", "typ", "op"];
  function paint(list: HTMLElement[], langOf: ((pre: Node) => any) | undefined, win?: any) {
    win = win || window; if (!(win.CSS && win.CSS.highlights && win.Highlight)) return; var by: Record<string, any[]> = {}; KINDS.forEach(function (k) { by[k] = []; });
    list.forEach(function (pre) {
      var nodes: any[][] = [], text = "", w = pre.ownerDocument.createTreeWalker(pre, 5); /* text and elements */
      while (w.nextNode()) { var n = w.currentNode as HTMLElement; if (n.nodeType === 3) { nodes.push([text.length, n]); text += n.nodeValue; } else if (n.tagName === "BR") text += "\n"; }
      if (!nodes.length) return; var i = 0;
      tokens(langOf!(pre), text).forEach(function (t) {
        while (i < nodes.length - 1 && nodes[i + 1][0] <= t[0]) i++; var j = i; while (j < nodes.length - 1 && nodes[j + 1][0] < t[1]) j++;
        var a = nodes[i], b = nodes[j]; try { var r = pre.ownerDocument.createRange(); r.setStart(a[1], Math.min((t[0] as number) - (a[0] as number), (a[1]).length)); r.setEnd(b[1] as Node, Math.min((t[1] as number) - (b[0] as number), (b[1]).length)); by[t[2]].push(r); } catch (e) {}
      });
    });
    KINDS.forEach(function (k) { var h = new win.Highlight(); by[k].forEach(function (r) { h.add(r); }); win.CSS.highlights.set("hl-" + k, h); });
  }
  window.HubHl = { paint: paint, tokens: tokens };
})();

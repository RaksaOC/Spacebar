var K_=Object.defineProperty;var Q_=(e,t)=>{for(var n in t)K_(e,n,{get:t[n],enumerable:!0})};var xl=Object.defineProperty,Bl=(e,t)=>{let n={};for(var r in e)xl(n,r,{get:e[r],enumerable:!0});return t||xl(n,Symbol.toStringTag,{value:"Module"}),n},Y_=Bl({Dialect:()=>Gr,Language:()=>lr,Lint:()=>zn,Linter:()=>bi,OrganizedGroup:()=>Go,Span:()=>Uo,Suggestion:()=>Rr,SuggestionKind:()=>Fl,default:()=>Rl,get_default_lint_config:()=>Z_,get_default_lint_config_as_json:()=>X_,initSync:()=>lb,setup:()=>eb,to_title_case:()=>tb}),Gr=Object.freeze({American:0,0:"American",British:1,1:"British",Australian:2,2:"Australian",Canadian:3,3:"Canadian",Indian:4,4:"Indian"}),lr=Object.freeze({Plain:0,0:"Plain",Markdown:1,1:"Markdown",Typst:2,2:"Typst"}),zn=class Io{static __wrap(t){let n=Object.create(Io.prototype);return n.__wbg_ptr=t,Al.register(n,n.__wbg_ptr,n),n}static __unwrap(t){return t instanceof Io?t.__destroy_into_raw():0}__destroy_into_raw(){let t=this.__wbg_ptr;return this.__wbg_ptr=0,Al.unregister(this),t}free(){let t=this.__destroy_into_raw();m.__wbg_lint_free(t,0)}static from_json(t){let n=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),r=m.lint_from_json(n,re);if(r[2])throw Et(r[1]);return Io.__wrap(r[0])}get_problem_text(){let t,n;try{let r=m.lint_get_problem_text(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}lint_kind(){let t,n;try{let r=m.lint_lint_kind(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}lint_kind_pretty(){let t,n;try{let r=m.lint_lint_kind_pretty(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}message(){let t,n;try{let r=m.lint_message(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}message_html(){let t,n;try{let r=m.lint_message_html(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}span(){let t=m.lint_span(this.__wbg_ptr);return Uo.__wrap(t)}suggestion_count(){return m.lint_suggestion_count(this.__wbg_ptr)>>>0}suggestions(){let t=m.lint_suggestions(this.__wbg_ptr);var n=Fr(t[0],t[1]);return m.__wbindgen_free(t[0],t[1]*4,4),n}to_json(){let t,n;try{let r=m.lint_to_json(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}};Symbol.dispose&&(zn.prototype[Symbol.dispose]=zn.prototype.free);var bi=class wi{static __wrap(t){let n=Object.create(wi.prototype);return n.__wbg_ptr=t,Cl.register(n,n.__wbg_ptr,n),n}__destroy_into_raw(){let t=this.__wbg_ptr;return this.__wbg_ptr=0,Cl.unregister(this),t}free(){let t=this.__destroy_into_raw();m.__wbg_linter_free(t,0)}apply_suggestion(t,n,r){let o,s;try{let l=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),c=re;fi(n,zn),fi(r,Rr);let u=m.linter_apply_suggestion(this.__wbg_ptr,l,c,n.__wbg_ptr,r.__wbg_ptr);var i=u[0],a=u[1];if(u[3])throw i=0,a=0,Et(u[2]);return o=i,s=a,ee(i,a)}finally{m.__wbindgen_free(o,s,1)}}clear_ignored_lints(){m.linter_clear_ignored_lints(this.__wbg_ptr)}clear_words(){m.linter_clear_words(this.__wbg_ptr)}context_hash(t,n){let r=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),o=re;fi(n,zn);let s=m.linter_context_hash(this.__wbg_ptr,r,o,n.__wbg_ptr);return BigInt.asUintN(64,s)}export_ignored_lints(){let t,n;try{let r=m.linter_export_ignored_lints(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}export_words(){let t=m.linter_export_words(this.__wbg_ptr);var n=Fr(t[0],t[1]);return m.__wbindgen_free(t[0],t[1]*4,4),n}generate_stats_file(){let t,n;try{let r=m.linter_generate_stats_file(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}get_dialect(){return m.linter_get_dialect(this.__wbg_ptr)}get_lint_config_as_json(){let t,n;try{let r=m.linter_get_lint_config_as_json(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}get_lint_config_as_object(){return m.linter_get_lint_config_as_object(this.__wbg_ptr)}get_lint_descriptions_as_json(){let t,n;try{let r=m.linter_get_lint_descriptions_as_json(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}get_lint_descriptions_as_object(){return m.linter_get_lint_descriptions_as_object(this.__wbg_ptr)}get_lint_descriptions_html_as_json(){let t,n;try{let r=m.linter_get_lint_descriptions_html_as_json(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}get_lint_descriptions_html_as_object(){return m.linter_get_lint_descriptions_html_as_object(this.__wbg_ptr)}get_structured_lint_config_as_json(){let t,n;try{let r=m.linter_get_structured_lint_config_as_json(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}get_structured_lint_config_as_object(){return m.linter_get_structured_lint_config_as_object(this.__wbg_ptr)}ignore_hashes(t){let n=rb(t,m.__wbindgen_malloc),r=re;m.linter_ignore_hashes(this.__wbg_ptr,n,r)}ignore_lints(t,n){let r=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),o=re,s=$i(n,m.__wbindgen_malloc),i=re;m.linter_ignore_lints(this.__wbg_ptr,r,o,s,i)}import_ignored_lints(t){let n=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),r=re,o=m.linter_import_ignored_lints(this.__wbg_ptr,n,r);if(o[1])throw Et(o[0])}import_stats_file(t){let n=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),r=re,o=m.linter_import_stats_file(this.__wbg_ptr,n,r);if(o[1])throw Et(o[0])}import_weirpack(t){let n=ob(t,m.__wbindgen_malloc),r=re,o=m.linter_import_weirpack(this.__wbg_ptr,n,r);if(o[2])throw Et(o[1]);return Et(o[0])}import_words(t){let n=$i(t,m.__wbindgen_malloc),r=re;m.linter_import_words(this.__wbg_ptr,n,r)}is_likely_english(t){let n=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),r=re;return m.linter_is_likely_english(this.__wbg_ptr,n,r)!==0}isolate_english(t){let n,r;try{let o=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),s=re,i=m.linter_isolate_english(this.__wbg_ptr,o,s);return n=i[0],r=i[1],ee(i[0],i[1])}finally{m.__wbindgen_free(n,r,1)}}lint(t,n,r,o,s,i){let a=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),l=re;var c=Ot(o)?0:Se(o,m.__wbindgen_malloc,m.__wbindgen_realloc),u=re;let f=m.linter_lint(this.__wbg_ptr,a,l,n,r,c,u,s,i);var d=Fr(f[0],f[1]);return m.__wbindgen_free(f[0],f[1]*4,4),d}static new(t){let n=m.linter_new(t);return wi.__wrap(n)}organized_lints(t,n,r,o,s,i){let a=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),l=re;var c=Ot(o)?0:Se(o,m.__wbindgen_malloc,m.__wbindgen_realloc),u=re;let f=m.linter_organized_lints(this.__wbg_ptr,a,l,n,r,c,u,s,i);var d=Fr(f[0],f[1]);return m.__wbindgen_free(f[0],f[1]*4,4),d}set_lint_config_from_json(t){let n=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),r=re,o=m.linter_set_lint_config_from_json(this.__wbg_ptr,n,r);if(o[1])throw Et(o[0])}set_lint_config_from_object(t){let n=m.linter_set_lint_config_from_object(this.__wbg_ptr,t);if(n[1])throw Et(n[0])}summarize_stats(t,n){return m.linter_summarize_stats(this.__wbg_ptr,!Ot(t),Ot(t)?BigInt(0):t,!Ot(n),Ot(n)?BigInt(0):n)}};Symbol.dispose&&(bi.prototype[Symbol.dispose]=bi.prototype.free);var Go=class Il{static __wrap(t){let n=Object.create(Il.prototype);return n.__wbg_ptr=t,jl.register(n,n.__wbg_ptr,n),n}__destroy_into_raw(){let t=this.__wbg_ptr;return this.__wbg_ptr=0,jl.unregister(this),t}free(){let t=this.__destroy_into_raw();m.__wbg_organizedgroup_free(t,0)}get group(){let t,n;try{let r=m.__wbg_get_organizedgroup_group(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}get lints(){let t=m.__wbg_get_organizedgroup_lints(this.__wbg_ptr);var n=Fr(t[0],t[1]);return m.__wbindgen_free(t[0],t[1]*4,4),n}set group(t){let n=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),r=re;m.__wbg_set_organizedgroup_group(this.__wbg_ptr,n,r)}set lints(t){let n=$i(t,m.__wbindgen_malloc),r=re;m.__wbg_set_organizedgroup_lints(this.__wbg_ptr,n,r)}};Symbol.dispose&&(Go.prototype[Symbol.dispose]=Go.prototype.free);var Uo=class Fo{static __wrap(t){let n=Object.create(Fo.prototype);return n.__wbg_ptr=t,Pl.register(n,n.__wbg_ptr,n),n}__destroy_into_raw(){let t=this.__wbg_ptr;return this.__wbg_ptr=0,Pl.unregister(this),t}free(){let t=this.__destroy_into_raw();m.__wbg_span_free(t,0)}get end(){return m.__wbg_get_span_end(this.__wbg_ptr)>>>0}get start(){return m.__wbg_get_span_start(this.__wbg_ptr)>>>0}set end(t){m.__wbg_set_span_end(this.__wbg_ptr,t)}set start(t){m.__wbg_set_span_start(this.__wbg_ptr,t)}static from_json(t){let n=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),r=m.span_from_json(n,re);if(r[2])throw Et(r[1]);return Fo.__wrap(r[0])}is_empty(){return m.span_is_empty(this.__wbg_ptr)!==0}len(){return m.span_len(this.__wbg_ptr)>>>0}static new(t,n){let r=m.span_new(t,n);return Fo.__wrap(r)}to_json(){let t,n;try{let r=m.span_to_json(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}};Symbol.dispose&&(Uo.prototype[Symbol.dispose]=Uo.prototype.free);var Rr=class yi{static __wrap(t){let n=Object.create(yi.prototype);return n.__wbg_ptr=t,Sl.register(n,n.__wbg_ptr,n),n}__destroy_into_raw(){let t=this.__wbg_ptr;return this.__wbg_ptr=0,Sl.unregister(this),t}free(){let t=this.__destroy_into_raw();m.__wbg_suggestion_free(t,0)}static from_json(t){let n=Se(t,m.__wbindgen_malloc,m.__wbindgen_realloc),r=m.suggestion_from_json(n,re);if(r[2])throw Et(r[1]);return yi.__wrap(r[0])}get_replacement_text(){let t,n;try{let r=m.suggestion_get_replacement_text(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}kind(){return m.suggestion_kind(this.__wbg_ptr)}to_json(){let t,n;try{let r=m.suggestion_to_json(this.__wbg_ptr);return t=r[0],n=r[1],ee(r[0],r[1])}finally{m.__wbindgen_free(t,n,1)}}};Symbol.dispose&&(Rr.prototype[Symbol.dispose]=Rr.prototype.free);var Fl=Object.freeze({Replace:0,0:"Replace",Remove:1,1:"Remove",InsertAfter:2,2:"InsertAfter"});function Z_(){return m.get_default_lint_config()}function X_(){let e,t;try{let n=m.get_default_lint_config_as_json();return e=n[0],t=n[1],ee(n[0],n[1])}finally{m.__wbindgen_free(e,t,1)}}function eb(){m.setup()}function tb(e){let t,n;try{let r=Se(e,m.__wbindgen_malloc,m.__wbindgen_realloc),o=m.to_title_case(r,re);return t=o[0],n=o[1],ee(o[0],o[1])}finally{m.__wbindgen_free(t,n,1)}}function Wl(){return{__proto__:null,"./harper_wasm_slim_bg.js":{__proto__:null,__wbg_Error_30c8987f7c2ed4e2:function(e,t){return Error(ee(e,t))},__wbg_String_8564e559799eccda:function(e,t){let n=Se(String(t),m.__wbindgen_malloc,m.__wbindgen_realloc),r=re;ft().setInt32(e+4,r,!0),ft().setInt32(e+0,n,!0)},__wbg___wbindgen_boolean_get_5b446f51afd21013:function(e){let t=e,n=typeof t=="boolean"?t:void 0;return Ot(n)?16777215:n?1:0},__wbg___wbindgen_debug_string_4687d8d8c2017d52:function(e,t){let n=Se(vi(t),m.__wbindgen_malloc,m.__wbindgen_realloc),r=re;ft().setInt32(e+4,r,!0),ft().setInt32(e+0,n,!0)},__wbg___wbindgen_is_function_1f9d30630b8b1d3d:function(e){return typeof e=="function"},__wbg___wbindgen_is_object_3c45d4f2dde4e749:function(e){let t=e;return typeof t=="object"&&t!==null},__wbg___wbindgen_is_string_90b56bc79aad6f6c:function(e){return typeof e=="string"},__wbg___wbindgen_jsval_loose_eq_677f21e468d6b461:function(e,t){return e==t},__wbg___wbindgen_number_get_2e0e7dee9f701a71:function(e,t){let n=t,r=typeof n=="number"?n:void 0;ft().setFloat64(e+8,Ot(r)?0:r,!0),ft().setInt32(e+0,!Ot(r),!0)},__wbg___wbindgen_string_get_0380ccaa2f57f0d9:function(e,t){let n=t,r=typeof n=="string"?n:void 0;var o=Ot(r)?0:Se(r,m.__wbindgen_malloc,m.__wbindgen_realloc),s=re;ft().setInt32(e+4,s,!0),ft().setInt32(e+0,o,!0)},__wbg___wbindgen_throw_41e9ee4f547fc59a:function(e,t){throw new Error(ee(e,t))},__wbg_call_6137034ef55c9d0f:function(){return or(function(e,t){return e.call(t)},arguments)},__wbg_done_b41a1d26cdb37fb6:function(e){return e.done},__wbg_entries_fb6397112b1de25f:function(e){return Object.entries(e)},__wbg_error_757e9472f8410341:function(e,t){let n,r;try{n=e,r=t,console.error(ee(e,t))}finally{m.__wbindgen_free(n,r,1)}},__wbg_getRandomValues_973dabfb0ad1769f:function(){return or(function(e,t){globalThis.crypto.getRandomValues(pi(e,t))},arguments)},__wbg_getRandomValues_a608c4436c19407a:function(){return or(function(e,t){globalThis.crypto.getRandomValues(pi(e,t))},arguments)},__wbg_getTime_f5a55efff2585d5d:function(e){return e.getTime()},__wbg_get_658f6698067d9515:function(){return or(function(e,t){return Reflect.get(e,t)},arguments)},__wbg_get_6c896e0571ddae51:function(e,t){return e[t>>>0]},__wbg_get_unchecked_288889d017702237:function(e,t){return e[t>>>0]},__wbg_instanceof_ArrayBuffer_a99f175873e5d9b8:function(e){let t;try{t=e instanceof ArrayBuffer}catch{t=!1}return t},__wbg_instanceof_Uint8Array_828cef2aaacafc31:function(e){let t;try{t=e instanceof Uint8Array}catch{t=!1}return t},__wbg_iterator_e3c31c892080e444:function(){return Symbol.iterator},__wbg_length_7f3c00c40364105e:function(e){return e.length},__wbg_length_d4bdea10311bd9cf:function(e){return e.length},__wbg_lint_new:function(e){return zn.__wrap(e)},__wbg_lint_unwrap:function(e){return zn.__unwrap(e)},__wbg_log_1f8cbb01c83d06c2:function(e,t,n,r,o,s,i,a){let l,c;try{l=e,c=t,console.log(ee(e,t),ee(n,r),ee(o,s),ee(i,a))}finally{m.__wbindgen_free(l,c,1)}},__wbg_log_a54ca6b45e09078a:function(e,t){let n,r;try{n=e,r=t,console.log(ee(e,t))}finally{m.__wbindgen_free(n,r,1)}},__wbg_mark_6b7f03786f5e4d61:function(e,t){performance.mark(ee(e,t))},__wbg_measure_0e21b33a1c6e3a29:function(){return or(function(e,t,n,r){let o,s,i,a;try{o=e,s=t,i=n,a=r,performance.measure(ee(e,t),ee(n,r))}finally{m.__wbindgen_free(o,s,1),m.__wbindgen_free(i,a,1)}},arguments)},__wbg_new_0_72d020f0c63443d4:function(){return new Date},__wbg_new_1dbf7428bba60a42:function(e){return new Uint8Array(e)},__wbg_new_227d7c05414eb861:function(){return new Error},__wbg_new_28744009d011f847:function(){return new Map},__wbg_new_617a8cdb8bb1130e:function(){return new Object},__wbg_new_ee2291f50781bf1d:function(){return new Array},__wbg_next_33784799010f1bbe:function(e){return e.next},__wbg_next_f4aac29c42af995c:function(){return or(function(e){return e.next()},arguments)},__wbg_organizedgroup_new:function(e){return Go.__wrap(e)},__wbg_prototypesetcall_bc27214492979395:function(e,t,n){Uint8Array.prototype.set.call(pi(e,t),n)},__wbg_set_6ae97e73113c4f0b:function(e,t,n){return e.set(t,n)},__wbg_set_6be42768c690e380:function(e,t,n){e[t]=n},__wbg_set_bea140a88be9b277:function(e,t,n){e[t>>>0]=n},__wbg_stack_3b0d974bbf31e44f:function(e,t){let n=t.stack,r=Se(n,m.__wbindgen_malloc,m.__wbindgen_realloc),o=re;ft().setInt32(e+4,o,!0),ft().setInt32(e+0,r,!0)},__wbg_suggestion_new:function(e){return Rr.__wrap(e)},__wbg_value_f3c585ee8f5ba40c:function(e){return e.value},__wbindgen_generic_0000000000000001:function(e){return e},__wbindgen_generic_0000000000000002:function(e,t){return ee(e,t)},__wbindgen_init_externref_table:function(){let e=m.__wbindgen_externrefs,t=e.grow(4);e.set(0,void 0),e.set(t+0,void 0),e.set(t+1,null),e.set(t+2,!0),e.set(t+3,!1)}}}}var Al=typeof FinalizationRegistry>"u"?{register:()=>{},unregister:()=>{}}:new FinalizationRegistry(e=>m.__wbg_lint_free(e,1)),Cl=typeof FinalizationRegistry>"u"?{register:()=>{},unregister:()=>{}}:new FinalizationRegistry(e=>m.__wbg_linter_free(e,1)),jl=typeof FinalizationRegistry>"u"?{register:()=>{},unregister:()=>{}}:new FinalizationRegistry(e=>m.__wbg_organizedgroup_free(e,1)),Pl=typeof FinalizationRegistry>"u"?{register:()=>{},unregister:()=>{}}:new FinalizationRegistry(e=>m.__wbg_span_free(e,1)),Sl=typeof FinalizationRegistry>"u"?{register:()=>{},unregister:()=>{}}:new FinalizationRegistry(e=>m.__wbg_suggestion_free(e,1));function Vl(e){let t=m.__externref_table_alloc();return m.__wbindgen_externrefs.set(t,e),t}function fi(e,t){if(!(e instanceof t))throw new Error(`expected instance of ${t.name}`)}function vi(e){let t=typeof e;if(t=="number"||t=="boolean"||e==null)return`${e}`;if(t=="string")return`"${e}"`;if(t=="symbol"){let o=e.description;return o==null?"Symbol":`Symbol(${o})`}if(t=="function"){let o=e.name;return typeof o=="string"&&o.length>0?`Function(${o})`:"Function"}if(Array.isArray(e)){let o=e.length,s="[";o>0&&(s+=vi(e[0]));for(let i=1;i<o;i++)s+=", "+vi(e[i]);return s+="]",s}let n=/\[object ([^\]]+)\]/.exec(toString.call(e)),r;if(n&&n.length>1)r=n[1];else return toString.call(e);if(r=="Object")try{return"Object("+JSON.stringify(e)+")"}catch{return"Object"}return e instanceof Error?`${e.name}: ${e.message}
${e.stack}`:r}function Fr(e,t){e=e>>>0;let n=ft(),r=[];for(let o=e;o<e+4*t;o+=4)r.push(m.__wbindgen_externrefs.get(n.getUint32(o,!0)));return m.__externref_drop_slice(e,t),r}function pi(e,t){return e=e>>>0,ir().subarray(e/1,e/1+t)}var Lr=null;function nb(){return(Lr===null||Lr.byteLength===0)&&(Lr=new BigUint64Array(m.memory.buffer)),Lr}var Tn=null;function ft(){return(Tn===null||Tn.buffer.detached===!0||Tn.buffer.detached===void 0&&Tn.buffer!==m.memory.buffer)&&(Tn=new DataView(m.memory.buffer)),Tn}function ee(e,t){return ib(e>>>0,t)}var Mr=null;function ir(){return(Mr===null||Mr.byteLength===0)&&(Mr=new Uint8Array(m.memory.buffer)),Mr}function or(e,t){try{return e.apply(this,t)}catch(n){let r=Vl(n);m.__wbindgen_exn_store(r)}}function Ot(e){return e==null}function rb(e,t){let n=t(e.length*8,8)>>>0;return nb().set(e,n/8),re=e.length,n}function ob(e,t){let n=t(e.length*1,1)>>>0;return ir().set(e,n/1),re=e.length,n}function $i(e,t){let n=t(e.length*4,4)>>>0;for(let r=0;r<e.length;r++){let o=Vl(e[r]);ft().setUint32(n+4*r,o,!0)}return re=e.length,n}function Se(e,t,n){if(n===void 0){let a=Wr.encode(e),l=t(a.length,1)>>>0;return ir().subarray(l,l+a.length).set(a),re=a.length,l}let r=e.length,o=t(r,1)>>>0,s=ir(),i=0;for(;i<r;i++){let a=e.charCodeAt(i);if(a>127)break;s[o+i]=a}if(i!==r){i!==0&&(e=e.slice(i)),o=n(o,r,r=i+e.length*3,1)>>>0;let a=ir().subarray(o+i,o+r),l=Wr.encodeInto(e,a);i+=l.written,o=n(o,r,i,1)>>>0}return re=i,o}function Et(e){let t=m.__wbindgen_externrefs.get(e);return m.__externref_table_dealloc(e),t}var Wo=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0});Wo.decode();var sb=2146435072,mi=0;function ib(e,t){return mi+=t,mi>=sb&&(Wo=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0}),Wo.decode(),mi=t),Wo.decode(ir().subarray(e,e+t))}var Wr=new TextEncoder;"encodeInto"in Wr||(Wr.encodeInto=function(e,t){let n=Wr.encode(e);return t.set(n),{read:e.length,written:n.length}});var re=0,m;function Hl(e,t){return m=e.exports,Lr=null,Tn=null,Mr=null,m.__wbindgen_start(),m}async function ab(e,t){if(typeof Response=="function"&&e instanceof Response){if(!e.ok)throw new Error(`failed to fetch Wasm: ${e.status} ${e.statusText} fetching '${e.url}'`);if(typeof WebAssembly.instantiateStreaming=="function")try{return await WebAssembly.instantiateStreaming(e,t)}catch(o){if(n(e.type)&&e.headers.get("Content-Type")!=="application/wasm")console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",o);else throw o}let r=await e.arrayBuffer();return await WebAssembly.instantiate(r,t)}else{let r=await WebAssembly.instantiate(e,t);return r instanceof WebAssembly.Instance?{instance:r,module:e}:r}function n(r){switch(r){case"basic":case"cors":case"default":return!0}return!1}}function lb(e){if(m!==void 0)return m;e!==void 0&&(Object.getPrototypeOf(e)===Object.prototype?{module:e}=e:console.warn("using deprecated parameters for `initSync()`; pass a single object instead"));let t=Wl();return e instanceof WebAssembly.Module||(e=new WebAssembly.Module(e)),Hl(new WebAssembly.Instance(e,t),e)}async function Rl(e){if(m!==void 0)return m;e!==void 0&&(Object.getPrototypeOf(e)===Object.prototype?{module_or_path:e}=e:console.warn("using deprecated parameters for the initialization function; pass a single object instead")),e===void 0&&(e=new URL);let t=Wl();(typeof e=="string"||typeof Request=="function"&&e instanceof Request||typeof URL=="function"&&e instanceof URL)&&(e=fetch(e));let{instance:n,module:r}=await ab(await e,t);return Hl(n,r)}var cb=Bl({Dialect:()=>ub,Language:()=>db,Lint:()=>Dn,Linter:()=>ki,OrganizedGroup:()=>qo,Span:()=>Ko,Suggestion:()=>Jr,SuggestionKind:()=>fb,default:()=>xb,get_default_lint_config:()=>pb,get_default_lint_config_as_json:()=>mb,initSync:()=>kb,setup:()=>gb,to_title_case:()=>hb}),ub=Object.freeze({American:0,0:"American",British:1,1:"British",Australian:2,2:"Australian",Canadian:3,3:"Canadian",Indian:4,4:"Indian"}),db=Object.freeze({Plain:0,0:"Plain",Markdown:1,1:"Markdown",Typst:2,2:"Typst"}),Dn=class Vo{static __wrap(t){let n=Object.create(Vo.prototype);return n.__wbg_ptr=t,Nl.register(n,n.__wbg_ptr,n),n}static __unwrap(t){return t instanceof Vo?t.__destroy_into_raw():0}__destroy_into_raw(){let t=this.__wbg_ptr;return this.__wbg_ptr=0,Nl.unregister(this),t}free(){let t=this.__destroy_into_raw();g.__wbg_lint_free(t,0)}static from_json(t){let n=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),r=g.lint_from_json(n,oe);if(r[2])throw Tt(r[1]);return Vo.__wrap(r[0])}get_problem_text(){let t,n;try{let r=g.lint_get_problem_text(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}lint_kind(){let t,n;try{let r=g.lint_lint_kind(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}lint_kind_pretty(){let t,n;try{let r=g.lint_lint_kind_pretty(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}message(){let t,n;try{let r=g.lint_message(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}message_html(){let t,n;try{let r=g.lint_message_html(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}span(){let t=g.lint_span(this.__wbg_ptr);return Ko.__wrap(t)}suggestion_count(){return g.lint_suggestion_count(this.__wbg_ptr)>>>0}suggestions(){let t=g.lint_suggestions(this.__wbg_ptr);var n=Vr(t[0],t[1]);return g.__wbindgen_free(t[0],t[1]*4,4),n}to_json(){let t,n;try{let r=g.lint_to_json(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}};Symbol.dispose&&(Dn.prototype[Symbol.dispose]=Dn.prototype.free);var ki=class xi{static __wrap(t){let n=Object.create(xi.prototype);return n.__wbg_ptr=t,El.register(n,n.__wbg_ptr,n),n}__destroy_into_raw(){let t=this.__wbg_ptr;return this.__wbg_ptr=0,El.unregister(this),t}free(){let t=this.__destroy_into_raw();g.__wbg_linter_free(t,0)}apply_suggestion(t,n,r){let o,s;try{let l=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),c=oe;gi(n,Dn),gi(r,Jr);let u=g.linter_apply_suggestion(this.__wbg_ptr,l,c,n.__wbg_ptr,r.__wbg_ptr);var i=u[0],a=u[1];if(u[3])throw i=0,a=0,Tt(u[2]);return o=i,s=a,te(i,a)}finally{g.__wbindgen_free(o,s,1)}}clear_ignored_lints(){g.linter_clear_ignored_lints(this.__wbg_ptr)}clear_words(){g.linter_clear_words(this.__wbg_ptr)}context_hash(t,n){let r=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),o=oe;gi(n,Dn);let s=g.linter_context_hash(this.__wbg_ptr,r,o,n.__wbg_ptr);return BigInt.asUintN(64,s)}export_ignored_lints(){let t,n;try{let r=g.linter_export_ignored_lints(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}export_words(){let t=g.linter_export_words(this.__wbg_ptr);var n=Vr(t[0],t[1]);return g.__wbindgen_free(t[0],t[1]*4,4),n}generate_stats_file(){let t,n;try{let r=g.linter_generate_stats_file(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}get_dialect(){return g.linter_get_dialect(this.__wbg_ptr)}get_lint_config_as_json(){let t,n;try{let r=g.linter_get_lint_config_as_json(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}get_lint_config_as_object(){return g.linter_get_lint_config_as_object(this.__wbg_ptr)}get_lint_descriptions_as_json(){let t,n;try{let r=g.linter_get_lint_descriptions_as_json(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}get_lint_descriptions_as_object(){return g.linter_get_lint_descriptions_as_object(this.__wbg_ptr)}get_lint_descriptions_html_as_json(){let t,n;try{let r=g.linter_get_lint_descriptions_html_as_json(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}get_lint_descriptions_html_as_object(){return g.linter_get_lint_descriptions_html_as_object(this.__wbg_ptr)}get_structured_lint_config_as_json(){let t,n;try{let r=g.linter_get_structured_lint_config_as_json(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}get_structured_lint_config_as_object(){return g.linter_get_structured_lint_config_as_object(this.__wbg_ptr)}ignore_hashes(t){let n=bb(t,g.__wbindgen_malloc),r=oe;g.linter_ignore_hashes(this.__wbg_ptr,n,r)}ignore_lints(t,n){let r=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),o=oe,s=ji(n,g.__wbindgen_malloc),i=oe;g.linter_ignore_lints(this.__wbg_ptr,r,o,s,i)}import_ignored_lints(t){let n=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),r=oe,o=g.linter_import_ignored_lints(this.__wbg_ptr,n,r);if(o[1])throw Tt(o[0])}import_stats_file(t){let n=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),r=oe,o=g.linter_import_stats_file(this.__wbg_ptr,n,r);if(o[1])throw Tt(o[0])}import_weirpack(t){let n=wb(t,g.__wbindgen_malloc),r=oe,o=g.linter_import_weirpack(this.__wbg_ptr,n,r);if(o[2])throw Tt(o[1]);return Tt(o[0])}import_words(t){let n=ji(t,g.__wbindgen_malloc),r=oe;g.linter_import_words(this.__wbg_ptr,n,r)}is_likely_english(t){let n=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),r=oe;return g.linter_is_likely_english(this.__wbg_ptr,n,r)!==0}isolate_english(t){let n,r;try{let o=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),s=oe,i=g.linter_isolate_english(this.__wbg_ptr,o,s);return n=i[0],r=i[1],te(i[0],i[1])}finally{g.__wbindgen_free(n,r,1)}}lint(t,n,r,o,s,i){let a=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),l=oe;var c=zt(o)?0:Ne(o,g.__wbindgen_malloc,g.__wbindgen_realloc),u=oe;let f=g.linter_lint(this.__wbg_ptr,a,l,n,r,c,u,s,i);var d=Vr(f[0],f[1]);return g.__wbindgen_free(f[0],f[1]*4,4),d}static new(t){let n=g.linter_new(t);return xi.__wrap(n)}organized_lints(t,n,r,o,s,i){let a=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),l=oe;var c=zt(o)?0:Ne(o,g.__wbindgen_malloc,g.__wbindgen_realloc),u=oe;let f=g.linter_organized_lints(this.__wbg_ptr,a,l,n,r,c,u,s,i);var d=Vr(f[0],f[1]);return g.__wbindgen_free(f[0],f[1]*4,4),d}set_lint_config_from_json(t){let n=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),r=oe,o=g.linter_set_lint_config_from_json(this.__wbg_ptr,n,r);if(o[1])throw Tt(o[0])}set_lint_config_from_object(t){let n=g.linter_set_lint_config_from_object(this.__wbg_ptr,t);if(n[1])throw Tt(n[0])}summarize_stats(t,n){return g.linter_summarize_stats(this.__wbg_ptr,!zt(t),zt(t)?BigInt(0):t,!zt(n),zt(n)?BigInt(0):n)}};Symbol.dispose&&(ki.prototype[Symbol.dispose]=ki.prototype.free);var qo=class Jl{static __wrap(t){let n=Object.create(Jl.prototype);return n.__wbg_ptr=t,Tl.register(n,n.__wbg_ptr,n),n}__destroy_into_raw(){let t=this.__wbg_ptr;return this.__wbg_ptr=0,Tl.unregister(this),t}free(){let t=this.__destroy_into_raw();g.__wbg_organizedgroup_free(t,0)}get group(){let t,n;try{let r=g.__wbg_get_organizedgroup_group(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}get lints(){let t=g.__wbg_get_organizedgroup_lints(this.__wbg_ptr);var n=Vr(t[0],t[1]);return g.__wbindgen_free(t[0],t[1]*4,4),n}set group(t){let n=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),r=oe;g.__wbg_set_organizedgroup_group(this.__wbg_ptr,n,r)}set lints(t){let n=ji(t,g.__wbindgen_malloc),r=oe;g.__wbg_set_organizedgroup_lints(this.__wbg_ptr,n,r)}};Symbol.dispose&&(qo.prototype[Symbol.dispose]=qo.prototype.free);var Ko=class Ho{static __wrap(t){let n=Object.create(Ho.prototype);return n.__wbg_ptr=t,Ol.register(n,n.__wbg_ptr,n),n}__destroy_into_raw(){let t=this.__wbg_ptr;return this.__wbg_ptr=0,Ol.unregister(this),t}free(){let t=this.__destroy_into_raw();g.__wbg_span_free(t,0)}get end(){return g.__wbg_get_span_end(this.__wbg_ptr)>>>0}get start(){return g.__wbg_get_span_start(this.__wbg_ptr)>>>0}set end(t){g.__wbg_set_span_end(this.__wbg_ptr,t)}set start(t){g.__wbg_set_span_start(this.__wbg_ptr,t)}static from_json(t){let n=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),r=g.span_from_json(n,oe);if(r[2])throw Tt(r[1]);return Ho.__wrap(r[0])}is_empty(){return g.span_is_empty(this.__wbg_ptr)!==0}len(){return g.span_len(this.__wbg_ptr)>>>0}static new(t,n){let r=g.span_new(t,n);return Ho.__wrap(r)}to_json(){let t,n;try{let r=g.span_to_json(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}};Symbol.dispose&&(Ko.prototype[Symbol.dispose]=Ko.prototype.free);var Jr=class Ai{static __wrap(t){let n=Object.create(Ai.prototype);return n.__wbg_ptr=t,zl.register(n,n.__wbg_ptr,n),n}__destroy_into_raw(){let t=this.__wbg_ptr;return this.__wbg_ptr=0,zl.unregister(this),t}free(){let t=this.__destroy_into_raw();g.__wbg_suggestion_free(t,0)}static from_json(t){let n=Ne(t,g.__wbindgen_malloc,g.__wbindgen_realloc),r=g.suggestion_from_json(n,oe);if(r[2])throw Tt(r[1]);return Ai.__wrap(r[0])}get_replacement_text(){let t,n;try{let r=g.suggestion_get_replacement_text(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}kind(){return g.suggestion_kind(this.__wbg_ptr)}to_json(){let t,n;try{let r=g.suggestion_to_json(this.__wbg_ptr);return t=r[0],n=r[1],te(r[0],r[1])}finally{g.__wbindgen_free(t,n,1)}}};Symbol.dispose&&(Jr.prototype[Symbol.dispose]=Jr.prototype.free);var fb=Object.freeze({Replace:0,0:"Replace",Remove:1,1:"Remove",InsertAfter:2,2:"InsertAfter"});function pb(){return g.get_default_lint_config()}function mb(){let e,t;try{let n=g.get_default_lint_config_as_json();return e=n[0],t=n[1],te(n[0],n[1])}finally{g.__wbindgen_free(e,t,1)}}function gb(){g.setup()}function hb(e){let t,n;try{let r=Ne(e,g.__wbindgen_malloc,g.__wbindgen_realloc),o=g.to_title_case(r,oe);return t=o[0],n=o[1],te(o[0],o[1])}finally{g.__wbindgen_free(t,n,1)}}function Gl(){return{__proto__:null,"./harper_wasm_bg.js":{__proto__:null,__wbg_Error_30c8987f7c2ed4e2:function(e,t){return Error(te(e,t))},__wbg_String_8564e559799eccda:function(e,t){let n=Ne(String(t),g.__wbindgen_malloc,g.__wbindgen_realloc),r=oe;pt().setInt32(e+4,r,!0),pt().setInt32(e+0,n,!0)},__wbg___wbindgen_boolean_get_5b446f51afd21013:function(e){let t=e,n=typeof t=="boolean"?t:void 0;return zt(n)?16777215:n?1:0},__wbg___wbindgen_debug_string_4687d8d8c2017d52:function(e,t){let n=Ne(Ci(t),g.__wbindgen_malloc,g.__wbindgen_realloc),r=oe;pt().setInt32(e+4,r,!0),pt().setInt32(e+0,n,!0)},__wbg___wbindgen_is_function_1f9d30630b8b1d3d:function(e){return typeof e=="function"},__wbg___wbindgen_is_object_3c45d4f2dde4e749:function(e){let t=e;return typeof t=="object"&&t!==null},__wbg___wbindgen_is_string_90b56bc79aad6f6c:function(e){return typeof e=="string"},__wbg___wbindgen_jsval_loose_eq_677f21e468d6b461:function(e,t){return e==t},__wbg___wbindgen_number_get_2e0e7dee9f701a71:function(e,t){let n=t,r=typeof n=="number"?n:void 0;pt().setFloat64(e+8,zt(r)?0:r,!0),pt().setInt32(e+0,!zt(r),!0)},__wbg___wbindgen_string_get_0380ccaa2f57f0d9:function(e,t){let n=t,r=typeof n=="string"?n:void 0;var o=zt(r)?0:Ne(r,g.__wbindgen_malloc,g.__wbindgen_realloc),s=oe;pt().setInt32(e+4,s,!0),pt().setInt32(e+0,o,!0)},__wbg___wbindgen_throw_41e9ee4f547fc59a:function(e,t){throw new Error(te(e,t))},__wbg_call_6137034ef55c9d0f:function(){return sr(function(e,t){return e.call(t)},arguments)},__wbg_done_b41a1d26cdb37fb6:function(e){return e.done},__wbg_entries_fb6397112b1de25f:function(e){return Object.entries(e)},__wbg_error_757e9472f8410341:function(e,t){let n,r;try{n=e,r=t,console.error(te(e,t))}finally{g.__wbindgen_free(n,r,1)}},__wbg_getRandomValues_973dabfb0ad1769f:function(){return sr(function(e,t){globalThis.crypto.getRandomValues(hi(e,t))},arguments)},__wbg_getRandomValues_a608c4436c19407a:function(){return sr(function(e,t){globalThis.crypto.getRandomValues(hi(e,t))},arguments)},__wbg_getTime_f5a55efff2585d5d:function(e){return e.getTime()},__wbg_get_658f6698067d9515:function(){return sr(function(e,t){return Reflect.get(e,t)},arguments)},__wbg_get_6c896e0571ddae51:function(e,t){return e[t>>>0]},__wbg_get_unchecked_288889d017702237:function(e,t){return e[t>>>0]},__wbg_instanceof_ArrayBuffer_a99f175873e5d9b8:function(e){let t;try{t=e instanceof ArrayBuffer}catch{t=!1}return t},__wbg_instanceof_Uint8Array_828cef2aaacafc31:function(e){let t;try{t=e instanceof Uint8Array}catch{t=!1}return t},__wbg_iterator_e3c31c892080e444:function(){return Symbol.iterator},__wbg_length_7f3c00c40364105e:function(e){return e.length},__wbg_length_d4bdea10311bd9cf:function(e){return e.length},__wbg_lint_new:function(e){return Dn.__wrap(e)},__wbg_lint_unwrap:function(e){return Dn.__unwrap(e)},__wbg_log_1f8cbb01c83d06c2:function(e,t,n,r,o,s,i,a){let l,c;try{l=e,c=t,console.log(te(e,t),te(n,r),te(o,s),te(i,a))}finally{g.__wbindgen_free(l,c,1)}},__wbg_log_a54ca6b45e09078a:function(e,t){let n,r;try{n=e,r=t,console.log(te(e,t))}finally{g.__wbindgen_free(n,r,1)}},__wbg_mark_6b7f03786f5e4d61:function(e,t){performance.mark(te(e,t))},__wbg_measure_0e21b33a1c6e3a29:function(){return sr(function(e,t,n,r){let o,s,i,a;try{o=e,s=t,i=n,a=r,performance.measure(te(e,t),te(n,r))}finally{g.__wbindgen_free(o,s,1),g.__wbindgen_free(i,a,1)}},arguments)},__wbg_new_0_72d020f0c63443d4:function(){return new Date},__wbg_new_1dbf7428bba60a42:function(e){return new Uint8Array(e)},__wbg_new_227d7c05414eb861:function(){return new Error},__wbg_new_28744009d011f847:function(){return new Map},__wbg_new_617a8cdb8bb1130e:function(){return new Object},__wbg_new_ee2291f50781bf1d:function(){return new Array},__wbg_next_33784799010f1bbe:function(e){return e.next},__wbg_next_f4aac29c42af995c:function(){return sr(function(e){return e.next()},arguments)},__wbg_organizedgroup_new:function(e){return qo.__wrap(e)},__wbg_prototypesetcall_bc27214492979395:function(e,t,n){Uint8Array.prototype.set.call(hi(e,t),n)},__wbg_set_6ae97e73113c4f0b:function(e,t,n){return e.set(t,n)},__wbg_set_6be42768c690e380:function(e,t,n){e[t]=n},__wbg_set_bea140a88be9b277:function(e,t,n){e[t>>>0]=n},__wbg_stack_3b0d974bbf31e44f:function(e,t){let n=t.stack,r=Ne(n,g.__wbindgen_malloc,g.__wbindgen_realloc),o=oe;pt().setInt32(e+4,o,!0),pt().setInt32(e+0,r,!0)},__wbg_suggestion_new:function(e){return Jr.__wrap(e)},__wbg_value_f3c585ee8f5ba40c:function(e){return e.value},__wbindgen_generic_0000000000000001:function(e){return e},__wbindgen_generic_0000000000000002:function(e,t){return te(e,t)},__wbindgen_init_externref_table:function(){let e=g.__wbindgen_externrefs,t=e.grow(4);e.set(0,void 0),e.set(t+0,void 0),e.set(t+1,null),e.set(t+2,!0),e.set(t+3,!1)}}}}var Nl=typeof FinalizationRegistry>"u"?{register:()=>{},unregister:()=>{}}:new FinalizationRegistry(e=>g.__wbg_lint_free(e,1)),El=typeof FinalizationRegistry>"u"?{register:()=>{},unregister:()=>{}}:new FinalizationRegistry(e=>g.__wbg_linter_free(e,1)),Tl=typeof FinalizationRegistry>"u"?{register:()=>{},unregister:()=>{}}:new FinalizationRegistry(e=>g.__wbg_organizedgroup_free(e,1)),Ol=typeof FinalizationRegistry>"u"?{register:()=>{},unregister:()=>{}}:new FinalizationRegistry(e=>g.__wbg_span_free(e,1)),zl=typeof FinalizationRegistry>"u"?{register:()=>{},unregister:()=>{}}:new FinalizationRegistry(e=>g.__wbg_suggestion_free(e,1));function Ul(e){let t=g.__externref_table_alloc();return g.__wbindgen_externrefs.set(t,e),t}function gi(e,t){if(!(e instanceof t))throw new Error(`expected instance of ${t.name}`)}function Ci(e){let t=typeof e;if(t=="number"||t=="boolean"||e==null)return`${e}`;if(t=="string")return`"${e}"`;if(t=="symbol"){let o=e.description;return o==null?"Symbol":`Symbol(${o})`}if(t=="function"){let o=e.name;return typeof o=="string"&&o.length>0?`Function(${o})`:"Function"}if(Array.isArray(e)){let o=e.length,s="[";o>0&&(s+=Ci(e[0]));for(let i=1;i<o;i++)s+=", "+Ci(e[i]);return s+="]",s}let n=/\[object ([^\]]+)\]/.exec(toString.call(e)),r;if(n&&n.length>1)r=n[1];else return toString.call(e);if(r=="Object")try{return"Object("+JSON.stringify(e)+")"}catch{return"Object"}return e instanceof Error?`${e.name}: ${e.message}
${e.stack}`:r}function Vr(e,t){e=e>>>0;let n=pt(),r=[];for(let o=e;o<e+4*t;o+=4)r.push(g.__wbindgen_externrefs.get(n.getUint32(o,!0)));return g.__externref_drop_slice(e,t),r}function hi(e,t){return e=e>>>0,ar().subarray(e/1,e/1+t)}var Br=null;function _b(){return(Br===null||Br.byteLength===0)&&(Br=new BigUint64Array(g.memory.buffer)),Br}var On=null;function pt(){return(On===null||On.buffer.detached===!0||On.buffer.detached===void 0&&On.buffer!==g.memory.buffer)&&(On=new DataView(g.memory.buffer)),On}function te(e,t){return vb(e>>>0,t)}var Ir=null;function ar(){return(Ir===null||Ir.byteLength===0)&&(Ir=new Uint8Array(g.memory.buffer)),Ir}function sr(e,t){try{return e.apply(this,t)}catch(n){let r=Ul(n);g.__wbindgen_exn_store(r)}}function zt(e){return e==null}function bb(e,t){let n=t(e.length*8,8)>>>0;return _b().set(e,n/8),oe=e.length,n}function wb(e,t){let n=t(e.length*1,1)>>>0;return ar().set(e,n/1),oe=e.length,n}function ji(e,t){let n=t(e.length*4,4)>>>0;for(let r=0;r<e.length;r++){let o=Ul(e[r]);pt().setUint32(n+4*r,o,!0)}return oe=e.length,n}function Ne(e,t,n){if(n===void 0){let a=Hr.encode(e),l=t(a.length,1)>>>0;return ar().subarray(l,l+a.length).set(a),oe=a.length,l}let r=e.length,o=t(r,1)>>>0,s=ar(),i=0;for(;i<r;i++){let a=e.charCodeAt(i);if(a>127)break;s[o+i]=a}if(i!==r){i!==0&&(e=e.slice(i)),o=n(o,r,r=i+e.length*3,1)>>>0;let a=ar().subarray(o+i,o+r),l=Hr.encodeInto(e,a);i+=l.written,o=n(o,r,i,1)>>>0}return oe=i,o}function Tt(e){let t=g.__wbindgen_externrefs.get(e);return g.__externref_table_dealloc(e),t}var Ro=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0});Ro.decode();var yb=2146435072,_i=0;function vb(e,t){return _i+=t,_i>=yb&&(Ro=new TextDecoder("utf-8",{ignoreBOM:!0,fatal:!0}),Ro.decode(),_i=t),Ro.decode(ar().subarray(e,e+t))}var Hr=new TextEncoder;"encodeInto"in Hr||(Hr.encodeInto=function(e,t){let n=Hr.encode(e);return t.set(n),{read:e.length,written:n.length}});var oe=0,g;function ql(e,t){return g=e.exports,Br=null,On=null,Ir=null,g.__wbindgen_start(),g}async function $b(e,t){if(typeof Response=="function"&&e instanceof Response){if(!e.ok)throw new Error(`failed to fetch Wasm: ${e.status} ${e.statusText} fetching '${e.url}'`);if(typeof WebAssembly.instantiateStreaming=="function")try{return await WebAssembly.instantiateStreaming(e,t)}catch(o){if(n(e.type)&&e.headers.get("Content-Type")!=="application/wasm")console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",o);else throw o}let r=await e.arrayBuffer();return await WebAssembly.instantiate(r,t)}else{let r=await WebAssembly.instantiate(e,t);return r instanceof WebAssembly.Instance?{instance:r,module:e}:r}function n(r){switch(r){case"basic":case"cors":case"default":return!0}return!1}}function kb(e){if(g!==void 0)return g;e!==void 0&&(Object.getPrototypeOf(e)===Object.prototype?{module:e}=e:console.warn("using deprecated parameters for `initSync()`; pass a single object instead"));let t=Gl();return e instanceof WebAssembly.Module||(e=new WebAssembly.Module(e)),ql(new WebAssembly.Instance(e,t),e)}async function xb(e){if(g!==void 0)return g;e!==void 0&&(Object.getPrototypeOf(e)===Object.prototype?{module_or_path:e}=e:console.warn("using deprecated parameters for the initialization function; pass a single object instead")),e===void 0&&(e=new URL);let t=Gl();(typeof e=="string"||typeof Request=="function"&&e instanceof Request||typeof URL=="function"&&e instanceof URL)&&(e=fetch(e));let{instance:n,module:r}=await $b(await e,t);return ql(n,r)}var Qo=class Jo extends Promise{#t;#e;constructor(t){super(n=>{n()}),this.#t=t}static from(t){return new Jo(n=>{n(t())})}static resolve(t){return new Jo(n=>{n(t)})}static reject(t){return new Jo((n,r)=>{r(t)})}then(t,n){return this.#e??=new Promise(this.#t),this.#e.then(t,n)}catch(t){return this.#e??=new Promise(this.#t),this.#e.catch(t)}finally(t){return this.#e??=new Promise(this.#t),this.#e.finally(t)}},Ab=(e,t,n,r)=>{if(n==="length"||n==="prototype"||n==="arguments"||n==="caller")return;let o=Object.getOwnPropertyDescriptor(e,n),s=Object.getOwnPropertyDescriptor(t,n);!Cb(o,s)&&r||Object.defineProperty(e,n,s)},Cb=function(e,t){return e===void 0||e.configurable||e.writable===t.writable&&e.enumerable===t.enumerable&&e.configurable===t.configurable&&(e.writable||e.value===t.value)},jb=(e,t)=>{let n=Object.getPrototypeOf(t);n!==Object.getPrototypeOf(e)&&Object.setPrototypeOf(e,n)},Pb=(e,t)=>`/* Wrapped ${e}*/
${t}`,Sb=Object.getOwnPropertyDescriptor(Function.prototype,"toString"),Nb=Object.getOwnPropertyDescriptor(Function.prototype.toString,"name"),Eb=(e,t,n)=>{let r=n===""?"":`with ${n.trim()}() `,o=Pb.bind(null,r,t.toString());Object.defineProperty(o,"name",Nb),Object.defineProperty(e,"toString",{...Sb,value:o})};function Tb(e,t,{ignoreNonConfigurable:n=!1}={}){let{name:r}=e;for(let o of Reflect.ownKeys(t))Ab(e,t,o,n);return jb(e,t),Eb(e,t,r),e}var Ob=new WeakMap;function Dl(e,{cacheKey:t=([r])=>r,cache:n=new Map}={}){let r=new Map,o=function(...s){let i=t(s);if(r.has(i))return r.get(i);let a=(async()=>{try{if(n&&await n.has(i))return await n.get(i);let l=await e.apply(this,s);try{return l}finally{n&&await n.set(i,l)}}finally{r.delete(i)}})();return r.set(i,a),a};return Tb(o,e,{ignoreNonConfigurable:!0}),Ob.set(o,n),o}function zb(e){return e.includes("harper_wasm_slim")?"slim":"full"}function Db(e){return e==="slim"?Y_:cb}function Lb(e,t){return t==="slim"?e:e.includes("harper_wasm_bg.wasm")?e.replace("harper_wasm_bg.wasm","harper_wasm_slim_bg.wasm"):null}function Ll(e){return typeof process<"u"&&e.startsWith("file://")?import("fs").then(t=>new Promise((n,r)=>{t.readFile(new URL(e).pathname,(o,s)=>{o&&r(o),n(s)})})):e}async function Ml(e,t){let n=Db(t),r=Lb(e,t);if(r!=null)try{await Rl({module_or_path:Ll(r)})}catch(o){if(t==="slim")throw o}return await n.default({module_or_path:Ll(e)}),n}var Mb={full:Dl(e=>Ml(e,"full")),slim:Dl(e=>Ml(e,"slim"))};function Kl(e,t){return Mb[t](e)}function Pi(e,t){return Ql.create(e,t)}var Ql=class{url="";glueFlavor="full";inner=null;static create(e,t){let n=new Bb;return n.url=e,n.glueFlavor=t??zb(typeof e=="string"?e:e.href),n.inner=Qo.from(()=>Kl(typeof n.url=="string"?n.url:n.url.href,n.glueFlavor)),n}async getDefaultLintConfigAsJSON(){return(await this.inner).get_default_lint_config_as_json()}async getDefaultLintConfig(){return(await this.inner).get_default_lint_config()}async toTitleCase(e){return(await this.inner).to_title_case(e)}async setup(){(await this.inner).setup()}},Bb=class extends Ql{async createLinter(e){return(await this.getBinaryModule()).Linter.new(e??Gr.American)}async getBinaryModule(){return await Qo.from(()=>Kl(typeof this.url=="string"?this.url:this.url.href,this.glueFlavor))}};function Ib(e){switch(e){case"plaintext":return lr.Plain;case"typst":return lr.Typst;case"markdown":case void 0:return lr.Markdown;default:return console.warn(`Unknown Harper language '${String(e)}'; using markdown.`),lr.Markdown}}function Yl(e,t){return[e,Ib(t?.language),t?.forceAllHeadings??!1,t?.regex_mask,t?.dedup??!0,t?.isolateEnglish??!1]}var Zl=class{binary;inner;disposed=!1;constructor(e){this.binary=e.binary,this.binary.setup(),this.inner=this.createInner(e.dialect)}createInner(e){return Qo.from(async()=>(await this.binary.setup(),this.binary.createLinter(e)))}async setup(){await this.lint("",{language:"plaintext"});let e=await this.exportIgnoredLints();await this.importIgnoredLints(e)}async lint(e,t){return(await this.inner).lint(...Yl(e,t))}async organizedLints(e,t){let n=(await this.inner).organized_lints(...Yl(e,t)),r={};for(let o of n)r[o.group]=o.lints,o.free();return r}async applySuggestion(e,t,n){return(await this.inner).apply_suggestion(e,t,n)}async isLikelyEnglish(e){return(await this.inner).is_likely_english(e)}async isolateEnglish(e){return(await this.inner).isolate_english(e)}async getLintConfig(){return(await this.inner).get_lint_config_as_object()}async getDefaultLintConfigAsJSON(){return await this.binary.getDefaultLintConfigAsJSON()}async getDefaultLintConfig(){return await this.binary.getDefaultLintConfig()}async getStructuredLintConfig(){return(await this.inner).get_structured_lint_config_as_object()}async getStructuredLintConfigJSON(){return(await this.inner).get_structured_lint_config_as_json()}async setLintConfig(e){(await this.inner).set_lint_config_from_object(e)}async getLintConfigAsJSON(){return(await this.inner).get_lint_config_as_json()}async setLintConfigWithJSON(e){(await this.inner).set_lint_config_from_json(e)}async toTitleCase(e){return await this.binary.toTitleCase(e)}async getLintDescriptions(){return(await this.inner).get_lint_descriptions_as_object()}async getLintDescriptionsAsJSON(){return(await this.inner).get_lint_descriptions_as_json()}async getLintDescriptionsHTML(){return(await this.inner).get_lint_descriptions_html_as_object()}async getLintDescriptionsHTMLAsJSON(){return(await this.inner).get_lint_descriptions_html_as_json()}async ignoreLint(e,t){return await this.ignoreLints(e,[t])}async ignoreLints(e,t){(await this.inner).ignore_lints(e,t)}async ignoreLintHash(e){(await this.inner).ignore_hashes(new BigUint64Array([e]))}async exportIgnoredLints(){return(await this.inner).export_ignored_lints()}async importIgnoredLints(e){(await this.inner).import_ignored_lints(e)}async contextHash(e,t){return(await this.inner).context_hash(e,t)}async clearIgnoredLints(){(await this.inner).clear_ignored_lints()}async clearWords(){return(await this.inner).clear_words()}async importWords(e){return(await this.inner).import_words(e)}async exportWords(){return(await this.inner).export_words()}async getDialect(){return(await this.inner).get_dialect()}async setDialect(e){let t=await this.inner;return t.get_dialect()!==e&&(t.free(),this.inner=this.createInner(e)),Promise.resolve()}async summarizeStats(e,t){return(await this.inner).summarize_stats(e,t)}async generateStatsFile(){return(await this.inner).generate_stats_file()}async importStatsFile(e){return(await this.inner).import_stats_file(e)}async loadWeirpackFromBlob(e){let t=new Uint8Array(await e.arrayBuffer());return this.loadWeirpackFromBytes(t)}async loadWeirpackFromBytes(e){let t=await this.inner,n=e instanceof Uint8Array?e:Uint8Array.from(e);return t.import_weirpack(n)}async dispose(){this.disposed||(this.disposed=!0,(await this.inner).free())}};var Fb=`// \\0rolldown/runtime.js
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
// ../../harper-wasm/pkg/harper_wasm_slim.js
var harper_wasm_slim_exports = /* @__PURE__ */ __exportAll({
	Dialect: () => Dialect$1,
	Language: () => Language$1,
	Lint: () => Lint$1,
	Linter: () => Linter$1,
	OrganizedGroup: () => OrganizedGroup$1,
	Span: () => Span$1,
	Suggestion: () => Suggestion$1,
	SuggestionKind: () => SuggestionKind$1,
	default: () => __wbg_init$1,
	get_default_lint_config: () => get_default_lint_config$1,
	get_default_lint_config_as_json: () => get_default_lint_config_as_json$1,
	initSync: () => initSync$1,
	setup: () => setup$1,
	to_title_case: () => to_title_case$1
});
/**
* Specifies an English Dialect, often used for linting.
* @enum {0 | 1 | 2 | 3 | 4}
*/
const Dialect$1 = Object.freeze({
	American: 0,
	"0": "American",
	British: 1,
	"1": "British",
	Australian: 2,
	"2": "Australian",
	Canadian: 3,
	"3": "Canadian",
	Indian: 4,
	"4": "Indian"
});
/**
* @enum {0 | 1 | 2}
*/
const Language$1 = Object.freeze({
	Plain: 0,
	"0": "Plain",
	Markdown: 1,
	"1": "Markdown",
	Typst: 2,
	"2": "Typst"
});
/**
* An error found in provided text.
*
* May include zero or more suggestions that may fix the problematic text.
*/
var Lint$1 = class Lint$1 {
	static __wrap(ptr) {
		const obj = Object.create(Lint$1.prototype);
		obj.__wbg_ptr = ptr;
		LintFinalization$1.register(obj, obj.__wbg_ptr, obj);
		return obj;
	}
	static __unwrap(jsValue) {
		if (!(jsValue instanceof Lint$1)) return 0;
		return jsValue.__destroy_into_raw();
	}
	__destroy_into_raw() {
		const ptr = this.__wbg_ptr;
		this.__wbg_ptr = 0;
		LintFinalization$1.unregister(this);
		return ptr;
	}
	free() {
		const ptr = this.__destroy_into_raw();
		wasm$1.__wbg_lint_free(ptr, 0);
	}
	/**
	* @param {string} json
	* @returns {Lint}
	*/
	static from_json(json) {
		const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN$1;
		const ret = wasm$1.lint_from_json(ptr0, len0);
		if (ret[2]) throw takeFromExternrefTable0$1(ret[1]);
		return Lint$1.__wrap(ret[0]);
	}
	/**
	* Get the content of the source material pointed to by [\`Self::span\`]
	* @returns {string}
	*/
	get_problem_text() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.lint_get_problem_text(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get a string representing the general category of the lint.
	* @returns {string}
	*/
	lint_kind() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.lint_lint_kind(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get a string representing the general category of the lint.
	* @returns {string}
	*/
	lint_kind_pretty() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.lint_lint_kind_pretty(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get a description of the error.
	* @returns {string}
	*/
	message() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.lint_message(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get a description of the error as HTML.
	* @returns {string}
	*/
	message_html() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.lint_message_html(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get the location of the problematic text.
	* @returns {Span}
	*/
	span() {
		const ret = wasm$1.lint_span(this.__wbg_ptr);
		return Span$1.__wrap(ret);
	}
	/**
	* Equivalent to calling \`.length\` on the result of \`suggestions()\`.
	* @returns {number}
	*/
	suggestion_count() {
		return wasm$1.lint_suggestion_count(this.__wbg_ptr) >>> 0;
	}
	/**
	* Get an array of any suggestions that may resolve the issue.
	* @returns {Suggestion[]}
	*/
	suggestions() {
		const ret = wasm$1.lint_suggestions(this.__wbg_ptr);
		var v1 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);
		wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);
		return v1;
	}
	/**
	* @returns {string}
	*/
	to_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.lint_to_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
};
if (Symbol.dispose) Lint$1.prototype[Symbol.dispose] = Lint$1.prototype.free;
var Linter$1 = class Linter$1 {
	static __wrap(ptr) {
		const obj = Object.create(Linter$1.prototype);
		obj.__wbg_ptr = ptr;
		LinterFinalization$1.register(obj, obj.__wbg_ptr, obj);
		return obj;
	}
	__destroy_into_raw() {
		const ptr = this.__wbg_ptr;
		this.__wbg_ptr = 0;
		LinterFinalization$1.unregister(this);
		return ptr;
	}
	free() {
		const ptr = this.__destroy_into_raw();
		wasm$1.__wbg_linter_free(ptr, 0);
	}
	/**
	* Apply a suggestion from a given lint.
	* This action will be logged to the Linter's statistics.
	* @param {string} source_text
	* @param {Lint} lint
	* @param {Suggestion} suggestion
	* @returns {string}
	*/
	apply_suggestion(source_text, lint, suggestion) {
		let deferred3_0;
		let deferred3_1;
		try {
			const ptr0 = passStringToWasm0$1(source_text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
			const len0 = WASM_VECTOR_LEN$1;
			_assertClass$1(lint, Lint$1);
			_assertClass$1(suggestion, Suggestion$1);
			const ret = wasm$1.linter_apply_suggestion(this.__wbg_ptr, ptr0, len0, lint.__wbg_ptr, suggestion.__wbg_ptr);
			var ptr2 = ret[0];
			var len2 = ret[1];
			if (ret[3]) {
				ptr2 = 0;
				len2 = 0;
				throw takeFromExternrefTable0$1(ret[2]);
			}
			deferred3_0 = ptr2;
			deferred3_1 = len2;
			return getStringFromWasm0$1(ptr2, len2);
		} finally {
			wasm$1.__wbindgen_free(deferred3_0, deferred3_1, 1);
		}
	}
	clear_ignored_lints() {
		wasm$1.linter_clear_ignored_lints(this.__wbg_ptr);
	}
	/**
	* Clear the user dictionary.
	*/
	clear_words() {
		wasm$1.linter_clear_words(this.__wbg_ptr);
	}
	/**
	* Compute the context hash of a given lint.
	* @param {string} source_text
	* @param {Lint} lint
	* @returns {bigint}
	*/
	context_hash(source_text, lint) {
		const ptr0 = passStringToWasm0$1(source_text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN$1;
		_assertClass$1(lint, Lint$1);
		const ret = wasm$1.linter_context_hash(this.__wbg_ptr, ptr0, len0, lint.__wbg_ptr);
		return BigInt.asUintN(64, ret);
	}
	/**
	* Export the linter's ignored lints as a privacy-respecting JSON list of hashes.
	* @returns {string}
	*/
	export_ignored_lints() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.linter_export_ignored_lints(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Export words from the dictionary.
	* Note: this will only return words previously added by [\`Self::import_words\`].
	* @returns {string[]}
	*/
	export_words() {
		const ret = wasm$1.linter_export_words(this.__wbg_ptr);
		var v1 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);
		wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);
		return v1;
	}
	/**
	* @returns {string}
	*/
	generate_stats_file() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.linter_generate_stats_file(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get the dialect this struct was constructed for.
	* @returns {Dialect}
	*/
	get_dialect() {
		return wasm$1.linter_get_dialect(this.__wbg_ptr);
	}
	/**
	* @returns {string}
	*/
	get_lint_config_as_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.linter_get_lint_config_as_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* @returns {any}
	*/
	get_lint_config_as_object() {
		return wasm$1.linter_get_lint_config_as_object(this.__wbg_ptr);
	}
	/**
	* Get a JSON map containing the descriptions of all the linting rules, formatted as Markdown.
	* @returns {string}
	*/
	get_lint_descriptions_as_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.linter_get_lint_descriptions_as_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get a Record containing the descriptions of all the linting rules, formatted as Markdown.
	* @returns {any}
	*/
	get_lint_descriptions_as_object() {
		return wasm$1.linter_get_lint_descriptions_as_object(this.__wbg_ptr);
	}
	/**
	* Get a JSON map containing the descriptions of all the linting rules, formatted as HTML.
	* @returns {string}
	*/
	get_lint_descriptions_html_as_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.linter_get_lint_descriptions_html_as_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get a Record containing the descriptions of all the linting rules, formatted as HTML.
	* @returns {any}
	*/
	get_lint_descriptions_html_as_object() {
		return wasm$1.linter_get_lint_descriptions_html_as_object(this.__wbg_ptr);
	}
	/**
	* @returns {string}
	*/
	get_structured_lint_config_as_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.linter_get_structured_lint_config_as_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* @returns {any}
	*/
	get_structured_lint_config_as_object() {
		return wasm$1.linter_get_structured_lint_config_as_object(this.__wbg_ptr);
	}
	/**
	* Add a specific context hash to the ignored lints list.
	* @param {BigUint64Array} hashes
	*/
	ignore_hashes(hashes) {
		const ptr0 = passArray64ToWasm0$1(hashes, wasm$1.__wbindgen_malloc);
		const len0 = WASM_VECTOR_LEN$1;
		wasm$1.linter_ignore_hashes(this.__wbg_ptr, ptr0, len0);
	}
	/**
	* @param {string} source_text
	* @param {Lint[]} lints
	*/
	ignore_lints(source_text, lints) {
		const ptr0 = passStringToWasm0$1(source_text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN$1;
		const ptr1 = passArrayJsValueToWasm0$1(lints, wasm$1.__wbindgen_malloc);
		const len1 = WASM_VECTOR_LEN$1;
		wasm$1.linter_ignore_lints(this.__wbg_ptr, ptr0, len0, ptr1, len1);
	}
	/**
	* Import into the linter's ignored lints from a privacy-respecting JSON list of hashes.
	* @param {string} json
	*/
	import_ignored_lints(json) {
		const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN$1;
		const ret = wasm$1.linter_import_ignored_lints(this.__wbg_ptr, ptr0, len0);
		if (ret[1]) throw takeFromExternrefTable0$1(ret[0]);
	}
	/**
	* @param {string} file
	*/
	import_stats_file(file) {
		const ptr0 = passStringToWasm0$1(file, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN$1;
		const ret = wasm$1.linter_import_stats_file(this.__wbg_ptr, ptr0, len0);
		if (ret[1]) throw takeFromExternrefTable0$1(ret[0]);
	}
	/**
	* Load a Weirpack from raw bytes, merging its rules into the current linter.
	* Returns test failures if any are found, and does not import in that case.
	* @param {Uint8Array} bytes
	* @returns {any}
	*/
	import_weirpack(bytes) {
		const ptr0 = passArray8ToWasm0$1(bytes, wasm$1.__wbindgen_malloc);
		const len0 = WASM_VECTOR_LEN$1;
		const ret = wasm$1.linter_import_weirpack(this.__wbg_ptr, ptr0, len0);
		if (ret[2]) throw takeFromExternrefTable0$1(ret[1]);
		return takeFromExternrefTable0$1(ret[0]);
	}
	/**
	* Import words into the dictionary.
	* @param {string[]} additional_words
	*/
	import_words(additional_words) {
		const ptr0 = passArrayJsValueToWasm0$1(additional_words, wasm$1.__wbindgen_malloc);
		const len0 = WASM_VECTOR_LEN$1;
		wasm$1.linter_import_words(this.__wbg_ptr, ptr0, len0);
	}
	/**
	* Helper method to quickly check if a plain string is likely intended to be English
	* @param {string} text
	* @returns {boolean}
	*/
	is_likely_english(text) {
		const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN$1;
		return wasm$1.linter_is_likely_english(this.__wbg_ptr, ptr0, len0) !== 0;
	}
	/**
	* Helper method to remove non-English text from a plain English document.
	* @param {string} text
	* @returns {string}
	*/
	isolate_english(text) {
		let deferred2_0;
		let deferred2_1;
		try {
			const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
			const len0 = WASM_VECTOR_LEN$1;
			const ret = wasm$1.linter_isolate_english(this.__wbg_ptr, ptr0, len0);
			deferred2_0 = ret[0];
			deferred2_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred2_0, deferred2_1, 1);
		}
	}
	/**
	* Perform the configured linting on the provided text.
	*
	* If the provided regex mask cannot be parsed, this method will return an empty array.
	* @param {string} text
	* @param {Language} language
	* @param {boolean} all_headings
	* @param {string | null | undefined} regex_mask
	* @param {boolean} dedup
	* @param {boolean} isolate_english
	* @returns {Lint[]}
	*/
	lint(text, language, all_headings, regex_mask, dedup, isolate_english) {
		const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN$1;
		var ptr1 = isLikeNone$1(regex_mask) ? 0 : passStringToWasm0$1(regex_mask, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		var len1 = WASM_VECTOR_LEN$1;
		const ret = wasm$1.linter_lint(this.__wbg_ptr, ptr0, len0, language, all_headings, ptr1, len1, dedup, isolate_english);
		var v3 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);
		wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);
		return v3;
	}
	/**
	* Construct a new \`Linter\`.
	* Note that this can mean constructing the curated dictionary, which is the most expensive operation
	* in Harper.
	* @param {Dialect} dialect
	* @returns {Linter}
	*/
	static new(dialect) {
		const ret = wasm$1.linter_new(dialect);
		return Linter$1.__wrap(ret);
	}
	/**
	* @param {string} text
	* @param {Language} language
	* @param {boolean} all_headings
	* @param {string | null | undefined} regex_mask
	* @param {boolean} dedup
	* @param {boolean} isolate_english
	* @returns {OrganizedGroup[]}
	*/
	organized_lints(text, language, all_headings, regex_mask, dedup, isolate_english) {
		const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN$1;
		var ptr1 = isLikeNone$1(regex_mask) ? 0 : passStringToWasm0$1(regex_mask, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		var len1 = WASM_VECTOR_LEN$1;
		const ret = wasm$1.linter_organized_lints(this.__wbg_ptr, ptr0, len0, language, all_headings, ptr1, len1, dedup, isolate_english);
		var v3 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);
		wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);
		return v3;
	}
	/**
	* @param {string} json
	*/
	set_lint_config_from_json(json) {
		const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN$1;
		const ret = wasm$1.linter_set_lint_config_from_json(this.__wbg_ptr, ptr0, len0);
		if (ret[1]) throw takeFromExternrefTable0$1(ret[0]);
	}
	/**
	* @param {any} object
	*/
	set_lint_config_from_object(object) {
		const ret = wasm$1.linter_set_lint_config_from_object(this.__wbg_ptr, object);
		if (ret[1]) throw takeFromExternrefTable0$1(ret[0]);
	}
	/**
	* @param {bigint | null} [start_time]
	* @param {bigint | null} [end_time]
	* @returns {any}
	*/
	summarize_stats(start_time, end_time) {
		return wasm$1.linter_summarize_stats(this.__wbg_ptr, !isLikeNone$1(start_time), isLikeNone$1(start_time) ? BigInt(0) : start_time, !isLikeNone$1(end_time), isLikeNone$1(end_time) ? BigInt(0) : end_time);
	}
};
if (Symbol.dispose) Linter$1.prototype[Symbol.dispose] = Linter$1.prototype.free;
/**
* Used exclusively for [\`Linter::organized_lints\`]
*/
var OrganizedGroup$1 = class OrganizedGroup$1 {
	static __wrap(ptr) {
		const obj = Object.create(OrganizedGroup$1.prototype);
		obj.__wbg_ptr = ptr;
		OrganizedGroupFinalization$1.register(obj, obj.__wbg_ptr, obj);
		return obj;
	}
	__destroy_into_raw() {
		const ptr = this.__wbg_ptr;
		this.__wbg_ptr = 0;
		OrganizedGroupFinalization$1.unregister(this);
		return ptr;
	}
	free() {
		const ptr = this.__destroy_into_raw();
		wasm$1.__wbg_organizedgroup_free(ptr, 0);
	}
	/**
	* @returns {string}
	*/
	get group() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.__wbg_get_organizedgroup_group(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* @returns {Lint[]}
	*/
	get lints() {
		const ret = wasm$1.__wbg_get_organizedgroup_lints(this.__wbg_ptr);
		var v1 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);
		wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);
		return v1;
	}
	/**
	* @param {string} arg0
	*/
	set group(arg0) {
		const ptr0 = passStringToWasm0$1(arg0, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN$1;
		wasm$1.__wbg_set_organizedgroup_group(this.__wbg_ptr, ptr0, len0);
	}
	/**
	* @param {Lint[]} arg0
	*/
	set lints(arg0) {
		const ptr0 = passArrayJsValueToWasm0$1(arg0, wasm$1.__wbindgen_malloc);
		const len0 = WASM_VECTOR_LEN$1;
		wasm$1.__wbg_set_organizedgroup_lints(this.__wbg_ptr, ptr0, len0);
	}
};
if (Symbol.dispose) OrganizedGroup$1.prototype[Symbol.dispose] = OrganizedGroup$1.prototype.free;
/**
* A struct that represents two character indices in a string: a start and an end.
*/
var Span$1 = class Span$1 {
	static __wrap(ptr) {
		const obj = Object.create(Span$1.prototype);
		obj.__wbg_ptr = ptr;
		SpanFinalization$1.register(obj, obj.__wbg_ptr, obj);
		return obj;
	}
	__destroy_into_raw() {
		const ptr = this.__wbg_ptr;
		this.__wbg_ptr = 0;
		SpanFinalization$1.unregister(this);
		return ptr;
	}
	free() {
		const ptr = this.__destroy_into_raw();
		wasm$1.__wbg_span_free(ptr, 0);
	}
	/**
	* @returns {number}
	*/
	get end() {
		return wasm$1.__wbg_get_span_end(this.__wbg_ptr) >>> 0;
	}
	/**
	* @returns {number}
	*/
	get start() {
		return wasm$1.__wbg_get_span_start(this.__wbg_ptr) >>> 0;
	}
	/**
	* @param {number} arg0
	*/
	set end(arg0) {
		wasm$1.__wbg_set_span_end(this.__wbg_ptr, arg0);
	}
	/**
	* @param {number} arg0
	*/
	set start(arg0) {
		wasm$1.__wbg_set_span_start(this.__wbg_ptr, arg0);
	}
	/**
	* @param {string} json
	* @returns {Span}
	*/
	static from_json(json) {
		const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN$1;
		const ret = wasm$1.span_from_json(ptr0, len0);
		if (ret[2]) throw takeFromExternrefTable0$1(ret[1]);
		return Span$1.__wrap(ret[0]);
	}
	/**
	* @returns {boolean}
	*/
	is_empty() {
		return wasm$1.span_is_empty(this.__wbg_ptr) !== 0;
	}
	/**
	* @returns {number}
	*/
	len() {
		return wasm$1.span_len(this.__wbg_ptr) >>> 0;
	}
	/**
	* @param {number} start
	* @param {number} end
	* @returns {Span}
	*/
	static new(start, end) {
		const ret = wasm$1.span_new(start, end);
		return Span$1.__wrap(ret);
	}
	/**
	* @returns {string}
	*/
	to_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.span_to_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
};
if (Symbol.dispose) Span$1.prototype[Symbol.dispose] = Span$1.prototype.free;
/**
* A suggestion to fix a Lint.
*/
var Suggestion$1 = class Suggestion$1 {
	static __wrap(ptr) {
		const obj = Object.create(Suggestion$1.prototype);
		obj.__wbg_ptr = ptr;
		SuggestionFinalization$1.register(obj, obj.__wbg_ptr, obj);
		return obj;
	}
	__destroy_into_raw() {
		const ptr = this.__wbg_ptr;
		this.__wbg_ptr = 0;
		SuggestionFinalization$1.unregister(this);
		return ptr;
	}
	free() {
		const ptr = this.__destroy_into_raw();
		wasm$1.__wbg_suggestion_free(ptr, 0);
	}
	/**
	* @param {string} json
	* @returns {Suggestion}
	*/
	static from_json(json) {
		const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN$1;
		const ret = wasm$1.suggestion_from_json(ptr0, len0);
		if (ret[2]) throw takeFromExternrefTable0$1(ret[1]);
		return Suggestion$1.__wrap(ret[0]);
	}
	/**
	* Get the text that is going to replace the problematic section.
	* If [\`Self::kind\`] is \`SuggestionKind::Remove\`, this will return an empty
	* string.
	* @returns {string}
	*/
	get_replacement_text() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.suggestion_get_replacement_text(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* @returns {SuggestionKind}
	*/
	kind() {
		return wasm$1.suggestion_kind(this.__wbg_ptr);
	}
	/**
	* @returns {string}
	*/
	to_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm$1.suggestion_to_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0$1(ret[0], ret[1]);
		} finally {
			wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
};
if (Symbol.dispose) Suggestion$1.prototype[Symbol.dispose] = Suggestion$1.prototype.free;
/**
* Tags the variant of suggestion.
* @enum {0 | 1 | 2}
*/
const SuggestionKind$1 = Object.freeze({
	/**
	* Replace the problematic text.
	*/
	Replace: 0,
	"0": "Replace",
	/**
	* Remove the problematic text.
	*/
	Remove: 1,
	"1": "Remove",
	/**
	* Insert additional text after the error.
	*/
	InsertAfter: 2,
	"2": "InsertAfter"
});
/**
* @returns {any}
*/
function get_default_lint_config$1() {
	return wasm$1.get_default_lint_config();
}
/**
* @returns {string}
*/
function get_default_lint_config_as_json$1() {
	let deferred1_0;
	let deferred1_1;
	try {
		const ret = wasm$1.get_default_lint_config_as_json();
		deferred1_0 = ret[0];
		deferred1_1 = ret[1];
		return getStringFromWasm0$1(ret[0], ret[1]);
	} finally {
		wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
	}
}
/**
* Set up the WebAssembly module's logging.
*/
function setup$1() {
	wasm$1.setup();
}
/**
* @param {string} text
* @returns {string}
*/
function to_title_case$1(text) {
	let deferred2_0;
	let deferred2_1;
	try {
		const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN$1;
		const ret = wasm$1.to_title_case(ptr0, len0);
		deferred2_0 = ret[0];
		deferred2_1 = ret[1];
		return getStringFromWasm0$1(ret[0], ret[1]);
	} finally {
		wasm$1.__wbindgen_free(deferred2_0, deferred2_1, 1);
	}
}
function __wbg_get_imports$1() {
	return {
		__proto__: null,
		"./harper_wasm_slim_bg.js": {
			__proto__: null,
			__wbg_Error_30c8987f7c2ed4e2: function(arg0, arg1) {
				return Error(getStringFromWasm0$1(arg0, arg1));
			},
			__wbg_String_8564e559799eccda: function(arg0, arg1) {
				const ptr1 = passStringToWasm0$1(String(arg1), wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
				const len1 = WASM_VECTOR_LEN$1;
				getDataViewMemory0$1().setInt32(arg0 + 4, len1, true);
				getDataViewMemory0$1().setInt32(arg0 + 0, ptr1, true);
			},
			__wbg___wbindgen_boolean_get_5b446f51afd21013: function(arg0) {
				const v = arg0;
				const ret = typeof v === "boolean" ? v : void 0;
				return isLikeNone$1(ret) ? 16777215 : ret ? 1 : 0;
			},
			__wbg___wbindgen_debug_string_4687d8d8c2017d52: function(arg0, arg1) {
				const ptr1 = passStringToWasm0$1(debugString$1(arg1), wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
				const len1 = WASM_VECTOR_LEN$1;
				getDataViewMemory0$1().setInt32(arg0 + 4, len1, true);
				getDataViewMemory0$1().setInt32(arg0 + 0, ptr1, true);
			},
			__wbg___wbindgen_is_function_1f9d30630b8b1d3d: function(arg0) {
				return typeof arg0 === "function";
			},
			__wbg___wbindgen_is_object_3c45d4f2dde4e749: function(arg0) {
				const val = arg0;
				return typeof val === "object" && val !== null;
			},
			__wbg___wbindgen_is_string_90b56bc79aad6f6c: function(arg0) {
				return typeof arg0 === "string";
			},
			__wbg___wbindgen_jsval_loose_eq_677f21e468d6b461: function(arg0, arg1) {
				return arg0 == arg1;
			},
			__wbg___wbindgen_number_get_2e0e7dee9f701a71: function(arg0, arg1) {
				const obj = arg1;
				const ret = typeof obj === "number" ? obj : void 0;
				getDataViewMemory0$1().setFloat64(arg0 + 8, isLikeNone$1(ret) ? 0 : ret, true);
				getDataViewMemory0$1().setInt32(arg0 + 0, !isLikeNone$1(ret), true);
			},
			__wbg___wbindgen_string_get_0380ccaa2f57f0d9: function(arg0, arg1) {
				const obj = arg1;
				const ret = typeof obj === "string" ? obj : void 0;
				var ptr1 = isLikeNone$1(ret) ? 0 : passStringToWasm0$1(ret, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
				var len1 = WASM_VECTOR_LEN$1;
				getDataViewMemory0$1().setInt32(arg0 + 4, len1, true);
				getDataViewMemory0$1().setInt32(arg0 + 0, ptr1, true);
			},
			__wbg___wbindgen_throw_41e9ee4f547fc59a: function(arg0, arg1) {
				throw new Error(getStringFromWasm0$1(arg0, arg1));
			},
			__wbg_call_6137034ef55c9d0f: function() {
				return handleError$1(function(arg0, arg1) {
					return arg0.call(arg1);
				}, arguments);
			},
			__wbg_done_b41a1d26cdb37fb6: function(arg0) {
				return arg0.done;
			},
			__wbg_entries_fb6397112b1de25f: function(arg0) {
				return Object.entries(arg0);
			},
			__wbg_error_757e9472f8410341: function(arg0, arg1) {
				let deferred0_0;
				let deferred0_1;
				try {
					deferred0_0 = arg0;
					deferred0_1 = arg1;
					console.error(getStringFromWasm0$1(arg0, arg1));
				} finally {
					wasm$1.__wbindgen_free(deferred0_0, deferred0_1, 1);
				}
			},
			__wbg_getRandomValues_973dabfb0ad1769f: function() {
				return handleError$1(function(arg0, arg1) {
					globalThis.crypto.getRandomValues(getArrayU8FromWasm0$1(arg0, arg1));
				}, arguments);
			},
			__wbg_getRandomValues_a608c4436c19407a: function() {
				return handleError$1(function(arg0, arg1) {
					globalThis.crypto.getRandomValues(getArrayU8FromWasm0$1(arg0, arg1));
				}, arguments);
			},
			__wbg_getTime_f5a55efff2585d5d: function(arg0) {
				return arg0.getTime();
			},
			__wbg_get_658f6698067d9515: function() {
				return handleError$1(function(arg0, arg1) {
					return Reflect.get(arg0, arg1);
				}, arguments);
			},
			__wbg_get_6c896e0571ddae51: function(arg0, arg1) {
				return arg0[arg1 >>> 0];
			},
			__wbg_get_unchecked_288889d017702237: function(arg0, arg1) {
				return arg0[arg1 >>> 0];
			},
			__wbg_instanceof_ArrayBuffer_a99f175873e5d9b8: function(arg0) {
				let result;
				try {
					result = arg0 instanceof ArrayBuffer;
				} catch (_) {
					result = false;
				}
				return result;
			},
			__wbg_instanceof_Uint8Array_828cef2aaacafc31: function(arg0) {
				let result;
				try {
					result = arg0 instanceof Uint8Array;
				} catch (_) {
					result = false;
				}
				return result;
			},
			__wbg_iterator_e3c31c892080e444: function() {
				return Symbol.iterator;
			},
			__wbg_length_7f3c00c40364105e: function(arg0) {
				return arg0.length;
			},
			__wbg_length_d4bdea10311bd9cf: function(arg0) {
				return arg0.length;
			},
			__wbg_lint_new: function(arg0) {
				return Lint$1.__wrap(arg0);
			},
			__wbg_lint_unwrap: function(arg0) {
				return Lint$1.__unwrap(arg0);
			},
			__wbg_log_1f8cbb01c83d06c2: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7) {
				let deferred0_0;
				let deferred0_1;
				try {
					deferred0_0 = arg0;
					deferred0_1 = arg1;
					console.log(getStringFromWasm0$1(arg0, arg1), getStringFromWasm0$1(arg2, arg3), getStringFromWasm0$1(arg4, arg5), getStringFromWasm0$1(arg6, arg7));
				} finally {
					wasm$1.__wbindgen_free(deferred0_0, deferred0_1, 1);
				}
			},
			__wbg_log_a54ca6b45e09078a: function(arg0, arg1) {
				let deferred0_0;
				let deferred0_1;
				try {
					deferred0_0 = arg0;
					deferred0_1 = arg1;
					console.log(getStringFromWasm0$1(arg0, arg1));
				} finally {
					wasm$1.__wbindgen_free(deferred0_0, deferred0_1, 1);
				}
			},
			__wbg_mark_6b7f03786f5e4d61: function(arg0, arg1) {
				performance.mark(getStringFromWasm0$1(arg0, arg1));
			},
			__wbg_measure_0e21b33a1c6e3a29: function() {
				return handleError$1(function(arg0, arg1, arg2, arg3) {
					let deferred0_0;
					let deferred0_1;
					let deferred1_0;
					let deferred1_1;
					try {
						deferred0_0 = arg0;
						deferred0_1 = arg1;
						deferred1_0 = arg2;
						deferred1_1 = arg3;
						performance.measure(getStringFromWasm0$1(arg0, arg1), getStringFromWasm0$1(arg2, arg3));
					} finally {
						wasm$1.__wbindgen_free(deferred0_0, deferred0_1, 1);
						wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
					}
				}, arguments);
			},
			__wbg_new_0_72d020f0c63443d4: function() {
				return /* @__PURE__ */ new Date();
			},
			__wbg_new_1dbf7428bba60a42: function(arg0) {
				return new Uint8Array(arg0);
			},
			__wbg_new_227d7c05414eb861: function() {
				return /* @__PURE__ */ new Error();
			},
			__wbg_new_28744009d011f847: function() {
				return /* @__PURE__ */ new Map();
			},
			__wbg_new_617a8cdb8bb1130e: function() {
				return /* @__PURE__ */ new Object();
			},
			__wbg_new_ee2291f50781bf1d: function() {
				return new Array();
			},
			__wbg_next_33784799010f1bbe: function(arg0) {
				return arg0.next;
			},
			__wbg_next_f4aac29c42af995c: function() {
				return handleError$1(function(arg0) {
					return arg0.next();
				}, arguments);
			},
			__wbg_organizedgroup_new: function(arg0) {
				return OrganizedGroup$1.__wrap(arg0);
			},
			__wbg_prototypesetcall_bc27214492979395: function(arg0, arg1, arg2) {
				Uint8Array.prototype.set.call(getArrayU8FromWasm0$1(arg0, arg1), arg2);
			},
			__wbg_set_6ae97e73113c4f0b: function(arg0, arg1, arg2) {
				return arg0.set(arg1, arg2);
			},
			__wbg_set_6be42768c690e380: function(arg0, arg1, arg2) {
				arg0[arg1] = arg2;
			},
			__wbg_set_bea140a88be9b277: function(arg0, arg1, arg2) {
				arg0[arg1 >>> 0] = arg2;
			},
			__wbg_stack_3b0d974bbf31e44f: function(arg0, arg1) {
				const ret = arg1.stack;
				const ptr1 = passStringToWasm0$1(ret, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
				const len1 = WASM_VECTOR_LEN$1;
				getDataViewMemory0$1().setInt32(arg0 + 4, len1, true);
				getDataViewMemory0$1().setInt32(arg0 + 0, ptr1, true);
			},
			__wbg_suggestion_new: function(arg0) {
				return Suggestion$1.__wrap(arg0);
			},
			__wbg_value_f3c585ee8f5ba40c: function(arg0) {
				return arg0.value;
			},
			__wbindgen_generic_0000000000000001: function(arg0) {
				return arg0;
			},
			__wbindgen_generic_0000000000000002: function(arg0, arg1) {
				return getStringFromWasm0$1(arg0, arg1);
			},
			__wbindgen_init_externref_table: function() {
				const table = wasm$1.__wbindgen_externrefs;
				const offset = table.grow(4);
				table.set(0, void 0);
				table.set(offset + 0, void 0);
				table.set(offset + 1, null);
				table.set(offset + 2, true);
				table.set(offset + 3, false);
			}
		}
	};
}
const LintFinalization$1 = typeof FinalizationRegistry === "undefined" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((ptr) => wasm$1.__wbg_lint_free(ptr, 1));
const LinterFinalization$1 = typeof FinalizationRegistry === "undefined" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((ptr) => wasm$1.__wbg_linter_free(ptr, 1));
const OrganizedGroupFinalization$1 = typeof FinalizationRegistry === "undefined" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((ptr) => wasm$1.__wbg_organizedgroup_free(ptr, 1));
const SpanFinalization$1 = typeof FinalizationRegistry === "undefined" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((ptr) => wasm$1.__wbg_span_free(ptr, 1));
const SuggestionFinalization$1 = typeof FinalizationRegistry === "undefined" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((ptr) => wasm$1.__wbg_suggestion_free(ptr, 1));
function addToExternrefTable0$1(obj) {
	const idx = wasm$1.__externref_table_alloc();
	wasm$1.__wbindgen_externrefs.set(idx, obj);
	return idx;
}
function _assertClass$1(instance, klass) {
	if (!(instance instanceof klass)) throw new Error(\`expected instance of \${klass.name}\`);
}
function debugString$1(val) {
	const type = typeof val;
	if (type == "number" || type == "boolean" || val == null) return \`\${val}\`;
	if (type == "string") return \`"\${val}"\`;
	if (type == "symbol") {
		const description = val.description;
		if (description == null) return "Symbol";
		else return \`Symbol(\${description})\`;
	}
	if (type == "function") {
		const name = val.name;
		if (typeof name == "string" && name.length > 0) return \`Function(\${name})\`;
		else return "Function";
	}
	if (Array.isArray(val)) {
		const length = val.length;
		let debug = "[";
		if (length > 0) debug += debugString$1(val[0]);
		for (let i = 1; i < length; i++) debug += ", " + debugString$1(val[i]);
		debug += "]";
		return debug;
	}
	const builtInMatches = /\\[object ([^\\]]+)\\]/.exec(toString.call(val));
	let className;
	if (builtInMatches && builtInMatches.length > 1) className = builtInMatches[1];
	else return toString.call(val);
	if (className == "Object") try {
		return "Object(" + JSON.stringify(val) + ")";
	} catch (_) {
		return "Object";
	}
	if (val instanceof Error) return \`\${val.name}: \${val.message}\\n\${val.stack}\`;
	return className;
}
function getArrayJsValueFromWasm0$1(ptr, len) {
	ptr = ptr >>> 0;
	const mem = getDataViewMemory0$1();
	const result = [];
	for (let i = ptr; i < ptr + 4 * len; i += 4) result.push(wasm$1.__wbindgen_externrefs.get(mem.getUint32(i, true)));
	wasm$1.__externref_drop_slice(ptr, len);
	return result;
}
function getArrayU8FromWasm0$1(ptr, len) {
	ptr = ptr >>> 0;
	return getUint8ArrayMemory0$1().subarray(ptr / 1, ptr / 1 + len);
}
let cachedBigUint64ArrayMemory0$1 = null;
function getBigUint64ArrayMemory0$1() {
	if (cachedBigUint64ArrayMemory0$1 === null || cachedBigUint64ArrayMemory0$1.byteLength === 0) cachedBigUint64ArrayMemory0$1 = new BigUint64Array(wasm$1.memory.buffer);
	return cachedBigUint64ArrayMemory0$1;
}
let cachedDataViewMemory0$1 = null;
function getDataViewMemory0$1() {
	if (cachedDataViewMemory0$1 === null || cachedDataViewMemory0$1.buffer.detached === true || cachedDataViewMemory0$1.buffer.detached === void 0 && cachedDataViewMemory0$1.buffer !== wasm$1.memory.buffer) cachedDataViewMemory0$1 = new DataView(wasm$1.memory.buffer);
	return cachedDataViewMemory0$1;
}
function getStringFromWasm0$1(ptr, len) {
	return decodeText$1(ptr >>> 0, len);
}
let cachedUint8ArrayMemory0$1 = null;
function getUint8ArrayMemory0$1() {
	if (cachedUint8ArrayMemory0$1 === null || cachedUint8ArrayMemory0$1.byteLength === 0) cachedUint8ArrayMemory0$1 = new Uint8Array(wasm$1.memory.buffer);
	return cachedUint8ArrayMemory0$1;
}
function handleError$1(f, args) {
	try {
		return f.apply(this, args);
	} catch (e) {
		const idx = addToExternrefTable0$1(e);
		wasm$1.__wbindgen_exn_store(idx);
	}
}
function isLikeNone$1(x) {
	return x === void 0 || x === null;
}
function passArray64ToWasm0$1(arg, malloc) {
	const ptr = malloc(arg.length * 8, 8) >>> 0;
	getBigUint64ArrayMemory0$1().set(arg, ptr / 8);
	WASM_VECTOR_LEN$1 = arg.length;
	return ptr;
}
function passArray8ToWasm0$1(arg, malloc) {
	const ptr = malloc(arg.length * 1, 1) >>> 0;
	getUint8ArrayMemory0$1().set(arg, ptr / 1);
	WASM_VECTOR_LEN$1 = arg.length;
	return ptr;
}
function passArrayJsValueToWasm0$1(array, malloc) {
	const ptr = malloc(array.length * 4, 4) >>> 0;
	for (let i = 0; i < array.length; i++) {
		const add = addToExternrefTable0$1(array[i]);
		getDataViewMemory0$1().setUint32(ptr + 4 * i, add, true);
	}
	WASM_VECTOR_LEN$1 = array.length;
	return ptr;
}
function passStringToWasm0$1(arg, malloc, realloc) {
	if (realloc === void 0) {
		const buf = cachedTextEncoder$1.encode(arg);
		const ptr = malloc(buf.length, 1) >>> 0;
		getUint8ArrayMemory0$1().subarray(ptr, ptr + buf.length).set(buf);
		WASM_VECTOR_LEN$1 = buf.length;
		return ptr;
	}
	let len = arg.length;
	let ptr = malloc(len, 1) >>> 0;
	const mem = getUint8ArrayMemory0$1();
	let offset = 0;
	for (; offset < len; offset++) {
		const code = arg.charCodeAt(offset);
		if (code > 127) break;
		mem[ptr + offset] = code;
	}
	if (offset !== len) {
		if (offset !== 0) arg = arg.slice(offset);
		ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
		const view = getUint8ArrayMemory0$1().subarray(ptr + offset, ptr + len);
		const ret = cachedTextEncoder$1.encodeInto(arg, view);
		offset += ret.written;
		ptr = realloc(ptr, len, offset, 1) >>> 0;
	}
	WASM_VECTOR_LEN$1 = offset;
	return ptr;
}
function takeFromExternrefTable0$1(idx) {
	const value = wasm$1.__wbindgen_externrefs.get(idx);
	wasm$1.__externref_table_dealloc(idx);
	return value;
}
let cachedTextDecoder$1 = new TextDecoder("utf-8", {
	ignoreBOM: true,
	fatal: true
});
cachedTextDecoder$1.decode();
const MAX_SAFARI_DECODE_BYTES$1 = 2146435072;
let numBytesDecoded$1 = 0;
function decodeText$1(ptr, len) {
	numBytesDecoded$1 += len;
	if (numBytesDecoded$1 >= MAX_SAFARI_DECODE_BYTES$1) {
		cachedTextDecoder$1 = new TextDecoder("utf-8", {
			ignoreBOM: true,
			fatal: true
		});
		cachedTextDecoder$1.decode();
		numBytesDecoded$1 = len;
	}
	return cachedTextDecoder$1.decode(getUint8ArrayMemory0$1().subarray(ptr, ptr + len));
}
const cachedTextEncoder$1 = new TextEncoder();
if (!("encodeInto" in cachedTextEncoder$1)) cachedTextEncoder$1.encodeInto = function(arg, view) {
	const buf = cachedTextEncoder$1.encode(arg);
	view.set(buf);
	return {
		read: arg.length,
		written: buf.length
	};
};
let WASM_VECTOR_LEN$1 = 0;
let wasm$1;
function __wbg_finalize_init$1(instance, module) {
	wasm$1 = instance.exports;
	cachedBigUint64ArrayMemory0$1 = null;
	cachedDataViewMemory0$1 = null;
	cachedUint8ArrayMemory0$1 = null;
	wasm$1.__wbindgen_start();
	return wasm$1;
}
async function __wbg_load$1(module, imports) {
	if (typeof Response === "function" && module instanceof Response) {
		if (!module.ok) throw new Error(\`failed to fetch Wasm: \${module.status} \${module.statusText} fetching '\${module.url}'\`);
		if (typeof WebAssembly.instantiateStreaming === "function") try {
			return await WebAssembly.instantiateStreaming(module, imports);
		} catch (e) {
			if (expectedResponseType(module.type) && module.headers.get("Content-Type") !== "application/wasm") console.warn("\`WebAssembly.instantiateStreaming\` failed because your server does not serve Wasm with \`application/wasm\` MIME type. Falling back to \`WebAssembly.instantiate\` which is slower. Original error:\\n", e);
			else throw e;
		}
		const bytes = await module.arrayBuffer();
		return await WebAssembly.instantiate(bytes, imports);
	} else {
		const instance = await WebAssembly.instantiate(module, imports);
		if (instance instanceof WebAssembly.Instance) return {
			instance,
			module
		};
		else return instance;
	}
	function expectedResponseType(type) {
		switch (type) {
			case "basic":
			case "cors":
			case "default": return true;
		}
		return false;
	}
}
function initSync$1(module) {
	if (wasm$1 !== void 0) return wasm$1;
	if (module !== void 0) {
		if (Object.getPrototypeOf(module) === Object.prototype) ({module} = module);
		else console.warn("using deprecated parameters for \`initSync()\`; pass a single object instead");
	}
	const imports = __wbg_get_imports$1();
	if (!(module instanceof WebAssembly.Module)) module = new WebAssembly.Module(module);
	return __wbg_finalize_init$1(new WebAssembly.Instance(module, imports), module);
}
async function __wbg_init$1(module_or_path) {
	if (wasm$1 !== void 0) return wasm$1;
	if (module_or_path !== void 0) {
		if (Object.getPrototypeOf(module_or_path) === Object.prototype) ({module_or_path} = module_or_path);
		else console.warn("using deprecated parameters for the initialization function; pass a single object instead");
	}
	if (module_or_path === void 0) module_or_path = new URL();
	const imports = __wbg_get_imports$1();
	if (typeof module_or_path === "string" || typeof Request === "function" && module_or_path instanceof Request || typeof URL === "function" && module_or_path instanceof URL) module_or_path = fetch(module_or_path);
	const { instance, module } = await __wbg_load$1(await module_or_path, imports);
	return __wbg_finalize_init$1(instance, module);
}
// ../../harper-wasm/pkg/harper_wasm.js
var harper_wasm_exports = /* @__PURE__ */ __exportAll({
	Dialect: () => Dialect,
	Language: () => Language,
	Lint: () => Lint,
	Linter: () => Linter,
	OrganizedGroup: () => OrganizedGroup,
	Span: () => Span,
	Suggestion: () => Suggestion,
	SuggestionKind: () => SuggestionKind,
	default: () => __wbg_init,
	get_default_lint_config: () => get_default_lint_config,
	get_default_lint_config_as_json: () => get_default_lint_config_as_json,
	initSync: () => initSync,
	setup: () => setup,
	to_title_case: () => to_title_case
});
/**
* Specifies an English Dialect, often used for linting.
* @enum {0 | 1 | 2 | 3 | 4}
*/
const Dialect = Object.freeze({
	American: 0,
	"0": "American",
	British: 1,
	"1": "British",
	Australian: 2,
	"2": "Australian",
	Canadian: 3,
	"3": "Canadian",
	Indian: 4,
	"4": "Indian"
});
/**
* @enum {0 | 1 | 2}
*/
const Language = Object.freeze({
	Plain: 0,
	"0": "Plain",
	Markdown: 1,
	"1": "Markdown",
	Typst: 2,
	"2": "Typst"
});
/**
* An error found in provided text.
*
* May include zero or more suggestions that may fix the problematic text.
*/
var Lint = class Lint {
	static __wrap(ptr) {
		const obj = Object.create(Lint.prototype);
		obj.__wbg_ptr = ptr;
		LintFinalization.register(obj, obj.__wbg_ptr, obj);
		return obj;
	}
	static __unwrap(jsValue) {
		if (!(jsValue instanceof Lint)) return 0;
		return jsValue.__destroy_into_raw();
	}
	__destroy_into_raw() {
		const ptr = this.__wbg_ptr;
		this.__wbg_ptr = 0;
		LintFinalization.unregister(this);
		return ptr;
	}
	free() {
		const ptr = this.__destroy_into_raw();
		wasm.__wbg_lint_free(ptr, 0);
	}
	/**
	* @param {string} json
	* @returns {Lint}
	*/
	static from_json(json) {
		const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN;
		const ret = wasm.lint_from_json(ptr0, len0);
		if (ret[2]) throw takeFromExternrefTable0(ret[1]);
		return Lint.__wrap(ret[0]);
	}
	/**
	* Get the content of the source material pointed to by [\`Self::span\`]
	* @returns {string}
	*/
	get_problem_text() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.lint_get_problem_text(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get a string representing the general category of the lint.
	* @returns {string}
	*/
	lint_kind() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.lint_lint_kind(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get a string representing the general category of the lint.
	* @returns {string}
	*/
	lint_kind_pretty() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.lint_lint_kind_pretty(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get a description of the error.
	* @returns {string}
	*/
	message() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.lint_message(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get a description of the error as HTML.
	* @returns {string}
	*/
	message_html() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.lint_message_html(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get the location of the problematic text.
	* @returns {Span}
	*/
	span() {
		const ret = wasm.lint_span(this.__wbg_ptr);
		return Span.__wrap(ret);
	}
	/**
	* Equivalent to calling \`.length\` on the result of \`suggestions()\`.
	* @returns {number}
	*/
	suggestion_count() {
		return wasm.lint_suggestion_count(this.__wbg_ptr) >>> 0;
	}
	/**
	* Get an array of any suggestions that may resolve the issue.
	* @returns {Suggestion[]}
	*/
	suggestions() {
		const ret = wasm.lint_suggestions(this.__wbg_ptr);
		var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
		wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
		return v1;
	}
	/**
	* @returns {string}
	*/
	to_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.lint_to_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
};
if (Symbol.dispose) Lint.prototype[Symbol.dispose] = Lint.prototype.free;
var Linter = class Linter {
	static __wrap(ptr) {
		const obj = Object.create(Linter.prototype);
		obj.__wbg_ptr = ptr;
		LinterFinalization.register(obj, obj.__wbg_ptr, obj);
		return obj;
	}
	__destroy_into_raw() {
		const ptr = this.__wbg_ptr;
		this.__wbg_ptr = 0;
		LinterFinalization.unregister(this);
		return ptr;
	}
	free() {
		const ptr = this.__destroy_into_raw();
		wasm.__wbg_linter_free(ptr, 0);
	}
	/**
	* Apply a suggestion from a given lint.
	* This action will be logged to the Linter's statistics.
	* @param {string} source_text
	* @param {Lint} lint
	* @param {Suggestion} suggestion
	* @returns {string}
	*/
	apply_suggestion(source_text, lint, suggestion) {
		let deferred3_0;
		let deferred3_1;
		try {
			const ptr0 = passStringToWasm0(source_text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
			const len0 = WASM_VECTOR_LEN;
			_assertClass(lint, Lint);
			_assertClass(suggestion, Suggestion);
			const ret = wasm.linter_apply_suggestion(this.__wbg_ptr, ptr0, len0, lint.__wbg_ptr, suggestion.__wbg_ptr);
			var ptr2 = ret[0];
			var len2 = ret[1];
			if (ret[3]) {
				ptr2 = 0;
				len2 = 0;
				throw takeFromExternrefTable0(ret[2]);
			}
			deferred3_0 = ptr2;
			deferred3_1 = len2;
			return getStringFromWasm0(ptr2, len2);
		} finally {
			wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
		}
	}
	clear_ignored_lints() {
		wasm.linter_clear_ignored_lints(this.__wbg_ptr);
	}
	/**
	* Clear the user dictionary.
	*/
	clear_words() {
		wasm.linter_clear_words(this.__wbg_ptr);
	}
	/**
	* Compute the context hash of a given lint.
	* @param {string} source_text
	* @param {Lint} lint
	* @returns {bigint}
	*/
	context_hash(source_text, lint) {
		const ptr0 = passStringToWasm0(source_text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN;
		_assertClass(lint, Lint);
		const ret = wasm.linter_context_hash(this.__wbg_ptr, ptr0, len0, lint.__wbg_ptr);
		return BigInt.asUintN(64, ret);
	}
	/**
	* Export the linter's ignored lints as a privacy-respecting JSON list of hashes.
	* @returns {string}
	*/
	export_ignored_lints() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.linter_export_ignored_lints(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Export words from the dictionary.
	* Note: this will only return words previously added by [\`Self::import_words\`].
	* @returns {string[]}
	*/
	export_words() {
		const ret = wasm.linter_export_words(this.__wbg_ptr);
		var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
		wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
		return v1;
	}
	/**
	* @returns {string}
	*/
	generate_stats_file() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.linter_generate_stats_file(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get the dialect this struct was constructed for.
	* @returns {Dialect}
	*/
	get_dialect() {
		return wasm.linter_get_dialect(this.__wbg_ptr);
	}
	/**
	* @returns {string}
	*/
	get_lint_config_as_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.linter_get_lint_config_as_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* @returns {any}
	*/
	get_lint_config_as_object() {
		return wasm.linter_get_lint_config_as_object(this.__wbg_ptr);
	}
	/**
	* Get a JSON map containing the descriptions of all the linting rules, formatted as Markdown.
	* @returns {string}
	*/
	get_lint_descriptions_as_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.linter_get_lint_descriptions_as_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get a Record containing the descriptions of all the linting rules, formatted as Markdown.
	* @returns {any}
	*/
	get_lint_descriptions_as_object() {
		return wasm.linter_get_lint_descriptions_as_object(this.__wbg_ptr);
	}
	/**
	* Get a JSON map containing the descriptions of all the linting rules, formatted as HTML.
	* @returns {string}
	*/
	get_lint_descriptions_html_as_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.linter_get_lint_descriptions_html_as_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* Get a Record containing the descriptions of all the linting rules, formatted as HTML.
	* @returns {any}
	*/
	get_lint_descriptions_html_as_object() {
		return wasm.linter_get_lint_descriptions_html_as_object(this.__wbg_ptr);
	}
	/**
	* @returns {string}
	*/
	get_structured_lint_config_as_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.linter_get_structured_lint_config_as_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* @returns {any}
	*/
	get_structured_lint_config_as_object() {
		return wasm.linter_get_structured_lint_config_as_object(this.__wbg_ptr);
	}
	/**
	* Add a specific context hash to the ignored lints list.
	* @param {BigUint64Array} hashes
	*/
	ignore_hashes(hashes) {
		const ptr0 = passArray64ToWasm0(hashes, wasm.__wbindgen_malloc);
		const len0 = WASM_VECTOR_LEN;
		wasm.linter_ignore_hashes(this.__wbg_ptr, ptr0, len0);
	}
	/**
	* @param {string} source_text
	* @param {Lint[]} lints
	*/
	ignore_lints(source_text, lints) {
		const ptr0 = passStringToWasm0(source_text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN;
		const ptr1 = passArrayJsValueToWasm0(lints, wasm.__wbindgen_malloc);
		const len1 = WASM_VECTOR_LEN;
		wasm.linter_ignore_lints(this.__wbg_ptr, ptr0, len0, ptr1, len1);
	}
	/**
	* Import into the linter's ignored lints from a privacy-respecting JSON list of hashes.
	* @param {string} json
	*/
	import_ignored_lints(json) {
		const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN;
		const ret = wasm.linter_import_ignored_lints(this.__wbg_ptr, ptr0, len0);
		if (ret[1]) throw takeFromExternrefTable0(ret[0]);
	}
	/**
	* @param {string} file
	*/
	import_stats_file(file) {
		const ptr0 = passStringToWasm0(file, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN;
		const ret = wasm.linter_import_stats_file(this.__wbg_ptr, ptr0, len0);
		if (ret[1]) throw takeFromExternrefTable0(ret[0]);
	}
	/**
	* Load a Weirpack from raw bytes, merging its rules into the current linter.
	* Returns test failures if any are found, and does not import in that case.
	* @param {Uint8Array} bytes
	* @returns {any}
	*/
	import_weirpack(bytes) {
		const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
		const len0 = WASM_VECTOR_LEN;
		const ret = wasm.linter_import_weirpack(this.__wbg_ptr, ptr0, len0);
		if (ret[2]) throw takeFromExternrefTable0(ret[1]);
		return takeFromExternrefTable0(ret[0]);
	}
	/**
	* Import words into the dictionary.
	* @param {string[]} additional_words
	*/
	import_words(additional_words) {
		const ptr0 = passArrayJsValueToWasm0(additional_words, wasm.__wbindgen_malloc);
		const len0 = WASM_VECTOR_LEN;
		wasm.linter_import_words(this.__wbg_ptr, ptr0, len0);
	}
	/**
	* Helper method to quickly check if a plain string is likely intended to be English
	* @param {string} text
	* @returns {boolean}
	*/
	is_likely_english(text) {
		const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN;
		return wasm.linter_is_likely_english(this.__wbg_ptr, ptr0, len0) !== 0;
	}
	/**
	* Helper method to remove non-English text from a plain English document.
	* @param {string} text
	* @returns {string}
	*/
	isolate_english(text) {
		let deferred2_0;
		let deferred2_1;
		try {
			const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
			const len0 = WASM_VECTOR_LEN;
			const ret = wasm.linter_isolate_english(this.__wbg_ptr, ptr0, len0);
			deferred2_0 = ret[0];
			deferred2_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
		}
	}
	/**
	* Perform the configured linting on the provided text.
	*
	* If the provided regex mask cannot be parsed, this method will return an empty array.
	* @param {string} text
	* @param {Language} language
	* @param {boolean} all_headings
	* @param {string | null | undefined} regex_mask
	* @param {boolean} dedup
	* @param {boolean} isolate_english
	* @returns {Lint[]}
	*/
	lint(text, language, all_headings, regex_mask, dedup, isolate_english) {
		const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN;
		var ptr1 = isLikeNone(regex_mask) ? 0 : passStringToWasm0(regex_mask, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		var len1 = WASM_VECTOR_LEN;
		const ret = wasm.linter_lint(this.__wbg_ptr, ptr0, len0, language, all_headings, ptr1, len1, dedup, isolate_english);
		var v3 = getArrayJsValueFromWasm0(ret[0], ret[1]);
		wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
		return v3;
	}
	/**
	* Construct a new \`Linter\`.
	* Note that this can mean constructing the curated dictionary, which is the most expensive operation
	* in Harper.
	* @param {Dialect} dialect
	* @returns {Linter}
	*/
	static new(dialect) {
		const ret = wasm.linter_new(dialect);
		return Linter.__wrap(ret);
	}
	/**
	* @param {string} text
	* @param {Language} language
	* @param {boolean} all_headings
	* @param {string | null | undefined} regex_mask
	* @param {boolean} dedup
	* @param {boolean} isolate_english
	* @returns {OrganizedGroup[]}
	*/
	organized_lints(text, language, all_headings, regex_mask, dedup, isolate_english) {
		const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN;
		var ptr1 = isLikeNone(regex_mask) ? 0 : passStringToWasm0(regex_mask, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		var len1 = WASM_VECTOR_LEN;
		const ret = wasm.linter_organized_lints(this.__wbg_ptr, ptr0, len0, language, all_headings, ptr1, len1, dedup, isolate_english);
		var v3 = getArrayJsValueFromWasm0(ret[0], ret[1]);
		wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
		return v3;
	}
	/**
	* @param {string} json
	*/
	set_lint_config_from_json(json) {
		const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN;
		const ret = wasm.linter_set_lint_config_from_json(this.__wbg_ptr, ptr0, len0);
		if (ret[1]) throw takeFromExternrefTable0(ret[0]);
	}
	/**
	* @param {any} object
	*/
	set_lint_config_from_object(object) {
		const ret = wasm.linter_set_lint_config_from_object(this.__wbg_ptr, object);
		if (ret[1]) throw takeFromExternrefTable0(ret[0]);
	}
	/**
	* @param {bigint | null} [start_time]
	* @param {bigint | null} [end_time]
	* @returns {any}
	*/
	summarize_stats(start_time, end_time) {
		return wasm.linter_summarize_stats(this.__wbg_ptr, !isLikeNone(start_time), isLikeNone(start_time) ? BigInt(0) : start_time, !isLikeNone(end_time), isLikeNone(end_time) ? BigInt(0) : end_time);
	}
};
if (Symbol.dispose) Linter.prototype[Symbol.dispose] = Linter.prototype.free;
/**
* Used exclusively for [\`Linter::organized_lints\`]
*/
var OrganizedGroup = class OrganizedGroup {
	static __wrap(ptr) {
		const obj = Object.create(OrganizedGroup.prototype);
		obj.__wbg_ptr = ptr;
		OrganizedGroupFinalization.register(obj, obj.__wbg_ptr, obj);
		return obj;
	}
	__destroy_into_raw() {
		const ptr = this.__wbg_ptr;
		this.__wbg_ptr = 0;
		OrganizedGroupFinalization.unregister(this);
		return ptr;
	}
	free() {
		const ptr = this.__destroy_into_raw();
		wasm.__wbg_organizedgroup_free(ptr, 0);
	}
	/**
	* @returns {string}
	*/
	get group() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.__wbg_get_organizedgroup_group(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* @returns {Lint[]}
	*/
	get lints() {
		const ret = wasm.__wbg_get_organizedgroup_lints(this.__wbg_ptr);
		var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
		wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
		return v1;
	}
	/**
	* @param {string} arg0
	*/
	set group(arg0) {
		const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN;
		wasm.__wbg_set_organizedgroup_group(this.__wbg_ptr, ptr0, len0);
	}
	/**
	* @param {Lint[]} arg0
	*/
	set lints(arg0) {
		const ptr0 = passArrayJsValueToWasm0(arg0, wasm.__wbindgen_malloc);
		const len0 = WASM_VECTOR_LEN;
		wasm.__wbg_set_organizedgroup_lints(this.__wbg_ptr, ptr0, len0);
	}
};
if (Symbol.dispose) OrganizedGroup.prototype[Symbol.dispose] = OrganizedGroup.prototype.free;
/**
* A struct that represents two character indices in a string: a start and an end.
*/
var Span = class Span {
	static __wrap(ptr) {
		const obj = Object.create(Span.prototype);
		obj.__wbg_ptr = ptr;
		SpanFinalization.register(obj, obj.__wbg_ptr, obj);
		return obj;
	}
	__destroy_into_raw() {
		const ptr = this.__wbg_ptr;
		this.__wbg_ptr = 0;
		SpanFinalization.unregister(this);
		return ptr;
	}
	free() {
		const ptr = this.__destroy_into_raw();
		wasm.__wbg_span_free(ptr, 0);
	}
	/**
	* @returns {number}
	*/
	get end() {
		return wasm.__wbg_get_span_end(this.__wbg_ptr) >>> 0;
	}
	/**
	* @returns {number}
	*/
	get start() {
		return wasm.__wbg_get_span_start(this.__wbg_ptr) >>> 0;
	}
	/**
	* @param {number} arg0
	*/
	set end(arg0) {
		wasm.__wbg_set_span_end(this.__wbg_ptr, arg0);
	}
	/**
	* @param {number} arg0
	*/
	set start(arg0) {
		wasm.__wbg_set_span_start(this.__wbg_ptr, arg0);
	}
	/**
	* @param {string} json
	* @returns {Span}
	*/
	static from_json(json) {
		const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN;
		const ret = wasm.span_from_json(ptr0, len0);
		if (ret[2]) throw takeFromExternrefTable0(ret[1]);
		return Span.__wrap(ret[0]);
	}
	/**
	* @returns {boolean}
	*/
	is_empty() {
		return wasm.span_is_empty(this.__wbg_ptr) !== 0;
	}
	/**
	* @returns {number}
	*/
	len() {
		return wasm.span_len(this.__wbg_ptr) >>> 0;
	}
	/**
	* @param {number} start
	* @param {number} end
	* @returns {Span}
	*/
	static new(start, end) {
		const ret = wasm.span_new(start, end);
		return Span.__wrap(ret);
	}
	/**
	* @returns {string}
	*/
	to_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.span_to_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
};
if (Symbol.dispose) Span.prototype[Symbol.dispose] = Span.prototype.free;
/**
* A suggestion to fix a Lint.
*/
var Suggestion = class Suggestion {
	static __wrap(ptr) {
		const obj = Object.create(Suggestion.prototype);
		obj.__wbg_ptr = ptr;
		SuggestionFinalization.register(obj, obj.__wbg_ptr, obj);
		return obj;
	}
	__destroy_into_raw() {
		const ptr = this.__wbg_ptr;
		this.__wbg_ptr = 0;
		SuggestionFinalization.unregister(this);
		return ptr;
	}
	free() {
		const ptr = this.__destroy_into_raw();
		wasm.__wbg_suggestion_free(ptr, 0);
	}
	/**
	* @param {string} json
	* @returns {Suggestion}
	*/
	static from_json(json) {
		const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN;
		const ret = wasm.suggestion_from_json(ptr0, len0);
		if (ret[2]) throw takeFromExternrefTable0(ret[1]);
		return Suggestion.__wrap(ret[0]);
	}
	/**
	* Get the text that is going to replace the problematic section.
	* If [\`Self::kind\`] is \`SuggestionKind::Remove\`, this will return an empty
	* string.
	* @returns {string}
	*/
	get_replacement_text() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.suggestion_get_replacement_text(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
	/**
	* @returns {SuggestionKind}
	*/
	kind() {
		return wasm.suggestion_kind(this.__wbg_ptr);
	}
	/**
	* @returns {string}
	*/
	to_json() {
		let deferred1_0;
		let deferred1_1;
		try {
			const ret = wasm.suggestion_to_json(this.__wbg_ptr);
			deferred1_0 = ret[0];
			deferred1_1 = ret[1];
			return getStringFromWasm0(ret[0], ret[1]);
		} finally {
			wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
		}
	}
};
if (Symbol.dispose) Suggestion.prototype[Symbol.dispose] = Suggestion.prototype.free;
/**
* Tags the variant of suggestion.
* @enum {0 | 1 | 2}
*/
const SuggestionKind = Object.freeze({
	/**
	* Replace the problematic text.
	*/
	Replace: 0,
	"0": "Replace",
	/**
	* Remove the problematic text.
	*/
	Remove: 1,
	"1": "Remove",
	/**
	* Insert additional text after the error.
	*/
	InsertAfter: 2,
	"2": "InsertAfter"
});
/**
* @returns {any}
*/
function get_default_lint_config() {
	return wasm.get_default_lint_config();
}
/**
* @returns {string}
*/
function get_default_lint_config_as_json() {
	let deferred1_0;
	let deferred1_1;
	try {
		const ret = wasm.get_default_lint_config_as_json();
		deferred1_0 = ret[0];
		deferred1_1 = ret[1];
		return getStringFromWasm0(ret[0], ret[1]);
	} finally {
		wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
	}
}
/**
* Set up the WebAssembly module's logging.
*/
function setup() {
	wasm.setup();
}
/**
* @param {string} text
* @returns {string}
*/
function to_title_case(text) {
	let deferred2_0;
	let deferred2_1;
	try {
		const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
		const len0 = WASM_VECTOR_LEN;
		const ret = wasm.to_title_case(ptr0, len0);
		deferred2_0 = ret[0];
		deferred2_1 = ret[1];
		return getStringFromWasm0(ret[0], ret[1]);
	} finally {
		wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
	}
}
function __wbg_get_imports() {
	return {
		__proto__: null,
		"./harper_wasm_bg.js": {
			__proto__: null,
			__wbg_Error_30c8987f7c2ed4e2: function(arg0, arg1) {
				return Error(getStringFromWasm0(arg0, arg1));
			},
			__wbg_String_8564e559799eccda: function(arg0, arg1) {
				const ptr1 = passStringToWasm0(String(arg1), wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
				const len1 = WASM_VECTOR_LEN;
				getDataViewMemory0().setInt32(arg0 + 4, len1, true);
				getDataViewMemory0().setInt32(arg0 + 0, ptr1, true);
			},
			__wbg___wbindgen_boolean_get_5b446f51afd21013: function(arg0) {
				const v = arg0;
				const ret = typeof v === "boolean" ? v : void 0;
				return isLikeNone(ret) ? 16777215 : ret ? 1 : 0;
			},
			__wbg___wbindgen_debug_string_4687d8d8c2017d52: function(arg0, arg1) {
				const ptr1 = passStringToWasm0(debugString(arg1), wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
				const len1 = WASM_VECTOR_LEN;
				getDataViewMemory0().setInt32(arg0 + 4, len1, true);
				getDataViewMemory0().setInt32(arg0 + 0, ptr1, true);
			},
			__wbg___wbindgen_is_function_1f9d30630b8b1d3d: function(arg0) {
				return typeof arg0 === "function";
			},
			__wbg___wbindgen_is_object_3c45d4f2dde4e749: function(arg0) {
				const val = arg0;
				return typeof val === "object" && val !== null;
			},
			__wbg___wbindgen_is_string_90b56bc79aad6f6c: function(arg0) {
				return typeof arg0 === "string";
			},
			__wbg___wbindgen_jsval_loose_eq_677f21e468d6b461: function(arg0, arg1) {
				return arg0 == arg1;
			},
			__wbg___wbindgen_number_get_2e0e7dee9f701a71: function(arg0, arg1) {
				const obj = arg1;
				const ret = typeof obj === "number" ? obj : void 0;
				getDataViewMemory0().setFloat64(arg0 + 8, isLikeNone(ret) ? 0 : ret, true);
				getDataViewMemory0().setInt32(arg0 + 0, !isLikeNone(ret), true);
			},
			__wbg___wbindgen_string_get_0380ccaa2f57f0d9: function(arg0, arg1) {
				const obj = arg1;
				const ret = typeof obj === "string" ? obj : void 0;
				var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
				var len1 = WASM_VECTOR_LEN;
				getDataViewMemory0().setInt32(arg0 + 4, len1, true);
				getDataViewMemory0().setInt32(arg0 + 0, ptr1, true);
			},
			__wbg___wbindgen_throw_41e9ee4f547fc59a: function(arg0, arg1) {
				throw new Error(getStringFromWasm0(arg0, arg1));
			},
			__wbg_call_6137034ef55c9d0f: function() {
				return handleError(function(arg0, arg1) {
					return arg0.call(arg1);
				}, arguments);
			},
			__wbg_done_b41a1d26cdb37fb6: function(arg0) {
				return arg0.done;
			},
			__wbg_entries_fb6397112b1de25f: function(arg0) {
				return Object.entries(arg0);
			},
			__wbg_error_757e9472f8410341: function(arg0, arg1) {
				let deferred0_0;
				let deferred0_1;
				try {
					deferred0_0 = arg0;
					deferred0_1 = arg1;
					console.error(getStringFromWasm0(arg0, arg1));
				} finally {
					wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
				}
			},
			__wbg_getRandomValues_973dabfb0ad1769f: function() {
				return handleError(function(arg0, arg1) {
					globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));
				}, arguments);
			},
			__wbg_getRandomValues_a608c4436c19407a: function() {
				return handleError(function(arg0, arg1) {
					globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));
				}, arguments);
			},
			__wbg_getTime_f5a55efff2585d5d: function(arg0) {
				return arg0.getTime();
			},
			__wbg_get_658f6698067d9515: function() {
				return handleError(function(arg0, arg1) {
					return Reflect.get(arg0, arg1);
				}, arguments);
			},
			__wbg_get_6c896e0571ddae51: function(arg0, arg1) {
				return arg0[arg1 >>> 0];
			},
			__wbg_get_unchecked_288889d017702237: function(arg0, arg1) {
				return arg0[arg1 >>> 0];
			},
			__wbg_instanceof_ArrayBuffer_a99f175873e5d9b8: function(arg0) {
				let result;
				try {
					result = arg0 instanceof ArrayBuffer;
				} catch (_) {
					result = false;
				}
				return result;
			},
			__wbg_instanceof_Uint8Array_828cef2aaacafc31: function(arg0) {
				let result;
				try {
					result = arg0 instanceof Uint8Array;
				} catch (_) {
					result = false;
				}
				return result;
			},
			__wbg_iterator_e3c31c892080e444: function() {
				return Symbol.iterator;
			},
			__wbg_length_7f3c00c40364105e: function(arg0) {
				return arg0.length;
			},
			__wbg_length_d4bdea10311bd9cf: function(arg0) {
				return arg0.length;
			},
			__wbg_lint_new: function(arg0) {
				return Lint.__wrap(arg0);
			},
			__wbg_lint_unwrap: function(arg0) {
				return Lint.__unwrap(arg0);
			},
			__wbg_log_1f8cbb01c83d06c2: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7) {
				let deferred0_0;
				let deferred0_1;
				try {
					deferred0_0 = arg0;
					deferred0_1 = arg1;
					console.log(getStringFromWasm0(arg0, arg1), getStringFromWasm0(arg2, arg3), getStringFromWasm0(arg4, arg5), getStringFromWasm0(arg6, arg7));
				} finally {
					wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
				}
			},
			__wbg_log_a54ca6b45e09078a: function(arg0, arg1) {
				let deferred0_0;
				let deferred0_1;
				try {
					deferred0_0 = arg0;
					deferred0_1 = arg1;
					console.log(getStringFromWasm0(arg0, arg1));
				} finally {
					wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
				}
			},
			__wbg_mark_6b7f03786f5e4d61: function(arg0, arg1) {
				performance.mark(getStringFromWasm0(arg0, arg1));
			},
			__wbg_measure_0e21b33a1c6e3a29: function() {
				return handleError(function(arg0, arg1, arg2, arg3) {
					let deferred0_0;
					let deferred0_1;
					let deferred1_0;
					let deferred1_1;
					try {
						deferred0_0 = arg0;
						deferred0_1 = arg1;
						deferred1_0 = arg2;
						deferred1_1 = arg3;
						performance.measure(getStringFromWasm0(arg0, arg1), getStringFromWasm0(arg2, arg3));
					} finally {
						wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
						wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
					}
				}, arguments);
			},
			__wbg_new_0_72d020f0c63443d4: function() {
				return /* @__PURE__ */ new Date();
			},
			__wbg_new_1dbf7428bba60a42: function(arg0) {
				return new Uint8Array(arg0);
			},
			__wbg_new_227d7c05414eb861: function() {
				return /* @__PURE__ */ new Error();
			},
			__wbg_new_28744009d011f847: function() {
				return /* @__PURE__ */ new Map();
			},
			__wbg_new_617a8cdb8bb1130e: function() {
				return /* @__PURE__ */ new Object();
			},
			__wbg_new_ee2291f50781bf1d: function() {
				return new Array();
			},
			__wbg_next_33784799010f1bbe: function(arg0) {
				return arg0.next;
			},
			__wbg_next_f4aac29c42af995c: function() {
				return handleError(function(arg0) {
					return arg0.next();
				}, arguments);
			},
			__wbg_organizedgroup_new: function(arg0) {
				return OrganizedGroup.__wrap(arg0);
			},
			__wbg_prototypesetcall_bc27214492979395: function(arg0, arg1, arg2) {
				Uint8Array.prototype.set.call(getArrayU8FromWasm0(arg0, arg1), arg2);
			},
			__wbg_set_6ae97e73113c4f0b: function(arg0, arg1, arg2) {
				return arg0.set(arg1, arg2);
			},
			__wbg_set_6be42768c690e380: function(arg0, arg1, arg2) {
				arg0[arg1] = arg2;
			},
			__wbg_set_bea140a88be9b277: function(arg0, arg1, arg2) {
				arg0[arg1 >>> 0] = arg2;
			},
			__wbg_stack_3b0d974bbf31e44f: function(arg0, arg1) {
				const ret = arg1.stack;
				const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
				const len1 = WASM_VECTOR_LEN;
				getDataViewMemory0().setInt32(arg0 + 4, len1, true);
				getDataViewMemory0().setInt32(arg0 + 0, ptr1, true);
			},
			__wbg_suggestion_new: function(arg0) {
				return Suggestion.__wrap(arg0);
			},
			__wbg_value_f3c585ee8f5ba40c: function(arg0) {
				return arg0.value;
			},
			__wbindgen_generic_0000000000000001: function(arg0) {
				return arg0;
			},
			__wbindgen_generic_0000000000000002: function(arg0, arg1) {
				return getStringFromWasm0(arg0, arg1);
			},
			__wbindgen_init_externref_table: function() {
				const table = wasm.__wbindgen_externrefs;
				const offset = table.grow(4);
				table.set(0, void 0);
				table.set(offset + 0, void 0);
				table.set(offset + 1, null);
				table.set(offset + 2, true);
				table.set(offset + 3, false);
			}
		}
	};
}
const LintFinalization = typeof FinalizationRegistry === "undefined" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((ptr) => wasm.__wbg_lint_free(ptr, 1));
const LinterFinalization = typeof FinalizationRegistry === "undefined" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((ptr) => wasm.__wbg_linter_free(ptr, 1));
const OrganizedGroupFinalization = typeof FinalizationRegistry === "undefined" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((ptr) => wasm.__wbg_organizedgroup_free(ptr, 1));
const SpanFinalization = typeof FinalizationRegistry === "undefined" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((ptr) => wasm.__wbg_span_free(ptr, 1));
const SuggestionFinalization = typeof FinalizationRegistry === "undefined" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((ptr) => wasm.__wbg_suggestion_free(ptr, 1));
function addToExternrefTable0(obj) {
	const idx = wasm.__externref_table_alloc();
	wasm.__wbindgen_externrefs.set(idx, obj);
	return idx;
}
function _assertClass(instance, klass) {
	if (!(instance instanceof klass)) throw new Error(\`expected instance of \${klass.name}\`);
}
function debugString(val) {
	const type = typeof val;
	if (type == "number" || type == "boolean" || val == null) return \`\${val}\`;
	if (type == "string") return \`"\${val}"\`;
	if (type == "symbol") {
		const description = val.description;
		if (description == null) return "Symbol";
		else return \`Symbol(\${description})\`;
	}
	if (type == "function") {
		const name = val.name;
		if (typeof name == "string" && name.length > 0) return \`Function(\${name})\`;
		else return "Function";
	}
	if (Array.isArray(val)) {
		const length = val.length;
		let debug = "[";
		if (length > 0) debug += debugString(val[0]);
		for (let i = 1; i < length; i++) debug += ", " + debugString(val[i]);
		debug += "]";
		return debug;
	}
	const builtInMatches = /\\[object ([^\\]]+)\\]/.exec(toString.call(val));
	let className;
	if (builtInMatches && builtInMatches.length > 1) className = builtInMatches[1];
	else return toString.call(val);
	if (className == "Object") try {
		return "Object(" + JSON.stringify(val) + ")";
	} catch (_) {
		return "Object";
	}
	if (val instanceof Error) return \`\${val.name}: \${val.message}\\n\${val.stack}\`;
	return className;
}
function getArrayJsValueFromWasm0(ptr, len) {
	ptr = ptr >>> 0;
	const mem = getDataViewMemory0();
	const result = [];
	for (let i = ptr; i < ptr + 4 * len; i += 4) result.push(wasm.__wbindgen_externrefs.get(mem.getUint32(i, true)));
	wasm.__externref_drop_slice(ptr, len);
	return result;
}
function getArrayU8FromWasm0(ptr, len) {
	ptr = ptr >>> 0;
	return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}
let cachedBigUint64ArrayMemory0 = null;
function getBigUint64ArrayMemory0() {
	if (cachedBigUint64ArrayMemory0 === null || cachedBigUint64ArrayMemory0.byteLength === 0) cachedBigUint64ArrayMemory0 = new BigUint64Array(wasm.memory.buffer);
	return cachedBigUint64ArrayMemory0;
}
let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
	if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || cachedDataViewMemory0.buffer.detached === void 0 && cachedDataViewMemory0.buffer !== wasm.memory.buffer) cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
	return cachedDataViewMemory0;
}
function getStringFromWasm0(ptr, len) {
	return decodeText(ptr >>> 0, len);
}
let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
	if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
	return cachedUint8ArrayMemory0;
}
function handleError(f, args) {
	try {
		return f.apply(this, args);
	} catch (e) {
		const idx = addToExternrefTable0(e);
		wasm.__wbindgen_exn_store(idx);
	}
}
function isLikeNone(x) {
	return x === void 0 || x === null;
}
function passArray64ToWasm0(arg, malloc) {
	const ptr = malloc(arg.length * 8, 8) >>> 0;
	getBigUint64ArrayMemory0().set(arg, ptr / 8);
	WASM_VECTOR_LEN = arg.length;
	return ptr;
}
function passArray8ToWasm0(arg, malloc) {
	const ptr = malloc(arg.length * 1, 1) >>> 0;
	getUint8ArrayMemory0().set(arg, ptr / 1);
	WASM_VECTOR_LEN = arg.length;
	return ptr;
}
function passArrayJsValueToWasm0(array, malloc) {
	const ptr = malloc(array.length * 4, 4) >>> 0;
	for (let i = 0; i < array.length; i++) {
		const add = addToExternrefTable0(array[i]);
		getDataViewMemory0().setUint32(ptr + 4 * i, add, true);
	}
	WASM_VECTOR_LEN = array.length;
	return ptr;
}
function passStringToWasm0(arg, malloc, realloc) {
	if (realloc === void 0) {
		const buf = cachedTextEncoder.encode(arg);
		const ptr = malloc(buf.length, 1) >>> 0;
		getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
		WASM_VECTOR_LEN = buf.length;
		return ptr;
	}
	let len = arg.length;
	let ptr = malloc(len, 1) >>> 0;
	const mem = getUint8ArrayMemory0();
	let offset = 0;
	for (; offset < len; offset++) {
		const code = arg.charCodeAt(offset);
		if (code > 127) break;
		mem[ptr + offset] = code;
	}
	if (offset !== len) {
		if (offset !== 0) arg = arg.slice(offset);
		ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
		const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
		const ret = cachedTextEncoder.encodeInto(arg, view);
		offset += ret.written;
		ptr = realloc(ptr, len, offset, 1) >>> 0;
	}
	WASM_VECTOR_LEN = offset;
	return ptr;
}
function takeFromExternrefTable0(idx) {
	const value = wasm.__wbindgen_externrefs.get(idx);
	wasm.__externref_table_dealloc(idx);
	return value;
}
let cachedTextDecoder = new TextDecoder("utf-8", {
	ignoreBOM: true,
	fatal: true
});
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(ptr, len) {
	numBytesDecoded += len;
	if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
		cachedTextDecoder = new TextDecoder("utf-8", {
			ignoreBOM: true,
			fatal: true
		});
		cachedTextDecoder.decode();
		numBytesDecoded = len;
	}
	return cachedTextDecoder.decode(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}
const cachedTextEncoder = new TextEncoder();
if (!("encodeInto" in cachedTextEncoder)) cachedTextEncoder.encodeInto = function(arg, view) {
	const buf = cachedTextEncoder.encode(arg);
	view.set(buf);
	return {
		read: arg.length,
		written: buf.length
	};
};
let WASM_VECTOR_LEN = 0;
let wasm;
function __wbg_finalize_init(instance, module) {
	wasm = instance.exports;
	cachedBigUint64ArrayMemory0 = null;
	cachedDataViewMemory0 = null;
	cachedUint8ArrayMemory0 = null;
	wasm.__wbindgen_start();
	return wasm;
}
async function __wbg_load(module, imports) {
	if (typeof Response === "function" && module instanceof Response) {
		if (!module.ok) throw new Error(\`failed to fetch Wasm: \${module.status} \${module.statusText} fetching '\${module.url}'\`);
		if (typeof WebAssembly.instantiateStreaming === "function") try {
			return await WebAssembly.instantiateStreaming(module, imports);
		} catch (e) {
			if (expectedResponseType(module.type) && module.headers.get("Content-Type") !== "application/wasm") console.warn("\`WebAssembly.instantiateStreaming\` failed because your server does not serve Wasm with \`application/wasm\` MIME type. Falling back to \`WebAssembly.instantiate\` which is slower. Original error:\\n", e);
			else throw e;
		}
		const bytes = await module.arrayBuffer();
		return await WebAssembly.instantiate(bytes, imports);
	} else {
		const instance = await WebAssembly.instantiate(module, imports);
		if (instance instanceof WebAssembly.Instance) return {
			instance,
			module
		};
		else return instance;
	}
	function expectedResponseType(type) {
		switch (type) {
			case "basic":
			case "cors":
			case "default": return true;
		}
		return false;
	}
}
function initSync(module) {
	if (wasm !== void 0) return wasm;
	if (module !== void 0) {
		if (Object.getPrototypeOf(module) === Object.prototype) ({module} = module);
		else console.warn("using deprecated parameters for \`initSync()\`; pass a single object instead");
	}
	const imports = __wbg_get_imports();
	if (!(module instanceof WebAssembly.Module)) module = new WebAssembly.Module(module);
	return __wbg_finalize_init(new WebAssembly.Instance(module, imports), module);
}
async function __wbg_init(module_or_path) {
	if (wasm !== void 0) return wasm;
	if (module_or_path !== void 0) {
		if (Object.getPrototypeOf(module_or_path) === Object.prototype) ({module_or_path} = module_or_path);
		else console.warn("using deprecated parameters for the initialization function; pass a single object instead");
	}
	if (module_or_path === void 0) module_or_path = new URL();
	const imports = __wbg_get_imports();
	if (typeof module_or_path === "string" || typeof Request === "function" && module_or_path instanceof Request || typeof URL === "function" && module_or_path instanceof URL) module_or_path = fetch(module_or_path);
	const { instance, module } = await __wbg_load(await module_or_path, imports);
	return __wbg_finalize_init(instance, module);
}
// ../../node_modules/.pnpm/p-lazy@5.0.0/node_modules/p-lazy/index.js
var PLazy = class PLazy extends Promise {
	#executor;
	#promise;
	constructor(executor) {
		super((resolve) => {
			resolve();
		});
		this.#executor = executor;
	}
	static from(function_) {
		return new PLazy((resolve) => {
			resolve(function_());
		});
	}
	static resolve(value) {
		return new PLazy((resolve) => {
			resolve(value);
		});
	}
	static reject(error) {
		return new PLazy((resolve, reject) => {
			reject(error);
		});
	}
	then(onFulfilled, onRejected) {
		this.#promise ??= new Promise(this.#executor);
		return this.#promise.then(onFulfilled, onRejected);
	}
	catch(onRejected) {
		this.#promise ??= new Promise(this.#executor);
		return this.#promise.catch(onRejected);
	}
	finally(onFinally) {
		this.#promise ??= new Promise(this.#executor);
		return this.#promise.finally(onFinally);
	}
};
// ../../node_modules/.pnpm/mimic-fn@4.0.0/node_modules/mimic-fn/index.js
const copyProperty = (to, from, property, ignoreNonConfigurable) => {
	if (property === "length" || property === "prototype") return;
	if (property === "arguments" || property === "caller") return;
	const toDescriptor = Object.getOwnPropertyDescriptor(to, property);
	const fromDescriptor = Object.getOwnPropertyDescriptor(from, property);
	if (!canCopyProperty(toDescriptor, fromDescriptor) && ignoreNonConfigurable) return;
	Object.defineProperty(to, property, fromDescriptor);
};
const canCopyProperty = function(toDescriptor, fromDescriptor) {
	return toDescriptor === void 0 || toDescriptor.configurable || toDescriptor.writable === fromDescriptor.writable && toDescriptor.enumerable === fromDescriptor.enumerable && toDescriptor.configurable === fromDescriptor.configurable && (toDescriptor.writable || toDescriptor.value === fromDescriptor.value);
};
const changePrototype = (to, from) => {
	const fromPrototype = Object.getPrototypeOf(from);
	if (fromPrototype === Object.getPrototypeOf(to)) return;
	Object.setPrototypeOf(to, fromPrototype);
};
const wrappedToString = (withName, fromBody) => \`/* Wrapped \${withName}*/\\n\${fromBody}\`;
const toStringDescriptor = Object.getOwnPropertyDescriptor(Function.prototype, "toString");
const toStringName = Object.getOwnPropertyDescriptor(Function.prototype.toString, "name");
const changeToString = (to, from, name) => {
	const withName = name === "" ? "" : \`with \${name.trim()}() \`;
	const newToString = wrappedToString.bind(null, withName, from.toString());
	Object.defineProperty(newToString, "name", toStringName);
	Object.defineProperty(to, "toString", {
		...toStringDescriptor,
		value: newToString
	});
};
function mimicFunction(to, from, { ignoreNonConfigurable = false } = {}) {
	const { name } = to;
	for (const property of Reflect.ownKeys(from)) copyProperty(to, from, property, ignoreNonConfigurable);
	changePrototype(to, from);
	changeToString(to, from, name);
	return to;
}
// ../../node_modules/.pnpm/p-memoize@7.1.1/node_modules/p-memoize/dist/index.js
const cacheStore = /* @__PURE__ */ new WeakMap();
/**
[Memoize](https://en.wikipedia.org/wiki/Memoization) functions - An optimization used to speed up consecutive function calls by caching the result of calls with identical input.

@param fn - Function to be memoized.

@example
\`\`\`
import {setTimeout as delay} from 'node:timer/promises';
import pMemoize from 'p-memoize';
import got from 'got';

const memoizedGot = pMemoize(got);

await memoizedGot('https://sindresorhus.com');

// This call is cached
await memoizedGot('https://sindresorhus.com');

await delay(2000);

// This call is not cached as the cache has expired
await memoizedGot('https://sindresorhus.com');
\`\`\`
*/
function pMemoize(fn, { cacheKey = ([firstArgument]) => firstArgument, cache = /* @__PURE__ */ new Map() } = {}) {
	const promiseCache = /* @__PURE__ */ new Map();
	const memoized = function(...arguments_) {
		const key = cacheKey(arguments_);
		if (promiseCache.has(key)) return promiseCache.get(key);
		const promise = (async () => {
			try {
				if (cache && await cache.has(key)) return await cache.get(key);
				const result = await fn.apply(this, arguments_);
				try {
					return result;
				} finally {
					if (cache) await cache.set(key, result);
				}
			} finally {
				promiseCache.delete(key);
			}
		})();
		promiseCache.set(key, promise);
		return promise;
	};
	mimicFunction(memoized, fn, { ignoreNonConfigurable: true });
	cacheStore.set(memoized, cache);
	return memoized;
}
// src/BinaryModule.ts
function inferGlueFlavor(binary) {
	return binary.includes("harper_wasm_slim") ? "slim" : "full";
}
function loadGlue(glueFlavor) {
	if (glueFlavor === "slim") return harper_wasm_slim_exports;
	return harper_wasm_exports;
}
function getDefaultGlueBinary(binary, glueFlavor) {
	if (glueFlavor === "slim") return binary;
	if (binary.includes("harper_wasm_bg.wasm")) return binary.replace("harper_wasm_bg.wasm", "harper_wasm_slim_bg.wasm");
	return null;
}
function getInitInput(binary) {
	if (typeof process !== "undefined" && binary.startsWith("file://")) return import(
		/* webpackIgnore: true */
		/* @vite-ignore */
		"fs"
).then((fs) => new Promise((resolve, reject) => {
		fs.readFile(new URL(binary).pathname, (err, data) => {
			if (err) reject(err);
			resolve(data);
		});
	}));
	return binary;
}
async function loadBinaryUncached(binary, glueFlavor) {
	const exports = loadGlue(glueFlavor);
	const defaultGlueBinary = getDefaultGlueBinary(binary, glueFlavor);
	if (defaultGlueBinary != null) try {
		await __wbg_init$1({ module_or_path: getInitInput(defaultGlueBinary) });
	} catch (err) {
		if (glueFlavor === "slim") throw err;
	}
	await exports.default({ module_or_path: getInitInput(binary) });
	return exports;
}
const loadBinaryByFlavor = {
	full: pMemoize((binary) => loadBinaryUncached(binary, "full")),
	slim: pMemoize((binary) => loadBinaryUncached(binary, "slim"))
};
function loadBinary(binary, glueFlavor) {
	return loadBinaryByFlavor[glueFlavor](binary);
}
/** A wrapper around the underlying WebAssembly module that contains Harper's core code. Used to construct a \`Linter\`, as well as access some miscellaneous other functions. */
var BinaryModuleImpl = class {
	url = "";
	glueFlavor = "full";
	inner = null;
	/** Load a binary from a specified URL. This is the only recommended way to construct this type. */
	static create(url, glueFlavor) {
		const module = new SuperBinaryModule();
		module.url = url;
		module.glueFlavor = glueFlavor ?? inferGlueFlavor(typeof url === "string" ? url : url.href);
		module.inner = PLazy.from(() => loadBinary(typeof module.url === "string" ? module.url : module.url.href, module.glueFlavor));
		return module;
	}
	async getDefaultLintConfigAsJSON() {
		return (await this.inner).get_default_lint_config_as_json();
	}
	async getDefaultLintConfig() {
		return (await this.inner).get_default_lint_config();
	}
	async toTitleCase(text) {
		return (await this.inner).to_title_case(text);
	}
	async setup() {
		(await this.inner).setup();
	}
};
var SuperBinaryModule = class extends BinaryModuleImpl {
	async createLinter(dialect) {
		return (await this.getBinaryModule()).Linter.new(dialect ?? Dialect$1.American);
	}
	async getBinaryModule() {
		return await PLazy.from(() => loadBinary(typeof this.url === "string" ? this.url : this.url.href, this.glueFlavor));
	}
};
// src/LocalLinter.ts
function toWasmLanguage(language) {
	switch (language) {
		case "plaintext": return Language$1.Plain;
		case "typst": return Language$1.Typst;
		case "markdown":
		case void 0: return Language$1.Markdown;
		default:
			console.warn(\`Unknown Harper language '\${String(language)}'; using markdown.\`);
			return Language$1.Markdown;
	}
}
function toWasmLintArgs(text, options) {
	return [
		text,
		toWasmLanguage(options?.language),
		options?.forceAllHeadings ?? false,
		options?.regex_mask,
		options?.dedup ?? true,
		options?.isolateEnglish ?? false
	];
}
/** A Linter that runs in the current JavaScript context (meaning it is allowed to block the event loop).
* See the interface definition for more details. */
var LocalLinter = class {
	binary;
	inner;
	disposed = false;
	constructor(init) {
		this.binary = init.binary;
		this.binary.setup();
		this.inner = this.createInner(init.dialect);
	}
	createInner(dialect) {
		return PLazy.from(async () => {
			await this.binary.setup();
			return this.binary.createLinter(dialect);
		});
	}
	async setup() {
		await this.lint("", { language: "plaintext" });
		const exported = await this.exportIgnoredLints();
		await this.importIgnoredLints(exported);
	}
	async lint(text, options) {
		return (await this.inner).lint(...toWasmLintArgs(text, options));
	}
	async organizedLints(text, options) {
		const lintGroups = (await this.inner).organized_lints(...toWasmLintArgs(text, options));
		const output = {};
		for (const group of lintGroups) {
			output[group.group] = group.lints;
			group.free();
		}
		return output;
	}
	async applySuggestion(text, lint, suggestion) {
		return (await this.inner).apply_suggestion(text, lint, suggestion);
	}
	async isLikelyEnglish(text) {
		return (await this.inner).is_likely_english(text);
	}
	async isolateEnglish(text) {
		return (await this.inner).isolate_english(text);
	}
	async getLintConfig() {
		return (await this.inner).get_lint_config_as_object();
	}
	async getDefaultLintConfigAsJSON() {
		return await this.binary.getDefaultLintConfigAsJSON();
	}
	async getDefaultLintConfig() {
		return await this.binary.getDefaultLintConfig();
	}
	async getStructuredLintConfig() {
		return (await this.inner).get_structured_lint_config_as_object();
	}
	async getStructuredLintConfigJSON() {
		return (await this.inner).get_structured_lint_config_as_json();
	}
	async setLintConfig(config) {
		(await this.inner).set_lint_config_from_object(config);
	}
	async getLintConfigAsJSON() {
		return (await this.inner).get_lint_config_as_json();
	}
	async setLintConfigWithJSON(config) {
		(await this.inner).set_lint_config_from_json(config);
	}
	async toTitleCase(text) {
		return await this.binary.toTitleCase(text);
	}
	async getLintDescriptions() {
		return (await this.inner).get_lint_descriptions_as_object();
	}
	async getLintDescriptionsAsJSON() {
		return (await this.inner).get_lint_descriptions_as_json();
	}
	async getLintDescriptionsHTML() {
		return (await this.inner).get_lint_descriptions_html_as_object();
	}
	async getLintDescriptionsHTMLAsJSON() {
		return (await this.inner).get_lint_descriptions_html_as_json();
	}
	async ignoreLint(source, lint) {
		return await this.ignoreLints(source, [lint]);
	}
	async ignoreLints(source, lints) {
		(await this.inner).ignore_lints(source, lints);
	}
	async ignoreLintHash(hash) {
		(await this.inner).ignore_hashes(new BigUint64Array([hash]));
	}
	async exportIgnoredLints() {
		return (await this.inner).export_ignored_lints();
	}
	async importIgnoredLints(json) {
		(await this.inner).import_ignored_lints(json);
	}
	async contextHash(source, lint) {
		return (await this.inner).context_hash(source, lint);
	}
	async clearIgnoredLints() {
		(await this.inner).clear_ignored_lints();
	}
	async clearWords() {
		return (await this.inner).clear_words();
	}
	async importWords(words) {
		return (await this.inner).import_words(words);
	}
	async exportWords() {
		return (await this.inner).export_words();
	}
	async getDialect() {
		return (await this.inner).get_dialect();
	}
	async setDialect(dialect) {
		const inner = await this.inner;
		if (inner.get_dialect() !== dialect) {
			inner.free();
			this.inner = this.createInner(dialect);
		}
		return Promise.resolve();
	}
	async summarizeStats(start, end) {
		return (await this.inner).summarize_stats(start, end);
	}
	async generateStatsFile() {
		return (await this.inner).generate_stats_file();
	}
	async importStatsFile(statsFile) {
		return (await this.inner).import_stats_file(statsFile);
	}
	/**
	* Load a Weirpack from a Blob.
	*
	* Returns \`undefined\` if tests pass and rules are imported, otherwise returns
	* the Weirpack test failures.
	*/
	async loadWeirpackFromBlob(blob) {
		const bytes = new Uint8Array(await blob.arrayBuffer());
		return this.loadWeirpackFromBytes(bytes);
	}
	/**
	* Load a Weirpack from a byte array.
	*
	* Returns \`undefined\` if tests pass and rules are imported, otherwise returns
	* the Weirpack test failures.
	*/
	async loadWeirpackFromBytes(bytes) {
		const inner = await this.inner;
		const data = bytes instanceof Uint8Array ? bytes : Uint8Array.from(bytes);
		return inner.import_weirpack(data);
	}
	async dispose() {
		if (this.disposed) return;
		this.disposed = true;
		(await this.inner).free();
	}
};
// src/utils.ts
function assert(condition, message) {
	if (!condition) throw new Error(message ?? "Assertion failed");
}
// src/Serializer.ts
function isSerializedRequest(v) {
	return typeof v === "object" && v !== null && "procName" in v && "args" in v;
}
/** An internal class that helps the \`WorkerLinter\` shuffle data across a messaging channel. */
var Serializer = class {
	binary;
	constructor(binary) {
		this.binary = binary;
		this.binary.setup();
	}
	async serializeArg(arg) {
		const { Lint, Span, Suggestion } = await this.binary.getBinaryModule();
		if (Array.isArray(arg)) return {
			json: JSON.stringify(await Promise.all(arg.map((a) => this.serializeArg(a)))),
			type: "Array"
		};
		const argType = typeof arg;
		switch (argType) {
			case "string":
			case "number":
			case "boolean":
			case "undefined": return {
				json: JSON.stringify(arg),
				type: argType
			};
			case "bigint": return {
				json: arg.toString(),
				type: argType
			};
		}
		if (arg.to_json !== void 0) {
			const json = arg.to_json();
			let type;
			const constructorName = arg.constructor?.name;
			if (arg instanceof Lint || constructorName === "Lint") type = "Lint";
			else if (arg instanceof Suggestion || constructorName === "Suggestion") type = "Suggestion";
			else if (arg instanceof Span || constructorName === "Span") type = "Span";
			if (type === void 0) throw new Error("Unhandled case: type undefined");
			return {
				json,
				type
			};
		}
		if (argType == "object") return {
			json: JSON.stringify(await Promise.all(Object.entries(arg).map(([key, value]) => this.serializeArg([key, value])))),
			type: "object"
		};
		throw new Error(\`Unhandled case: \${arg}\`);
	}
	async serialize(req) {
		return {
			procName: req.procName,
			args: await Promise.all(req.args.map((arg) => this.serializeArg(arg)))
		};
	}
	async deserializeArg(requestArg) {
		const { Lint, Span, Suggestion } = await this.binary.getBinaryModule();
		switch (requestArg.type) {
			case "bigint": return BigInt(requestArg.json);
			case "undefined": return;
			case "boolean":
			case "number":
			case "string": return JSON.parse(requestArg.json);
			case "Suggestion": return Suggestion.from_json(requestArg.json);
			case "Lint": return Lint.from_json(requestArg.json);
			case "Span": return Span.from_json(requestArg.json);
			case "Array": {
				const parsed = JSON.parse(requestArg.json);
				assert(Array.isArray(parsed));
				return await Promise.all(parsed.map((arg) => this.deserializeArg(arg)));
			}
			case "object": {
				const parsed = JSON.parse(requestArg.json);
				return Object.fromEntries(await Promise.all(parsed.map((val) => this.deserializeArg(val))));
			}
			default: throw new Error(\`Unhandled case: \${requestArg.type}\`);
		}
	}
	async deserialize(request) {
		return {
			procName: request.procName,
			args: await Promise.all(request.args.map((arg) => this.deserializeArg(arg)))
		};
	}
};
// src/WorkerLinter/worker.ts
self.postMessage("ready");
self.onmessage = (e) => {
	const [binaryUrl, dialect, glueFlavor] = e.data;
	if (typeof binaryUrl !== "string") throw new TypeError(\`Expected binary to be a string of url but got \${typeof binaryUrl}.\`);
	if (glueFlavor !== void 0 && glueFlavor !== "full" && glueFlavor !== "slim") throw new TypeError(\`Expected glue flavor to be "full" or "slim" but got \${glueFlavor}.\`);
	const binary = SuperBinaryModule.create(binaryUrl, glueFlavor);
	const serializer = new Serializer(binary);
	const linter = new LocalLinter({
		binary,
		dialect
	});
	async function processRequest(v) {
		const { procName, args } = await serializer.deserialize(v);
		if (procName in linter) {
			const res = await linter[procName](...args);
			postMessage(await serializer.serializeArg(res));
		}
	}
	self.onmessage = (e) => {
		if (isSerializedRequest(e.data)) processRequest(e.data);
	};
};
`,gj=typeof self<"u"&&self.Blob&&new Blob(["URL.revokeObjectURL(import.meta.url);",Fb],{type:"text/javascript;charset=utf-8"});var cr=Uint8Array,Xl=Uint16Array,Wb=Int32Array,Vb=new cr([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Hb=new cr([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),hj=new cr([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),ec=function(e,t){for(var n=new Xl(31),r=0;r<31;++r)n[r]=t+=1<<e[r-1];for(var o=new Wb(n[30]),r=1;r<30;++r)for(var s=n[r];s<n[r+1];++s)o[s]=s-n[r]<<5|r;return{b:n,r:o}},tc=ec(Vb,2),Rb=tc.b,Jb=tc.r;Rb[28]=258,Jb[258]=28;var nc=ec(Hb,0),_j=nc.b,bj=nc.r,Gb=new Xl(32768);for(se=0;se<32768;++se)Zt=(se&43690)>>1|(se&21845)<<1,Zt=(Zt&52428)>>2|(Zt&13107)<<2,Zt=(Zt&61680)>>4|(Zt&3855)<<4,Gb[se]=((Zt&65280)>>8|(Zt&255)<<8)>>1;var Zt,se;var Yo=new cr(288);for(se=0;se<144;++se)Yo[se]=8;var se;for(se=144;se<256;++se)Yo[se]=9;var se;for(se=256;se<280;++se)Yo[se]=7;var se;for(se=280;se<288;++se)Yo[se]=8;var se,Ub=new cr(32);for(se=0;se<32;++se)Ub[se]=5;var se;var qb=new cr(0);var Kb=typeof TextDecoder<"u"&&new TextDecoder;try{Kb.decode(qb,{stream:!0})}catch{}var Si=`the of and to in is as that by for with was on are from or it be which an
at were not have but this had his all their he you such they been more other her one has
so said when would can into him me its no some there my she will them than could if who
what up only out may very time then any do over your most also first two about we now these
upon before like little must did used down between man much after many see where should system through use made
while football how way being again know own data well never those work might called every am new still long
found though good same last great thought often old without say us even known come under came away democracy network
each our think yet make three too database psychology back day go including ever part both off systems shall people
himself here head different change began war seemed another just cells soon place set during world example years life cell
saw body form among hand went against power human research small within include political take eyes side men end because
sea large right nothing model climate light once since took however few water almost became century rather round heard demand
supply always theory seen night far economic cannot operating ship linear mind matter economics tell thing does less state enough
get physics whole energy face myself using number ball house around support something left public give until process rules price
government led several high young towards herself air country early heart along done cried look better common find case study
got name room information moment game field word itself half general things full carbon terms felt memory put father least
countries morning certain hands having sometimes together door home dear access family looked later let business death next others social
quite poor computer market whether language various given whom possible days idea modern whose passed till indeed subject hope present
particular space thus friend going development land boat white point global psychologists turned line code near sir warming across knew
important gave single help anything times developed played population perhaps photosynthesis sort either course algorithms four works free means open
lost further best brought considered feet control natural area sister level why told therefore application million wish increased themselves voice
object blood hear sure vector dead continued become keep increase rest studies run gone nor followed love nature table law
following popular held analysis major already children making words sat generally science late cause changes quantity believe manner physical main
second turn uses approach curve behavior interest kind year types problems rights taken period really rule based asked short stood
remained provide although typically looking view mother forces call databases reason school individual money women city want related alone fire
return described areas lay added methods boys true above production term able mental hold leave plants feel sight behind strange
received due includes growth rate hard letter allowed laws five play need town processes feelings algebra especially function person speak
storage usually hardly effect order health read higher policy forward food close dark capital type algorithm emissions appeared written species
black elements result security running boy democratic eye replied rise strong networks directly influence similar else ground output multiple coming
makes length direct parts met woman comes doubt happy understand mean effects groups structure media models book forms yourself deck
live electronic formed membrane applications equilibrium ten nearly outside attention basis military entered program matrix seems limited created pleasure hour
hours living evening states performance cost longer allow produce former established service instead functions included seem front problem significant rugby
deep key green observed soul resources fell answer players sun role goods scientific fear low certainly window lines economy psychological
fact brain meant ago meaning bed instant software history account evidence features society specific friends expected games forth below wife
discovered computers citizens complex oxygen lady lower classical design sound returned group atmosphere internal via schools question child age fixed
force national sense red wrote suddenly carried greater fish purpose agreement events users everything taking future association boats value clear
standing happiness independent goal dioxide factors started size real chance ice spaces thousand talk stand opinion temperature care entirely address
central surface levels programs photosynthetic spoke placed increasing conditions labour crew feeling largest character months members girl answered thoughts sent
army communication referred results programming associated income heat likely ready none wide reached peace fields knowledge minutes try produced mathematical
reduce silence daughter son fine per theories wild property required necessary supported tried wind concept codes represented organisms caused objects
applied beyond source mass ran kept party leading paid ways education vast structures experimental saying sleep connected plant reactions relational
wonder majority devices except changed story arm animal believed version method latter news entire suppose attempt series creature heavy pass
additional cases standard international immediately takes seeing share provided particularly provides cut turning easy drew private throughout gas grew expression
operations hardware distance mine animals cold ancient brother trade situation activity primary mathematics explain broken fellow links original published distinct
determined powers reaction ocean fundamental external hundred act remain distribution behaviour response greenhouse electron simple start equal degree local services
past remember blue addition numbers aunt range total involved designed ask walked moved company introduced copyright available expressed broad bacteria
molecules show says fair troops beginning opened struck six distributed scene event showed languages allows efficiency earth user beneath ideas
machine cycle democracies vote visit affection step marriage concerned separate industry mouth passing writing quickly legal gives allowing widely ships
paper speed appear week offensive understanding third needed resulting proteins reading occurred creation contrast ladies prices demanded voyage doing arms
died considerable occur forced wealth waves oil afraid hair meet divided lead management captain techniques algae truth middle easily instance
prevent engaged charge complete remains involves product individuals fall impossible conversation master advantage neither fast working movement mechanics measure figure
official spirits affected frequently occupied glad perfectly rose principles success principle defined emerged leg whaling happened spread civil peculiar advanced
wall division opportunity playing deal wanted meeting whatever circumstances ill gained consider causes affect highly plain reference environment ed ought
thinking sudden move silent king die amount according increases iron larger marked tail rising names appearance tax gentleman describe getting
watch sides foot declared soldiers sign consists special points adopted average phenomena markets joined bear inside carry leaving bound list
active pay earliest slowly giving search arrived collection married views intended estimated class motion gases copy afterwards walk curious processing
variety differences greatest proposed issues basic monarchy cognitive kernel hat path commonly professional map solution sail anyone miles talking reach
waters stay direction settled interrupt built nucleus institutions shape instantly difficult caught unless miserable secret secure contains definition seas requires
impact technology nervous cry usual personal concerning contain receive library anybody action noble competition compared focus top possibly broke pretty
accepted loss serious freedom ended constitution representative largely create located exactly surprise follow weeks drive efforts current difference stranger resolved
drawn board variables protocol election clinical trouble smaller conduct otherwise subjects reduced attack church composed mighty conflict bring dropped goes
stop merely mostly previous probably description match replaced foreign minute learn presented proved quick learning join spirit final experience gentlemen
desire joy village opposition aspect layer experiments testing interactions reducing researchers units growing scale wood plan laid clubs observation importance
sought exist fluid yes bit passage dare write royal removed costs employed wished countenance uncle relations region rates delight trees
carrying protection creating agreed goals intelligence weather concern steps finally chair philosophy shift primarily quantum transmission voting elections useful refused
offer mentioned lives remarked proper branch closed mark husband cousin etc discovery opposed misery transport studied solve cabin aspects practice
fancy surprised executed strength repeated respect lived regular office ability failed spent seek visible store elected sit wait music trademark
art parties continue spring release existing thousands record tools implementation specialized products policies query unit sitting leaves holding lips save
beautiful perform require critical formal hopes companion independence relationship enter exchange students heads tone authority position threw bottom delay effort
extreme favour fully communications covered measures regions dry letters immediate floor questions sisters helped drawing advance court attached fresh positive
shown traditional acquaintance upper signal flow horror papers details gold eventually computing potential impacts nuclear technologies regime unemployment equations organelles
chlorophyll filled tears bones highest learned officers presently danger capacity league nations architecture forest waiting creatures sharp tree constant promise
lie chief derived addresses river risk building influenced seized worth rapidly avoid speaking completely stopped argued file donations command pride
beauty scarcely male supplied pain negative statement sum sunlight harpoon input solutions implemented dynamic corner escape bad notice ordered honour
girls manners keeping agree journey connection regard progress successful founded sources crime anatomy monster harpooneer operation lack constitutional organs org
violence teeth books listened shared status viewed extent sake carriage breakfast clothes conducted theoretical discipline workers billion begin opening darkness
existence ones youth content draw mad break freely choose financial widespread mere vain offered ere essential aggregate toward releases representatives
economists chloroplasts matrices hot drop walking knows needs today remaining choice destroyed practical developing strongly desired duty occurs capable calm
properties trying speech opposite places linked medium looks personality represent unknown informed presence season project sport sports released chemical whalemen
aye versions organization curiosity seven despair pleased send protect paragraph feature crisis orders awful marks improve perceived test revolution unique
pipe equality vessel responsible limit concepts industrial increasingly humans standards protocols team nodes interface optical cytoplasm eukaryotic www dream grow
shook safe violent sorry everybody absence claim note occasion talked device cast naturally strike stated devil bright finding failure concluded
moving nose matters raised whispered imagine prove phrase stored satisfied extended shot north kindness trust firm eight block leaf synthesis
capture mate influential hurried straight centre ears plainly reaching please twenty wrong pointed interesting hearing dance consequence perfect tables suffered
ordinary evil driven daily bodies chase controlled skin decision armies initial focused cellular networking knowing smile winter promised grown spite
exclaimed besides commercial appears containing statements obvious combined convinced expressions glance representing centuries client provinces square link launched gutenberg date
actually legs worse ring exact picture obliged attempted requirements credit colour report somewhat sweet recent supposed wholly named medical faced
heavily job lungs craft garden breath rushed weak clean spot thin permission receiving committed improved fortune expect worked style cover
exceedingly weight virtue maintain surrounded gain seat community simultaneously inputs environmental fixation dominant modules routing hung grand manage excellent touch
smoke alive fashion apply contact marry assure bow reflect mountains formation positions union benefits packet von sank split considering reply
crowd closely sky extremely double pleasant thrown comply providing discover slight circumstance representation drove subsequent previously calls member rolled values
colonies measured unconscious examples relatively geometry relationships online burst quiet pocket comfort quietly jaw steady dreadful summer unable possession fee
performed taxes reported street suspended road involving reflected stone slow huge logical deaths classes minister nation expanded sailors decades initially
modeling components mechanisms center protein empty decided oh simply lose addressed piece forget seated copies possessed combination superior gentle enable
actions agreeable attacked amiable younger partial liberal gradually belief heaven concerns aid clouds lake evolved touching native captured aloft whereas
bulk oceans sciences consumption twice catch neck finished pair dinner faster month execution fighting anxious directed protected coup earlier quality
consent domestic fifty decisions recorded define harpooneers weapons president engineering membranes statistical inequality republic glass deeply dressed twelve throw leaders
race cook disappeared justice understood affair format equipment loved facts stage female astonishment beheld pursuit alternative material shortly train fail
instances sprang degrees island dim curves cottage casualties transfer governments digital implementations biological approximately resulted sector argues supports mi advice
somehow soft shore hoped reasons yards waste attended signed ourselves hundreds hill arrival daughters mention depend attachment assured observe interference
contained safety annual police cloud wake famous represents controls noticed lit waited seldom box pale blow watching fight attempts fit
destroy obtain domain determine express achieve sufficient contrary rapid connections singular rejected promote woods absorb midnight effective served inner threat
collapse ivory enterprise kicking warfare significantly approaches fossil efficient activities nobility altogether sentence calling laugh whenever rope begins distinction equally
relation supper contents volume experienced originally universal brow mortal campaign yellow pressure fishery fuel particle materials reduction functional genetic temperatures
conceptual teams firms embedded determinants monetary neoclassical virtual ethnic overlay shut lying melancholy pity thick distant spoken faces sink bone
sharks emphasis wonderful distributing wishes attacks coat resolution benefit driving bows revenge afternoon grief substance stream refers investment records cave
normal snow stern issued colonial remarkable maps managed hurry drink lovely returning putting bent explanation turns modified refund sex tall
estate continually gratitude studying rain yield interested plans topics becomes enemy layers destruction voters causing commander historians decade era remembered
height banks producing follows rich oldest request characteristics absolute build distinguished decline proportion comparative confess correct arrested signs relative terrible
disease vessels companies identified big wondrous mechanism solving tests integrated ecosystems regional km variants consensus allocation academic reforms findings revolutionary
psychologist player equation molecule eat coast circle tale carefully lad grass alarm occasionally courage handsome tea owner disk damage web
truly add injured acquainted principal absolutely examined anxiety escaped possibility confidence precisely suggested approved employment warm regarded endeavoured ultimately streets
interests pushed border rare variable base agricultural darted skeleton owners switching grave shouted difficulty ear throwing numerous fears neighbourhood liberty
greatly intention severe dress shows buy prepared moments northern condition pull task develop expensive swear tissue walls zero pigments currently
particles agents alongside organizations divisions spout labor specifically structural territory recently taught machines paused forehead loose branches laughed extraordinary terror
eager entity lot website despite describes admiration mistaken accompanied civility sensible starting thereby departed announced demands willing thirty rely precious
storm hypothesis site chemistry sailor training infrastructure availability diverse defining suffrage dynamics stack cyanobacteria congestion anywhere listen hanging shoulders eagerly
pointing temper delighted adding maybe leaning pause recognised moral bore recovered remove assistance treatment grounds unlike aside profession excited satisfaction
stands vary windows intervals powerful distress innocent wound assumed issue tossed track traffic profound origin beings intense span image context
ports circular expansion ensure restrictions begun taste sending beg won noise wretched agony hint beat readily accounts fly balls watched
performing prime inquiry disposition rational assembly press enabled glancing familiar spare chiefly persuaded intermediate lies precise raise wages fatal supporting
lamp fled electric refer nigh magnetic sailed seamen religious radical tasks gains defeat somewhere hall nine conclusion wooden nearer judge
unhappy feared bringing remark fairly yours favourite tied overcome persons reality arise net author born birth lively seeking stress visited
restored chosen quarter suggest forming amid heavens ceased error delivered gloom forcing inspired rage contributed horrible factor politics opposing authorities
stable rolling coffin log historical mainly optimal variant theorem empirical decrease patterns dominated scientists compounds culture minority soccer origins behavioral
therapy operator cytoskeleton wireless packets vectors happen ignorant forgotten yesterday angry dog older pulled tongue bird edge grey couple pieces
glanced moon hearts intellectual references exists page necessarily establishment introduction spending dangerous retired breaking satisfy maintained conscience wave sheet visitor
partly appointed flight west experiences shadow acid armed vital ends isolated deadly mates absorbed thread restore intensity libraries framework ashore
lance ahead usage soil traits territories adult burning row solid candle brown liked suit sounds anger succeeded flew wants rock
proud license maintaining fool touched popularity excuse aware careful interval suspicion deeper proceeded worst distinguish fingers suffering hence fate abroad
termed steel carries column hole simpler suggests officials bread blocks practices amounts guns prominent utility signals evolution switches laboratory complexity
check falling locked lock knife happens frightened passion birds wet proceed stretched interrupted explained flying accept files maximum locations confirmed
consciousness text resentment treasure consideration rooms quit removal prospect observations separated excess dared foundation divide revealed missing mystery connect chain
invisible transparent club constructed western achieved implement oars respectively core structured typical environments graph evolutionary adaptation sulfur overall interact mitigation
urban aims spectrum effectively mobile functionality interaction mainstream economies macroeconomic consumers node relativity electrons bias syntax sugars deputies photosystem stairs
showing cat finger sooner fond solemn loud thank limbs telling someone hollow afford accounting purple replace imposed false judgment urged
message assemblies reflection reflections observing imagination particulars gathered approached sensations equivalent worn bearing regularly vice deemed injuries plays completed apparently
runs dreams parallel crimes neutral elementary newly helps notably matches outer sequence stars serves random hidden rows sails kinds procedure
predictions projects officially switch target bank asking mouse jaws guess narrow houses swimming sad trial kick smallest enormous smoking invitation
argue introduce unfortunate prison experiment relief setting array secured actual element impression earnest likewise fault communicate mode parted inquiries beside
victory obtained describing transition advances article solitary participation struggle kings investigation thrust selection ft supporters astronomy cable southern lightning depression
concentrations generated cooling tissues bases committee university physiology crossed pounds hate nobody clearly fix shoulder sugar uncommon guilt paying binary
expense applicable replacement modification educational survive construction sets attentions generation anguish exercise preferred suffer sick score perceive instrument weary fill
employ instruction occupation regarding claims striking clergy quitted portion contribute envelope ruin mild instructions scarce saved serve stepped chest binding
purposes muscles partially bar sailing winds suite bulwarks flukes whaleman fiend coal optimization technique processors capabilities servers server underlying administrative
atomic parliamentary cultural competitive inflation participants hydrogen acids psychoanalysis compiler mitochondria topology shortages harm wandered farther asleep laughing closer dancing
permitted comfortable becoming gazing convention possess battle uncertain persuade blind entitled spend engagement conscious port endured threatened bestowed sunk involve
emotion sheets explicit corruption revolt strangely reasoning sympathy retreat jacket forecastle vengeance acts conducting buildings towns moves floating chapter religion
similarly departments interpreter solar disappointment fallen nice argument addressing nevertheless immense eggs blows cutting fun proposal smiled thunder settle bag
globe copying preserve offers forty probable misfortune dearest apparent relate separation bell universities utmost devoted losses certainty wedding departure commanded
integrity pursued newspaper retained knees south frame consequences pollution swiftly carpenter dual hunt pitch faith jet telephone cities movements converted
potentially fungi atmospheric tackles contemporary legislative assignment finite characterized listening doors hastily sorts smiling slipped cross confusion picked treated depends
bitter lifted cheeks gay witness mile holder volunteers identify permanent contributions differently comparison limits goodness ages affectionate favourable consisted ease
compliment thanks formerly frequent prevented dying substantial extensive madam exception indifferent acceptable utterly eligible dignity decide tend wounded noon chamber
originated buried clay gale host entry repair devised planks rigging remote hammock eternal dedicated bits consisting backbone scholars operate gal
defines reduces integer fuels agriculture productivity gender renewable generate debate awareness personnel autonomous interfaces roles replication developers citizenship theorists preferences
advocated macroeconomics nationalism wage video signaling ions assessment behaviorism ribosomes metabolism reticulum fiber scalar assimilation inches sand dogs jury upstairs
resource foolish pronounced pulling hit busy changing song entrance collected delightful cleared wore reasonable vague posted perception restoration families expectations
valuable sees rendered approaching servant endeavour estimation widow challenge proof oppose slightly glory consistency narrative woe exposed landlord tackle survived
endure detail abandoned dashed responded defeated conclusions concentration travel troubled landed keys advancing rural string census helm symbol produces respiration
pictures aloud earnestly belong fifteen boots notion assembled vanished finds goose rush altered chose shake enjoy sing sorrow encouraged beloved
distribute obtaining donate errors granted accessible votes gigantic detailed horse entering probability resistance pray indifference collect comprehend conviction requiring owing
attend derives regret wear depending governed scattered dread enjoyed keen apart gazed fought skull hunted affecting flag merchant surveillance tropical
forests aft voted lists assumption documents hosts arbitrary frequency pumps subsequently communities organ muscle metres procedures decree stimulus plenty overhead
pool welcome chin inclined pressed sensation sell slightest blame examining shade extra treat breeze guard reports compliance fees convert employees
scheme varied characteristic acted mountain consolation criminal minds fortnight fortunate educated wanting societies patient aimed grateful attributed improvements stronger necessity
hitherto transferred companions relating poverty accused title threats retain closing cap smooth millions east directors solved kicked balance dragged technical
handle islands interior leviathan bodily la vision hoisted consume classified scenario sorting ongoing deforestation migration feedbacks radiation diseases populations organic
intervention biology protests assess hosted deals encryption authoritarian parliament sovereignty nationalist executive legislature validity radio producers strategic ethics opponents organised
abolition hormones molecular electromagnetism developmental multiplication compiles eukaryotes multicellular intranet scalars interrupts mobilisation somebody golden wise mixed directions swam fetch
whisper swim mistake crash swallowed relieved denied shock prisoner mission indicate representations prepare indirectly applies rank doubtless easier selected philosophers
consistent utter surrounding scarcity refuse adventure disputes fearful adapted belonged painful borne visitors guide eyeing pursue compatible scenes rivers considerably
separately sole magnitude mankind leads variation household exceed silver ha tore lantern dust sold bet handling strain adapt souls columns
engine van philosophical crowds honor harpoons mariners behold flesh hammer aim imperfect keel measuring hull cited shifted substances recognition doctrine
reform boundaries brave fitted respectable dull violently denial arranged pleasing variations cards editions invented displaying agent organized transformation situations innocence
exhibited receives skill pains charm circulation slept coffee confined affairs regulation thinks furniture deliberation arose enemies determination luck prior predict
niece rocks encounter inferior objections firmly welfare prey descended lofty rival promoted sleeping disturbed refuge backward trained photograph liver pick
doctor vulnerable veins oath politicians swept swung hailed freed wing invested loans empire responsibility sideways fishermen rear mast astern influences
motions overboard horizon leeward torture apparatus privileges classic threads allies student symbols abstract anyway flooding paths collections hurt cool lately
hopeless ashamed gently pardon belongs accustomed lonely fat stuff muttered seriously ending wine butter eating flat throne payments returns authors
minor rough phenomenon consist acknowledged marrying compassion dislike accomplished inhabitants admire motive enjoyment prefer inclination preceding hinted establish neighbours assist
blessed breast parents sinking gaze discussed fastened route furnished sustained foundations exchanged victim index cabinet massive stones writers noted swift
wired cord gap nights flood risks lowered resembling lads gods insurance beach significance corresponding blubber historian whiteness oar prisoners electricity
creator computation focuses approximation categories constraints rice irradiance limiting neutrality conditioning tolerance reparations demonstrated quantities monitoring emergence hybrid domains semantics
combines journals virtually outcomes governance civilian electoral factions examines varies challenged commodity quantitative decreases thermodynamics extracellular sensory electrical behaviors therapeutic
psychotherapy organizational interventions vulnerabilities treaty prokaryotes prokaryotic organelle endoplasmic plastids cytosol photorespiration enzyme routers throughput bandwidth bus elimination isomorphism endomorphism
oxygenic thylakoid armistice jumped roof longed voices bowed lest stick charges lasted shaking figures roughly execute evidently warning occasional dropping
kindly meat honest gather renamed manager interpreted provision thither dismissed injury nerves charming everywhere remainder intimate productive astonished horses cheerful
warmth indirect attempting roused rail lane useless ignorance duties renewed privilege articles awoke dissolved avoided circuit explore self notes gaining
respective unusual lip cab lights reward literature worker daylight onto hideous perils organisation college wretch appropriate madness pirates developments tool
transaction protecting watery condensed resumed holds reliable hunger mechanical priests creates failures underwent measurement arithmetic flame shoes wherever crown hide
cunning faint clever losing hid rises pace deny accident cease copied provisions generations checks delicacy traced occasions motives restricted notable
acting proposals inform tear smiles friendly improvement illness repeatedly entertainment quest attracted generous steadily park debt delayed allusion respects stability
successor fewer successfully stayed agitation designs sons instability bless whence trace lawn varieties guilty lighted pursuing pledged lord arrest fiery
mysterious flash stock accidents headed leader category province pushing estimate coronet masts seemingly hump seeks invaded thyself stores sequential marine
establishing perspective conventional conflicts car manufacturing translation sites invasion emphasized pathways microscope wars ban wondered lessons cats wondering crying desperate
station trembling theirs attending remarks beating egg missed startled invited cup managing arguments officer derivative accessed specified damages employee walks
ensuring edition email delicate distinctly humanity servants stared praise reserved sufficiently opinions conceal symptoms idle laying dependent offering awake writer
apartment avoiding regulate expectation arrive succeed maid secrecy review wonders gate placing cottagers misfortunes conquered hills interpretation recognized bosom deliberately
terrific uncertainty considerations benevolent vicinity employs scales outward wrapped jump upward leaned torn systematic devils dollars continues dart fence stove
universe lances surviving inserted hunters latitudes pump warmer medicine supplies instruments dynasty axioms disciplines feedback processor paradigm polynomial aerosols absorption`.split(/\s+/),rc=`absence academic accept access accident accidentally accommodate accommodation achieve achievement acknowledge acquaintance acquire address advertise advertisement advice airport
aggressive allergy although amateur analysis analyze annoying anxiety anymore anyway apartment apparent apparently appearance application appreciate approach appropriate
argument arrival assignment assistant athlete attendance audience available average awareness awesome bachelor balance balloon beautiful because becoming beginning
behavior belief believe beneficial benefit bicycle biology birthday boring boyfriend breakfast brilliant business calculate calculator calendar campaign cancel
career careful category celebrate cemetery certificate challenge chemistry chocolate cigarette cigarettes cinema classmate classroom colleague college comfortable commitment
committee communicate communication communities competition completely computer concentrate confidence confident congratulations conscience conscious consequence consumer consumers convenient correctly
criticism culture curiosity curriculum customer daily dangerous decision defence definitely definition delicious democracy depression describe description desperate develop
developed developing development dictionary difference different difficult difficulties difficulty diligent dinner disadvantage disappear disappoint disappointed discipline disease download
driving economy education educational effective efficient electricity electronic embarrass emotion emotional emotions emphasize employee employees encourage encourages engineer
engineering english enjoy enjoyable enough entertainment entrance environment environmental equipment especially essay etc exaggerate exam examination excellent excited
exciting exercise existence expensive experience experiment explanation extremely facebook familiar family famous fascinating favorite favourite february finally financial
flexible foreign fortunately forward friend friendly friends friendship fulfill furthermore future gasoline generally girlfriend global goal government grammar
grateful guarantee guide guidance happiness hardworking healthy height helpful hiring hobby holiday homework hospital hygiene ideas identify imagination
immediately impact important impossible improve improvement incredible independent individual influence information innovation intelligence intelligent interest interested interesting internet
interview introduce investment jealous jewelry journey kitchen knowledge knowledgeable laboratory language laptop laziness leadership lecture leisure library license
lifestyle literature lonely loneliness luxury maintenance manage management mathematics meaningful medicine memory microphone millennium minute miscellaneous mobile modern
motivate motivation movie movies museum music necessary negative neighbor neighbour nervous nowadays numerous obviously occasion occasionally occurred occurrence
offline online opinion opportunities opportunity ordinary organization organize other others parents participate passenger passion patience people perform permanent
personality persuade phenomenon phone photo physical physics planning playground pleasure pollution popular population possession possible practical practice predators
prefer preparation presence presentation pressure privilege probably problem problems product products profession professional professor program programming project projects
pronunciation psychology public pursue quality quantity question questionnaire quiet quite really receipt receive recently recipe recognize recommend recommendation
refrigerator relationship relevant religion remember repetition research responsibility responsible restaurant rhythm ridiculous safety salary satisfied satisfy schedule scholarship
science sciences scientific scientist scientists secretary self-confidence separate separately serious shopping similar sincerely situation skills smartphone social society
software solution specialist specific statement strategy strength stress strict student students studied studies studying subject success successful successfully
suddenly sufficient suggestion supermarket surprise teacher teachers technique technologies technology teenager television temperature temporary theory therefore though throughout
tomorrow tourism tourist toward traditional traffic transportation travel traveling treasure truly tutorial uncomfortable understand understanding understood unfortunately university
unnecessary until usually vacation valuable variety various vegetable vehicle vehicles vocabulary volunteer weather website wednesday weekend weird whether
writing yesterday yourself`.split(/\s+/);var Xo="go went gone,eat ate eaten,see saw seen,write wrote written,take took taken,give gave given,know knew known,speak spoke spoken,choose chose chosen,forget forgot forgotten,begin began begun,become became become,come came come,buy bought bought,bring brought brought,teach taught taught,think thought thought,tell told told,say said said,sell sold sold,send sent sent,meet met met,keep kept kept,lose lost lost,understand understood understood,wear wore worn,sing sang sung,swim swam swum,drink drank drunk,sit sat sat,grow grew grown,hear heard heard,make made made,get got got,have had had,pay paid paid,spend spent spent,learn learned learned".split(",").map(e=>e.split(" ")),Qb="explain contain depend require provide produce happen enjoy listen arrive visit finish decide receive believe discuss describe create include consist belong allow absorb convert exist occur reduce agree carry prepare improve continue follow ask wait want remember".split(" "),es="work look study play cook help need live walk talk clean wash travel stay watch love like use start move open call".split(" "),Yb=new Map(Xo.map(e=>[e[0],e[1]])),Zb=new Map(Xo.map(e=>[e[0],e[2]])),$t=new Map,oc=e=>e==="have"?"has":/(s|sh|ch|x|z|o)$/.test(e)?e+"es":/[^aeiou]y$/.test(e)?e.slice(0,-1)+"ies":e+"s",ts=e=>/^(sit|get|begin|forget|swim|cut|run|put|set)$/.test(e)?e+e.slice(-1)+"ing":/[^eoy]e$/.test(e)?e.slice(0,-1)+"ing":e+"ing",Ni=e=>Yb.get(e)||(/e$/.test(e)?e+"d":/[^aeiou]y$/.test(e)?e.slice(0,-1)+"ied":e+"ed"),dn=[...Xo.map(e=>e[0]),...Qb,...es];dn.forEach(e=>$t.set(oc(e),e));Xo.forEach(e=>{$t.has(e[1])||$t.set(e[1],e[0])});var Ee=e=>[...e].join("|"),Ei=dn.filter(e=>!es.includes(e)),Xb=/^(become|come)$/,ur="student teacher book friend boy girl car house dog cat school lesson phone computer picture table chair tree bird flower bag pen pencil doctor worker farmer apple banana egg question answer problem exam song word sentence movie film game room city village country".split(" "),Zo=e=>/[^aeiou]y$/.test(e)?e.slice(0,-1)+"ies":e+"s",sc=[...ur.map(Zo),"people","children"],ns="homework|information|advice|furniture|equipment|knowledge|luggage|traffic|money",Ti="brother|sister|mother|father|friend|teacher|son|daughter|uncle|aunt|cousin|grandmother|grandfather|boss|dog|cat",e0="teacher|student|doctor|nurse|engineer|farmer|lawyer|driver|programmer|developer|designer|scientist|accountant",t0=/(ss|us|is|ics|ous|'s)$|^(news|series|species|lens|gas|bias|atlas|canvas|means|works|times|headquarters|crossroads|always|perhaps|sometimes|besides|towards|whereas|does|has|was|years|months|weeks|days|hours|minutes|seconds|dollars|euros|miles|metres|meters|kilometres|kilometers|pounds|others|yes|address|summons|physics|savings|economics)$/,ic=e=>/s$/.test(e)&&!t0.test(e),fe="(?<=(?:^|[.!?]\\s|\\n)\\s*)",n0="(?=\\s*(?:[.,;!?]|$))",r0="(?=\\s+(?:in|at|on|for|with|to|a|an|the|my|his|her|our|their|every|very|hard|now|some|more|many|well|english|football)\\b(?!\\s+\\d))",ac="yesterday|last\\s+(?:night|week|month|year)",Me=(e,t)=>/^[A-Z]/.test(t)&&t!=="I"?e[0].toUpperCase()+e.slice(1):e,lc=[];function P(e,t,n,r){lc.push({k:e,x:new RegExp(t,"gid"),m:n,f:r})}var Ln="The verb doesn\u2019t match who or what it is about.";P("BePronoun",`(?:${fe}|\\b(?:because|but|so|that|when)\\s+)(I|we|you|they|he|she|it)\\s+(?<bad>is|are|was|am)\\b`,Ln,([,e,t])=>{e=e.toLowerCase(),t=t.toLowerCase();let n=e==="i"?"am":/^(he|she|it)$/.test(e)?"is":"are",r=n==="are"?"were":"was",o=t==="was"?r:n;return o!==t&&o});P("BePlural",`${fe}(?:the|these|those|my|our|your|his|her|their|many|several|some|all|most|few|both|all\\s+the)\\s+([a-z]+s)\\s+(?<bad>is|was|has)\\b`,Ln,([,e,t])=>ic(e)&&{is:"are",was:"were",has:"have"}[t.toLowerCase()]);P("BeSingular",`${fe}(?:the|this|that|my|our|your|his|her|their|a|an)\\s+(?:${ns}|${Ee(ur)}|${Ti})\\s+(?<bad>are|were|have)\\b`,Ln,([,e])=>({are:"is",were:"was",have:"has"})[e.toLowerCase()]);P("ThereIs","\\bthere\\s+(?<bad>is|was)\\s+(?:many(?!\\s+an?\\b)|several|few|two|three|four|five|six|seven|eight|nine|ten)\\s","More than one: use the plural.",([,e])=>e==="was"?"were":"are");P("ThisAre",`${fe}(?<bad>this)\\s+are\\b`,"\u201CThis\u201D is for one thing.",(e,t)=>Me("these",t));P("TheseIs",`${fe}(?:these|those)\\s+(?<bad>is|was)\\b`,"\u201CThese\u201D and \u201Cthose\u201D are for more than one.",([,e])=>e==="was"?"were":"are");P("ThisMany",`${fe}(?<bad>this|that)\\s+([a-z]+s)\\s+(?:are|were|have)\\b`,"\u201CThis\u201D and \u201Cthat\u201D are for one thing.",([,,e],t)=>ic(e)&&Me(/^this$/i.test(t)?"these":"those",t));P("ManyOne",`\\b(?:these|those|many|several|two|three|four|five|six|seven|eight|nine|ten)\\s+(?<bad>${Ee(ur)})(?=\\s+(?:is|are|was|were|has|have)\\b|\\s*(?:[.,;!?]|$))`,"More than one: use the plural.",(e,t)=>Zo(t));P("EachMany",`\\b(?:each|every)\\s+(?<bad>${Ee(ur.map(Zo))})\\b`,"\u201CEach\u201D and \u201Cevery\u201D go with one.",(e,t)=>ur.find(n=>Zo(n)===t.toLowerCase()));P("EveryoneAre",`${fe}(?:everyone|everybody|everything|someone|somebody|nobody|nothing|anyone)\\s+(?<bad>are|were|have)\\b`,Ln,([,e])=>({are:"is",were:"was",have:"has"})[e.toLowerCase()]);P("ManyMass",`\\b(?<bad>many)\\s+(?:${ns})\\b(?!\\s+[a-z]+s\\b)`,"This can\u2019t be counted, so it goes with \u201Cmuch\u201D.",(e,t)=>Me("much",t));P("MuchCount",`\\b(?<bad>much)\\s+(?:${Ee(sc)})\\b`,"These can be counted, so they go with \u201Cmany\u201D.",(e,t)=>Me("many",t));P("LessCount",`\\b(?<bad>less)\\s+(?:${Ee(sc)})\\b`,"These can be counted, so they go with \u201Cfewer\u201D.",(e,t)=>Me("fewer",t));P("ModalVerb",`\\b(?:I|you|he|she|it|we|they)\\s+(?:can|could|should|would|will|must|may|might|cannot|can['\u2019]t|won['\u2019]t|shouldn['\u2019]t|couldn['\u2019]t|wouldn['\u2019]t)\\s+(?<bad>${Ee($t.keys())})\\b`,"After a word like \u201Ccan\u201D or \u201Cwill\u201D the verb stays plain.",(e,t)=>t.toLowerCase()!=="needs"&&$t.get(t.toLowerCase()));P("DoVerb",`\\b(?:don['\u2019]?t|doesn['\u2019]?t|didn['\u2019]?t|do\\s+not|does\\s+not|did\\s+not)\\s+(?<bad>${Ee($t.keys())})\\b`,"After \u201Cdo\u201D, \u201Cdoes\u201D or \u201Cdid\u201D the verb stays plain.",(e,t)=>$t.get(t.toLowerCase()));P("ModalTo",`(?:\\b(?:I|you|he|she|we|they)\\s+(?<bad>(should|must)\\s+to)|${fe}(?:I|you|he|she|we|they)\\s+(?<bad2>(can|could|will|would|may|might)\\s+to))\\s+(?:be|do|${Ee(dn)})\\b`,"No \u201Cto\u201D here.",(e,t)=>t.replace(/\s+to$/i,""));var cc=`(?<bad>${Ee(Ei.filter(e=>!Xb.test(e)&&e!=="agree"))}|(?:${Ee(es.filter(e=>e!=="like"&&e!=="open"))})${r0})\\b`;P("BeVerb",`(?:(?:${fe}|\\b(?:and|but|because|so|now)\\s+)(?:I\\s+am|he\\s+is|she\\s+is|we\\s+are|they\\s+are|you\\s+are)|${fe}(?:my|his|her|our|their|your)\\s+(?:${Ti})\\s+is)\\s+${cc}`,"After \u201Cam\u201D, \u201Cis\u201D or \u201Care\u201D the verb ends in -ing.",(e,t)=>ts(t.toLowerCase()));P("BeenVerb",`\\b(?:have|has|had)\\s+been\\s+${cc}`,"After \u201Cbeen\u201D the verb ends in -ing.",(e,t)=>ts(t.toLowerCase()));P("NoBe",`${fe}(I|we|they|he|she|you)\\s+(?<bad>${Ee(dn.filter(e=>e!=="have").map(ts))})\\b`,"A word is missing before the verb.",([,e],t)=>(/^i$/i.test(e)?"am ":/^s?he$/i.test(e)?"is ":"are ")+t);P("HaveVerb","\\b(?:I|we|they|you|he|she)\\s+(?:have|has|had)\\s+(?<bad>go|eat|see|write|take|give|know|speak|choose|forget|begin|buy|bring|tell|send|meet|lose|understand|hear)\\b","After \u201Chave\u201D the verb changes.",(e,t)=>Zb.get(t.toLowerCase()));P("ToPast","\\b(?:want|wants|wanted|need|needs|needed|have|has|had|going|able|like|likes|try|tried|decided|hope)\\s+to\\s+(?<bad>went|ate|wrote|took|gave|knew|bought|brought|came|drank|forgot|met|said|sold|sang|swam|taught|told|understood)\\b","After \u201Cto\u201D the verb stays plain.",(e,t)=>$t.get(t.toLowerCase()));P("ForwardTo",`\\blook(?:s|ed|ing)?\\s+forward\\s+to\\s+(?<bad>${Ee(Ei.filter(e=>e!=="visit"))})\\b`,"After \u201Clook forward to\u201D the verb ends in -ing.",(e,t)=>ts(t.toLowerCase()));P("AskOrder",`${fe}(?:what|where|why|how|when)\\s+(?<bad>(you|he|she|they|we|it)\\s+(are|is|was|were|can|will|should))(?!(?:\\s+\\S+)*\\s+(?:is|are|was|were|do|does|did|can|will)\\b)(?:\\s+[\\w'\u2019]+){0,5}\\s*\\?`,"In a question the verb comes first.",(e,t)=>t.split(/\s+/).reverse().join(" "));P("AskVerb",`${fe}(?<bad>do|does|is|are|was|has)\\s+(I|you|we|they|he|she)\\b`,Ln,([,,e],t)=>{e=e.toLowerCase();let n=/^s?he$/.test(e),r={do:n&&"does",does:!n&&"do",is:!n&&e!=="i"&&"are",are:n&&"is",was:!n&&e!=="i"&&"were",has:!n&&"have"}[t.toLowerCase()];return r&&Me(r,t)});P("SaidMe","\\b(?<bad>said)\\s+(?:me|us|him)\\s+(?:that|the|a|to|about|what|he|she|you|I|we|they)\\b","You \u201Csay something\u201D, but you \u201Ctell someone\u201D.",()=>"told");P("ExplainMe","\\b(?<bad>explain(?:ed|s|ing)?)\\s+(?:me|him|us)\\b","You explain something \u201Cto\u201D someone.",(e,t)=>t+" to");P("PastTime",`${fe}(?:${ac}),?\\s+(?:I|we|he|she|they|you)\\s+(?<bad>${Ee(dn)})\\b`,"This was in the past.",(e,t)=>Ni(t.toLowerCase()));P("TimePast",`${fe}(?:I|we|they|he|she|you)\\s+(?<bad>goe?s?|eats?|buys?|meets?|visits?|plays?|watch(?:es)?|cooks?)(?:\\s+(?!(?:I|he|she|we|they|you|it|that|what|which|who|where|from|like|since|than|if)\\b)[\\w'\u2019]+){0,7}\\s+(?:${ac}|\\w+\\s+(?:days|weeks|months|years)\\s+ago)\\b`,"This was in the past.",(e,t)=>(t=t.toLowerCase(),Ni($t.get(t)||t)));P("SinceYear","\\b(?<bad>am|is|are)\\s+(?:living|working|studying|learning|teaching|waiting|playing|staying)\\b(?:\\s+[\\w'\u2019]+){0,4}\\s+since\\s+(?:(?:19|20)\\d\\d|yesterday|last)\\b","It started before and still goes on.",(e,t)=>/^is$/i.test(t)?"has been":"have been");P("YourWelcome",`${fe}(?<bad>your)\\s+(?:welcome|right|wrong|late)${n0}`,"Short for \u201Cyou are\u201D.",(e,t)=>Me("you're",t));P("ItsVery",`${fe}(?<bad>its)\\s+(?:very|not|so|too|really|going|been|because|important|possible|easy|hard\\s+to)\\b`,"Short for \u201Cit is\u201D.",(e,t)=>Me("it's",t));P("AmExciting","\\bI(?:\\s+am|['\u2019]m|\\s+was|\\s+feel|\\s+felt)\\s+(?:(?:very|so|really)\\s+)?(?<bad>exciting(?=\\s+(?:about|to|for)\\b)|interesting(?=\\s+in\\b))","This is how you feel, so it ends in -ed.",(e,t)=>t.toLowerCase().replace(/ing$/,"ed"));P("ManyVerbS",`${fe}(?:children|people)\\s+(?<bad>${Ee([...$t.keys()].filter(e=>/s$/.test(e)))}|is|was)\\b`,Ln,(e,t)=>({is:"are",was:"were"})[t.toLowerCase()]||$t.get(t.toLowerCase()));P("WhoseGoing",`${fe}(?<bad>whose)\\s+(?:going|coming)\\b`,"Short for \u201Cwho is\u201D.",(e,t)=>Me("who's",t));P("Loose","\\b(?:I|you|we|they|to|will|can|could|might|don['\u2019]t|didn['\u2019]t|not)\\s+(?<bad>loose)\\s+(?:my|your|his|her|our|their|the|it|weight|money|time)\\b","\u201CLoose\u201D means not tight.",()=>"lose");P("InThePassed","\\bin\\s+the\\s+(?<bad>passed)\\b","The time before now is \u201Cthe past\u201D.",()=>"past");P("Lets",`${fe}(?<bad>lets)\\s+(?:${Ee(dn)}|be|do|not)\\b`,"Short for \u201Clet us\u201D.",(e,t)=>Me("let's",t));P("BetweenI","\\bbetween\\s+(?:you|him|her|them|he|she)\\s+and\\s+(?<bad>I)\\b","After \u201Cbetween\u201D it is \u201Cme\u201D.",()=>"me");P("ListenTo","\\b(?<bad>listen(?:s|ed|ing)?)\\s+(?:music|me|him|them|us|songs|the\\s+(?:music|teacher|radio|song))\\b","You listen \u201Cto\u201D something.",(e,t)=>t+" to");P("AlthoughBut",`${fe}(?:although|even\\s+though)\\s[^.,;!?\\n]{5,80}(?<bad>,\\s*but)\\s`,"\u201CAlthough\u201D and \u201Cbut\u201D say the same thing: keep one.",()=>",");P("BecauseSo",`${fe}because\\s[^.,;!?\\n]{5,80}(?<bad>,\\s*so)\\s+(?:I|we|you|he|she|they|it)\\b`,"\u201CBecause\u201D and \u201Cso\u201D say the same thing: keep one.",()=>",");P("AJob",`${fe}(?:I\\s+am|he\\s+is|she\\s+is|I['\u2019]m|he['\u2019]s|she['\u2019]s)\\s+(?<bad>${e0})(?=\\s+(?:in|at|and|from)\\b|\\s*(?:[.,;!?]|$))`,"One of them: it needs \u201Ca\u201D or \u201Cthe\u201D.",(e,t)=>(/^[aeiou]/i.test(t)?"an ":"a ")+t);P("VerbS",`(?:${fe}(?:(?:the|this|a|an|my|his|her|our|their|each|every)\\s+(?:${Ee(ur)}|plant|cell|machine|program|system|company|animal|baby|man|woman|${Ti})|it)\\s+)(?<bad>${Ee(Ei)}|(?:${Ee(es)}|cook|need)(?=\\s+(?:a|an|the|my|his|her|water|rice|food|help|to|in|at|on|every|english|football)\\b))\\b`,Ln,(e,t)=>oc(t.toLowerCase()));P("HimWent",`${fe}(?<bad>him|her|them|us)\\s+(?:is|are|was|were|went|goes|has|can|will)\\b`,"Who does it: \u201Che\u201D, \u201Cshe\u201D, \u201Cthey\u201D or \u201Cwe\u201D.",(e,t)=>Me({him:"he",her:"she",them:"they",us:"we"}[t.toLowerCase()],t));P("MeAnd",`${fe}(?<bad>me\\s+and\\s+(him|her|you))\\s+(?!and\\b)[a-z]+`,"Who does it: \u201CI\u201D, not \u201Cme\u201D.",(e,t)=>Me({him:"he",her:"she",you:"you"}[t.split(/\s+/)[2].toLowerCase()],t)+" and I");var o0="in\\s+(?:my|our)\\s+(?:opinion|view)|for\\s+(?:example|instance)|in\\s+(?:conclusion|addition|fact|contrast|short|summary|other\\s+words|this\\s+case|general|simple\\s+words)|as\\s+a\\s+(?:result|consequence)|on\\s+the\\s+other\\s+hand|first\\s+of\\s+all|to\\s+sum\\s+up|after\\s+all|by\\s+contrast|at\\s+the\\s+same\\s+time|however|therefore|moreover|furthermore|nevertheless|consequently|unfortunately|fortunately|firstly|secondly|thirdly|lastly|finally|nowadays|second|third|these\\s+days",s0="(?:I|you|he|she|it|we|they|there|this|that|these|those|the|a|an|my|your|his|her|its|our|their|people|some|many|most|if|when|because|students|children)";P("OpeningComma",`${fe}(?<bad>(?:(?:so|and|but)\\s+)?(?:${o0}))\\s+(?=${s0}\\s)(?<!however\\s+(?=you\\b))(?!(?:that|this|these|those)\\s+(?:of|year|day|week|month)\\b)`,"A comma goes after this opening.",(e,t)=>t+",");P("ThusComma",`${fe}(?<bad>besides)\\s+(?=(?:I|you|he|she|it|we|they|there)\\s)`,"A comma goes after this opening.",(e,t)=>t+",");P("ForExample","(?<=[a-z],?\\s)(?<bad>(?:for\\s+(?:example|instance)))\\s+(?=(?:I|you|he|she|we|they|if|when)\\s)","A comma goes after this.",(e,t)=>t+",");P("ButComma","(?:\\w+\\s+){5,}(?<bad>[a-z]+\\s+but)\\s+(?:I|you|he|she|it|we|they|there|this)\\s+\\w","A comma goes before \u201Cbut\u201D when a new sentence part starts.",(e,t)=>/^(not|nothing|all|anything|last|never)\s/i.test(t)?null:t.replace(/\s+but$/i,", but"));P("TheSame","(?<!\\b(?:the|this|that|these|those|very|exact|one|much|my|and|or|all|not|of|same)\\s)\\b(?<bad>(?:is|are|was|were|at|in|on|has|have|do|does|did|use|used|get|make|makes|with|for|to)\\s+same)\\b(?!-)","\u201CSame\u201D needs \u201Cthe\u201D.",(e,t)=>t.replace(/\s+same$/i," the same"));var uc="(?:^|[.!?;:]\\s+|,\\s+(?:and|but|so|or)\\s+|\\b(?:because|but|that|when|while|since|where|until|after|before|says?|said|think|thinks|believe|believes|know|knows)\\s+)";P("ItAre",`(?<=${uc}(?:he|she|it)\\s+)(?<bad>are|were|have)\\b(?!\\s+(?:he|she|it|they|we|you|I)\\b)`,"It goes with one person or thing.",(e,t)=>({are:"is",were:"was",have:"has"})[t.toLowerCase()]);P("TheyWas",`(?<=${uc}(?:they|we|you)\\s+)(?<bad>is|was|has)\\b(?!\\s+(?:a\\s+word|spelled|written)\\b)`,"It goes with more than one.",(e,t)=>({is:"are",was:"were",has:"have"})[t.toLowerCase()]);P("MassVerb","(?<!\\b(?:of|and|or|if|with|between|in|on|for|from|to|by|about|wish|though)\\s)\\b(?:the|this|my|our|your|his|her|their)\\s+(?:water|information|news|food|money|weather|homework|knowledge|advice|equipment|furniture|traffic|air|rice|music|evidence)\\s+(?<bad>were|are|have)\\b","It is counted as one.",(e,t)=>({were:"was",are:"is",have:"has"})[t.toLowerCase()]);P("HaveA","\\b(?:have|has|had|get|gets|got|find|need|is|was|it's)\\s+(?<bad>(?:better|good|great|big|bigger|bad|huge|strong|happy|bright|new|different)\\s+(?:chance|idea|job|future|life|impact|effect|reason|opportunity|problem|teacher|student|way|example|place))(?=\\s*(?:[.,;!?]|$)|\\s+(?:to|of|for|in|on|that|because|and|than|if|when|with)\\b)","It needs \u201Ca\u201D.",(e,t)=>"a "+t);P("InTheWorld","\\b(?<bad>(?:in|around|over|across)\\s+world)(?=\\s*(?:[.,;!?]|$)|\\s+(?:and|but|because|that|who|which|is|are|was|we|I|they|today|now)\\b)","It needs \u201Cthe\u201D.",(e,t)=>t.replace(/\s+/," the "));P("OnTheInternet","\\b(?<bad>(?:on|in|from|through|use|using)\\s+internet)(?=\\s*(?:[.,;!?]|$)|\\s+(?:to|for|and|or|but|because|when|every|is|are|can|we|I|you|they|in|at|as)\\b)","It needs \u201Cthe\u201D.",(e,t)=>/I/.test(t.slice(3))?null:t.replace(/^in\b/i,n=>Me("on",n)).replace(/\s+/," the "));P("InThe","\\b(?<bad>in\\s+(?:morning|evening|afternoon|past|end|beginning|middle|USA|United\\s+States|UK|city|countryside))(?=\\s*[.,;!?]|\\s+(?:I|we|he|she|they|you|of|and|but)\\b|$)","It needs \u201Cthe\u201D.",(e,t)=>t.replace(/\s+/," the "));P("MostOf","\\b(?<bad>most\\s+of)\\s+(?:people|students|countries|children|teachers|companies|places|things|cases|women|men|parents)\\b","Without \u201Cof\u201D here.",(e,t)=>t.replace(/\s+of$/i,""));P("MostPeople","\\b(?<bad>(?:the\\s+most(?:\\s+of(?:\\s+the)?)?|almost))\\s+(?:people|students)\\b","Without \u201Cthe\u201D here.",(e,t)=>Me("most",t));P("AllThe","\\b(?<bad>in\\s+(?:the\\s+)?nowadays|in\\s+nowadays)\\b","It says \u201Cnow\u201D on its own.",(e,t)=>Me("nowadays",t));P("ALot","(?<!\\b(?:a|the|whole|that|this|our|their|his|her|my|quite|parking|each|every|one|job|large|big|by|draw|drew|cast)\\s)\\b(?<bad>lot\\s+of)\\b","It is \u201Ca lot of\u201D.",(e,t)=>(/^L/.test(t)?"A l":"a l")+t.slice(1));P("CanNot","\\b(?<bad>can\\s+not)\\b(?!\\s+only)","Usually written as one word.",(e,t)=>Me("cannot",t));P("Its","(?<=(?:^|[,.;]\\s|\\b(?:but|because|so|and|that|think|when|if|sure)\\s))(?<bad>its)\\s+(?:(?:not|too|really|been|also|a|an|the)\\b|(?:very\\s+|so\\s+)?(?:important|possible|easy|difficult|hard|better|time|clear|obvious|good|bad|nice|useful|interesting|expensive|fun)\\s*(?:[.,!?]|$|(?:to|that|for|when|if|because)\\b))","Short for \u201Cit is\u201D.",(e,t)=>Me("it's",t));P("WantBe","\\b(?<bad>(?:want|wants|hope|hopes|decide|decided)\\s+(?:be|become|go|buy|learn|have|get|make|see|do|know|study))\\b(?!\\s+(?:of|to)\\b)","\u201CTo\u201D is missing.",(e,t)=>t.replace(/\s+/," to "));P("Peoples","\\b(?<!(?:indigenous|native|all|the|of|different|these|two)\\s)(?<bad>peoples)\\b(?!['\u2019])","\u201CPeople\u201D is already more than one.",(e,t)=>Me("people",t));var i0=[["depend(?:s|ed|ing)?","of|in|to|from","on"],["dependent","of|to|from","on"],["interested","on|about|at|with","in"],["consist(?:s|ed|ing)?","from|on|by|with","of"],["(?:is|are|was|were)\\s+composed","by(?=\\s+(?:\\w+\\s+)?(?:parts|elements|cells|atoms|members|molecules|two|three|four|five|many|several|different|various)\\b)|from","of"],["capable","to|for|in","of"],["focus(?:es|ed|ing)?","in|at","on"],["concentrate[sd]?","at","on"],["participate[sd]?|participating","on|to","in"],["famous","of|by|about","for"],["responsible","of|about","for"],["different","of|with","from"],["similar","with|of|as|from","to"],["married","with","to"],["according","with|of|for","to"],["listen(?:s|ed|ing)?","at|for(?=\\s+(?:music|the|me|him|her|them))","to"],["belong(?:s|ed)?","for|of","to"],["deal|deals|dealing|dealt","about","with"],["satisfied","of|about|for","with"],["bored","about|from","with"],["afraid","from|about|with","of"],["(?<!-)aware","about|for|on","of"],["proud","about|for|with","of"],["full","with","of"],["tired","about|for","of"],["lack","in|for(?=\\s+(?:the|a)\\b)","of"],["impact","to","on"],["effect","to|for(?=\\s+(?:the|our|their|people)\\b)","on"],["influence","to","on"],["access","of","to"],["addicted","on|with|of|in","to"],["resulted|(?:will|can|may|could|would|might)\\s+result","to|on","in"],["prevent(?:s|ed)?\\s+(?:me|him|her|us|them|people|you)","to|of","from"],["pay(?:s|ing)?\\s+attention","on|at","to"],["take(?:s)?\\s+care","about|for","of"],["agree[sd]?","to(?=\\s+(?:you|him|her|them|this|the\\s+(?:statement|idea|opinion|author))\\b)","with"],["arrive[sd]?","to","at"],["good","in(?=\\s+(?:math|maths|english|sports|science|cooking|singing|drawing|speaking|writing)\\b)","at"],["at","weekend","the weekend"]];for(let[e,t,n]of i0)P("With"+e.replace(/\W.*/,""),`\\b(?:${e})\\s+(?<bad>${t})\\b${/^(result|success|effect|impact|influence|reason|solution|access|advantage|good|different|similar|full)/.test(e)?"(?=\\s+(?:the|a|an|my|your|his|her|its|our|their|this|that|these|those|people|students|children|english|math|maths|science|sports|cooking|singing|drawing|speaking|writing)\\b)":""}`,`The word that goes here is \u201C${n}\u201D.`,()=>n);function dc(e){let t=[];for(let{k:n,x:r,m:o,f:s}of lc)for(let i of e.matchAll(r)){let a=i.indices.groups,[l,c]=a.bad||a.bad2,u=s([...i],e.slice(l,c));u&&t.push({s:l,e:c,k:n,m:o,r:Array.isArray(u)?u:[u]})}return t}var fc=(e,t)=>!/^\s*(?:[=<>+*\/^)\]:-]|\d|(?:in|is|th|and\s+j|to|from)\b)|^,\s*[jk]\b/i.test(e)&&!/(?:[=<>+*\/^([-]|\b(?:index|element|item|row|column|step|each|every|for|where|let|variable|of|by|to))\s*$/i.test(t)||new RegExp(`^(['\u2019](m|ve|ll|d)\\b|\\s+(am|was|have|had|do|don['\u2019]?t|did|didn['\u2019]?t|can|can['\u2019]?t|could|will|won['\u2019]?t|would|should|must|may|might|also|just|really|never|always|still|already|hope|feel|felt|guess|${Ee(dn)}|${Ee(dn.map(Ni))})\\b)`,"i").test(e),pc=new Set("spacebar chanraksa studyhub khmer kampuchea phnom penh siem reap angkor wat battambang kampot kep sihanoukville kandal takeo pursat kratie sokha raksa rotana chey dara sophea sopheap srey sreymom sreyneang bopha chanthou chan chea kim heng hong sok sothea sovann sovannara vannak veasna vibol visal pisey pich piseth ratha rithy rithya samnang sambath seyha sina sinat sokun sokunthea sophal sothy sreypov thida thyda tola vanna virak kosal kunthea leakena makara malis mealea mony monika narith nary nimol panha phalla phearun ponleu channary chanda chenda davy borey bora arun akara oudom kesor".split(" ")),mc=new Set("kubectl nginx sqrt async await stdin stdout stderr printf scanf malloc mutex tuple tuples enum enums struct structs regex localhost webpack vite npm config configs params args init auth middleware dropout softmax sigmoid relu numpy pandas matplotlib tensorflow pytorch sklearn jupyter pyodide plaintext ciphertext hostname subnet subnets traceroute dataset datasets hyperparameter hyperparameters overfitting underfitting eigenvector eigenvectors eigenvalue eigenvalues isoelastic monopsony ribulose thylakoid thylakoids stroma photoautotroph photoautotrophs chemoautotroph oxygenic anoxygenic outgassing outgas penetrator penetrators jure facto".split(" "));var a0={one:{},two:{},three:{},four:{}},l0={one:{},two:{},three:{}},c0={},u0=[],Ur={methods:a0,model:l0,compute:c0,hooks:u0};var d0={compute:function(e,t){let{world:n}=this,r=n.compute;return typeof e=="string"&&Object.hasOwn(r,e)?r[e](this,t):Array.isArray(e)?e.forEach(o=>{Object.hasOwn(n.compute,o)?r[o](this,t):console.warn("no compute:",e)}):typeof e=="function"?e(this,t):console.warn("no compute:",e),this}},gc=d0;var qr=(e,t)=>(n,r)=>t(e.update([n]),r),f0=function(e){return this.fullPointer.forEach(qr(this,e)),this},p0=function(e,t){let n=qr(this,e),r=this.fullPointer.map((s,i)=>{let a=n(s,i);return a===void 0?this.none():a});if(r.length===0)return t||this.update([]);if(r[0]!==void 0&&(typeof r[0]=="string"||typeof r[0]=="object"&&(r[0]===null||!r[0].isView)))return r;let o=[];return r.forEach(s=>{o=o.concat(s.fullPointer)}),this.toView(o)},m0=function(e){return this.update(this.fullPointer.filter(qr(this,e)))},g0=function(e){let t=this.fullPointer.find(qr(this,e));return t===void 0?this.update([]):this.update([t])},h0=function(e){return this.fullPointer.some(qr(this,e))},_0=function(e=1){let t=this.fullPointer,n=Math.floor(Math.random()*t.length);return n+e>this.length&&(n=this.length-e,n=n<0?0:n),t=t.slice(n,n+e),this.update(t)},hc={forEach:f0,map:p0,filter:m0,find:g0,some:h0,random:_0};var dr=e=>e.pointer||e.docs.map((t,n)=>[n]),fr=function(e,t){return e.compute([...t,"freeze","lexicon"]),e.world.compute.preTagger&&e.compute("preTagger"),e.compute("unfreeze"),e};var kt={termList:function(){return this.methods.one.termList(this.docs)},terms:function(e){let t=this.match(".");return typeof e=="number"?t.eq(e):t},groups:function(e){if(e||e===0)return this.update(this._groups[e]||[]);let t={};return Object.keys(this._groups).forEach(n=>{t[n]=this.update(this._groups[n])}),t},eq:function(e){let t=dr(this);return t[e]?this.update([t[e]]):this.none()},first:function(e=1){return e>=1?this.slice(0,e):this.none()},last:function(e=1){return e>=1?this.slice(-e):this.none()},firstTerms:function(){return this.match("^.")},lastTerms:function(){return this.match(".$")},slice:function(e,t){return this.update(dr(this).slice(e,t))},all:function(){return this.update().toView()},fullSentences:function(){let e=this.fullPointer.map(t=>[t[0]]);return this.update(e).toView()},none:function(){return this.update([])},isDoc:function(e){if(!e||!e.isView)return!1;let t=this.fullPointer,n=e.fullPointer;return t.length!==n.length?!1:t.every((r,o)=>n[o]&&r[0]===n[o][0]&&r[1]===n[o][1]&&r[2]===n[o][2])},wordCount:function(){return this.docs.reduce((e,t)=>(e+=t.filter(n=>n.text!=="").length,e),0)},isFull:function(){let e=this.pointer;if(!e)return!0;if(e.length===0||e[0][0]!==0)return!1;let t=0,n=0;return this.document.forEach(r=>t+=r.length),this.docs.forEach(r=>n+=r.length),t===n},getNth:function(e){return typeof e=="number"?this.eq(e):typeof e=="string"?this.if(e):this}};kt.group=kt.groups;kt.fullSentence=kt.fullSentences;kt.sentence=kt.fullSentences;kt.lastTerm=kt.lastTerms;kt.firstTerm=kt.firstTerms;var _c=kt;var Oi={..._c,...gc,...hc};Oi.get=Oi.eq;var bc=Oi;var Kr=class e{constructor(t,n,r={}){[["document",t],["world",Ur],["_groups",r],["_cache",null]].forEach(s=>{Object.defineProperty(this,s[0],{value:s[1],writable:!0})}),this.ptrs=n}get docs(){let t=this.document;return this.ptrs&&(t=Ur.methods.one.getDoc(this.ptrs,this.document)),t}get pointer(){return this.ptrs}get methods(){return this.world.methods}get model(){return this.world.model}get hooks(){return this.world.hooks}get isView(){return!0}get found(){return this.docs.length>0}get length(){return this.docs.length}get fullPointer(){let{docs:t,ptrs:n,document:r}=this;return(n||t.map((s,i)=>[i])).map(s=>{let[i,a,l,c,u]=s;return a||=0,l||=(r[i]||[]).length,r[i]?.[a]&&(c||=r[i][a].id,r[i][l-1]&&(u||=r[i][l-1].id)),[i,a,l,c,u]})}update(t){let n=new e(this.document,t);if(this._cache&&t?.length>0){let r=[];t.forEach((o,s)=>{let[i,a,l]=o;o.length===1?r[s]=this._cache[i]:a===0&&this.document[i].length===l&&(r[s]=this._cache[i])}),r.length>0&&(n._cache=r)}return n.world=this.world,n}toView(t){return new e(this.document,t||this.pointer)}fromText(t){let{methods:n}=this,r=n.one.tokenize.fromString(t,this.world),o=new e(r);return o.world=this.world,fr(o,["normal"])}clone(){let t=this.document.slice(0);t=t.map(r=>r.map(o=>(o={...o},o.tags=new Set(o.tags),o)));let n=this.update(this.pointer);return n.document=t,n._cache=this._cache,n}};Object.assign(Kr.prototype,bc);Kr.prototype.viewType="View";var rs=Kr;var wc="14.22.1";var yc=function(e){return e&&typeof e=="object"&&!Array.isArray(e)},vc=e=>e==="__proto__"||e==="constructor"||e==="prototype";function $c(e,t){if(yc(t))for(let n in t)vc(n)||(yc(t[n])?(e[n]||(e[n]={}),$c(e[n],t[n])):Array.isArray(t[n])&&Array.isArray(e[n])?e[n]=e[n].concat(t[n]):e[n]=t[n]);return e}function b0(e,t){for(let n in t)vc(n)||(e[n]||={},Object.assign(e[n],t[n]));return e}var w0=[["pastTense","Past"],["presentTense","Present"],["gerund","Gerund"],["comparative","Comparative"],["superlative","Superlative"]],y0=function(e,t){let n=e.two.models||{};Object.keys(t).forEach(r=>{w0.forEach(([o,s])=>{let i=t[r][o];i&&(n["to"+s]&&(n["to"+s].ex[r]=i),n["from"+s]&&(n["from"+s].ex[i]=r))})})},kc=function(e,t,n,r){if(Array.isArray(e)){e.forEach(l=>kc(l,t,n,r));return}let{methods:o,model:s,compute:i,hooks:a}=t;e.methods&&b0(o,e.methods),e.model&&$c(s,e.model),e.irregulars&&y0(s,e.irregulars),e.compute&&Object.assign(i,e.compute),e.hooks&&(t.hooks=Array.from(new Set(a.concat(e.hooks)))),e.onReplace&&(o.one.onReplace=(o.one.onReplace||[]).concat(e.onReplace)),e.api&&e.api(n),e.lib&&Object.keys(e.lib).forEach(l=>r[l]=e.lib[l]),e.tags&&r.addTags(e.tags),e.words&&r.addWords(e.words),e.frozen&&r.addWords(e.frozen,!0),e.mutate&&e.mutate(t,r)},xc=kc;var Li={};Q_(Li,{b:()=>zi,blue:()=>Dt,cyan:()=>$0,dim:()=>Be,green:()=>rt,grey:()=>pr,i:()=>pn,magenta:()=>k0,red:()=>Xe,ul:()=>Di,yellow:()=>fn});var v0=typeof process<"u"&&Object.hasOwn(process.env||{},"NO_COLOR"),xt=e=>t=>v0?t:"\x1B["+e+"m"+t+"\x1B[0m",rt=xt(32),Xe=xt(31),Dt=xt(34),$0=xt(36),fn=xt(33),k0=xt(35),Be=xt(2),pn=xt(3),zi=xt(1),Di=xt(4),pr=xt(90);var x0=globalThis.process?.env??globalThis.env??{},Lt={tags:!!x0.DEBUG_TAGS},A0=e=>Lt.tags&&(!Lt.word||Lt.word===(e.normal||e.text||e.implicit||"").toLowerCase())?[...e.tags]:null,C0=(e,t,n="")=>{if(!t)return;let r=[...e.tags].filter(c=>!t.includes(c)),o=t.filter(c=>!e.tags.has(c));if(!r.length&&!o.length)return;let s=e.text||e.implicit||"",i=e.index?.join(":")||"?",a=Lt.prefix||"   ";if(Lt.rule!==n){let c=Lt.prefix?a.replace("\u2502  ","\u2502 "):"  ";console.log(`${c}${Be((n||"tag change")+":")}`),Lt.rule=n}let l=(c,u,f)=>{if(!c.length)return;let d=f(`'${s}'`),b=c.map(y=>f(`#${y}`)).join(" ");console.log(`${a}${f(u)} ${d} ${Be(i.padEnd(9))} ${b}`)};l(o,"\u2212",Xe),l(r,"+",rt)};Lt.before=A0;Lt.log=C0;var H=Lt;var j0=(e,t)=>{let n=e.methods.one,r=n.match,o=n.parseMatch,s=new WeakMap,i=t.word?.toLowerCase(),a=u=>!i||u.some(f=>(f.normal||f.text||f.implicit||"").toLowerCase()===i),l=function(...u){let f=o.apply(this,u);return s.set(f,String(u[0])),f},c=function(u,f,d){let b=r.call(this,u,f,d),y=f.match||s.get(f.regs)||"[parsed pattern]";if(t.pattern!==void 0&&y!==t.pattern||i&&!u.some(a))return b;let E=b.ptrs.map(([V,ne,nt])=>u[V].slice(ne,nt)).filter(a);if(i&&b.ptrs.length&&!E.length)return b;H.rule=void 0;let q=b.ptrs.length?rt("\u2713"):Xe("\u2717"),ge=E.map(V=>{let ne=V.map(nt=>nt.text||nt.implicit).join(" ");return`${rt("'"+ne+"'")} ${Be(V[0]?.index?.join(":")||"?")}`}).join(", "),Ze=y.length>80?y.slice(0,79)+"\u2026":y,p=ge?ge+"  ":" ---         ";return console.log(`${H.prefix||"   "}${q} ${p}${Be(pn(Ze))}`),b};return n.parseMatch=l,n.match=c,()=>{n.parseMatch===l&&(n.parseMatch=o),n.match===c&&(n.match=r)}},Ac=j0;var P0=e=>e.docs.map((t,n)=>{let r=t.map(i=>i.pre+i.text+i.post).join("").trim(),o=Be("'"+r+"'"),s=e.update([[n]]).out("spec");return o+pr(pn(s.slice(r.length)))}).join(`
`),S0=e=>(t,n)=>{let r=Math.max(8,...n.map(s=>s.length)),o=(s,i=!1)=>{P0(t).split(`
`).forEach((l,c,u)=>{if(i){let d=c===u.length-1?" \u2570\u2500":"\u2502 ";console.log(`  ${Be(d)} ${l}`);return}let f=(c===0?s:"").padEnd(r);console.log(`  ${Be(f)}  ${l}`)})};o("tokenize"),n.forEach(s=>{let i=e,a=H.prefix,l=H.rule;H.rule=void 0,i&&(console.log(`  ${Dt(zi(Di(s+":")))}`),H.prefix=Be("   \u2502  ")),t.compute(s),o(s,i),H.prefix=a,H.rule=l})},Cc=S0;var Mi,jc=function(e=!0,t={}){return Mi?.(),Mi=void 0,(e==="match"||e===!0)&&(Mi=Ac(this._world,t)),H.hooks=e==="hooks"||e===!0?Cc(e===!0):void 0,H.word=t.word?.toLowerCase(),H.contractions=e==="contractions"||e===!0,H.rule=void 0,H.tags=e==="tagger"||e===!0,H.spec=e==="spec"||e===!0,this};var N0=e=>Object.prototype.toString.call(e)==="[object Object]",ot=N0;var E0=function(e){return e.map(t=>t.terms.map(n=>(Array.isArray(n.tags)&&(n.tags=new Set(n.tags)),n)))},T0=function(e){return e.map(t=>t.map(n=>({text:n,normal:n,pre:"",post:" ",tags:new Set})))},O0=function(e,t,n){let{methods:r}=n,o=new t([]);if(o.world=n,typeof e=="number"&&(e=String(e)),!e)return o;if(typeof e=="string"){let s=r.one.tokenize.fromString(e,n);return new t(s)}if(ot(e)&&e.isView)return new t(e.document,e.ptrs);if(Array.isArray(e)){if(Array.isArray(e[0])){let i=T0(e);return new t(i)}let s=E0(e);return new t(s)}return o},Bi=O0;var Qr={...Ur},Pc=["alias","normal","machine","contractions"],st=function e(t,n){n&&e.addWords(n);let r=Bi(t,rs,Qr);return t&&(H.hooks?H.hooks(r,Qr.hooks):r.compute(Qr.hooks)),r};Object.defineProperty(st,"_world",{value:Qr,writable:!0});st.tokenize=function(e,t){let{compute:n}=this._world;t&&st.addWords(t);let r=Bi(e,rs,Qr);return H.hooks?H.hooks(r,n.contractions?Pc:[]):n.contractions&&r.compute(Pc),r};st.plugin=function(e){return xc(e,this._world,rs,this),this};st.extend=st.plugin;st.world=function(){return this._world};st.model=function(){return this._world.model};st.methods=function(){return this._world.methods};st.hooks=function(){return this._world.hooks};st.verbose=jc;st.version=wc;var Je=st;var z0=function(e){return e.map(n=>{let r=new Set;return n.forEach(o=>{o.normal!==""&&r.add(o.normal),o.switch&&r.add(`%${o.switch}%`),o.implicit&&r.add(o.implicit),o.machine&&r.add(o.machine),o.root&&r.add(o.root),o.alias&&o.alias.forEach(s=>r.add(s)),o.tags.forEach(s=>{r.add("#"+s)})}),r})},Sc=z0;var Nc={one:{cacheDoc:Sc}};var D0={cache:function(){return this._cache=this.methods.one.cacheDoc(this.document),this},uncache:function(){return this._cache=null,this}},L0=function(e){Object.assign(e.prototype,D0)},Ec=L0;var Tc={cache:function(e){e._cache=e.methods.one.cacheDoc(e.document)}};var Oc={api:Ec,compute:Tc,methods:Nc};var M0=(e,t)=>{for(let n=0;n<e.length;n+=1){let r=e[n];for(let o=0;o<r.length;o+=1)t(r[o],r,o,n)}},U=M0;var zc=e=>e.replace(/^ *(?!\p{Script=Georgian})\p{Ll}/u,t=>{let n=t.toUpperCase();return n.length===t.length?n:t}),Ii=function(e,t){return e.termList().forEach(n=>{n.text=t(n.text)}),e},Dc={toLowerCase:function(){return Ii(this,e=>e.toLowerCase())},toUpperCase:function(){return Ii(this,e=>e.toUpperCase())},toTitleCase:function(){return Ii(this,zc)},toCamelCase:function(){return U(this.docs,(e,t,n)=>{n!==0&&(e.text=zc(e.text)),n!==t.length-1&&(e.post="")}),this}};var os=e=>/^\p{Lu}[\p{Ll}'’]/u.test(e)||/^\p{Lu}$/u.test(e),Yr=e=>e.replace(/^\p{Ll}/u,t=>t.toUpperCase()),ss=e=>e.replace(/^\p{Lu}/u,t=>t.toLowerCase()),Lc=(e,t)=>e.length>1&&e===e.toUpperCase()&&e!==e.toLowerCase()?t.toUpperCase():/^\p{Lu}/u.test(e)?Yr(t):t;var B0=function(e){return e.tags.has("ProperNoun")||e.tags.has("Acronym")?!0:e.text.length===1||!os(e.text)},is=function(e,t,n){/^\p{Lu}/u.test(e.text)&&(t.text=Yr(t.text),n&&!B0(e)&&(e.text=ss(e.text)))},as=function(e,t){t.pre=e.pre+t.pre,e.pre=""},I0=e=>/^[-–]$/.test(e),F0=function(e,t){return/^['’]/.test(e[t].post)?!e.slice(0,t+1).some(n=>/['‘]/.test(n.pre)):!1},Zr=function(e,t,n){let{text:r,post:o}=e[t];if(t===e.length-1||!/^\.[\s,;:]/.test(o)||!/\p{L}/u.test(r))return"";let{isSentence:s}=n.methods.one.tokenize;return s(` ${r}.`,n.model.one.abbreviations||{})?"":"."},Mc=function(e,t,n,r){let o=e[t];if(!o.post||I0(o.post)||F0(e,t))return!1;let s=Zr(e,t,r),i=o.post.slice(s.length);return/[.?!…]/.test(n.post)&&(i=i.replace(/^[.?!…]+/,"")),n.post=n.post.trimEnd()+i,o.post=s+" ",!0};var Bc=(e,t,n)=>(n.forEach(r=>r.dirty=!0),e&&e.splice(t,0,...n),e),mr=function(e){let t=/ $/,n=/[-–—]/,r=e.at(-1);r&&!t.test(r.post)&&!n.test(r.post)&&(r.post+=" ")},Ic=function(e,t,n,r,o){let[s,i,a]=t;i===0||a===r[s].length?mr(n):(mr(n),mr([e[t[1]]])),o&&(as(e[i],n[0]),i===0&&is(e[i],n[0],!0)),Bc(e,i,n)},Fc=function(e,t,n,{document:r,world:o},s){let[i,,a]=t,l=(r[i]||[]).length,c=s&&e[a-1]&&Mc(e,a-1,n.at(-1),o);!c&&a<l?mr(n):c||(mr(e),r[i+1]&&(n.at(-1).post+=" ")),Bc(e,t[2],n),t[4]=n.at(-1).id};var Xr=0,Wc=e=>e.padStart(3,"0"),W0=function(e){let[t,n]=e.index||[0,0];Xr+=1,Xr=Xr>46655?0:Xr,t=t>46655?0:t,n=n>1294?0:n;let r=Wc(Xr.toString(36));r+=Wc(t.toString(36)),r+=n.toString(36).padStart(2,"0");let o=parseInt(Math.random()*36,10);return r+=o.toString(36),e.normal+"|"+r.toUpperCase()},ls=W0;var V0=function(e){e.has("@hasContraction")&&e.contractions&&e.grow("@hasContraction").contractions().expand()},eo=V0;var H0=function(e){return e=e.map(t=>(t.id=ls(t),t)),e},R0=function(e,t){let{methods:n}=t;return typeof e=="string"?n.one.tokenize.fromString(e,t)[0]:typeof e=="object"&&e.isView?e.clone().docs[0]||[]:Array.isArray(e)?Array.isArray(e[0])?e[0]:e:[]},Vc=function(e,t,n,r={}){let o=r.agree!==!1,{document:s,world:i}=t;t.uncache();let a=t.fullPointer,l=t.fullPointer;t.forEach((u,f)=>{let d=u.fullPointer[0],[b]=d,y=s[b],E=R0(e,i);E.length!==0&&(E=H0(E),n?(eo(t.update([d]).firstTerm()),Ic(y,d,E,s,o)):(eo(t.update([d]).lastTerm()),Fc(y,d,E,t,o)),s[b]?.[d[1]]&&(d[3]=s[b][d[1]].id),l[f]=d,d[2]+=E.length,a[f]=d)});let c=t.toView(a);return t.ptrs=l,fr(c,["id","index"])},Mn={insertAfter:function(e,t){return Vc(e,this,!1,t)},insertBefore:function(e,t){return Vc(e,this,!0,t)}};Mn.append=Mn.insertAfter;Mn.prepend=Mn.insertBefore;Mn.insert=Mn.insertAfter;var Hc=Mn;var cs=function(e,t){if(e[0]!==t[0])return!1;let[,n,r]=e,[,o,s]=t;return n<=o&&r>o||o<=n&&s>n},Fi=function(e){let t=e[0][1],n=e[0][2];return e.forEach(r=>{r[1]<t&&(t=r[1]),r[2]>n&&(n=r[2])}),[e[0][0],t,n]},Mt=function(e){let t={};return e.forEach(n=>{t[n[0]]||=[],t[n[0]].push(n)}),t},Rc=function(e){let t={};for(let n=0;n<e.length;n+=1)t[e[n].join(",")]=e[n];return Object.values(t)},us=(e,t,n)=>typeof e=="string"||Array.isArray(e)?t.match(e,n):e||t.none();var J0=function(e,t){let n=e.concat(t),r=Mt(n),o=new Map,s=[];return Object.values(r).forEach(i=>{if(i.length>1){let a=i.slice().sort((c,u)=>c[1]-u[1]||u[2]-c[2]),l=null;a.forEach(c=>{!l||!cs(l.range,c)?l={range:Fi([c])}:l.range=Fi([l.range,c]),o.set(c,l)})}}),n.forEach(i=>{let[a]=i;if(r[a].length===1){s.push(i);return}s.push(o.get(i).range)}),s=Rc(s),s},Bn=J0;var G0=/\$[0-9a-z]+/g,Wi={},U0=function(e,t){return e.map(([n,r,o])=>[n,r,Math.min(o,(t[n]||[]).length)]).filter(([,n,r])=>n<r)},Jc=function(e,t,n){let r=[];return e.forEach((o,s)=>{let i=o.replaceWith(t(o,s),n);r.push(...i.fullPointer)}),e.ptrs&&(e.ptrs=r),e},q0=function(e,t,[n,r,o]){let s=t._groups;return e.replace(G0,i=>{let a=i.replace(/\$/,""),c=(Object.hasOwn(s,a)?s[a]:[]).find(u=>u[0]===n&&u[1]>=r&&u[2]<=o);return c?t.update([c]).text({keepEndPunct:!1}):i})},K0=function(e,{document:t,world:n}){let r=e.at(-1),[o,s]=r.index||[],i=t[o]?.[s]===r?Zr(t[o],s,n):"";return{pre:e[0].pre,post:r.post.slice(i.length),isTitleCase:os(e[0].text),text:e[0].text,isPossessive:r.tags.has("Possessive"),tags:e.map(a=>Array.from(a.tags))}},Q0=function(e,t,n){let r=e.at(-1);if(n.possessives&&t.isPossessive&&!r.tags.has("Possessive")&&(r.text+="'s",r.normal+="'s",r.tags.add("Possessive")),t.pre){let o=e[0].pre.endsWith("-")&&!t.pre.endsWith("-");e[0].pre=t.pre+(o?"-":"")}if(t.post){let o=r.post.trim();(!o||o===t.post.trim())&&(r.post=t.post)}};Wi.replaceWith=function(e,t={}){t===!0&&(t={tags:!0,case:!0,possessives:!0});let n=this;if(this.uncache(),!n.found)return n;let r=n.fullPointer,o=Bn(U0(r,n.document),[]);if(o.length<r.length&&(n.ptrs=o),typeof e=="function")return Jc(n,e,t);if(typeof e=="string"&&e.includes("$")&&Object.keys(n._groups).length>0){let u=n.fullPointer.map(f=>q0(e,n,f));return Jc(n,(f,d)=>u[d],t)}let s=n.docs.map(u=>K0(u,n)),i=this.world.methods.one.onReplace&&this.fullPointer.map(([u,f,d])=>({sentence:this.document[u],before:new Set(this.document[u]),oldTerms:this.document[u].slice(f,d)})),a=this.update(this.fullPointer);typeof e=="string"&&(e=this.fromText(e).compute("id"));let l=t.agree!==!1;n.insertAfter(e,{agree:l}),i&&i.forEach(u=>{let f=u.sentence.indexOf(u.oldTerms.at(-1))+1;u.newTerms=[];for(let d=f;d<u.sentence.length&&!u.before.has(u.sentence[d]);d+=1)u.newTerms.push(u.sentence[d])}),a.has("@hasContraction")&&n.contractions&&n.grow("@hasContraction+").contractions().expand(),n.delete(a,{agree:l,start:t.case!==!1,end:!1}),l&&n.docs.forEach((u,f)=>Q0(u,s[f],t));let c=fr(n.toView(),["index"]);return t.tags&&c.forEach((u,f)=>{u.terms().forEach((d,b)=>d.tagSafe(s[f].tags[b]))}),t.case&&c.docs.forEach((u,f)=>{let d=s[f].isTitleCase?Yr:ss;u[0].text=Lc(s[f].text,d(u[0].text))}),c.world.methods.one.onReplace&&i.forEach(({oldTerms:u,newTerms:f})=>{c.world.methods.one.onReplace.forEach(d=>d({oldTerms:u,newTerms:f,document:c.document}))}),c};Wi.replace=function(e,t,n){if(e&&t===void 0)return this.replaceWith(e,n);let r=this.match(e);return r.found?(this.soften(),r.replaceWith(t,n)):this};var Gc=Wi;var Uc=(e,t,n)=>{let r=0;for(;r<e.length;){if(!t.includes(e[r])){r++;continue}let o=r;for(;r<e.length&&t.includes(e[r]);)r++;if(r<e.length&&n.includes(e[r]))return e.slice(0,o)+e.slice(r)}return e},Y0=function(e,t){let n=e.length-1,r=e[n],o=e[n-t];o&&r&&(o.post+=r.post,o.post=Uc(o.post," ",'.?!,;:"\u201D)]'),o.post=Uc(o.post,",;:",".?!"))},Vi={"(":")","[":"]",'"':'"',"\u201C":"\u201D","\u2018":"\u2019"},Z0=function(e,t,n){let r=e[t],o=e[n-1];Object.keys(Vi).forEach(s=>{r.pre.includes(s)&&o.post.includes(Vi[s])&&(r.pre=r.pre.replace(s,""),o.post=o.post.replace(Vi[s],""))})},X0=function(e,t,n,r){let o=e[t-1],s=e[n-1].post.slice(Zr(e,n-1,r).length);o&&/\S/.test(s)&&!/\S/.test(o.post)&&(o.post=s)},ew=function(e,t,n){let r=e[n];r&&(as(e[t],r),t===0&&is(e[t],r))},tw=function(e,t,n={},r){t.forEach(o=>{let[s,i,a]=o,l=a-i;e[s]&&(n.agree!==!1&&(Z0(e[s],i,a),a===e[s].length&&a>1?Y0(e[s],l):n.end!==!1&&X0(e[s],i,a,r),n.start!==!1&&ew(e[s],i,a)),e[s].splice(i,l))});for(let o=e.length-1;o>=0;o-=1)if(e[o].length===0&&(e.splice(o,1),o===e.length&&e[o-1])){let i=e[o-1].at(-1);i&&(i.post=i.post.trimEnd())}return e},qc=tw;var nw=function(e,t){return Object.keys(e).map(Number).filter(n=>{let r=e[n].reduce((o,s)=>o+s[2]-s[1],0);return t[n]&&r>=t[n].length})},Kc=function(e,t){return e.reduce((n,r)=>n+Math.max(0,Math.min(t,r[2])-r[1]),0)},rw=function(e,t,n){return e=e.map(r=>{let[o,s,i]=r,a=t[o]||[];return r[1]-=Kc(a,s),r[2]-=Kc(a,i),r[0]-=n.filter(l=>l<o).length,r[3]=null,r[4]=null,r}),e.filter(r=>r[2]-r[1]>0)},Hi={remove:function(e,t){let{indexN:n}=this.methods.one.pointer;e&&Object.hasOwn(e,"agree")&&(t=e,e=void 0),this.uncache();let r=this.all(),o=this;e&&(r=this,o=this.match(e));let s=!r.ptrs;eo(o);let i=r.fullPointer,a=Bn(o.fullPointer,[]).sort((d,b)=>b[1]-d[1]),l=n(a),c=nw(l,this.document),u=qc(this.document,a,t,this.world);return i=rw(i,l,c),r.ptrs=i,r.document=u,r.compute("index"),s&&(r.ptrs=void 0),e?r.toView(i):(this.ptrs=[],r.none())}};Hi.delete=Hi.remove;var Qc=Hi;var Yc=function(e,t,n,r){return e.docs.forEach(o=>{let s=t==="pre"?o[0]:o.at(-1);r===!0?s[t]+=n:s[t]=n}),e},Zc=function(e,t,n){return e.docs.forEach(r=>{r[0].pre=t+r[0].pre;let o=r.at(-1);o.post=n+o.post}),e},to={pre:function(e,t){return e===void 0?this.found?this.docs[0][0].pre:"":Yc(this,"pre",e,t)},post:function(e,t){return e===void 0?this.found?this.docs.at(-1).at(-1).post:"":Yc(this,"post",e,t)},trim:function(){if(!this.found)return this;let e=this.docs,t=e[0][0];t.pre=t.pre.trimStart();let r=e.at(-1).at(-1);return r.post=r.post.trimEnd(),this},hyphenate:function(){return U(this.docs,(e,t,n)=>{n!==0&&(e.pre=""),t[n+1]&&(e.post="-")}),this},dehyphenate:function(){let e=/[-–—]/;return U(this.docs,t=>{e.test(t.post)&&(t.post=" ")}),this},toQuotations:function(e,t){return Zc(this,e||'"',t||'"')},toParentheses:function(e,t){return Zc(this,e||"(",t||")")}};to.deHyphenate=to.dehyphenate;to.toQuotation=to.toQuotations;var Xc=to;var ow=(e,t)=>e.normal<t.normal?-1:e.normal>t.normal?1:0,sw=(e,t)=>t.normal.trim().length-e.normal.trim().length,iw=(e,t)=>t.words-e.words,aw=(e,t)=>e.pointer[0]-t.pointer[0]||e.pointer[1]-t.pointer[1]||e.pointer[2]-t.pointer[2],lw=function(e){let t=Object.create(null);return e.forEach(n=>{t[n.normal]??=0,t[n.normal]+=1}),e.sort((n,r)=>t[r.normal]-t[n.normal]),e},ds={alpha:ow,length:sw,wordCount:iw,sequential:aw,byFreq:lw};var cw=new Set(["index","sequence","seq","sequential","chron","chronological"]),uw=new Set(["freq","frequency","topk","repeats"]),dw=new Set(["alpha","alphabetical"]),fw=function(e,t){let n=e.fullPointer;return n=n.sort((r,o)=>(r=e.update([r]),o=e.update([o]),t(r,o))),e.ptrs=n,e},pw=function(e){let{docs:t}=this;if(this.uncache(),typeof e=="function")return fw(this,e);e||="alpha";let n=dr(this),r=t.map((o,s)=>({index:s,words:o.length,normal:o.map(i=>i.machine||i.normal||"").join(" "),pointer:n[s]}));return cw.has(e)&&(e="sequential"),dw.has(e)&&(e="alpha"),uw.has(e)?(r=ds.byFreq(r),this.update(r.map(o=>o.pointer))):typeof ds[e]=="function"?(r=r.sort(ds[e]),this.update(r.map(o=>o.pointer))):this},mw=function(){let e=[].concat(dr(this)).reverse();return this._cache&&(this._cache=this._cache.reverse()),this.update(e)},gw=function(){let e=new Set;return this.filter(n=>{let r=n.text("machine");return e.has(r)?!1:(e.add(r),!0)})},eu={unique:gw,reverse:mw,sort:pw};var tu=function(e,t){if(e.length>0){let r=e.at(-1).at(-1);/ /.test(r.post)||(r.post+=" ")}return e=e.concat(t),e},hw=function(e,t){if(e.document===t.document){let r=e.fullPointer.concat(t.fullPointer);return e.toView(r).compute("index")}return t.fullPointer.forEach(r=>{r[0]+=e.document.length}),e.document=tu(e.document,t.docs),e.all()},nu={concat:function(e){if(typeof e=="string"){let t=this.fromText(e);if(!this.found||!this.ptrs){let n=(this.document.at(-1)||[]).at(-1),r=(t.document[0]||[])[0],o=n&&n.pre+n.text+n.post,s=r&&r.pre+r.text;n&&r&&!/\s$/.test(o)&&!/^\s/.test(s)&&(n.post+=" "),this.document=this.document.concat(t.document)}else{let n=Math.max(...this.fullPointer.map(r=>r[0]))+1;if(t.document.length>0){let o=this.document[n-1].at(-1);if(/\s/.test(o.post)||(o.post+=" "),n<this.document.length){let i=t.document.at(-1).at(-1);/\s/.test(i.post)||(i.post+=" ")}}this.document.splice(n,0,...t.document)}return this.all().compute("index")}if(typeof e=="object"&&e.isView)return hw(this,e);if(Array.isArray(e)){let t=tu(this.document,e);return this.document=t,this.all()}return this}};var _w=function(){return this.ptrs=this.fullPointer,this},bw=function(){let e=this.ptrs;return!e||e.length===0?this:(e=e.map(t=>t.slice(0,3)),this.ptrs=e,this)},ru={harden:_w,soften:bw};var ww={...Dc,...Hc,...Gc,...Qc,...Xc,...eu,...nu,...ru},yw=function(e){Object.assign(e.prototype,ww)},ou=yw;var vw={id:function(e){U(e.docs,t=>{t.id||=ls(t)})}},su=vw;var iu={api:ou,compute:su};var fs=(e,t)=>e.trim().split(`
`).map(n=>{let[r,o]=n.trim().split(":");return{[t]:r,out:o.split(" ")}}),au=[...fs(`
@:at
arent:are not
alot:a lot
brb:be right back
cannot:can not
dun:do not
can't:can not
shan't:shall not
won't:will not
that's:that is
what's:what is
let's:let us
dunno:do not know
gonna:going to
gotta:have got to
gimme:give me
outta:out of
tryna:trying to
gtg:got to go
im:i am
imma:I will
imo:in my opinion
irl:in real life
ive:i have
rn:right now
tbh:to be honest
wanna:want to
c'mere:come here
c'mon:come on
shoulda:should have
coulda:could have
woulda:would have
musta:must have
tis:it is
twas:it was
y'know:you know
ne'er:never
o'er:over
  `,"word"),...fs(`
ll:will
ve:have
re:are
m:am
  `,"after"),...fs(`
c:ce
m:me
n:ne
qu:que
s:se
t:tu
  `,"before"),...fs(`
shouldnt:should not
couldnt:could not
wouldnt:would not
hasnt:has not
wasnt:was not
isnt:is not
cant:can not
dont:do not
wont:will not
howd:how did
whatd:what did
whend:when did
whered:where did
  `,"word")];var Ae=e=>e.trim().split(`
`).map(t=>t.trim()),Bt=e=>Object.fromEntries(e.map(t=>[t,!0]));var lu=Bt(Ae(`
st
nd
rd
th
am
pm
max
\xB0
s
e
er
\xE8re
\xE8me
`));var cu={one:{contractions:au,numberSuffixes:lu}};var $w=(e,t)=>{if(!H.contractions||H.word&&H.word!==(e.normal||e.text).toLowerCase())return;H.rule=void 0;let n=t?"["+t.map(r=>fn(`'${r}'`)).join(", ")+"]":"possessive (kept)";console.log(`${H.prefix||"   "}${fn(JSON.stringify(e.text))} \u2192  ${n}`)},In=$w;var kw=function(e,t,n){let[r,o]=t;!n||n.length===0||(n=n.map((s,i)=>(s.implicit=s.text,s.machine=s.text,s.pre="",s.post="",s.text="",s.normal="",s.index=[r,o+i],s)),n[0]&&(n[0].pre=e[r][o].pre,n[n.length-1].post=e[r][o].post,n[0].text=e[r][o].text,n[0].normal=e[r][o].normal),e[r].splice(o,1,...n))},uu=kw;var xw=/'/,Aw=new Set(["what","how","when","where","why"]),Cw=new Set(["be","go","start","think","need"]),jw=new Set(["been","gone"]),Pw=function(e,t){let n=e[t].normal.split(xw)[0];if(Aw.has(n))return[n,"did"];if(e[t+1]){if(jw.has(e[t+1].normal))return[n,"had"];if(Cw.has(e[t+1].normal))return[n,"would"]}return null},du=Pw;var Sw=function(e,t){return e[t].normal==="ain't"||e[t].normal==="aint"?null:[e[t].normal.replace(/n't/,""),"not"]},fu=Sw;var Nw=/^(.+)'(t|d|ll)'ve$/,Ew=function(e,t){let n=e[t].normal.match(Nw);if(n===null)return null;let r=n[1];return n[2]==="d"?[r,"would","have"]:n[2]==="ll"?[r,"will","have"]:r==="can"?["can","not","have"]:r==="won"?["will","not","have"]:[r.replace(/n$/,""),"not","have"]},pu=Ew;var Tw=/'/,Ow=/(e|é|aison|sion|tion)$/,zw=/(age|isme|acle|ege|oire)$/,Dw=new Set(["homme","arbre","espace","exemple","ordre","ange","etre","ete","empire","oncle","angle","article","orchestre","insecte","episode"]),Lw=/(eau|tion|sion)$/,Ri=(e,t)=>e[t].normal.split(Tw)[1],Mw=(e,t)=>{let n=Ri(e,t);return n&&(n.endsWith("e")&&!Dw.has(n)||Lw.test(n))?["la",n]:["le",n]},Bw=(e,t)=>{let n=Ri(e,t);return n&&Ow.test(n)&&!zw.test(n)?["du",n]:n&&n.endsWith("s")?["des",n]:["de",n]},Iw=(e,t)=>["je",Ri(e,t)],ps={preJ:Iw,preL:Mw,preD:Bw};var Fw=/^([0-9.]{1,4}[a-z]{0,2}) ?[-–—] ?([0-9]{1,4}[a-z]{0,2})$/i,Ww=/^([0-9]{1,2}(:[0-9][0-9])?(am|pm)?) ?[-–—] ?([0-9]{1,2}(:[0-9][0-9])?(am|pm)?)$/i,Vw=/^[0-9]{3}-[0-9]{4}$/,Hw=function(e,t){let n=e[t],r=n.text.match(Fw);return r!==null?n.tags.has("PhoneNumber")||Vw.test(n.text)?null:[r[1],"to",r[2]]:(r=n.text.match(Ww),r!==null?[r[1],"to",r[4]]:null)},mu=Hw;var Rw=/^([+-]?[0-9][.,0-9]*)([a-z°²³µ/]+)$/,Jw=function(e,t,n){let r=n.model.one.numberSuffixes||{},s=e[t].text.match(Rw);if(s!==null){let i=s[2].toLowerCase().trim();return Object.hasOwn(r,i)?null:[s[1],i]}return null},gu=Jw;var hu=/'/,Gw=/^[0-9][^-–—]*[-–—].*?[0-9]/,Uw=function(e){e.forEach((t,n)=>{t.index&&(t.index[1]=n)})},_u={t:fu,d:du},bu={j:ps.preJ,l:ps.preL,d:ps.preD},qw=function(e,t,n,r){for(let o=0;o<e.length;o+=1){let s=e[o];if(s.word===t.normal)return s.out;if(r!==null&&r===s.after)return[n].concat(s.out);if(n!==null&&n===s.before&&r&&r.length>2)return s.out.concat(r)}return null},Ji=function(e,t,n,r,o){In(n[r][o],e);let s=t.fromText(e.join(" "));return s.compute(["id","alias"]),e=s.docs[0],uu(n,[r,o],e),e},Kw=function(e,t){for(let n=t+1;n<5&&e[n];n+=1)if(e[n].normal==="been")return["there","has"];return["there","is"]},Qw=e=>{let{world:t,document:n}=e,{model:r,methods:o}=t,s=r.one.contractions||[];n.forEach((i,a)=>{let l=i.length;for(let c=i.length-1;c>=0;c-=1){if(i[c].implicit)continue;let u=null,f=null;if(hu.test(i[c].normal)){let b=i[c].normal.split(hu);u=b[0],f=b[1]}let d=pu(i,c)||qw(s,i[c],u,f);if(!d&&Object.hasOwn(_u,f)&&(d=_u[f](i,c,t)),!d&&Object.hasOwn(bu,u)&&(d=bu[u](i,c)),u==="there"&&f==="s"&&(d=Kw(i,c)),d){Ji(d,e,n,a,c);continue}if(Gw.test(i[c].normal)){d=mu(i,c),d&&(d=Ji(d,e,n,a,c),o.one.setTag(d,"NumberRange",t),d[2]&&d[2].tags.has("Time")&&o.one.setTag([d[0]],"Time",t,null,"time-range"));continue}d=gu(i,c,t),d&&(d=Ji(d,e,n,a,c),o.one.setTag([d[1]],"Unit",t,null,"contraction-unit"))}i.length!==l&&Uw(i)})},wu=Qw;var yu={contractions:wu};var Yw={model:cu,compute:yu,hooks:["contractions"]},vu=Yw;var $u=function(e){let t=e.world,{model:n,methods:r}=e.world,o=r.one.setTag,{frozenLex:s}=n.one,i=n.one._multiCache||{};U(e.docs,(a,l,c)=>{let u=a.machine||a.normal;if(i[u]!==void 0&&l[c+1]){let f=c+i[u]-1;for(let d=f;d>c;d-=1){let b=l.slice(c,d+1),y=b.map(E=>E.machine||E.normal).join(" ");Object.hasOwn(s,y)&&(o(b,s[y],t,!1,"1-frozen-multi-lexicon"),b.forEach(E=>E.frozen=!0))}}s[u]!==void 0&&Object.hasOwn(s,u)&&(o([a],s[u],t,!1,"1-freeze-lexicon"),a.frozen=!0)})},Zw=function(e){return U(e.docs,t=>{delete t.frozen}),e},ku={frozen:$u,freeze:$u,unfreeze:Zw};var xu={compute:ku,mutate:e=>{let t=e.methods.one;t.termMethods.isFrozen=n=>n.frozen===!0,t.debug.freeze=n=>t.debug.tags(n),t.debug.frozen=t.debug.freeze},api:function(e){e.prototype.freeze=function(){return U(this.docs,t=>{t.frozen=!0}),this},e.prototype.unfreeze=function(){return this.compute("unfreeze"),this},e.prototype.isFrozen=function(){return this.match("@isFrozen+")}},hooks:["freeze"]};var Xw=function(e,t,n){let{model:r,methods:o}=n,s=o.one.setTag,i=r.one._multiCache||{},{lexicon:a}=r.one||{},l=e[t],c=l.machine||l.normal;if(i[c]!==void 0&&e[t+1]){let u=t+i[c]-1;for(let f=u;f>t;f-=1){let d=e.slice(t,f+1);if(d.length<=1)return!1;let b=d.map(y=>y.machine||y.normal).join(" ");if(Object.hasOwn(a,b)){let y=a[b];if(y&&y.includes("PhrasalVerb")&&d[d.length-1].post==="-")continue;return s(d,y,n,!1,"1-multi-lexicon"),y&&y.length===2&&(y[0]==="PhrasalVerb"||y[1]==="PhrasalVerb")&&s([d[1]],"Particle",n,!1,"1-phrasal-particle"),!0}}return!1}return null},Au=Xw;var Cu=/^(under|over|mis|re|un|dis|semi|pre|post)-?/,ey=new Set(["Verb","Infinitive","PastTense","Gerund","PresentTense","Adjective","Participle"]),ty=function(e,t,n){let{model:r,methods:o}=n,s=o.one.setTag,{lexicon:i}=r.one,a=e[t],l=a.machine||a.normal;if(i[l]!==void 0&&Object.hasOwn(i,l))return s([a],i[l],n,!1,"1-lexicon"),!0;if(a.machine&&Object.hasOwn(i,a.normal))return s([a],i[a.normal],n,!1,"1-lexicon-normal"),!0;if(a.alias){let c=a.alias.find(u=>Object.hasOwn(i,u));if(c)return s([a],i[c],n,!1,"1-lexicon-alias"),!0}if(Cu.test(l)){let c=l.replace(Cu,"");if(Object.hasOwn(i,c)&&c.length>3&&ey.has(i[c]))return s([a],i[c],n,!1,"1-lexicon-prefix"),!0}return null},ju=ty;var ny=function(e){let t=e.world;U(e.docs,(n,r,o)=>{if(n.tags.size===0){let s=null;s||=Au(r,o,t),s||=ju(r,o,t)}})},Pu={lexicon:ny};var ry=function(e){let t={},n={};return Object.keys(e).forEach(r=>{let o=e[r];r=r.toLowerCase().trim(),r=r.replace(/'s\b/,"");let s=r.split(/ /);s.length>1&&(n[s[0]]===void 0||s.length>n[s[0]])&&(n[s[0]]=s.length),t[r]||=o}),delete t[""],delete t[null],delete t[" "],{lex:t,_multi:n}},Su=ry;var Nu={one:{expandLexicon:Su}};var oy=function(e,t=!1){let n=this.world(),{methods:r,model:o}=n;if(!e)return;if(Object.entries(e).forEach(([a,l])=>{typeof l=="string"&&l.startsWith("#")&&(e[a]=l.replace(/^#/,""))}),t===!0){let{lex:a,_multi:l}=r.one.expandLexicon(e,n);Object.assign(o.one._multiCache,l),Object.assign(o.one.frozenLex,a);return}if(r.two.expandLexicon){let{lex:a,_multi:l}=r.two.expandLexicon(e,n);Object.assign(o.one.lexicon,a),Object.assign(o.one._multiCache,l)}let{lex:s,_multi:i}=r.one.expandLexicon(e,n);Object.assign(o.one.lexicon,s),Object.assign(o.one._multiCache,i)},Eu={addWords:oy};var sy={one:{lexicon:{},_multiCache:{},frozenLex:{}}},Tu={model:sy,methods:Nu,compute:Pu,lib:Eu,hooks:["lexicon"]};var iy=function(e,t){let{methods:n,model:r}=t;return n.one.tokenize.splitTerms(e,r).map(s=>n.one.tokenize.splitWhitespace(s,r)).map(s=>s.text.toLowerCase())},ay=function(e,t){let n=[{}],r=[null],o=[0],s=[],i=0;e.forEach(function(a){let l=0,c=iy(a,t);for(let u=0;u<c.length;u++){let f=c[u];n[l]&&Object.hasOwn(n[l],f)?l=n[l][f]:(i++,n[l][f]=i,n[i]={},l=i,r[i]=null)}r[l]=[c.length]});for(let a in n[0])i=n[0][a],o[i]=0,s.push(i);for(;s.length>0;){let a=s.shift(),l=Object.keys(n[a]);for(let c=0;c<l.length;c+=1){let u=l[c],f=n[a][u];for(s.push(f),i=o[a];i>0&&!Object.hasOwn(n[i],u);)i=o[i];if(Object.hasOwn(n,i)){let d=n[i][u];o[f]=d,r[d]&&(r[f]||=[],r[f]=r[f].concat(r[d]))}else o[f]=0}}return{goNext:n,endAs:r,failTo:o}},ms=ay;var ly=function(e,t,n){let r=0,o=[];for(let s=0;s<e.length;s++){let i=e[s][n.form]||e[s].normal;for(;r>0&&(t.goNext[r]===void 0||!Object.hasOwn(t.goNext[r],i));)r=t.failTo[r]||0;if(Object.hasOwn(t.goNext[r],i)&&(r=t.goNext[r][i],t.endAs[r])){let a=t.endAs[r];for(let l=0;l<a.length;l++){let c=a[l],u=e[s-c+1],[f,d]=u.index;o.push([f,d,d+c,u.id])}}}return o},cy=function(e,t){for(let n=0;n<e.length;n+=1)if(t.has(e[n]))return!1;return!0},uy=function(e,t,n){let r=[];n.form||="normal";let o=e.docs;if(!t.goNext||!t.goNext[0])return console.error("Compromise invalid lookup trie"),e.none();let s=Object.keys(t.goNext[0]);for(let i=0;i<o.length;i++){if(e._cache&&e._cache[i]&&cy(s,e._cache[i])===!0)continue;let a=o[i],l=ly(a,t,n);l.length>0&&(r=r.concat(l))}return e.update(r)},Ou=uy;function zu(e){e.prototype.lookup=function(t,n={}){if(!t)return this.none();typeof t=="string"&&(t=[t]);let r=ot(t)?t:ms(t,this.world),o=Ou(this,r,n);return o=o.settle(),o}}var Gi=(e,t)=>{for(let n=e.length-1;n>=0;n-=1)if(e[n]!==t)return e=e.slice(0,n+1),e;return e},dy=function(e){return e.goNext=e.goNext.map(t=>{if(Object.keys(t).length!==0)return t}),e.goNext=Gi(e.goNext,void 0),e.failTo=Gi(e.failTo,0),e.endAs=Gi(e.endAs,null),e},Du=dy;var Ui={buildTrie:function(e){let t=ms(e,this.world());return Du(t)}};Ui.compile=Ui.buildTrie;var Lu={api:zu,lib:Ui};var Mu=function(e,t){return t&&e.forEach(n=>{let r=n[0];t[r]&&(n[0]=t[r][0],n[1]+=t[r][1],n[2]+=t[r][1])}),e},Bu=function(e,t){let{ptrs:n}=e,{byGroup:r}=e;return n=Mu(n,t),Object.keys(r).forEach(o=>{r[o]=Mu(r[o],t)}),{ptrs:n,byGroup:r}},qi=function(e,t,n){let r=n.methods.one;return typeof e=="number"&&(e=String(e)),typeof e=="string"&&(e=r.killUnicode(e,n),e=r.parseMatch(e,t,n)),e},no=e=>e&&ot(e)&&e.isView===!0,ro=e=>e&&ot(e)&&e.isNet===!0;var Ki={tagger:!1},Qi=(e,t,n,r,o)=>(t=qi(t,r,e.world),e.methods.one.match(e.docs,{regs:t,group:n,justOne:o},e._cache)),Fu=(e,t)=>{let{ptrs:n,byGroup:r}=Bu(t,e.fullPointer),o=e.toView(n);return o._groups=r,o},fy=function(e,t,n){return no(e)?this.intersection(e):ro(e)?this.sweep(e,Ki).view.settle():Fu(this,Qi(this,e,t,n))},py=function(e,t,n){return no(e)?this.intersection(e).eq(0):ro(e)?this.sweep(e,{tagger:!1,matchOne:!0}).view:Fu(this,Qi(this,e,t,n,!0))},my=function(e,t,n){return no(e)?this.intersection(e).fullPointer.length>0:ro(e)?this.sweep(e,Ki).view.found:Qi(this,e,t,n,!0).ptrs.length>0},Iu=e=>function(t,n,r){if(no(t))return this.filter(a=>a.intersection(t).found===e);if(ro(t)){let a=this.sweep(t,Ki).view.settle();return this.filter(l=>l.intersection(a).found===e)}t=qi(t,r,this.world);let o={regs:t,group:n,justOne:!0},s=this._cache||[],i=this.filter((a,l)=>this.methods.one.match(a.docs,o,s[l]).ptrs.length>0===e);return this._cache&&(i._cache=i.ptrs.map(a=>s[a[0]])),i},Wu={matchOne:py,match:fy,has:my,if:Iu(!0),ifNo:Iu(!1)};var Vu=function(e,t,n,r,o){let{indexN:s}=e.methods.one.pointer,{document:i}=e,a=t?-1:1,l=[],c=s(e.fullPointer);Object.keys(c).forEach(f=>{let[d,b,y]=c[f].sort((E,q)=>E[1]>q[1]?a:-a)[0];t?y<i[d].length&&l.push([d,y,i[d].length]):b>0&&l.push([d,0,b])});let u=e.toView(l);return n?u.match(n,r,o):u},Hu=function(e,t,n,r,o){typeof n=="string"&&(n=e.world.methods.one.parseMatch(n,o,e.world)),t?n[0].start=!0:n[n.length-1].end=!0;let s=e.fullPointer;return e.forEach((i,a)=>{let l=t?i.after(n,r):i.before(n,r);if(l.found){let c=l.terms();t?(s[a][2]+=c.length,s[a][4]=null):(s[a][1]-=c.length,s[a][3]=c.docs[0][0].id)}}),e.update(s)},gs=(e,t)=>function(n,r,o){return e(this,t,n,r,o)},gy=function(e,t,n){return this.growRight(e,t,n).growLeft(e,t,n)},Ru={before:gs(Vu,!1),after:gs(Vu,!0),growLeft:gs(Hu,!1),growRight:gs(Hu,!0),grow:gy};var Ju=function(e,t){return[e[0],e[1],t[2]]},hy=function(e,t){let[n,r,o]=e;return t.document[n]?.[r]&&(e[3]||=t.document[n][r].id,t.document[n][o-1]&&(e[4]||=t.document[n][o-1].id)),e},Yi=function(e,t,n,r){let{splitAll:o}=e.methods.one.pointer,s=us(t,e,n).fullPointer,i=o(e.fullPointer,s),a=r(i).filter(l=>l).map(l=>hy(l,e));return e.update(a)},gr={};gr.splitOn=function(e,t){return Yi(this,e,t,n=>n.flatMap(r=>[r.passthrough,r.before,r.match,r.after]))};gr.splitBefore=function(e,t){return Yi(this,e,t,n=>{for(let r=0;r<n.length;r+=1)!n[r].after&&n[r+1]?.before&&n[r].match&&n[r].match[0]===n[r+1].before[0]&&(n[r].after=n[r+1].before,delete n[r+1].before);return n.flatMap(r=>r.match&&r.after?[r.passthrough,r.before,Ju(r.match,r.after)]:[r.passthrough,r.before,r.match])})};gr.splitAfter=function(e,t){return Yi(this,e,t,n=>n.flatMap(r=>r.before&&r.match?[r.passthrough,Ju(r.before,r.match),r.after]:[r.passthrough,r.before,r.match,r.after]))};gr.split=gr.splitAfter;var Gu=gr;var _y=function(e,t){return!e||!t||e[0]!==t[0]?!1:e[2]===t[1]},Uu=function(e,t,n){let r=e.world,o=r.methods.one.parseMatch;t||=".$",n||="^.";let s=o(t,{},r),i=o(n,{},r);s[s.length-1].end=!0,i[0].start=!0;let a=e.fullPointer,l=[a[0]];for(let c=1;c<a.length;c+=1){let u=l[l.length-1],f=a[c],d=e.update([u]),b=e.update([f]);_y(u,f)&&d.has(s)&&b.has(i)?l[l.length-1]=[u[0],u[1],f[2],u[3],f[4]]:l.push(f)}return e.update(l)},by={joinIf:function(e,t){return Uu(this,e,t)},join:function(){return Uu(this)}},qu=by;var At={...Wu,...Ru,...Gu,...qu};At.lookBehind=At.before;At.lookBefore=At.before;At.lookAhead=At.after;At.lookAfter=At.after;At.notIf=At.ifNo;var wy=function(e){Object.assign(e.prototype,At)},Ku=wy;var yy=new Set("!~[^"),vy=new Set("?]+*$~{},0123456789"),$y=/\s/,ky=e=>{if(!e.includes("(")||!e.includes(")"))return[e];let t=e.length,n=new Uint32Array(t+1),r=new Uint32Array(t),o=new Uint32Array(t);n[t]=t;let s=-1,i=0;for(let u=t-1;u>=0;u--){if(n[u]=vy.has(e[u])?n[u+1]:u,e[u]===")"&&(s=u),e[u]==="("&&s>=u+3&&e[s-1]!=="\\"){let f=n[s+1];(f===t||$y.test(e[f]))&&(r[u]=f)}e[u]==="<"?(o[u]=i,i=0):e[u]===">"&&!i&&(i=r[e[u+1]==="!"?u+2:u+1]||0)}let a=[],l=0,c=0;for(;c<t;){let u=c;for(;c<t&&yy.has(e[c]);)c++;let f=e[c]==="<"?o[c]:r[c];f?(a.push(e.slice(l,u),e.slice(u,f)),c=f<t?f+1:f,l=c):c===u&&c++}return a.push(e.slice(l)),a},Qu=ky;var xy=new Set("![^"),Ay=new Set("?]+*$~"),Cy=new Set(`
\r\u2028\u2029`),Yu=/\s/,jy=e=>{if(!e.includes("/"))return[e];let t=e.length,n=new Uint32Array(t+1),r=new Uint32Array(t);n[t]=t;let o=0,s=0;for(let l=t-1;l>=0;l--){if(e[l]==="/"&&(r[l]=o),n[l]=Ay.has(e[l])?n[l+1]:l,Cy.has(e[l])&&(o=0),e[l+1]==="/"&&e[l]!=="/"&&e[l]!=="\\"){let c=n[l+2];(c===t||Yu.test(e[c]))&&(o=c)}e[l]==="<"?(r[l]=s,s=0):e[l]===">"&&!s&&e[l+1]==="/"&&(s=r[l+1])}let i=[],a=0;for(let l=-1;l<t;l++)if(l===-1||Yu.test(e[l])){let c=l+1;for(;xy.has(e[c]);)c++;let u=r[c];u&&(i.push(e.slice(a,Math.max(l,0)),e.slice(l+1,u)),a=u+1,l=u-1)}return i.push(e.slice(a)),i},Zu=jy;var Py=/\s+/,Sy=e=>/^[![^]*(<[^<]*>)?!?\(/.test(e)&&/\)[?\]+*$~{},0-9]*$/.test(e),Ny=e=>/^[![^]*(<[^<]*>)?\//.test(e)&&/\/[?\]+*$~]*$/.test(e),Ey=()=>!1,Xu=function(e){return e=e.map(t=>t.trim()),e=e.filter(t=>t),e},Ty=function(e,t={}){let n=t.noRegex?Ey:Ny,r=t.noRegex?[e]:Zu(e),o=[];r.forEach(i=>{if(n(i)){o.push(i);return}o=o.concat(Qu(i))}),o=Xu(o);let s=o.flatMap(i=>Sy(i)||n(i)?i:i.split(Py));return Xu(s)},ed=Ty;var td=/\{([0-9]+)?(, *[0-9]*)?\}/,nd=/&&/,Oy=/^<\s*([^\s>]+)\s*>/,Xi=e=>e.charAt(0).toUpperCase()+e.substring(1),Zi=(e,t)=>t?.[e]||t?.[Xi(e)]||Xi(e),Fn=e=>e.charAt(e.length-1),mn=e=>e.charAt(0),_r=e=>e.substring(1),br=e=>e.substring(0,e.length-1),oo=function(e){return e=_r(e),e=br(e),e},hr=(e,t,n=t)=>mn(e)===t&&Fn(e)===n,rd=function(e,t,n){let r={};for(let o=0;o<2;o+=1){if(Fn(e)==="$"&&(r.end=!0,e=br(e)),mn(e)==="^"&&(r.start=!0,e=_r(e)),Fn(e)==="?"&&(r.optional=!0,e=br(e)),(mn(e)==="["||Fn(e)==="]")&&(r.group=null,mn(e)==="["&&(r.groupStart=!0),Fn(e)==="]"&&(r.groupEnd=!0),e=e.replace(/^\[/,""),e=e.replace(/\]$/,""),mn(e)==="<")){let s=Oy.exec(e);if(!s)throw new SyntaxError("Invalid named capture: expected [<name> ...]");s.length>=2&&(r.group=s[1],e=e.replace(s[0],""))}if(Fn(e)==="+"&&!e.endsWith("\\+")&&(r.greedy=!0,e=br(e)),e!=="*"&&Fn(e)==="*"&&!e.endsWith("\\*")&&(r.greedy=!0,r.optional=!0,e=br(e)),mn(e)==="!"&&(r.negative=!0,e=_r(e)),hr(e,"~")&&e.length>2&&(e=oo(e),r.fuzzy=!0,r.min=t.fuzzy??.85,!/\(/.test(e)))return r.word=e,r;if(hr(e,"/")&&e.length>2&&!t.noRegex)return e=oo(e),t.caseSensitive&&(r.use="text"),r.regex=new RegExp(e),r;if(td.test(e)&&(e=e.replace(td,(s,i,a)=>(a===void 0?(r.min=Number(i),r.max=Number(i)):(a=a.replace(/, */,""),i===void 0?(r.min=0,r.max=Number(a)):(r.min=Number(i),r.max=Number(a||999))),r.greedy=!0,r.min||(r.optional=!0),""))),hr(e,"(",")")){nd.test(e)?(r.choices=e.split(nd),r.operator="and"):(r.choices=e.split("|"),r.operator="or"),r.choices[0]=_r(r.choices[0]);let s=r.choices.length-1;r.choices[s]=br(r.choices[s]),r.choices=r.choices.map(i=>i.trim()),r.choices=r.choices.filter(i=>i),r.choices=r.choices.map(i=>i.split(/\s+/).map(a=>rd(a,t,n))),e=""}if(hr(e,"{","}")){if(e=oo(e),r.root=e,/\//.test(e)){let s=r.root.split(/\//);r.root=s[0],r.pos=Zi(s[1],n),n&&!n[r.pos]&&(r.pos=Zi(s[1].toLowerCase(),n)),s[2]!==void 0&&(r.sense=s[2])}return r}if(hr(e,"<",">"))return e=oo(e),r.chunk=Xi(e),r.greedy=!0,r;if(hr(e,"%"))return e=oo(e),r.switch=e,r}if(mn(e)==="#"){let o=_r(e);return r.tag=Zi(o,n),r}return mn(e)==="@"?(r.method=_r(e),r):e==="."?(r.anything=!0,r):e==="*"?(r.anything=!0,r.greedy=!0,r.optional=!0,r):(e&&(e=e.replace("\\*","*"),e=e.replace("\\.","."),e=e.replace("\\+","+"),e=e.replace("\\/","/"),t.caseSensitive?r.use="text":e=e.toLowerCase(),r.word=e),r)},od=rd;var ea=/^[\w.!#$%&'*+/=?^`{|}~-]+@(?:[\w-]+\.)+[a-z]{2,}$/i,ta=/^(?:https?:(?:\/\/)?|www\.)(?:[a-z0-9-]+\.)+[a-z]{2,}(?::[0-9]+)?(?:[/?#]\S*)?$/i,na=/^(?:[a-z0-9-]+\.)+(?:com|net|gov|org|ly|edu|info|biz|dev|ru|jp|de|in|uk|br|io|ai)(?::[0-9]+)?(?:[/?#]\S*)?$/i,sd=function(e){if(!e.includes("."))return!1;let t=0,n=e.length;for(;t<n&&/[\s("'“‘<]/.test(e[t]);)t++;for(;n>t&&/[\s).,!?:;"'”’>]/.test(e[n-1]);)n--;let r=e.slice(t,n);return ea.test(r)||ta.test(r)||na.test(r)};var hs=function(e,t){let n=e.split(/[-–—]/);if(n.length<=1||sd(e))return!1;let{prefixes:r,suffixes:o}=t.one;return n[0].length===1&&/[a-z]/i.test(n[0])||Object.hasOwn(r,n[0])||(n[1]=n[1].trim().replace(/[.?!]$/,""),Object.hasOwn(o,n[1]))?!1:!!(/^([a-z\u00C0-\u00FF`"'/]+)[-–—]([a-z0-9\u00C0-\u00FF].*)/i.test(e)||/^[('"]?([0-9]{1,4})[-–—]([a-z\u00C0-\u00FF`"'/-]+[)'"]?$)/i.test(e))},id=function(e){let t=[],n=e.split(/[-–—]/),r="-",o=e.match(/[-–—]/);o&&o[0]&&(r=o);for(let s=0;s<n.length;s++)s===n.length-1?t.push(n[s]):t.push(n[s]+r);return t};var zy=function(e,t){for(let n=e.length-1;n>=0;n-=1){let r=e[n];if(r.word&&hs(r.word,t.model)){let o=r.word.split(/[-–—]/g);o=o.filter(s=>s).reverse(),e.splice(n,1),o.forEach(s=>{let i={...r};i.word=s,e.splice(n,0,i)})}}return e},ad=zy;var _s=e=>{let t=new Set(e);return Object.defineProperty(t,"toJSON",{value:()=>Array.from(t)}),t},so=(e,t)=>Array.isArray(e)?e.includes(t):e.has(t);var bs=function(e,t,n,r){let{all:o}=t.methods.two.transform[n]||{};return o?o(e.root,t.model):r},ld={Verb:"verb",Noun:"noun",Adjective:"adjective"},Dy=function(e,t){let n=Object.keys(ld).find(r=>r===e||t[e]?.parents.includes(r));return ld[n]},cd=function(e,t){return e=e.map(n=>{if(n.choices&&(n.choices=n.choices.map(r=>cd(r,t))),n.root)if(t.methods.two&&t.methods.two.transform){let r=[],o=n.pos&&Dy(n.pos,t.model.one.tagSet);o?r=bs(n,t,o,o==="verb"?[]:[n.root]):r=[...bs(n,t,"verb",[]),...bs(n,t,"noun",[n.root]),...bs(n,t,"adjective",[n.root])],r=r.filter(s=>s),r.length>0&&(n.operator="or",n.fastOr=_s(r))}else n.machine=n.root,delete n.id,delete n.root;return n}),e},ud=cd;var dd=e=>e.groupStart!==e.groupEnd&&Object.keys(e).every(t=>t==="group"||t==="groupStart"||t==="groupEnd"),Ly=function(e){return e.forEach((t,n)=>{if(!dd(t))return;let r=e[n+1],o=e[n-1];t.groupStart&&r?(r.groupStart=!0,r.group=t.group):t.groupEnd&&o&&(o.groupEnd=!0,o.group??=null)}),e.filter((t,n)=>!dd(t)||(t.groupStart?!e[n+1]:!e[n-1]))},My=function(e){let t=0,n=null;for(let r=0;r<e.length;r++){let o=e[r];o.groupStart===!0&&(n=o.group,n===null&&(n=String(t),t+=1)),n!==null&&(o.group=n),o.groupEnd===!0&&(n=null)}return e},By=function(e){return e.map(t=>{if(t.choices!==void 0){if(t.operator!=="or"||t.fuzzy===!0)return t;t.choices.every(r=>{if(r.length!==1)return!1;let o=r[0];return o.fuzzy===!0||o.start||o.end?!1:o.word!==void 0&&o.negative!==!0&&o.optional!==!0&&o.method!==!0})===!0&&(t.fastOr=_s(t.choices.map(r=>r[0].word)),delete t.choices)}return t})},Iy=function(e){return e.map(t=>(t.fuzzy&&t.choices&&t.choices.forEach(n=>{n.length===1&&n[0].word&&(n[0].fuzzy=!0,n[0].min=t.min)}),t))},Fy=function(e){return e=My(Ly(e)),e=By(e),e=Iy(e),e},fd=Fy;var Wy=function(e,t,n){if(e==null||e==="")return[];t||={},typeof e=="number"&&(e=String(e));let r=ed(e,t);return r=r.map(o=>od(o,t,n.model.one.tagAliases)),r=ad(r,n),r=ud(r,n),r=fd(r,t),r},pd=Wy;var Vy=function(e,t){for(let n of t)if(so(e,n))return!0;return!1},Hy=function(e,t){for(let n=0;n<e.length;n+=1){let r=e[n];if(!(r.optional===!0||r.negative===!0||r.fuzzy===!0)&&(r.word!==void 0&&!t.has(r.word)||r.tag!==void 0&&!t.has("#"+r.tag)||r.fastOr!==void 0&&!Vy(r.fastOr,t)))return!0}return!1},md=Hy;var Ry=function(e,t){let n=e.length,r=t.length;if(n===0)return r;if(r===0)return n;let o=(r>n?r:n)+1;if(Math.abs(n-r)>(o||100))return o||100;let s=[];for(let d=0;d<o;d++)s[d]=[d],s[d].length=o;for(let d=0;d<o;d++)s[0][d]=d;let i,a,l,c,u,f;for(let d=1;d<=n;++d)for(a=e[d-1],i=1;i<=r;++i){if(d===i&&s[d][i]>4)return n;l=t[i-1],c=a===l?0:1,u=s[d-1][i]+1,(f=s[d][i-1]+1)<u&&(u=f),(f=s[d-1][i-1]+c)<u&&(u=f),d>1&&i>1&&a===t[i-2]&&e[d-2]===l&&(f=s[d-2][i-2]+c)<u?s[d][i]=f:s[d][i]=u}return s[n][r]},Jy=function(e,t,n=3){if(e===t)return 1;if(e.length<n||t.length<n)return 0;let r=Ry(e,t),o=Math.max(e.length,t.length);return 1-(o===0?0:r/o)},gd=Jy;var Gy=/([\u0022\uFF02\u0027\u201C\u2018\u201F\u201B\u201E\u2E42\u201A\u00AB\u2039\u2035\u2036\u2037\u301D\u0060\u301F])/,Uy=/([\u0022\uFF02\u0027\u201D\u2019\u00BB\u203A\u2032\u2033\u2034\u301E\u00B4])/,hd=/^[-–—]$/,qy=/\p{L}[-–—]\p{L}/u,_d=/ [-–—]{1,3} /,It=(e,t)=>e.post.indexOf(t)!==-1,ra={hasQuote:e=>Gy.test(e.pre)||Uy.test(e.post),hasComma:e=>It(e,","),hasPeriod:e=>It(e,".")===!0&&It(e,"...")===!1,hasExclamation:e=>It(e,"!"),hasQuestionMark:e=>It(e,"?")||It(e,"\xBF"),hasEllipses:e=>It(e,"..")||It(e,"\u2026"),hasSemicolon:e=>It(e,";"),hasColon:e=>It(e,":"),hasSlash:e=>/\//.test(e.text),hasHyphen:e=>hd.test(e.post)||hd.test(e.pre)||qy.test(e.text),hasDash:e=>_d.test(e.post)||_d.test(e.pre),hasContraction:e=>!!e.implicit,isAcronym:e=>e.tags.has("Acronym"),isKnown:e=>e.tags.size>0,isTitleCase:e=>/^['\u2019]?\p{Lu}[a-z'\u00C0-\u00FF]/u.test(e.text),isUpperCase:e=>/^\p{Lu}+$/u.test(e.text)};ra.hasQuotation=ra.hasQuote;var Ct=ra;var ws=function(){},Ky=function(e,t,n,r){if(t.anything===!0)return!0;if(t.start===!0&&n!==0||t.end===!0&&n!==r-1)return!1;if(t.id!==void 0&&t.id===e.id)return!0;if(t.word!==void 0)return t.use?t.word===e[t.use]:e.machine!==null&&e.machine===t.word||t.fuzzy===!0&&(t.word===e.root||gd(t.word,e.normal)>=t.min)||e.alias&&e.alias.some(o=>o===t.word)?!0:t.word===e.text||t.word===e.normal;if(t.tag!==void 0)return e.tags.has(t.tag);if(t.method!==void 0)return typeof Ct[t.method]=="function"&&Ct[t.method](e)===!0;if(t.pre!==void 0)return e.pre&&e.pre.includes(t.pre);if(t.post!==void 0)return e.post&&e.post.includes(t.post);if(t.regex!==void 0){let o=e.normal;t.use&&(o=e[t.use]);let{lastIndex:s}=t.regex;t.regex.lastIndex=0;let i=t.regex.test(o);return t.regex.lastIndex=s,i}if(t.chunk!==void 0)return e.chunk===t.chunk;if(t.switch!==void 0)return e.switch===t.switch;if(t.machine!==void 0)return e.normal===t.machine||e.machine===t.machine||e.root===t.machine;if(t.sense!==void 0)return e.sense===t.sense;if(t.fastOr!==void 0){if(t.pos&&!e.tags.has(t.pos))return!1;let o=e.root||e.implicit||e.machine||e.normal;return so(t.fastOr,o)||so(t.fastOr,e.text)}return t.choices!==void 0?t.operator==="and"?t.choices.every(o=>ws(e,o[0],n,r)):t.choices.some(o=>ws(e,o[0],n,r)):!1};ws=function(e,t,n,r){let o=Ky(e,t,n,r);return t.negative===!0?!o:o};var Xt=ws;var Wn=function(e,t){return e.groups||(e.groups={}),e.groups[e.inGroup]||(e.groups[e.inGroup]={start:t,length:0}),e.groups[e.inGroup]},io=function(e,t){e.hasGroup===!0&&e.t>t&&(Wn(e,t).length+=e.t-t)},Ce=(e,t,n)=>Xt(e.terms[n],t,e.start_i+n,e.phrase_length),gn=e=>({...e,start:!1,end:!1}),ys=e=>e.filter(t=>t.optional!==!0&&t.negative!==!0).length;var bd=function(e,t){let n=gn(e.regs[e.r]),r=e.t;for(;e.t<e.terms.length;e.t+=1){let o=e.t-r+1;if(t&&Ce(e,t,e.t)&&(n.min===void 0||o>=n.min)||n.max!==void 0&&o===n.max)return e.t;if(Ce(e,n,e.t)===!1)return n.min!==void 0&&o<n.min?null:e.t}return n.min!==void 0&&e.t-r+1<n.min?null:e.t},wd=function(e,t){let n=e.t;if(!t)return e.terms.length;for(;n<e.terms.length;n+=1)if(Ce(e,t,n)===!0)return n;return null},yd=function(e,t){if(e.end===!0&&e.greedy===!0&&t.start_i+t.t<t.phrase_length-1){let n={...e,end:!1};if(Ce(t,n,t.t)===!0)return!0}return!1};var Qy=function(e){let{regs:t}=e,n=t[e.r],r=wd(e,t[e.r+1]);if(r===null||r===e.offset||n.min!==void 0&&r-e.t<n.min)return null;if(n.max!==void 0&&r-e.t>n.max&&(r=e.t+n.max),e.hasGroup===!0){let o=Wn(e,e.t);o.length+=r-e.t}return e.t=r,!0},vd=Qy;var Yy=function(e,t,n){let r=0;for(let o=0;o<t.length;o+=1){let s=t[o],i=e.t+n+r;if(e.terms[i]===void 0||Ce(e,s,i)!==!0)return 0;if(r+=1,s.greedy===!0){let a=gn(s);for(let l=i+1;l<e.terms.length&&Ce(e,a,l)===!0;l+=1)r+=1}}return r},Zy=function(e,t){let n=e.regs[e.r];for(let r=0;r<n.choices.length;r+=1){let o=n.choices[r];if(!Array.isArray(o))return 0;let s=Yy(e,o,t);if(s>0)return s}return 0},Xy=function(e,t){let n=0;return e.regs[e.r].choices.every(s=>{let i=s.every((a,l)=>{let c=e.t+t+l;return e.terms[c]===void 0?!1:Ce(e,a,c)});return i===!0&&s.length>n&&(n=s.length),i})===!0?n:0},$d=function(e,t){let n=e.regs[e.r],r=t(e,0);if(r===0||n.greedy!==!0)return r;let o=e.regs[e.r+1],s=1;for(;s!==n.max;){let i=e.t+r,a=e.terms[i],l=n.min===void 0||s>=n.min;if(!a||o&&l&&Ce(e,o,i))break;let c=t(e,r);if(c===0)break;r+=c,s+=1}return n.min!==void 0&&s<n.min?0:r},kd=e=>$d(e,Zy),xd=e=>$d(e,Xy);var e1=function(e){let t=e.regs[e.r+1];return!t||!Ce(e,t,e.t)?!1:!e.terms[e.t+1]||!Ce(e,t,e.t+1)},vs=e1;var t1=function(e,t,n){let r=0;for(let o=e.t;o<e.terms.length;o+=1){let s=Ce(e,t,o);if(s||n&&(s=Ce(e,n,o),s)||(r+=1,t.max!==void 0&&r===t.max))break}return r===0?t.optional===!0:t.min&&t.min>r?!1:(e.t+=r,!0)},$s=t1;var n1=function(e){let t=e.regs[e.r],n=e.t,r=!0;return t.greedy===!0?r=$s(e,gn({...t,negative:!1}),e.regs[e.r+1]):t.optional||(e.t+=1),io(e,n),r},Ad=n1;var r1=e=>function(t){let{regs:n}=t,r=n[t.r],o=e(t);if(o){if(r.negative===!0)return r.optional===!0&&r.greedy===!0;if(r.optional===!0&&vs(t))return!0;if(t.hasGroup===!0){let s=Wn(t,t.t);s.length+=o}if(r.end===!0){let s=t.phrase_length;if(t.t+t.start_i+o!==s)return null}return t.t+=o,!0}return r.negative===!0?Ad(t):r.optional?!0:null},ks=r1;var Cd=ks(kd);var jd=ks(xd);var o1=function(e){let{regs:t}=e,n=t[e.r],r=e.t,o={...n};if(o.negative=!1,Ce(e,o,e.t))return n.optional===!0&&n.greedy===!0;if(n.greedy){let i=$s(e,gn(o),t[e.r+1]);return io(e,r),i}if(n.optional){let i=t[e.r+1];if(i&&(Ce(e,i,e.t)||i.optional&&t[e.r+2]&&Ce(e,t[e.r+2],e.t)))return!0}return e.t+=1,io(e,r),!0},Pd=o1;var s1=function(e){let{regs:t,phrase_length:n}=e,r=t[e.r];return e.t=bd(e,t[e.r+1]),e.t===null||r.end===!0&&e.start_i+e.t!==n?null:!0},Sd=s1;var i1=function(e){let t=e.terms[e.t],n=e.regs[e.r];if(!(!t.implicit||!e.terms[e.t+1]?.implicit)&&(n.word===t.normal||n.method==="hasContraction")){let r=e.terms[e.t+1];for(;r&&r.implicit&&r.text==="";)e.t+=1,r=e.terms[e.t+1]}},Nd=i1;var a1=function(e,t){let n=e.regs[e.r],r=Wn(e,t);e.t-e.offset>1&&n.greedy?r.length+=e.t-t:r.length++},l1=function(e){let{regs:t}=e,n=t[e.r],r=e.terms[e.t],o=e.t;return n.optional&&t[e.r+1]&&n.negative||n.optional&&vs(e)?!0:(r.implicit&&e.terms[e.t+1]&&Nd(e),e.t+=1,n.end===!0&&e.t!==e.terms.length&&n.greedy!==!0||n.greedy===!0&&!Sd(e)?null:(e.hasGroup===!0&&a1(e,o),!0))},xs=l1;var c1=function(e,t){if(e.anything===!0&&e.greedy===!0)return vd;if(e.choices!==void 0&&e.operator==="or")return Cd;if(e.choices!==void 0&&e.operator==="and")return jd;if(e.anything===!0)return e.negative?null:xs;if(yd(e,t)===!0)return xs;if(e.negative)return Pd;if(Ce(t,e,t.t)===!0)return xs;if(e.optional!==!0)return null},u1=function(e,t,n,r,o=0){if(o>=e.length||t.length===0)return null;let s=n-o,i={t:o,offset:o,terms:e,r:0,regs:t,groups:null,start_i:s,phrase_length:r,inGroup:null};for(;i.r<t.length;i.r+=1){let c=t[i.r];if(i.hasGroup=!!c.group,i.inGroup=i.hasGroup?c.group:null,!i.terms[i.t]){if(t.slice(i.r).some(d=>!d.optional)===!1)break;return null}let u=c1(c,i);if(u===null||u&&!u(i))return null}let a=[null,n,i.t+s];if(a[1]===a[2])return null;let l={};return i.groups&&Object.keys(i.groups).forEach(c=>{let u=i.groups[c],f=s+u.start;l[c]=[null,f,f+u.length]}),{pointer:a,groups:l}},wr=u1;var d1=function(e,t){let n=[],r={};return typeof t=="number"&&(t=String(t)),t?e.forEach(o=>{o.groups[t]&&n.push(o.groups[t])}):e.forEach(o=>{n.push(o.pointer),Object.entries(o.groups).forEach(([s,i])=>{r[s]||=[],r[s].push(i)})}),{ptrs:n,byGroup:r}},Ed=d1;var f1=function(e,t,n){return e.filter(r=>{let[o,s,i]=r.pointer,a=n[o].slice(s,i);return!a.some((l,c)=>wr(a,t,c,a.length,c)!==null)})},Td=f1;var As=e=>e.every(t=>!t.optional&&!t.greedy&&!t.negative&&!t.choices&&!t.anything&&(t.word!==void 0||t.tag!==void 0||t.switch!==void 0||t.fastOr!==void 0)),Od=(e,t,n,r,o=0)=>{if(o+t.length>e.length)return null;for(let i=0;i<t.length;i+=1){let a=e[o+i];if(a.implicit)return wr(e,t,n,r,o);if(Xt(a,t[i],n+i,r)!==!0)return null}let s={};for(let i=0;i<t.length;i+=1){let a=t[i].group;a&&(s[a]||(s[a]=[null,n+i,n+i]),s[a][2]+=1)}return{pointer:[null,n,n+t.length],groups:s}};var zd=function(e,t){return e.pointer[0]=t,Object.keys(e.groups).forEach(n=>{e.groups[n][0]=t}),e},p1=function(e,t,n,r){let o=r(e,t,0,e.length);return o?(o=zd(o,n),o):null},m1=function(e,t,n){n||=[];let{regs:r,group:o,justOne:s,checkFirst:i}=t,a=[];if(!r||r.length===0)return{ptrs:[],byGroup:{}};let l=t.fixed??As(r)?Od:wr,c=t.minLength;c===void 0&&(c=ys(r));e:for(let u=0;u<e.length;u+=1){let f=e[u];if(!(n[u]&&md(r,n[u]))){if(r[0].start===!0){let d=p1(f,r,u,l);d&&a.push(d);continue}for(let d=0;d<f.length&&!(f.length-d<c);d+=1){if(i&&!Xt(f[d],r[0],d,f.length))continue;let b=l(f,r,d,f.length,d);if(b){if(b=zd(b,u),a.push(b),s===!0)break e;let y=b.pointer[2];Math.abs(y-1)>d&&(d=Math.abs(y-1))}}}}return r[r.length-1].end===!0&&(a=a.filter(u=>{let f=u.pointer[0];return e[f].length===u.pointer[2]})),t.notIf&&(a=Td(a,t.notIf,e)),a=Ed(a,o),a.ptrs.forEach(u=>{let[f,d,b]=u;u[3]=e[f][d].id,u[4]=e[f][b-1].id}),a},Dd=m1;var g1={one:{termMethods:Ct,parseMatch:pd,match:Dd}},Ld=g1;var Md={parseMatch:function(e,t){let n=this.world(),r=n.methods.one.killUnicode;return r&&(e=r(e,n)),n.methods.one.parseMatch(e,t,n)}};var Bd={api:Ku,methods:Ld,lib:Md};var h1=/^\../,_1=/^#./,b1={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},w1=e=>e.replace(/[&<>"']/g,t=>b1[t]),oa={"(":")","[":"]",'"':'"',"'":"'","\u201C":"\u201D","\u2018":"\u2019","\xAB":"\xBB"},y1=function(e){let t=e[0].pre||"",n=e.at(-1).post||"",r=0;return Object.keys(oa).forEach(o=>{let s=t.split(o).length-1,i=0;for(;s>0&&n.indexOf(oa[o],i)!==-1;)i=n.indexOf(oa[o],i)+1,s-=1;r=Math.max(r,i)}),r},v1=function(e){let t="",n="</span>";return e=w1(e),h1.test(e)?t=`<span class="${e.replace(/^\./,"")}"`:_1.test(e)?t=`<span id="${e.replace(/^#/,"")}"`:(t=`<${e}`,n=`</${e}>`),t+=">",{start:t,end:n}},$1=function(e,t){let n={},r={};return Object.keys(t).forEach(o=>{let s=t[o],i=v1(o);typeof s=="string"&&(s=e.match(s)),s.docs.forEach(a=>{if(a.every(u=>u.implicit))return;let l=a[0].id;n[l]||=[],n[l].push(i.start);let c=a.at(-1).id;r[c]||=[],r[c].push({end:i.end,postEnd:y1(a),len:a.length,n:r[c].length})})}),{starts:n,ends:r}},k1=function(e){let{starts:t,ends:n}=$1(this,e),r="";return U(this.docs,o=>{if(Object.hasOwn(t,o.id)&&(r+=t[o.id].join("")),r+=o.pre||"",r+=o.text||"",Object.hasOwn(n,o.id)){let s=n[o.id].slice().sort((i,a)=>i.len-a.len||a.n-i.n);if(s.some(i=>i.postEnd)){let i=o.post||"",a=0;s.forEach(l=>{l.postEnd>a&&(r+=i.slice(a,l.postEnd),a=l.postEnd),r+=l.end}),r+=i.slice(a);return}r+=s.map(i=>i.end).join("")}r+=o.post||""}),r},Id={html:k1};var x1=/[,:;)\]*.?~!\u0022\uFF02\u201D\u2019\u00BB\u203A\u2032\u2033\u2034\u301E\u00B4—-]/,Fd=e=>{let t=e.length;for(;t>0&&x1.test(e[t-1]);)t--;return e.slice(0,t)},sa=/^[(['"*~\uFF02\u201C\u2018\u201F\u201B\u201E\u2E42\u201A\u00AB\u2039\u2035\u2036\u2037\u301D\u0060\u301F]+/,A1=/[,:;)('"\uFF02\u201D\u2019\u00BB\u203A\u2032\u2033\u2034\u301E\u00B4\]]/,C1=/^[-–—]$/,j1=/ /,Cs=e=>e.reduce((t,n)=>t+n.pre+n.text+n.post,"").trim(),ao=function(e,t,n=!0){let r="";return e.forEach((o,s)=>{let i=o.pre||"",a=o.post||"";t.punctuation==="some"&&(i=i.replace(/[,،]/g,""),i=i.replace(sa,""),C1.test(a)&&(a=" "),a=a.replace(A1,""),a=a.replace(/\?!+/,"?"),a=a.replace(/!+/,"!"),a=a.replace(/\?+/,"?"),a=a.replace(/[,،…]|\.{2,}/g,""),o.tags.has("Abbreviation")&&(a=a.replace(/\./,""))),t.whitespace==="some"&&(i=i.replace(/\s/,""),a=a.replace(/\s+/," ")),t.keepPunct||(i=i.replace(sa,""),a==="-"?a=" ":a=Fd(a));let l=o[t.form||"text"]||o.normal||"";t.form==="implicit"&&(l=o.implicit||o.text),t.form==="root"&&o.implicit&&(l=o.root||o.implicit||o.normal),(t.form==="machine"||t.form==="implicit"||t.form==="root")&&o.implicit&&s<e.length-1&&(!a||!j1.test(a))&&(a+=" "),r+=i+l+a}),n===!1&&(r=r.trim()),t.lowerCase===!0&&(r=r.toLowerCase()),r},Wd=function(e,t){let n="";if(!e||!e[0]||!e[0][0])return n;for(let r=0;r<e.length;r+=1)n+=ao(e[r],t,!0);return t.keepSpace||(n=n.trim()),t.keepEndPunct===!1&&(e[0][0].tags.has("Emoticon")||(n=n.replace(sa,"")),e.at(-1).at(-1).tags.has("Emoticon")||(n=Fd(n),t.keepSpace||(n=n.trimEnd())),n.endsWith("'")&&!n.endsWith("s'")&&(n=n.replace(/'/,""))),t.cleanWhitespace===!0&&(n=n.trim()),n};var ia={whitespace:"some",punctuation:"some",unicode:"some"},lo={text:{form:"text"},normal:{...ia,case:"some",form:"normal"},machine:{...ia,keepSpace:!1,case:"none",form:"machine"},root:{...ia,keepSpace:!1,case:"some",form:"root"},implicit:{form:"implicit"}};lo.clean=lo.normal;lo.reduced=lo.root;var yr=lo;var Vd=[],hn=0;for(;hn<64;hn++)Vd[hn]=0|Math.sin((hn+1)%Math.PI)*4294967296;var P1=function(e){let t,n,r,o=decodeURI(encodeURI(e))+"\x80",s=o.length,i=[t=1732584193,n=4023233417,~t,~n],a=[];for(e=--s/4+2|15,a[--e]=s*8;~s;)a[s>>2]|=o.charCodeAt(s)<<8*s--;for(hn=o=0;hn<e;hn+=16){for(s=i;o<64;s=[r=s[3],t+((r=s[0]+[t&n|~t&r,r&t|~r&n,t^n^r,n^(t|~r)][s=o>>4]+Vd[o]+~~a[hn|[o,5*o+1,3*o+5,7*o][s]&15])<<(s=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21][4*s+o++%4])|r>>>-s),t,n])t=s[1]|0,n=s[2];for(o=4;o;)i[--o]+=s[o]}for(e="";o<32;)e+=(i[o>>3]>>(1^o++)*4&15).toString(16);return e},Vn=P1;var S1={text:!0,terms:!0},Hd={case:"none",unicode:"some",form:"machine",punctuation:"some"},js=(e,t)=>ao(e,{...t,keepPunct:!0},!1),en={text:e=>js(e),normal:e=>js(e,yr.normal),implicit:e=>js(e,yr.implicit),machine:e=>ao(e,Hd,!1),root:e=>ao(e,{...Hd,form:"root"},!1),hash:e=>Vn(js(e)),offset:e=>{let t=en.text(e).length,n=e[0].pre+e[0].text,r=e[0].pre.length-(n.length-n.trimStart().length);return{index:e[0].offset.index,start:e[0].offset.start-r,length:t}},terms:e=>e.map(t=>({...t,tags:[...t.tags]})),confidence:(e,t,n)=>t.eq(n).confidence(),syllables:(e,t,n)=>t.eq(n).syllables(),sentence:(e,t,n)=>t.eq(n).fullSentence().text(),dirty:e=>e.some(t=>t.dirty===!0),universal:e=>e.map(t=>t.universal)};en.sentences=en.sentence;en.clean=en.normal;en.reduced=en.root;var N1=function(e,t){return t||={},typeof t=="string"&&(t={}),t={...S1,...t},t.offset&&e.compute("offset"),t.universal&&e.compute("universal"),e.docs.map((n,r)=>{let o={};return Object.keys(t).forEach(s=>{t[s]&&en[s]&&(o[s]=en[s](n,e,r))}),o})},aa={json:function(e){let t=N1(this,e);return typeof e=="number"?t[e]:t}};aa.data=aa.json;var Rd=aa;var E1=function(e){let t=this.methods.one.debug||{};return(!e||!Object.hasOwn(t,e))&&(e="tags"),t[e](this),this},Jd=E1;var T1=function(e){let t=e.pre||"",n=e.post||"";return t+e.text+n},O1=function(e,t){let n={};return Object.keys(t).forEach(r=>{e.match(r).fullPointer.forEach(s=>{n[s[3]]={fn:t[r],ptr:s}})}),n},z1=function(e,t){let n=O1(e,t),r="";return e.docs.forEach(o=>{for(let s=0;s<o.length;s+=1){let i=o[s];if(Object.hasOwn(n,i.id)){let{fn:a,ptr:l}=n[i.id],c=e.update([l]);r+=o[s].pre||"",r+=a(c),s+=l[2]-l[1]-1,r+=o[s].post||""}else r+=T1(i)}}),r},la=z1;var D1=new Set(["Hyphenated","Prefix","SlashedTerm"]),Gd=function(e,t){let n=t[e];if(!n||!n.parents||n.parents.length===0)return e;for(let r=0;r<n.parents.length;r+=1){let o=n.parents[r];if(t[o]&&(!t[o].parents||t[o].parents.length===0))return o}return n.parents.at(-1)},L1=function(e,t){let n=Array.from(e.tags||[]);if(n.length===0)return"-";let r=n.find(o=>!D1.has(Gd(o,t)))||n[0];return Gd(r,t)},M1=function(e,t){let n=Object.create(null);for(let r in e){let o=e[r],s=o.aliases===void 0?o.alias:o.aliases[0];s&&t[s]===r&&(n[r]=s)}return n},B1=function(e,t){let n=t.model.one.tagSet,r=M1(n,t.model.one.tagAliases);return e.docs.map(o=>{let s=Cs(o),i=o.map(a=>{let l=L1(a,n);return r[l]||l}).join(",");return`${s} {${i}}`}).join(`
`)},Ud=B1;var I1=function(e){let t=new Map;return e.forEach(r=>{t.set(r,(t.get(r)??0)+1)}),Array.from(t,([r,o])=>({normal:r,count:o})).sort((r,o)=>o.count-r.count)},mt={text:e=>e.text(),normal:e=>e.text("normal"),root:e=>e.text("root"),machine:e=>e.text("machine"),hash:e=>Vn(e.text()),spec:e=>Ud(e,e.world),json:e=>e.json(),offset:e=>(e.compute("offset"),e.json({offset:!0})),array:e=>e.docs.map(Cs).filter(t=>t),freq:e=>I1(e.json({normal:!0}).map(t=>t.normal)),terms:e=>e.docs.flatMap(t=>t.map(n=>n.text).filter(Boolean)),tags:e=>e.docs.map(t=>t.reduce((n,r)=>(n[r.implicit||r.normal]=Array.from(r.tags),n),{})),"best-tag":e=>(e.compute("tagRank"),e.docs.map(t=>t.map(n=>n.tagRank?.[0]?`#${n.tagRank[0]}`:"").join(" ")).join(`
`)),debug:e=>e.debug()};mt.reduced=mt.machine;mt.md5=mt.hash;mt.offsets=mt.offset;mt.frequency=mt.freq;mt.topk=mt.freq;var F1=function(e){return ot(e)?la(this,e):Object.hasOwn(mt,e)?mt[e](this):this.text()},W1={debug:Jd,out:F1,wrap:function(e){return la(this,e)}},qd=W1;var V1=/^\s+[-—]\s+$/,Kd={text:function(e){let t={};if(e&&typeof e=="string"&&Object.hasOwn(yr,e)?t={...yr[e]}:e&&ot(e)&&(t={...e}),t.keepSpace===void 0&&!this.isFull()&&(t.keepSpace=!1),t.keepEndPunct===void 0&&this.pointer){let n=this.pointer[0],r=this.docs.at(-1)?.at(-1);n?.[1]||V1.test(r?.post)?t.keepEndPunct=!1:t.keepEndPunct=!0}return t.keepPunct===void 0&&(t.keepPunct=!0),t.keepSpace===void 0&&(t.keepSpace=!0),Wd(this.docs,t)}};var H1={...qd,...Kd,...Rd,...Id},R1=function(e){Object.assign(e.prototype,H1)},Qd=R1;var J1=function(e,t){return t.one.tagSet&&(e=e.map(n=>Object.hasOwn(t.one.tagSet,n)?(Li[t.one.tagSet[n].color]||Dt)(n):n)),e.join(", ")},G1=function(e){console.log("%c -=-=- ","background-color:#6699cc;"),e.forEach(t=>{console.groupCollapsed(t.text());let n=t.docs[0].map(r=>({text:r.implicit?"["+r.implicit+"]":r.text||"-",tags:"["+Array.from(r.tags).join(", ")+"]"}));console.table(n,["text","tags"]),console.groupEnd()})},U1=function(e){if(typeof window<"u"&&window.document){G1(e);return}let{docs:t,model:n}=e;t.length===0&&console.log(Dt(`
     \u2500\u2500\u2500\u2500\u2500\u2500`)),t.forEach(r=>{console.log(Dt(`
  \u256D\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500`)),r.forEach(o=>{let s=[...o.tags||[]],i=o.text||"-";o.sense&&(i=`{${o.normal}/${o.sense}}`),o.implicit&&(i="["+o.implicit+"]"),i=fn(i);let a="'"+i+"'";if(o.frozen===!0&&(a+=" \u2744\uFE0F"),o.reference){let c=e.update([o.reference]).text("normal");a+=` - ${Be(pn("["+c+"]"))}`}a=a.padEnd(18);let l=Dt("  \u2502 ")+pn(a)+"  - "+J1(s,n);console.log(l)})}),console.log(`
`)},Yd=U1;var Zd={Noun:Dt,Verb:rt,Adjective:fn,Pivot:Xe},q1=e=>{console.log(""),e.docs.forEach(t=>{let n=t.map(r=>{let o=r.implicit||r.normal;return Object.hasOwn(Zd,r.chunk)?Zd[r.chunk](o):o});console.log(n.join(" "),`
`)}),console.log(`
`)},Xd=q1;var K1=55,ca=27,ef="\u2026",tf=(e,t,n)=>{let r=!1,o=()=>(n?e.join("").trimStart():e.join("").trimEnd()).length+(r?2:0);for(;e.length>0&&o()>t;)n?e.shift():e.pop(),r=!0;return r},Q1=(e,t,n)=>{let r=[[],[],[]];e.forEach((f,d)=>{let b=(f.pre+f.text+f.post).replace(/\s+/g," "),y=r[(d>=t?1:0)+(d>=n?1:0)];b.trim()===""&&y.length>0?y[y.length-1]=(y.at(-1)+b).replace(/\s+/g," "):y.push(b)});let[o,s,i]=r,a=(tf(o,ca,!0)?ef+" ":"")+o.join("").trimStart(),l=s.join(""),c=tf(i,K1-ca-l.length,!1),u=i.join("").trimEnd()+(c?" "+ef:"");return u===""&&(l=l.trimEnd()),[" ".repeat(Math.max(0,ca-a.length))+a,l,u]},Y1=function(e){let t=typeof window<"u"&&window.document;e.fullPointer.forEach(([n,r,o])=>{let[s,i,a]=Q1(e.document[n],r,o);t?console.log("%c"+s+"%c"+i+"%c"+a,"color:grey","color:green","color:grey"):console.log(pr(s)+rt(i)+(a?pr(a):""))})},nf=Y1;var Z1={tags:Yd,chunks:Xd,highlight:nf},ua=Z1;var X1=/\{(?=[^{]*$)/,rf=/\}[ \t]*#(.*)$/s,ev=function(e=""){let[t,n]=e.split(X1);if(n===void 0){let s=t.match(/\s#(.*)$/s)?.[1]||"";return{text:t.replace(/\s#.*$/s,"").trim(),tags:null,comment:s.trim()}}let r=(n.match(rf)?.[1]||"").trim();n=n.replace(rf,"}"),n=n.split(",").map(s=>s.trim());let o=n[n.length-1];return n[n.length-1]=o.replace(/\}$/,""),n=n.map(s=>s.split("|").map(i=>i.trim())),n.length===1&&n[0].length===1&&n[0][0]===""&&(n=[]),{text:t.trim(),tags:n,comment:r}},Ps=function(e=""){let t=[];return e.split(`
`).forEach((n,r)=>{n.trim()&&!/^\s*#/.test(n)&&t.push({line:r+1,...ev(n)})}),t},co=function(e,t){return e.some(n=>n.some(r=>r!=="."&&!/^!?#?[a-z][a-z0-9]*$/i.test(r)))?null:e.map(n=>(n=n.map(r=>{if(r===".")return".";let o=r.startsWith("!"),s=r.replace(/^!?#?/,"");return(o?"!#":"#")+(t[s]||s)}),n.length>1?`(${n.join(" && ")})`:n[0])).join(" ")},da=(e,t,n)=>{let r=e.terms();e.docs.flat().forEach(o=>o.tags.clear()),t?.forEach((o,s)=>{let i=o.filter(a=>a!=="."&&!a.startsWith("!")).map(a=>(a=a.replace(/^#/,""),n[a]||a));r.eq(s).tag(i,"fromSpec")})};var of=new WeakMap,tv=new Set,nv=e=>{if(!e||e.length===0)return tv;let t=of.get(e);return t||(t=new Set(e),of.set(e,t)),t},sf=e=>e.charAt(0).toUpperCase()+e.substring(1),gt=(e,t)=>(e=e.replace(/^#/,""),t?.[e]||t?.[sf(e)]||sf(e)),tn=nv;var rv=(e,t,n)=>{let r=e.docs.flat(),o=t.map(a=>co([a],n)),s=co(t,n);if(r.length===t.length&&s!==null&&e.has(s))return[];let i=[];return r.length!==t.length&&i.push({code:"length",expected:t.length,actual:r.length,message:`expected ${t.length} terms, got ${r.length}`}),e.compute("tagRank"),t.forEach((a,l)=>{let c=r[l],u=c?Array.from(c.tags):[],f={term:l+1,word:c?.implicit||c?.text||"",expected:a,actual:u};if(o[l]===null){i.push({...f,code:"syntax",message:`term ${l+1}: invalid slot ${a.join("|")}`});return}if(!c)return;let d=[];if(a.forEach(b=>{if(b===".")return;let y=b.startsWith("!"),E=b.replace(/^!?#?/,""),q=c.tags.has(gt(E,n));y&&q?d.push(`unexpected #${E}`):!y&&!q&&d.push(`missing #${E}`)}),d.length>0){let b=c.tagRank?.[0]||u.at(-1)||"Untagged";i.push({...f,code:"tags",message:`term ${l+1} '${f.word}': #${b}, ${d.join(", ")}`})}}),i.length===0&&i.push({code:"match",message:"tags align, but the sentence pattern did not match"}),i},fa=rv;var af=(e,t,n,r)=>{let o=e.docs.flat(),s=new Set(n.filter(d=>d.term).map(d=>d.term-1)),i=new Set(n.filter(d=>d.code==="syntax").map(d=>d.term-1)),a=n.some(d=>d.code==="match"),l=0;o.forEach((d,b)=>{d.text&&(l=b),(s.has(b)||b>=t.length||a)&&s.add(l)});let c=o.map((d,b)=>{let y=s.has(b)&&d.text?Xe(d.text):d.text;return d.pre+y+d.post}).join("").trim(),u=t.map((d,b)=>{let y=o[b];return!y||i.has(b)||a?Xe(d.join("|")):d.map(E=>{if(E===".")return E;let q=E.startsWith("!"),ge=E.replace(/^!?#?/,"");return y.tags.has(gt(ge,r))===q?Xe(E):E}).join("|")}).join(","),f=t.length===0?Xe("{}"):`{${u}}`;return`${c} ${f}`},lf=(e,t,n)=>{let r=t===null?"":` {${t.map(o=>o.join("|")).join(",")}}`;return n?`${Xe("\u2717")} ${e}${Be(r)} - ${Xe(n)}`:`${rt("\u2713")} ${rt(Be(e))}${Be(r)}`};var cf=function(e,{tags:t="ignore",failures:n="ignore",verbose:r=!1}={}){if(!["ignore","use"].includes(t)||!["ignore","throw","retain","log"].includes(n))throw new Error("Invalid fromSpec options");let o=this.world().model.one.tagAliases,s=this("");return s.failures=[],Ps(e).forEach(({line:i,text:a,tags:l})=>{let c=t==="use"?this.tokenize(a):this(a),u=[];if(l!==null&&(t==="use"||n!=="ignore")){let d=c.docs.reduce((E,q)=>E+q.length,0),b=co(l,o),y=d===l.length&&b!==null;if(t==="use"&&!y&&n!=="log"){let E=fa(c,l,o);throw new Error(`${a} - ${E.map(q=>q.message).join("; ")}`)}t==="use"&&da(c,y?l:null,o),n!=="ignore"&&(u=fa(c,l,o).map(E=>({line:i,text:a,...E})),s.failures.push(...u))}else t==="use"&&da(c,null,o);let f=u.map(d=>d.message).join("; ");if(n==="log"&&u.length>0?console.error(af(c,l,u,o)):(r||H.spec)&&console.log(lf(a,l,f)),u.length>0&&n==="throw")throw new Error(`${a} - ${f}`);if(!(n==="retain"&&l!==null&&u.length===0)&&c.found){let d=s.document.at(-1)?.at(-1);d&&(d.post+=`
`),s.document.push(...c.docs)}}),s},uf=function(e,t=!0,n=!1){let r=this.fromSpec(e,{tags:"ignore",failures:"retain",verbose:t});if(n&&r.failures.length>0){let o=r.failures[0];throw new Error(`${o.text} - ${o.message}`)}return r};var df={lib:{fromSpec:cf,testSpec:uf},api:Qd,methods:{one:{hash:Vn,debug:ua,parseSpec:Ps}}};var ov=function(e,t){let[n,r]=e,o=t[1],s=t[2],i={};if(r<o){let a=o<e[2]?o:e[2];i.before=[n,r,a]}return i.match=t,e[2]>s&&(i.after=[n,s,e[2]]),i},sv=function(e,t){return e[1]<=t[1]&&t[2]<=e[2]},iv=function(e){let t=[];return e.forEach(n=>{let r=t[t.length-1];if(r&&n[1]<r[2]){t[t.length-1]=[n[0],r[1],Math.max(r[2],n[2])];return}t.push(n)}),t},av=function(e,t){let n=Mt(t),r=[];return e.forEach(o=>{let[s]=o,i=n[s]||[];if(i=i.filter(l=>sv(o,l)),i.length===0){r.push({passthrough:o});return}i=i.sort((l,c)=>l[1]-c[1]),i=iv(i);let a=o;i.forEach((l,c)=>{let u=ov(a,l);i[c+1]?(r.push({before:u.before,match:u.match}),u.after&&(a=u.after)):r.push(u)})}),r},ff=av;var lv=function(e,t,n){for(let r=0;r<20;r+=1)for(let o of[n-r,n+r])if(t[o]){let s=t[o].findIndex(i=>i.id===e);if(s!==-1)return[o,s]}return null},cv=function(e,t){let[n,r,,,o]=e,s=t[n],i=s.findIndex(a=>a.id===o);return i===-1?(e[2]=t[n].length,e[4]=s.length>0?s[s.length-1].id:null):e[2]=i+1,t[n].slice(r,e[2])},uv=function(e,t){let n=[];return e.forEach((r,o)=>{if(!r)return;let[s,i,a,l,c]=r,u=t[s]||[];if(i===void 0&&(i=0),a===void 0&&(a=u.length),l&&(!u[i]||u[i].id!==l)){let f=lv(l,t,s);if(f!==null){let d=a-i;u=t[f[0]].slice(f[1],f[1]+d);let b=u[0]?u[0].id:null;c=t[f[0]].some(y=>y.id===c)?c:void 0,r=[f[0],f[1],f[1]+d,b,c],e[o]=r}else u=u.slice(i,a),r[3]=u[0]?u[0].id:null}else u=u.slice(i,a);u.length!==0&&i!==a&&(c&&u[u.length-1].id!==c&&(u=cv(r,t)),n.push(u))}),n=n.filter(r=>r.length>0),n},pf=uv;var dv=e=>e.flat(),mf={one:{termList:dv,getDoc:pf,pointer:{indexN:Mt,splitAll:ff}}};var fv=function(e){let t=e.map(r=>r.slice(0,3)).sort((r,o)=>r[1]-o[1]),n=[];return t.forEach(r=>{let o=n.at(-1);if(!o||r[1]>=o[2]){n.push(r);return}r[2]>o[2]&&(o[2]=r[2])}),n},pv=function(e,t){let n=[],r=Mt(t);return e.forEach(o=>{let s=r[o[0]]||[];if(s=s.filter(l=>o[1]<=l[1]&&l[2]<=o[2]),s.length===0){n.push(o);return}s.length>1&&(s=fv(s));let i=o[0],a=o[1];s.forEach(l=>{l[1]>a&&n.push([i,a,l[1]]),a=l[2]}),o[2]>a&&n.push([i,a,o[2]])}),n},pa=pv;var mv=function(e,t){let n=e[1]<t[1]?t[1]:e[1],r=e[2]>t[2]?t[2]:e[2];return n<r?[e[0],n,r]:null},gv=function(e,t){let n=Mt(t),r=[];return e.forEach(o=>{let s=n[o[0]]||[];s=s.filter(i=>cs(o,i)),s.length!==0&&s.forEach(i=>{let a=mv(o,i);a&&r.push(a)})}),r},gf=gv;var hf=function(e,t){return e.map(n=>{let[r,o]=n;return t[r]&&t[r][o]&&(n[3]=t[r][o].id),n})},_f=(e,t)=>e.toView(hf(t,e.document)),ma=e=>function(t){return t=us(t,this),_f(this,e(this.fullPointer,t.fullPointer))},Ft={};Ft.union=ma(Bn);Ft.and=Ft.union;Ft.intersection=ma(gf);Ft.not=ma(pa);Ft.difference=Ft.not;Ft.complement=function(){return _f(this,pa(this.all().fullPointer,this.fullPointer))};Ft.settle=function(){let e=this.fullPointer;return e.forEach(t=>{e=Bn(e,[t])}),e=hf(e,this.document),this.update(e)};var hv=function(e){Object.assign(e.prototype,Ft)},bf=hv;var wf={methods:mf,api:bf};var yf={buildNet:function(e){let n=this.methods().one.buildNet(e,this.world());return n.isNet=!0,n}};var _v=function(e){e.prototype.sweep=function(t,n={}){let{world:r,docs:o}=this,{methods:s}=r,i=s.one.bulkMatch(o,t,this.methods,n);n.tagger!==!1&&s.one.bulkTagger(i,o,this.world),i=i.map(l=>{let c=l.pointer,u=o[c[0]][c[1]],f=c[2]-c[1];return u.index&&(l.pointer=[u.index[0],u.index[1],u.index[1]+f]),l});let a=i.map(l=>l.pointer);return i=i.map(l=>(l.view=this.update([l.pointer]),delete l.regs,delete l.needs,delete l.pointer,delete l._expanded,l)),{view:this.update(a),found:i}}},vf=_v;var bv=(e,t)=>{let n=o=>Array.isArray(o)?o.map(n):typeof o!="string"?o:o.trim().split(/ +/).map(s=>gt(s,t)).join(" "),r=o=>typeof o=="string"&&o.startsWith("#")?"#"+n(o):o;e.tag!==void 0&&(e.tag=n(e.tag)),e.unTag!==void 0&&(e.unTag=n(e.unTag)),e.hook!==void 0&&(e.hook=r(e.hook)),e.ifNo!==void 0&&(e.ifNo=[e.ifNo].flat().map(r))},$f=bv;var ga=e=>!!(e&&!e.optional&&!e.negative&&!e.greedy&&!e.choices&&!e.anything&&!e.regex&&!e.method),ha=(e,t)=>!ga(e)||!e[t]?null:e;var Ss=function(e){return e.optional===!0||e.negative===!0||e.fuzzy===!0?null:e.tag?"#"+e.tag:e.word?e.word:e.switch?`%${e.switch}%`:null},kf=function(e,t){return e.some(n=>n.optional||n.negative?!1:Ss(n)===t?!0:n.operator==="and"&&n.choices&&n.choices.some(r=>kf(r,t)))},wv=function(e){let t=[];return e.forEach(n=>{t.push(Ss(n)),n.operator==="and"&&n.choices&&!n.optional&&!n.negative&&n.choices.forEach(r=>{r.forEach(o=>{t.push(Ss(o))})})}),t.filter(n=>n)},yv=function(e){return e.flatMap(t=>t.fastOr&&!t.optional&&!t.negative?Array.from(t.fastOr):Ss(t)||[])},vv=function(e){let t=[],n=0;return e.forEach(r=>{if(r.operator==="or"&&!r.optional&&!r.negative&&!r.fuzzy){let o=Array.from(r.fastOr||[]);if(r.choices){let s=r.choices.map(yv);if(s.some(i=>i.length===0))return;o=o.concat(s.flat())}t.push(...o),n+=1}}),{wants:t,count:n}},$v=function(e,t){let n=t.methods.one.parseMatch;return e.forEach(r=>{if($f(r,t.model.one.tagAliases),r.regs=n(r.match,{},t),r.fixed=As(r.regs),r.checkFirst=ga(r.regs[0]),r.startTerm=ha(r.regs[0],"start"),r.endTerm=ha(r.regs[r.regs.length-1],"end"),r.notIf&&(r.notIf=n(r.notIf,{},t)),r.needs=wv(r.regs),r.hook!==void 0&&(typeof r.hook!="string"||!r.needs.includes(r.hook)||!kf(r.regs,r.hook)))throw new Error(`Invalid hook "${r.hook}" for match "${r.match}": use a required word, #Tag, or %Switch%.`);let{wants:o,count:s}=vv(r.regs);r.wants=o,r.minWant=s,r.minWords=r.regs.filter(i=>!i.optional).length,r.minLength=ys(r.regs)}),e},xf=$v;var kv=function(e,t,n){let r=Object.create(null),o=new Set,s=Object.keys(t).length;return e.forEach((i,a)=>{if(o.has(i))return;o.add(i);let l=null,c=s;for(let y=0;y<i.needs.length;y+=1){let E=i.needs[y];(l===null||t[E].length<t[l].length)&&(l=E),c=Math.min(c,n[E])}i.hook!==void 0&&(l=i.hook);let u=[...new Set(i.wants)].filter(y=>n[y]<c).sort((y,E)=>n[y]-n[E]),f=l===null?[...new Set(i.wants)]:[l],d=[...new Set(i.needs)].filter(y=>y!==l),b={rule:i,order:a,rank:c,earlier:u,needs:d,single:f.length===1};for(let y=0;y<f.length;y+=1){let E=f[y];r[E]||=[],r[E].push(b)}}),r},Af=kv;var xv=function(e,t){e=xf(e,t);let n={};e.forEach(s=>{s.needs.concat(s.wants).forEach(i=>{n[i]=Array.isArray(n[i])?n[i]:[],n[i].push(s)})});let r=Object.create(null);Object.keys(n).forEach((s,i)=>{r[s]=i;let a=new Set;n[s]=n[s].filter(l=>a.has(l)?!1:(a.add(l),!0))});let o=e.filter(s=>s.needs.length===0&&s.wants.length===0);return{hooks:n,hookOrder:r,index:Af(e,n,r),always:o}},Cf=xv;var Av=(e,t,n,r=e.needs)=>{let o=n.length;if(!(o>=e.minWords))return!1;for(let s=0;s<r.length;s+=1)if(!t.has(r[s]))return!1;if(e.ifNo!==void 0){for(let s=0;s<e.ifNo.length;s+=1)if(t.has(e.ifNo[s]))return!1}if(e.wants.length>0){let s=0;for(let i=0;i<e.wants.length&&!(t.has(e.wants[i])&&(s+=1,s>=e.minWant));i+=1);if(!(s>=e.minWant))return!1}return!(o&&e.startTerm&&!Xt(n[0],e.startTerm,0,o)||o&&e.endTerm&&!Xt(n[o-1],e.endTerm,o-1,o))},Ns=Av;var Cv=function(e,t,n,r){let o=[],s=new Set;return e.forEach(i=>{let a=t[i];if(Array.isArray(a))for(let l=0;l<a.length;l+=1){let c=a[l],u=c;if(typeof c.order=="number"&&(u=c.order),c.single!==!0){if(s.has(u))continue;s.add(u)}if(!Ns(c.rule,e,r,c.needs))continue;let f=c.rank;for(let d=0;d<c.earlier.length;d+=1){let b=c.earlier[d];if(e.has(b)){f=n[b];break}}f===c.rank?o.push(c):o.push({rule:c.rule,rank:f,order:c.order})}}),o.sort((i,a)=>i.rank-a.rank||i.order-a.order),o.map(i=>i.rule)},jv=function(e,t,n){let{hooks:r,index:o,always:s}=t,{hookOrder:i}=t;i||(i=Object.create(null),Object.keys(r).forEach((l,c)=>{i[l]=c}));let a=e.map((l,c)=>{if(o)return Cv(l,o,i,n[c]);let u=[];l.forEach(b=>{typeof i[b]=="number"&&u.push(b)}),u.sort((b,y)=>i[b]-i[y]);let f=[],d=new Set;for(let b=0;b<u.length;b+=1){let y=r[u[b]];for(let E=0;E<y.length;E+=1){let q=y[E];d.has(q)||(d.add(q),Ns(q,l,n[c])&&f.push(q))}}return f});return a.forEach((l,c)=>{for(let u=0;u<s.length;u+=1)Ns(s[u],e[c],n[c])&&l.push(s[u])}),a},jf=jv;var Pv=function(e,t,n,r){let o=[];for(let s=0;s<e.length;s+=1){let i=[t[s]];for(let a=0;a<e[s].length;a+=1){let l=e[s][a],c=n.one.match(i,l);if(c.ptrs.length>0&&(c.ptrs.forEach(u=>{u[0]=s,o.push({...l,pointer:u})}),r.matchOne===!0))return[o[0]]}}return o},Pf=Pv;var Sv=function(e,t,n,r={}){let o=n.one.cacheDoc(e),s=jf(o,t,e);return Pf(s,e,n,r)},Sf=Sv;var Nv=function(e,t,n){if(!Object.hasOwn(n,t))return!0;let r=tn(n[t].not);if(r.size===0)return!0;for(let o of e.tags)if(r.has(o))return!1;return!0},Es=Nv;var Ev=(e,t,n)=>e.every(r=>Es(r,t,n.one.tagSet)),Nf=Ev;var Tv=function(e,t,n){let{model:r,methods:o}=n,{getDoc:s,setTag:i,unTag:a}=o.one,l=o.two.looksPlural;return e.length===0?e:e.map(c=>{if(!c.tag&&!c.chunk&&!c.unTag)return;let u=c.reason||c.match,f=s([c.pointer],t)[0],d;if(c.safe===!0){if(Nf(f,c.tag,r)===!1||f[f.length-1].post==="-")return;typeof c.tag=="string"&&Object.hasOwn(r.one.tagSet,c.tag)&&(d=r.one.tagSet[c.tag])}if(c.tag!==void 0&&(i(f,c.tag,n,c.safe,`[post] '${u}'`,d),c.tag==="Noun"&&l)){let b=f[f.length-1];l(b.text)?i([b],"Plural",n,c.safe,"quick-plural"):i([b],"Singular",n,c.safe,"quick-singular")}c.unTag!==void 0&&(Array.isArray(c.unTag)?c.unTag:[c.unTag]).forEach(y=>a(f,y,r.one.tagSet,u)),c.tag!==void 0&&c.freeze===!0&&f.forEach(b=>b.frozen=!0),c.chunk&&f.forEach(b=>b.chunk=c.chunk)})},Ef=Tv;var Tf={buildNet:Cf,bulkMatch:Sf,bulkTagger:Ef};var Of={lib:yf,api:vf,methods:{one:Tf}};var Df=/ /,zf=function(e,t){(t==="Noun"||t==="Verb")&&(e.chunk=t)},Lf=function(e,t,n,r,o,s){if(e.tags.has(t)||t===".")return null;e.frozen===!0&&(r=!0);let i=H.tags?H.before(e):null,a=n[t];if(a){if(a!==o&&a.not&&a.not.length>0){let l=tn(a.not);for(let c of e.tags)if(l.has(c)){if(r===!0)return null;e.tags.delete(c)}}if(a.parents&&a.parents.length>0)for(let l=0;l<a.parents.length;l+=1)e.tags.add(a.parents[l]),zf(e,a.parents[l])}return e.tags.add(t),e.dirty=!0,zf(e,t),i&&H.log(e,i,s),!0},Ov=function(e,t,n,r,o,s){let i=t.split(Df);e.forEach((a,l)=>{let c=i[l];c&&Lf(a,gt(c,r),n,o,void 0,s)})},Mf=function(e,t,n={},r,o,s){let i=n.model.one.tagSet||{};if(t){if(Array.isArray(t)){t.forEach(a=>Mf(e,a,n,r,o));return}if(typeof t!="string"){console.warn(`compromise: Invalid tag '${t}'`);return}if(t=t.trim(),Df.test(t)){Ov(e,t,i,n.model.one.tagAliases,r,o);return}t=gt(t,n.model.one.tagAliases);for(let a=0;a<e.length;a+=1)Lf(e[a],t,i,r,s,o)}},Bf=Mf;var zv=function(e,t,n,r="untag"){t=t.trim().replace(/^#/,"");let o=tn(n[t]?.children);for(let s=0;s<e.length;s+=1){let i=e[s];if(i.frozen===!0)continue;let a=H.tags?H.before(i):null;if(t==="*"){i.tags.clear(),a&&H.log(i,a,r);continue}if(o.size>0)for(let l of i.tags)o.has(l)&&i.tags.delete(l);i.tags.delete(t),a&&H.log(i,a,r)}},_n=zv;var Dv=function(e){return e.children=e.children||[],e._cache=e._cache||{},e.props=e.props||{},e._cache.parents=e._cache.parents||[],e},_a=Dv;var Lv=e=>{let t=new Map,n=e.map(r=>[r,!1]);for(;n.length>0;){let[r,o]=n.pop();if(o)t.set(r,2);else{if(t.get(r)===1)throw new Error("[Grad] - cyclic input");if(!t.has(r)){t.set(r,1),n.push([r,!0]);for(let s of r.children||[])n.push([s,!1])}}}return t.keys()},If=Lv;var Mv=function(e){let t=new Map;e.forEach(r=>{_a(r),t.set(r.id,r)});let n=_a({});return e.forEach(r=>{if(r.parent){if(t.has(r.parent)){let o=t.get(r.parent);delete r.parent,o.children.push(r)}else console.warn(`[Graph] - missing node '${r.parent}'`);return}n.children.push(r)}),If(e),n},Ff=Mv;var Bv=(e,t,n=!0)=>{let r=n?[]:null,o=[e];for(;o.length>0;){let s=o.pop();if(n&&r.push(s),s.children)for(let i=s.children.length-1;i>=0;i-=1){let a=s.children[i];t&&t(s,a),o.push(a)}}return r},vr=Bv;var Iv=e=>{vr(e,(t,n)=>{t.id&&(n._cache.parents=t._cache.parents.concat([t.id]))},!1)},Wf=Iv;var Fv=(e,t)=>(t.not&&(e.not=new Set([...e.not,...t.not])),Array.isArray(t.also)&&(e.also===void 0||Array.isArray(e.also))?e.also=t.also.concat(e.also||[]):e.also===void 0&&(e.also=t.also),e.is===void 0&&(e.is=t.is),e.novel===void 0&&(e.novel=t.novel),e),Wv=e=>{vr(e,(t,n)=>{n.props=Fv(n.props,t.props)},!1)},Vf=Wv;var Vv=function(e){let t=vr(e),n=t[0];return n&&!n.id&&Object.keys(n.props).length===0&&t.shift(),t},Hf=Vv;var ba=class{constructor(t){Object.defineProperty(this,"json",{enumerable:!1,value:t,writable:!0})}cache(){return Wf(this.json),this}fillDown(){return Vf(this.json),this}toArray(){return Hf(this.json)}},Hv=e=>new ba(Ff(e)),Rf=Hv;var Rv={Noun:"blue",Verb:"green",Negative:"green",Date:"red",Value:"red",Adjective:"magenta",Connector:"cyan",Determiner:"cyan",Hyphenated:"cyan",Adverb:"cyan"},Hn=Rv;var Jv=function(e){if(Object.hasOwn(Hn,e.id))return Hn[e.id];if(Object.hasOwn(Hn,e.is))return Hn[e.is];let t=e._cache.parents.find(n=>Hn[n]);return Hn[t]},Gv=function(e){let t={},n=a=>Object.keys(t).forEach(a);e.forEach(a=>{let{not:l,also:c,is:u,novel:f}=a.props,d=a._cache.parents;c&&(d=d.concat(c)),t[a.id]={is:u,not:l,novel:f,also:c,parents:d,children:[],color:Jv(a),alias:a.aliases===void 0?a.alias:a.aliases[0],aliases:a.aliases}});let r=new Set,o=new Set,s=function(a){if(r.has(a))return t[a].parents;if(o.has(a))throw new Error(`compromise: cyclic tag inheritance at '${a}'`);o.add(a);let l=new Set;return t[a].parents.forEach(c=>{t[c]&&s(c).forEach(u=>l.add(u)),l.add(c)}),t[a].parents=Array.from(l),o.delete(a),r.add(a),t[a].parents};n(s),n(a=>{t[a].parents.forEach(l=>{t[l]&&t[l].children.push(a)})});let i={};return n(a=>{i[a]=t[a].not}),n(a=>{let l=new Set(i[a]);t[a].parents.forEach(u=>{for(let f of i[u]||[])l.add(f)}),Array.from(l).forEach(u=>{t[u]&&t[u].children.forEach(f=>l.add(f))}),t[a].not=Array.from(l),tn(t[a].not),tn(t[a].children);let c=[a,...t[a].parents].filter(u=>l.has(u));if(c.length>0){let u=c.map(f=>`#${f}`).join(", ");console.warn(`compromise: contradictory tag '#${a}' requires and excludes: ${u}`)}}),t},Jf=Gv;var Uv=(e,t)=>{let n=Object.create(null);return Object.keys(e).forEach(r=>{n[r]=r}),Object.keys(e).forEach(r=>{let o=e[r];(o.aliases===void 0?[o.alias]:[o.aliases].flat()).forEach(i=>{if(i==null)return;if(typeof i!="string"||!/^[\p{L}_][\p{L}\p{M}\p{N}_-]*$/u.test(i))throw new Error(`compromise: invalid alias for '#${r}'`);(t?[i,t(i)]:[i]).forEach(l=>{if(Object.hasOwn(e,l)){if(l!==i&&l!==r)throw new Error(`compromise: tag alias '${i}' normalizes to '#${l}'`);return}if(n[l]&&n[l]!==r)throw new Error(`compromise: duplicate tag alias '${l}'`);n[l]=r})})}),n},$r=Uv;var bn=function(e){return e?typeof e=="string"?[e]:e.slice():[]},qv=function(e){let t=$r(e),n=o=>t[o]||o,r=o=>{Object.hasOwn(e,o)||(e[o]={})};return Object.keys(e).forEach(o=>{let s=e[o];s.isA&&(s.is=s.isA),s.notA&&(s.not=s.notA),typeof s.is=="string"&&(s.is=n(s.is)),s.also&&(s.also=bn(s.also).map(n)),s.not&&(s.not=bn(s.not).map(n)),s.is&&typeof s.is=="string"&&r(s.is),bn(s.also).forEach(r),bn(s.not).forEach(r)}),e},Kv=function(e,t){return e=Object.fromEntries(Object.keys({...t,...e}).map(n=>[n,{...t[n],...e[n]}])),e=qv(e),Object.keys(e).forEach(n=>{let r=e[n];r.aliases!==void 0&&(r.aliases=bn(r.aliases)),r.children=bn(r.children),r.not=bn(r.not),r.also&&(r.also=bn(r.also))}),Object.keys(e).forEach(n=>{(e[n].not||[]).forEach(o=>{e[o]&&e[o].not&&!e[o].not.includes(n)&&e[o].not.push(n)})}),e},Gf=Kv;var Qv=function(e){let t=Object.keys(e).map(r=>{let o=e[r],s={not:new Set(o.not),also:o.also,is:o.is,novel:o.novel};return{id:r,parent:o.is,props:s,children:[],alias:o.alias,aliases:o.aliases?.slice()}});return Rf(t).cache().fillDown().toArray()},Yv=function(e){return Object.entries(e).forEach(([t,n])=>{e[t]={...n,novel:!0}}),e},Zv=function(e,t){e=Object.fromEntries(Object.entries(e).map(([o,s])=>[o,{...s}])),Object.keys(t).length>0&&(e=Yv(e)),e=Gf(e,t);let n=Qv(e);return Jf(n)},Uf=Zv;var qf={one:{setTag:Bf,unTag:_n,addTags:Uf,canBe:Es}};var Kf=function(e,t){if(!e.found||!t)return null;let n=e.termList();return n.length===0?null:n},Xv={tag:function(e,t="",n){let r=Kf(this,e);return r&&(this.methods.one.setTag(r,e,this.world,n,t),this.uncache()),this},tagSafe:function(e,t=""){return this.tag(e,t,!0)},unTag:function(e,t){let n=Kf(this,e);if(n){let{methods:r,model:o}=this,{tagSet:s,tagAliases:i}=o.one;(Array.isArray(e)?e:[e]).forEach(l=>r.one.unTag(n,gt(l.trim(),i),s,t)),this.uncache()}return this},canBe:function(e){let{tagSet:t,tagAliases:n}=this.model.one;e=gt(e,n);let r=this.methods.one.canBe,o=[];U(this.document,(i,a,l,c)=>{r(i,e,t)||o.push([c,l,l+1])});let s=this.update(o);return this.difference(s)}},Qf=Xv;var e2=function(e){Object.assign(e.prototype,Qf)},Yf=e2;var t2=function(e){let t=this.world(),{model:n,methods:r}=t,o=n.one.tagSet,s=r.one.addTags,i=s(e,o),a=$r(i,l=>r.one.killUnicode(l,t));return n.one.tagSet=i,n.one.tagAliases=a,this},Zf={addTags:t2};var Xf=new Set(["Auxiliary","Possessive"]),n2=function(e,t){return e=e.sort((n,r)=>{if(Xf.has(n)||!Object.hasOwn(t,r))return 1;if(Xf.has(r)||!Object.hasOwn(t,n))return-1;let o=t[n].children||[],s=o.length;o=t[r].children||[];let i=o.length;return s-i}),e},r2=function(e){let{document:t,world:n}=e,r=n.model.one.tagSet;U(t,o=>{let s=Array.from(o.tags);o.tagRank=n2(s,r)})},ep=r2;var tp={model:{one:{tagSet:{},tagAliases:Object.create(null)}},compute:{tagRank:ep},methods:qf,api:Yf,lib:Zf};var np=new Set(".!?\u203D\u2E18\u203C\u2047\u2048\u2049\u0964\u0965\u061F\u06D4\u0589\u1362\u1367\u104B\u17D4\u3002"),wa=new Set("\u3002\uFF01\uFF1F\uFF61"),o2=new Set("\u300C\u300E\uFF08\u3010\u3014\u300A\u3008\u201C"),s2=new Set("\u300D\u300F\uFF09\u3011\u3015\u300B\u3009\u201D"),rp=/\s/,i2=/^[.!?‽⸘‼\u2047-\u2049।॥؟۔։።፧။។。]+\s$/,a2=/^(?:[.!?‽⸘‼\u2047-\u2049।॥؟۔։።፧။។。！？｡]+\s|[。！？｡]+[」』）】〕》〉”]*)$/,l2=/((?:\r?\n|\r)+)/,c2=function(e){let t=[],n=/[。！？｡]/.test(e),r=n?new Set([...np,...wa]):np;for(let o of e.split(l2)){let s=0,i=[],a=(c,u)=>{i.push(o.slice(s,c),o.slice(c,u)),s=u},l=0;for(;l<o.length;){if(!r.has(o[l])){l++;continue}let c=l;for(;l<o.length&&r.has(o[l]);)l++;if(l<o.length&&rp.test(o[l])){a(c,l+1),l++;continue}if(!n)continue;let u=c;for(;u<l;){if(!wa.has(o[u])){u++;continue}let f=u;for(;u<l&&wa.has(o[u]);)u++;let d=u;for(;d<o.length&&s2.has(o[d]);)d++;(d===u||d===o.length||rp.test(o[d])||o2.has(o[d]))&&(a(f,d),d>l&&(l=d))}}i.push(o.slice(s));for(let c=0;c<i.length;c++){let u=i[c+1];u&&(n?a2:i2).test(u)&&(i[c]+=u,i[c+1]=""),i[c]&&t.push(i[c])}}return t},op=c2;var u2=/[\p{L}\p{N}\p{So}]/u,d2=/\S/,f2=function(e){let t=[],n="";for(let r=0;r<e.length;r++){let o=e[r];if(!(o===void 0||o==="")){if(!d2.test(o)||!u2.test(o)){if(t[t.length-1]){t[t.length-1]+=o;continue}else if(e[r+1]){n+=o;continue}}t.push(n+o),n=""}}return t},sp=f2;var p2=/\p{L}/u,m2=function(e){return!!/\n$/.test(e)},g2=function(e,t){let n=t.methods.one.tokenize.isSentence,r=t.model.one.abbreviations||new Set,o=[],s="",i="",a=!1;for(let l=0;l<e.length;l++){let c=e[l];s+=c,i=(i+c).slice(-64),a||=p2.test(c),!(e[l+1]&&!n(i,r,a)&&!m2(c))&&(s.length>0&&o.push(s),s="",i="",a=!1)}return o},ip=g2;var cp=[['"','"'],["\uFF02","\uFF02"],["\u201C","\u201D","\u201E"],["\u201F","\u201D"],["\u201E","\u201D\u201C"],["\u2E42","\u201D"],["\u201A","\u2019\u2018"],["\xAB","\xBB"],["\xBB","\xAB"],["\u2039","\u203A"],["\u203A","\u2039"],["\u2035","\u2032"],["\u2036","\u2033"],["\u2037","\u2034"],["\u301D","\u301E"],["\u301F","\u301E"],["\u300C","\u300D"],["\u300E","\u300F"]],h2=new RegExp("["+cp.map(e=>e[0]).join("")+"]"),ap=function(e,t){let n=0;for(let r of e)t.includes(r)&&(n+=1);return n},lp=function(e){return h2.test(e)?cp.some(([t,n,r])=>{let o=ap(e,t);return o===0||r&&e.includes(r)?!1:t===n?o%2===1:o>ap(e,n)}):!1},_2=function(e){let t=[];for(let n=0;n<e.length;n+=1){let r=e[n];if(lp(r)){let o="";for(let s=n+1;s<e.length&&s-n<=5&&(o+=e[s],!(o.length>=280));s+=1)if(!lp(r+o)){r+=o,n=s;break}}t.push(r)}return t},up=_2;var dp=/[(\uFF08]/g,fp=/[)\uFF09]/g,b2=/(^|\s)(?:[:;][()]|:[-^][()]|[()][-^]?:|=\()(?=[.!?)\]”"']*(?:\s|$))/g,pp=e=>e.includes(":")||e.includes(";")||e.includes("=(")?e.replace(b2,"$1"):e,w2=function(e){let t=[];for(let n=0;n<e.length;n+=1){let r=e[n],o=pp(r),s=o.match(dp);if(s!==null&&s.length===1&&o.match(fp)===null){let i="",a=!1;for(let l=n+1;l<e.length&&l-n<=5;l+=1){i+=e[l];let c=pp(e[l]);if(i.length>=250||c.search(dp)!==-1)break;let u=c.match(fp);if(u!==null&&u.length===1){e[n]+=i,t.push(e[n]),n=l,a=!0;break}}if(a)continue}t.push(e[n])}return t},mp=w2;var y2=/[.!?\u2026]["\u201D)]\s+(?=["\u201C(]?\p{Lu})/gu,v2=/^\s*["\u201C(]/,uo=(e,t)=>e.split(t).length-1,$2=function(e,t){let n=t.methods.one.tokenize.isSentence,r=t.model.one.abbreviations||new Set,o=[];for(let s of e){let i=0,a=0,l=0,c=0,u=0;for(let f of s.matchAll(y2)){let d=f.index+f[0].length,b=s.slice(a,d);a=d,l+=uo(b,"(")-uo(b,")"),c+=uo(b,"\u201C")-uo(b,"\u201D"),u+=uo(b,'"'),!(l>0||c>0||u%2===1||v2.test(s.slice(i,i+20))||!n(s.slice(Math.max(i,f.index-64),f.index+1),r))&&(o.push(s.slice(i,d)),i=d)}o.push(s.slice(i))}return o},gp=$2;var k2=/\S/,hp=/^\s+/,x2=function(e,t){if(e||="",e=String(e),!e||typeof e!="string"||!k2.test(e))return[];let n=op(e),r=sp(n);if(r=ip(r,t),r=up(r),r=mp(r),r=gp(r,t),r.length===0)return[e];for(let o=1;o<r.length;o+=1){let s=r[o].match(hp);s!==null&&(r[o-1]+=s[0],r[o]=r[o].replace(hp,""))}return r},_p=x2;var A2=function(e){let t=/^[0-9]{1,4}(:[0-9][0-9])?([a-z]{1,2})? ?[-–—] ?$/,n=/^[0-9]{1,4}([a-z]{1,2})? ?$/;for(let r=0;r<e.length-1;r+=1)e[r+1]&&t.test(e[r])&&n.test(e[r+1])&&(e[r]=e[r]+e[r+1],e[r+1]=null);return e},bp=A2;var C2=/\p{L} ?\/ ?\p{L}+$/u,j2=function(e){for(let t=1;t<e.length-1;t++)C2.test(e[t])&&(e[t-1]+=e[t]+e[t+1],e[t]=null,e[t+1]=null);return e},wp=j2;var P2=/\S/,S2=/^[!?.]+$/,N2=/(\S+)/,E2=new Set(Ae(`
.
?
!
:
;
-
\u2013
\u2014
--
...
(
)
[
]
"
'
\`
\xAB
\xBB
*
\u2022
`)),T2=function(e,t){let n=[],r=[];if(e||="",typeof e=="number"&&(e=String(e)),Array.isArray(e))return e;let o=e.split(N2);for(let i=0;i<o.length;i++){if(hs(o[i],t)){r=r.concat(id(o[i]));continue}r.push(o[i])}let s="";for(let i=0;i<r.length;i++){let a=r[i];P2.test(a)&&!E2.has(a)&&!S2.test(a)?(n.length>0?(n[n.length-1]+=s,n.push(a)):n.push(s+a),s=""):s+=a}return s&&(n.length===0&&(n[0]=""),n[n.length-1]+=s),n=wp(n),n=bp(n),n=n.filter(i=>i),n},yp=T2;var ya=/\p{Letter}/u,vp=/\p{Mark}/u,$p=/[\p{Number}\p{Currency_Symbol}]/u,O2=/^[a-z]\.([a-z]\.)+/i,z2=/[sn]['’]$/,D2=/^['’](tis|twas|em|cause|til|bout|round)\b/i,kp=/^[(+\-]?\d+(th|st|nd|rd)?[)+\-]?$/,xp={")":"(","]":"[","}":"{"},L2=function(e,t,n){let r=e[n-1],o=0;for(let s=t;s<n-1;s+=1)e[s]===xp[r]?o+=1:e[s]===r&&(o-=1);return o>0},M2=function(e,t){let{prePunctuation:n,postPunctuation:r,emoticons:o}=t.one,s=e,i=e.trim(),a="",l="",c=Array.from(e),u=0,f=c.length;if(Object.hasOwn(o,i))return{str:i,pre:a,post:" "};for(;u<f;){let d=c[u];if(n[d]===!0||(d==="+"||d==="-"||d==="(")&&kp.test(i)||ya.test(d)||$p.test(d)||(d==="'"||d==="\u2019")&&D2.test(c.slice(u).join("")))break;u++}for(;f>u;){let d=c[f-1];if(r[d]===!0||ya.test(d)||$p.test(d))break;if(vp.test(d)){let b=f-2;for(;b>=u&&vp.test(c[b]);)b--;if(b>=u&&ya.test(c[b]))break;f=b+1;continue}if(d==="."&&O2.test(s)||d==="'"&&z2.test(s)||(d==="+"||d===")")&&kp.test(i)||Object.hasOwn(xp,d)&&L2(c,u,f))break;f--}if(a=c.slice(0,u).join(""),l=c.slice(f).join(""),e=c.slice(u,f).join(""),e===""){let d=s.length;for(;d>0&&s[d-1]===" ";)d--;l=s.slice(d),e=s.slice(0,d),a=""}return{str:e,pre:a,post:l}},Ap=M2;var B2=(e,t)=>{let{str:n,pre:r,post:o}=Ap(e,t);return{text:n,pre:r,post:o,tags:new Set}},Cp=B2;var I2=function(e,t){let n=t.model.one.unicode||{};e||="";let r=e.split("");return r.forEach((o,s)=>{n[o]&&(r[s]=n[o])}),r.join("")},jp=I2;var Pp=(e,t)=>{let n=e.length;for(;n>0&&t.test(e[n-1]);)n--;return e.slice(0,n)},F2=function(e){e||="",e=e.toLowerCase(),e=e.trim();let t=e;return e=Pp(e,/[,;.!?]/),e=e.replaceAll("\u2026","..."),e=e.replaceAll("\u2013","-"),/^[:;]/.test(e)||(e=Pp(e,/[",.!:;?)]/),e=e.replace(/^['’"(]+/g,"")),e=e.replace(/[\u200B-\u200D\uFEFF]/g,""),e=e.trim(),e===""&&(e=t),e=e.replace(/([0-9]),([0-9])/g,"$1$2"),/^([\u00BC-\u00BE\u2150-\u215E]|([0-9]+|[\u00B2\u00B3\u00B9\u2070\u2074-\u2079]+)\u2044([0-9]+|[\u2080-\u2089]+))$/.test(e)&&(e=e.normalize("NFKC").replace("\u2044","/")),e},Sp=F2;var W2=[/^([A-Z]\.)+[A-Z]?,?$/,/^([a-z]\.)+[a-z]\.?$/,/^[A-Z]\.,?$/,/^[A-Z]{2,}('s|,)?$/],V2=e=>W2.some(t=>t.test(e)),H2=function(e){return V2(e)&&(e=e.replace(/\./g,"")),e},Np=H2;var R2=function(e,t){let n=t.methods.one.killUnicode,r=e.text||"";r=Sp(r),r=n(r,t),r=Np(r),e.normal=r},Ts=R2;var J2=function(e,t){let{methods:n,model:r}=t,{splitSentences:o,splitTerms:s,splitWhitespace:i}=n.one.tokenize;return e||="",e=o(e,t).map(l=>{let c=s(l,r);return c=c.map(u=>i(u,r)),c.forEach(u=>{Ts(u,t)}),c}),e},Ep=J2;var G2=/[ .][A-Z]\.? *$/i,U2=/(?:\u2026|\.{2}) *$/,q2=/\p{L}/u,K2=/\. *$/,Q2=/^\p{Lu}\. $/u,Y2=/[ .]\p{Lu}\. *$/u,Z2=function(e,t,n=q2.test(e)){if(n===!1||G2.test(e)||Y2.test(e)||e.length===3&&Q2.test(e)||U2.test(e))return!1;let o=e.replace(/[.!?\u203D\u2E18\u203C\u2047-\u2049] *$/,"").split(" "),s=o[o.length-1].toLowerCase();return!(Object.hasOwn(t,s)&&K2.test(e))},Tp=Z2;var Op={one:{killUnicode:jp,tokenize:{splitSentences:_p,isSentence:Tp,splitTerms:yp,splitWhitespace:Cp,fromString:Ep}}};var X2={"&":"and","@":"at","%":"percent",plz:"please",bein:"being"},zp=X2;var Dp=Ae(`
approx
apt
bc
cyn
eg
esp
est
etc
ex
exp
prob
pron
gal
min
pseud
fig
jd
lat
lng
vol
fm
def
misc
plz
ea
ps
sec
pt
pref
pl
pp
qt
fr
sq
nee
ss
tel
temp
vet
ver
fem
masc
eng
adj
vb
rb
inf
situ
vivo
vitro
wr
`);var Lp=Ae(`
adj
adm
adv
asst
atty
bldg
brig
capt
cmdr
comdr
cpl
det
dr
esq
gen
gov
hon
jr
llb
lt
maj
messrs
mlle
mme
mr
mrs
ms
mstr
phd
prof
pvt
rep
reps
res
rev
sen
sens
sfc
sgt
sir
sr
supt
surg
`);var Mp=Ae(`
jan
feb
mar
apr
jun
jul
aug
sep
sept
oct
nov
dec
`);var Bp=Ae(`
ad
al
arc
ba
bl
ca
cca
col
corp
ft
fy
ie
lit
ma
md
pd
tce
`);var Ip=Ae(`
dept
univ
assn
bros
inc
ltd
co
`);var Fp=Ae(`
rd
st
dist
mt
ave
blvd
cl
cres
hwy
ariz
cal
calif
colo
conn
fla
fl
ga
ida
ia
kan
kans
minn
neb
nebr
okla
penna
penn
pa
dak
tenn
tex
ut
vt
va
wis
wisc
wy
wyo
usafa
alta
ont
que
sask
`);var Wp=Ae(`
dl
ml
gal
qt
pt
tbl
tsp
tbsp
km
dm
cm
mm
mi
td
hr
hrs
kg
hg
dg
cg
mg
\xB5g
lb
oz
sq ft
hz
mps
mph
kmph
kb
mb
tb
lx
lm
fl oz
yb
`);var e$=[[Dp],[Wp,"Unit"],[Bp,"Noun"],[Lp,"Honorific"],[Mp,"Month"],[Ip,"Organization"],[Fp,"Place"]],va={},fo={};e$.forEach(e=>{e[0].forEach(t=>{va[t]=!0,fo[t]="Abbreviation",e[1]!==void 0&&(fo[t]=[fo[t],e[1]])})});var Vp=Bt(Ae(`
anti
bi
co
contra
de
extra
infra
inter
intra
macro
micro
mis
mono
multi
peri
pre
pro
proto
pseudo
re
sub
supra
trans
tri
un
out
ex
`));var Hp=Bt(Ae(`
like
ish
less
able
elect
type
designate
`));var Rp={"!":"\xA1","?":"\xBF\u0241",'"':'\u201C\u201D"\u275D\u275E',"'":"\u2018\u201B\u275B\u275C\u2019","-":"\u2014\u2013",a:"\xAA\xC0\xC1\xC2\xC3\xC4\xC5\xE0\xE1\xE2\xE3\xE4\xE5\u0100\u0101\u0102\u0103\u0104\u0105\u01CD\u01CE\u01DE\u01DF\u01E0\u01E1\u01FA\u01FB\u0200\u0201\u0202\u0203\u0226\u0227\u023A\u0386\u0391\u0394\u039B\u03AC\u03B1\u03BB\u0410\u0430\u0466\u0467\u04D0\u04D1\u04D2\u04D3\u019B\xE6",b:"\xDF\xFE\u0180\u0181\u0182\u0183\u0184\u0185\u0243\u0392\u03B2\u03D0\u03E6\u0411\u0412\u042A\u042C\u0432\u044A\u044C\u0462\u0463\u048C\u048D",c:"\xA2\xA9\xC7\xE7\u0106\u0107\u0108\u0109\u010A\u010B\u010C\u010D\u0186\u0187\u0188\u023B\u023C\u037B\u037C\u03F2\u03F9\u03FD\u03FE\u0421\u0441\u0454\u0480\u0481\u04AA\u04AB",d:"\xD0\u010E\u010F\u0110\u0111\u0189\u018A\u0221\u018B\u018C",e:"\xC8\xC9\xCA\xCB\xE8\xE9\xEA\xEB\u0112\u0113\u0114\u0115\u0116\u0117\u0118\u0119\u011A\u011B\u0190\u0204\u0205\u0206\u0207\u0228\u0229\u0246\u0247\u0388\u0395\u039E\u03A3\u03AD\u03B5\u03BE\u03F5\u0400\u0401\u0415\u0435\u0450\u0451\u04BC\u04BD\u04BE\u04BF\u04D6\u04D7\u1EC5",f:"\u0191\u0192\u03DC\u03DD\u04FA\u04FB\u0492\u0493\u017F",g:"\u011C\u011D\u011E\u011F\u0120\u0121\u0122\u0123\u0193\u01E4\u01E5\u01E6\u01E7\u01F4\u01F5",h:"\u0124\u0125\u0126\u0127\u0195\u01F6\u021E\u021F\u0389\u0397\u0402\u040A\u040B\u041D\u043D\u0452\u045B\u04A2\u04A3\u04A4\u04A5\u04BA\u04BB\u04C9\u04CA",I:"\xCC\xCD\xCE\xCF",i:"\xEC\xED\xEE\xEF\u0128\u0129\u012A\u012B\u012C\u012D\u012E\u012F\u0130\u0131\u0196\u0197\u0208\u0209\u020A\u020B\u038A\u0390\u03AA\u03AF\u03B9\u03CA\u0406\u0407\u0456\u0457i\u0307",j:"\u0134\u0135\u01F0\u0237\u0248\u0249\u03F3\u0408\u0458",k:"\u0136\u0137\u0138\u0198\u0199\u01E8\u01E9\u039A\u03BA\u040C\u0416\u041A\u0436\u043A\u045C\u049A\u049B\u049C\u049D\u049E\u049F\u04A0\u04A1",l:"\u0139\u013A\u013B\u013C\u013D\u013E\u013F\u0140\u0141\u0142\u019A\u01AA\u01C0\u01CF\u01D0\u0234\u023D\u0399\u04C0\u04CF",m:"\u039C\u03FA\u03FB\u041C\u043C\u04CD\u04CE",n:"\xD1\xF1\u0143\u0144\u0145\u0146\u0147\u0148\u0149\u014A\u014B\u019D\u019E\u01F8\u01F9\u0220\u0235\u039D\u03A0\u03AE\u03B7\u03DE\u040D\u0418\u0419\u041B\u041F\u0438\u0439\u043B\u043F\u045D\u048A\u048B\u04C5\u04C6\u04E2\u04E3\u04E4\u04E5\u03C0",o:"\xD2\xD3\xD4\xD5\xD6\xD8\xF0\xF2\xF3\xF4\xF5\xF6\xF8\u014C\u014D\u014E\u014F\u0150\u0151\u019F\u01A0\u01A1\u01D1\u01D2\u01EA\u01EB\u01EC\u01ED\u01FE\u01FF\u020C\u020D\u020E\u020F\u022A\u022B\u022C\u022D\u022E\u022F\u0230\u0231\u038C\u0398\u039F\u03B8\u03BF\u03C3\u03CC\u03D5\u03D8\u03D9\u03EC\u03F4\u041E\u0424\u043E\u0472\u0473\u04E6\u04E7\u04E8\u04E9\u04EA\u04EB",p:"\u01A4\u03A1\u03C1\u03F7\u03F8\u03FC\u0420\u0440\u048E\u048F\xDE",q:"\u024A\u024B",r:"\u0154\u0155\u0156\u0157\u0158\u0159\u01A6\u0210\u0211\u0212\u0213\u024C\u024D\u0403\u0413\u042F\u0433\u044F\u0453\u0490\u0491",s:"\u015A\u015B\u015C\u015D\u015E\u015F\u0160\u0161\u01A7\u01A8\u0218\u0219\u023F\u0405\u0455",t:"\u0162\u0163\u0164\u0165\u0166\u0167\u01AB\u01AC\u01AD\u01AE\u021A\u021B\u0236\u023E\u0393\u03A4\u03C4\u03EE\u0422\u0442",u:"\xD9\xDA\xDB\xDC\xF9\xFA\xFB\xFC\u0168\u0169\u016A\u016B\u016C\u016D\u016E\u016F\u0170\u0171\u0172\u0173\u01AF\u01B0\u01B1\u01B2\u01D3\u01D4\u01D5\u01D6\u01D7\u01D8\u01D9\u01DA\u01DB\u01DC\u0214\u0215\u0216\u0217\u0244\u03B0\u03C5\u03CB\u03CD",v:"\u03BD\u0474\u0475\u0476\u0477",w:"\u0174\u0175\u019C\u03C9\u03CE\u03D6\u03E2\u03E3\u0428\u0429\u0448\u0449\u0461\u047F",x:"\xD7\u03A7\u03C7\u03D7\u03F0\u0425\u0445\u04B2\u04B3\u04FC\u04FD\u04FE\u04FF",y:"\xDD\xFD\xFF\u0176\u0177\u0178\u01B3\u01B4\u0232\u0233\u024E\u024F\u038E\u03A5\u03AB\u03B3\u03C8\u03D2\u03D3\u03D4\u040E\u0423\u0443\u0447\u045E\u0470\u0471\u04AE\u04AF\u04B0\u04B1\u04EE\u04EF\u04F0\u04F1\u04F2\u04F3",z:"\u0179\u017A\u017B\u017C\u017D\u017E\u01B5\u01B6\u0224\u0225\u0240\u0396"},$a={};Object.keys(Rp).forEach(function(e){Rp[e].split("").forEach(function(t){$a[t]=e})});for(let e=33;e<=126;e+=1)$a[String.fromCharCode(e+65248)]=String.fromCharCode(e);var Jp=$a;var Gp="\u200B\u200C\u200D\uFEFF",Up=Bt(("#@_\xB0"+Gp).split("")),qp=Bt(("%_\xB0"+Gp).split("")),Kp=Bt("<3 </3 <\\3 :^P :^p :^O :^3".split(" "));var Qp={one:{aliases:zp,abbreviations:va,prefixes:Vp,suffixes:Hp,prePunctuation:Up,postPunctuation:qp,lexicon:fo,unicode:Jp,emoticons:Kp}};var Yp=/\//,t$=/[a-z]\.[a-z]/i,n$=/[0-9]/,r$=function(e,t){let n=e.normal||e.text||e.machine,r=t.model.one.aliases;if(Object.hasOwn(r,n)&&(e.alias||=[],e.alias.push(r[n])),Yp.test(n)&&!t$.test(n)&&!n$.test(n)){let o=n.split(Yp);o.length<=3&&o.forEach(s=>{s=s.trim(),s!==""&&(e.alias||=[],e.alias.push(s))})}return e},Zp=r$;var o$=/^\p{Letter}+-\p{Letter}+$/u,s$=function(e){let t=e.implicit||e.normal||e.text;t=t.replace(/['’]s$/,""),t=t.replace(/s['’]$/,"s"),t=t.replace(/([aeiou][ktrp])in'$/,"$1ing"),o$.test(t)&&(t=t.replace(/-/g,"")),t=t.replace(/^[#@]/,""),t!==e.normal&&(e.machine=t)},Xp=s$;var i$=function(e){let t=e.docs,n=Object.create(null);U(t,r=>{let o=r.machine||r.normal;n[o]??=0,n[o]+=1}),U(t,r=>{r.freq=n[r.machine||r.normal]})},em=i$;var a$=function(e){let t=0,n=0;U(e.document,r=>{r.offset={index:n,start:t+r.pre.length,length:r.text.length},t+=r.pre.length+r.text.length+r.post.length,n+=1})},tm=a$;var l$=function(e){U(e.document,(t,n,r,o)=>{t.index=[o,r]})},nm=l$;var c$=function(e){let t=0;U(e.docs,n=>{n.normal!==""&&(t+=1,n.wordCount=t)})},rm=c$;var ka=(e,t)=>U(e.docs,n=>t(n,e.world)),u$={alias:e=>ka(e,Zp),machine:e=>ka(e,Xp),normal:e=>ka(e,Ts),freq:em,offset:tm,index:nm,wordCount:rm},om=u$;var sm={compute:om,methods:Op,model:Qp,hooks:["alias","machine","index","id"]};var d$=function(e){let t=e.model.one.typeahead,n=e.docs;if(n.length===0||Object.keys(t).length===0)return;let r=n.at(-1)?.at(-1);if(!(!r||r.post)&&Object.hasOwn(t,r.normal)){let o=t[r.normal];r.implicit=o,r.machine=o,r.typeahead=!0,e.compute.preTagger&&e.last().unTag("*").compute(["lexicon","preTagger"])}},im={typeahead:d$};var f$=function(){let e=this.docs;if(e.length===0)return this;let t=e.at(-1)?.at(-1);return t?.typeahead===!0&&t.machine&&(t.text=t.machine,t.normal=t.machine),this},p$=function(e){e.prototype.autoFill=f$},am=p$;var m$=function(e,t,n){let r={},o=[],s=n.prefixes||{};return e.forEach(i=>{i=i.toLowerCase().trim();let a=i.length;t.max&&a>t.max&&(a=t.max);for(let l=t.min;l<a;l+=1){let c=i.substring(0,l);if(!(t.safe&&Object.hasOwn(n.model.one.lexicon,c))){if(Object.hasOwn(s,c)){o.push(c);continue}if(Object.hasOwn(r,c)){o.push(c);continue}r[c]=i}}}),r={...s,...r},o.forEach(i=>{delete r[i]}),r},lm=m$;var g$={safe:!0,min:3},h$=function(e=[],t={}){let n=this.model();t={...g$,...t},ot(e)&&(Object.assign(n.one.lexicon,e),e=Object.keys(e));let r=lm(e,t,this.world());return Object.keys(r).forEach(o=>{if(Object.hasOwn(n.one.typeahead,o)){delete n.one.typeahead[o];return}n.one.typeahead[o]=r[o]}),this},cm={typeahead:h$};var _$={one:{typeahead:{}}},um={model:_$,api:am,lib:cm,compute:im,hooks:["typeahead"]};Je.extend(iu);Je.extend(df);Je.extend(Bd);Je.extend(wf);Je.extend(tp);Je.plugin(vu);Je.extend(sm);Je.extend(xu);Je.plugin(Oc);Je.extend(Lu);Je.extend(um);Je.extend(Tu);Je.extend(Of);var wn=Je;var b$=`
addendum addenda
corpus corpora
criterion criteria
curriculum curricula
genus genera
memorandum memoranda
opus opera
ovum ova
phenomenon phenomena
referendum referenda
alga algae
alumna alumnae
antenna antennae
formula formulae
larva larvae
nebula nebulae
vertebra vertebrae
analysis analyses
axis axes
diagnosis diagnoses
parenthesis parentheses
prognosis prognoses
synopsis synopses
thesis theses
neurosis neuroses
oasis oases
appendix appendices
index indices
matrix matrices
ox oxen
sex sexes
alumnus alumni
bacillus bacilli
cactus cacti
fungus fungi
hippopotamus hippopotami
libretto libretti
modulus moduli
nucleus nuclei
octopus octopi
radius radii
stimulus stimuli
syllabus syllabi
cookie cookies
calorie calories
auntie aunties
movie movies
pie pies
rookie rookies
tie ties
zombie zombies
leaf leaves
loaf loaves
thief thieves
foot feet
goose geese
tooth teeth
beau beaux
chateau chateaux
tableau tableaux
bus buses
gas gases
circus circuses
alias aliases
atlas atlases
canvas canvases
iris irises
lens lenses
crisis crises
virus viruses
database databases
excuse excuses
abuse abuses
avocado avocados
barracks barracks
child children
clothes clothes
echo echoes
embargo embargoes
epoch epochs
deer deer
halo halos
man men
woman women
mosquito mosquitoes
mouse mice
louse lice
person people
quiz quizzes
buzz buzzes
fez fezzes
rodeo rodeos
shoe shoes
sombrero sombreros
stomach stomachs
tornado tornados
tuxedo tuxedos
volcano volcanoes
`,dm={};b$.trim().split(`
`).forEach(e=>{let[t,n]=e.trim().split(" ");dm[t]=n});var po=dm;var xa={Comparative:"bett1cold1earli1f0;arth0ew0;er",Superlative:":ts0;e0omrenni;feirb,htraf,krad,mmirt,t0wef;hgil,t0;af,if",PresentTense:"bests",Condition:"lest,unless",PastTense:"msged",Participle:":e03gnu01knu00muws,n2t0;hguos,li0maerd;ps,ub;e8ials,ro7ugeb,w0;ard5e4o0;hs,l2r0s;g0htO;!tuo;b,f;rGs;!htiw;b,t,ws;ddKesJkElCsAt4v0;i1o0;rp,w;g3r0;d,ts;ae4t0;i1og0;!rG;b,ms,rw0;!er;!b;ir0ohc;!a,pu;laf,o0;ts;a2o0;ps,w0;!a;hs,sr5t0;!rE;!er3rD;i0ort;br1h,r0;!ts;of;rhs,s;lc,r0s;!ps,w;n0vod;o0rob;d1g0hs;!rednu;nu,r1t0;uo;evo",Gerund:"doin",Expression:"a0Yb0Uc0Sd0Ne0Lfarew0Kg0EhYjeez,lVmUnSoNpKsItHuFvEw7y0;a5e3i1u0;ck,p;kes,p0;ee,pee;a0p,s;!h;!a,h,y;a5h2o1t0;af,f;rd up,w;atsoever,e1o0;a,ops;e,w;hoo,t;ery w05oila;gh,h0;!h,m;here nPsk,ut tut;h0ic;eesh,hh,it,oo;ff,h1l0ow,sst;ease,s,z;ew,ooey;h1i,mg,o0uch,w,y;h,o,ps;! 0h;hTmy go0wT;d,sh;a7evertheless,o0;!pe;eh,mm;ah,eh,m1ol0;!s;ao,fao;aCeBi9o2u0;h,mph,rra0zzC;h,y;l1o0;r6y9;la,y 0;c2fuck,hFmoDs0;hLmok0;es;ow;!p hip hoor0;ay;ck,e,llo,y;ha1i,lleluj0;ah;!ha;ah,ee4o1r0;eat scott,r;l1od0sh; grief,bye;ly;! whiz;ell;e0h,t cetera,ureka,ww;k,p;a0rat,uh;m0ng;m1n0;!it;it;mon,o0;ngratulations,wabunga;a2oo1r0tw,ye;avo,r;!ya;h,m; 1h0ka,las,men,rgh,ye;!a,em,h,oy;la",Negative:"n0;ever,o0;n,t",QuestionWord:"how3wh0;at,e1ich,o0y;!m,se;n,re; come,'s",Reflexive:"h4it5my5o1the0your2;ir1m1;ne3ur0;sel0;f,ves;er0im0;self",Plural:"dick1gre1khakis,on0records,stori0;es;ens","Unit|Noun":"cEfDgChBinchAk9lb,m6newt5oz,p4qt,t1y0;ardEd;able1b0ea1sp;!l,sp;spo1;a,t,x;on9;!b,g,i1l,m,p0;h,s;!les;!b,elvin,g,m;!es;g,z;al,b;eet,oot,t;m,up0;!s",Value:"a few",Imperative:"beware","Plural|Verb":":s0;drehpehs,eCkoElBmooDnAr2t0;iurcer,ne0ol8soh,uocs;r4tnC;e2o0;htua,t0;cod,nem,ut;e1hsu,ntr0;ap;n0tnulov;igne,o0;ip;iatpac,oipmahc;lib,oof;diug,gduj,hca1illub,rauqs,ssentiw,tauda0vael;rg;oc",Demonym:":!1:#$%&()*:na,ra,ni,ro,il,ne,or;cid#leci,d$i#ps,e0Nh0Ki0Ek0Dn2o1ssiws,t0ysagF;aCiU;al,%p(if;a1e0;ireg2mkrC;buc,c04d#03e01hgfa,i5l4m2omas,rudnoh,uga$c1xet,y0;auga$p,bM)k;in;hsi0rQ;lg),ri;ametaug,euze)v,og#;a#hg,bSdPgMlJnBpoihte,r6s3t1v0;(Btal,urep;a0iah,pyge;*c;a,enod%,in1sur,u$lKy0;al9;ut;ag3e1o0t0Hys;dauce,vi;b8g0;in,la;lub,nuh;a4em$,i3o1&f(Fs0;ob;dec0*emDtse;am;arku,tselQ;bla,d&j,m1ri,uht0;(;anN*;a1iza0ognH;rb;mos,rt02ti;ew&n,l1&0;eg;eb;a0%,obm1;di%rt,hc,n0;ac;iman,m0rR;a0olP;g,z;liJp*ue,&0wbabmiz;k,pag%s;gu,wr;c*2i0;amH%mod,r0xem; otreup,ema,fa;om;avols,eerg;aht,d3hsedalg#b,learsi,#1qari,$taq,t0;arime,iawuk;mo,tsik0;ap;%h,u0;as;c1kazak,s0;ittocs,lew;ezc,)rf,tud;deCisBn8se0;l4manteiv,n0ugut&p;a1i0;hc;bel,dus,p0wiat;aj;agen1ogn0;oc;es;ad,i0;pp(ihp,t)g0;$;sua;ws",Organization:"!1:#$%&()*+-.<=>?@[]^_`~:er,on,re,an,le,ar,en,da,st,in,te,e ,ca,al,to,de,na,co,li,ch,ce;0:4Q;1:3Z;a3Vb3Dc2Md2Fe2Af25g1Yh1Ri1Nj1Lk1Jl1Gm13n0Ro0Op0Equ0Dr04sStIuDvAw4xiaomi,y2;amaha,m>,ou2w>;gov,tube;a5e3iki2orld trad=org&izati$;(aRpedia;lls f)go,-2;field,.ghouse;l2rn# bros;g%*s,l -%et journ?,m1C;& h?P#iz$,isa,o2;+f$e,l2;kswagNvo;b5kip,n3ps,s2;a @+y,ps;es^,i2;(v#,<d ]ti$s;#,s; mobi(,a^ beTd bQe8gi fri+ys,h=4im hort$s,mz,o2witt#;shiba,y2;ota,s r us;b3c)p*3M+ily ma1hol_0s2who;mash.g pumpk.s,up%m0;ea2lack eyed peas,yrds;` boys,tl0;l3n3Us2xas .-rum*ts;^,la m1F;ef$i>,us;aCcBe8iem*s,mirnoff,np,o6p5qua%0Dt2ub)u;a2e#02;rbuc2@1;ks;eci2Cic=gir5;ny,undg)d2;*;a3x pi-o2;ls;g1Wrs;hool1Si*@logy;feway,.sburys,(sfor~,msung;adiohead,b9e5o2y&air;m& empi%,y? 2;b2dut` she5;&k;a4d 2max,vl$;bu2c2Bhot `i_ pepp#s,lob-#;ll;d#s dige-,l madrid;c,s;&tas,iznos;a9bs,e6fiz#,hi_p5i4r2;emi# 2ud*ti?;(agTo1;nk floyd,zza hut; morrCs;psi3tro2ugeot;bras,`.a,]s;!^;l&tir,n2yp?; 3as$ic,+2Q;ld ]vy,pec,r&g=ju_3xf2;am;us;aAb9e8fl,h7i6o2sa,vid5wa;k4m.at3t% +me,v)t2;is;.g1F;ia;ke,nt*do,ss&,vV;l,s;c,-(,tf_x,wsweek;a,c;ndos,s3t2;o,we-;a,c),+q;aDeAi7lb,o4tv,y2;spa2;~;b1ns&@,ody blu0t2;(y cr2or0T;ue;c3t2;as,subisM;hel.,rosoft;di>3r~[s b*z,t?_2;>;id,%;cs milk,t<l,z+;a p%sse,e2g,itt( >es)s; o%?,novo,x2;is,m)k,us;atv,fc,kk,lm,m2o+k;)t;iffy lube,oy divisi$,pmorg&2sa;! `ase;bm,hop,k4n2tv;g,<2;l,rpol;ea;a7e6i4o2sbc,yun+i;m=[p2n+;ot;tac2zbollah;hi;?thYw(tt pack1V;l_burt$,sbro;*#? 6hq,ithub,l5mb,o2%* +y,ucci;ldm& sa`s,o2;dye2g(;);axo smith kl.e,*^Z;e(ctric,m2;o@rs;a5bi,c b)~lo4+,e[x,i3(etwood mac,o2ri@ lay;rd,xc$;at,fa,%-$e;];~book,nni=mae;bay,sa,u5x2;ecutiveYx$2; m2m2;ob1;!ros~ptics;aiml#,e6isney,o5u2;nk. d$u3p$t,r& dur2;&;ts;j,w j$0;a,f (pp17ll,pe`=mo[,r spiegel,-.y's `i2;ld;aObc,*trMhIiGloudflaFnn,o4r2;aigs_8eed*c=c()wat# %viv2ossra1;?;cA.ba9l7m3n2ors,-^;f#*~Jg%ssi$I;>4m#~3p2;aq; bo0Y;-;dplVg2;a<;se;a c2o `&T;ola;%;a,s^2tigroup;! sy-ems;ev3i2;ck fil a,] +ily;r2y;$;?2; ^mmit<e;d3pit? o2rls jr;ne;bury,ill2;ac;aFbc,eCfAl6mw,ni,o2p,%xi<eV;ei4mb)diJ-$ 2;glo2pizza;be;ng;o3u=c2;roW;ckbu-# vi[o,om.g+2;(; g2g2;oodriM;`t3=ge0rkshi% hathaw2;ay;el;c)di,idu,n&a %publ4s2xt6y6;f,k. robbi2;ns;ic;bYcUdidT#osmith,iSlLmFnheus# busEol,pp(Br7s5u4v3y2;#;is,$;di,@[sk;hl&d o1socia<d F;il;b4g3m2;^;os;ys; ^mpu2be0;<2;rs;`;c,d,#ic&4t2;!r2;ak; ex2;p%2;ss; 6><l3ta2;ir;! lu2;~2;nt;jaze#a,qae2;+;g,rbnb;as;/dc,a[my of sci*c0#,tivisi$2;! b_zz2;)d;es;ba",Possessive:"its,my,our,thy","Noun|Verb":":!1:#$%&()*+-./<=>?@[]^_`~:ts,er,ps,rt,hc,ed,hs,ra,oc,ne,ni,na,rc,xe,ca,ar,lf,ro,us,op,el,rp;0:AT;1:AH;2:8V;3:B0;bBBci<p,dA8e62f5Zg5Qh52iks,k4El3Tm3Jn2Xo2Wp2Cr1Is17tQwMxJy6z4;iuq,tilb,z4;aj,u7Z;aEbbol,dDeBl8p7r6spoib,t5v4;`,.;ip,+p;c,f,ot.v/,]w;-,s;f,la5p4;$,p^;r,t;k4~,vr^;!nom;em1u#;l4p,r%,#;),p8L;a5)/,i4ob;f,m;t,w;alc,e5o4;*,l6Xns,rht,v;iv4=s;!$,ret/;a0Hbuod,c0Ae08f05hgi03iXlWnLoJpmetta,rEs5t-yob,u4>t;b),c;aAe8i7o6u4;ah>,b,l,r4;!ht,t;c,ob,p,rf;l,ssa,wt;gid,r4t7Juq1v+h;!et/;c4o3Tr2Z;!daorb,$of;a7e6o4u0;fm0p4s1;$,p^,>;s6Tvn0;d,(,p,#9P;ir,o4%,&,vip;b,l,r;aCe8i7u4;ah,h,o4;c4m;!?;ap,h,_,~;c?,i],m4r,sn0tap;`p4g@f,ir8Gm0ucod;m4p^;i,-;lp,r4;!+w;eb,^1;aw,b8d$c,f7h,l6m5p,rem,s4^;iv,_);il,m0ov,rep;%,s;!e.b;!ih>,];f,l4;),hgih;@5i4;g,*,l,rd;c,d;b,g4k+m,n,p,rg1s;dub,+t;a9e5i[n0u4;dn0r#n0;f6j4lgen,%1;b4$,o3;o,^;),fe;!pmi,&>,tn0;bm0e5m]f,o4r;c,[;b,f),h2Tp1&,s,ws;aDs5u4;b,cof,ovz)n1;apAe6i5o4uf;lg,=,t;k,m;c6m,n+h,r4ug;d4go3p,#;!da;?,o3;!revo,yb;g,ib;aVeCiaBo8u4;lb,o4%;b5l0m+,n8t,va4;f,[;al,+h;bal,(9l0n5rrim,sno%,t4va[;?f1inom;oh;!(,p84;bmun,dJeIfGgFhtaew,mmah,n<m,pDt9v7w4;o5s4;<;[,p;i4-;*,uq;aw,l6n5s4tam;am,ig1;ec,u-.;a,e*,if;m4s58;et;gi&,<;f4s<&;o,ub;(,p,#;now,r4;o4um;!b,$;b,cs,e4#,w;b,f,g,t,w2;aLeJiDlCm9o4s@g;h6m,o5p,r4t2;c,d,p;p,#;!s4;!k]w;a5u4;b,d,j,l7Tp;c,#;eh,ug;d,h7l6r5s4t,z;!sog;!d,g,t;c,f,s;c,s4w;!]w;e4#;ls,=;c,`,l,m,ns,r4;!t,w;d1(e;aOeMgisLiGo8r6u5w4;ay,orf;g,r;e2Ou4;b,t6T;it5ri,s4;a1i_;aKc7i5.m,om,se4uac;uq;s4tep;<&,_;n4ua;as,uf;a5-,p2ur,w4;!t;g5(,r4#;!d,t2;!+b;!);dr4$cs,p;ub;b,cs,lp,ol,p2;aBe#,i9lif,ooz,r6u4;s,u4;?v;a5o4;f67#;!f,h0Bla;a4&;!lc;$4h,j,%,r3B;d,#;aLeFiCl6o4ruc;_,r4;tn0;a8e7i5o4;p,r2St;k,%,r4;d,g;ms,%,t,y;beye,c5Tf,#;a5c.p,o4;!f;b,f,m,s,t);b8c>,dom,e7nn6snu0u5v4;a&,`;d,f;a(,ut;f,hw,k,p,r;al;e4ngis,ri%,tot,vir;d,p4s,v1;$,pa;aeQcH$t,lFnCooBr7s4;a5i4;hw,r;!m;a6ims,ow4;!t4;en;b,m1p2;b,h,l;a5i4;!l04rd,s,#;b,r;a4im;t2w;a9e8i6o4uf;d,*,l4m,nk,r;!b,f;k,l4p,&,t2w;!c;(,rw;b,h2l,p,r5s,t4;s,ta;!c,t;l,p,rb;cGguFp@gotohp,s8t4;r6u5wo4;rg;om;ow;a8e[,i6u4;p,r4;!b,c;d,f,l4/f,w;$,_;b,c,h,l4m2=,w;f,%;al,-;aBe`,n9+8t5uo4ysp;ls,t;a5$#,i4;b,d,#,ws;c,h,l,m,p2K=s,w;!es;@b,u4;al,p;e4o~pa;l,r4;!b;aBn7o5u4;h,lp;b,f,l4;!atac;a6i4;r4w2;!%,#;b,g;g,[,rd,t;e5f4oor;a#,u#;eb;b37c2Id2De2Bg1X(a,i1Vk1Pl13m0Wn0Qo<c,p0Jr05sQtFuDv6y5z4;ag,eens,is,oo;d,e;a9i7los1o6r4;es4uc;!e3;l,m;d,(4rd;+;c,*,w;c,l4ssi;av,g;a8i7o6sa5u4;bi&,mm0or,%id;p,t,w;n,v;b,%;bZc8d7g,h,icos6mi#e,/d]0r4#;!emolgn0t.4;cn0;sa;!nLpu;ilpud,ovda;aFiA.9_,pall0r8u4;a6ba,c>,f1oh4;!$4;aw;c,p;ev1oh,un;cil,s;a7cre>,(<Hmo~2Xr5u4;gsid,rb;!pr4;^;p,r3C;b,e5h4;crup,p;l,=U;aFiDoCt.c,u5vueon4;am;c,gif,s8t4;aef,c5.v,pKr4;ot;a4`;rf;a4se3;em;c2*,p,#;f,h,s4t,w;);c2d,*,l4#;f,g;a6i5o4yt;h,r;p,w2;c5*,r4;!cs;se;ac;i6o5u4;~,t;b,hp,rd,t,z;bm0l4m,p;!c4tuo;),/;a8it,m@7-l6u4yhr;fr4s1;ep;ew;go3;g,l4n,rf;b,f;aObJcric,dnIffuHgFiCk9oh,p8t5u4yS;dehMr;s5t4;ab,ob;ihw;aNmas,u0;c5/r4;%,w;iCub;f5ms,p4t;!kcoI;!o3;gurGn4;at;*;ah;b6mu5uo4;&;rg,#;ir4ub;cs;cs,h/;a7i5o4;j,ms,r5;b,h,lsYr4;#;c,[,m1ns,r,#4;!im;l,t;?;aFdCn8r4;a5em,u2;!s;b,(4;!sO;a5`la4ulp;(;(4r;!>;e5i4od;rb;!h;!k?p,mad,r,t4;<vdasFs;p,t4;!<+ug;a5i4-;r0Zs,t,vB;*,r4;g4t;!pu;aOiJn8]6u4;do3r4;%;f,v4;id;aAe4;f,i6l5ref1tnEu4;[KqD;is;.vn-Ir4;ep4;>;d,l6n5v4;da;if;ab;fi=Nl7ov6~,t5uj,vr4;es;?3on;!/;_,s;!f4l0Ar;!r4;et4^;/;i4o3uc;rb,v;aZeWiVlSnIoGr6uo5wo4;=;lc;a5-4;?,$;c,g1ob8ug6w4;a,$,r4;of;!ef4;as;!eta4;ks;$;n,o4;[;aAe9i8ob,u4;f6o4;p4rg,s,w;!m0;!$;b,m,rg,w;!b,lb,&;b,h,l,m4rb,#;),m0;-;ei5o4;f,h,m;f,*,y;a,b,k,ov;e4*;co3f,n,%,rb,s,w;~;e6ol4;!nw4pu;od;h,l5r4;ht,%;!p;ap;ad,m6os,r5u4;d,lc,r,s;uc;ob",Actor:"!1:#$%&()*+-./<=>?@[]^_`~:st,er,en,on,re,ar,ess,ti,it,te,nt,ss,ri,an,le,in,ce,de,is,or,ch,at;0:7B;1:6B;2:7G;3:7F;4:7O;5:7K;a6Ob63c4Td4Ae40f3Rg3Ah2Zi2Tj2Pk@2Ol2Jm25n1Yo1Rp0Vqu0Tr0JsQtJuHvEw8yo6;gi,ut6;h,ub0;aAe9i8o7r6;e#l0-0;m1rk0;fe,nn0t`,z)d;~h$m1ld0;ge e)n0-0nd$0r=2;et$7i6oyF;l5Ioli56p,s3Yzi0;>,@a2T;n6s0;c?,d$03;ao^ea`,e9h$api5iktok0o8r6yco&;a6%dseLo42;d0mp,nsc=0Bvel0;ddl0u1F;a0Q`n7%6na4#0;ag0;i3No0D;aiXcUeRhPiMki0mu25oJpGquaFtBu7wee6;p0the)t;lt1p$7r6;f0ge&,viv2;h6i/%0I#),v^2;$o,um1;a8ep7r6;>g0eam0;bro2Mc2Nfa2Mmo2Msi1Z;ff0.sm1;tt0;ec7ir-,o6;kesp5Ause;ia5Kt3;l7me6An,rc$e6ul;r,<;di0oi5;n7s6;sy,t0;g0n0;am1ow6;girl,m1r2P;c(tIni_ c-3Er6;gea4v6;a4-2;hol),i7(%6ulpt2;wr2B;e01&;l2/;aEe9o8u6;l0nn6;$ up,@gE;gue,? mo]l,of0;a50c8fugee,po31se)Qv6;$%d,olu+&6;)y;e6luXru21;p+o3U;bbi,dical,pp0;)t$6e%;back;aXeVhRilg=m,lOoKr8sy`o7u6;nk,pil;logi5;aGeDiBo6;d9f*2g7phet,s6;pe2J+tu.;%6ramm0;-2y;igy,uc0;e#4On[6s3F;!<;a7si6;]4;`0;c++3Ank0O;dca0Net,li6pula50rn#);c2H+c6;al scie6i1;n+5;a6umb0;nn0y6;$,ma.,w=ght;a8iloso7otogra7ra6ysi1V;se;ph0;/om,rmaci5;r6<i1T;f_m0s&;i3Hl,nel40r8#2tr6wn;i6&;)Wot;%tal,iah;ccupa4ffBp8r7ut6;ca5law;ac?,g>iz0ig2Hph1;$3t6;i1Jomet6;=5;ic0sp=ng;aBe9ie[,o7u6;n,rs$3L;b6mad,vi[;?2Yody;i6mes^,phew;[,ghb2;nny,rr3t1X;aEeDiAo7u6y#ic;m8si16;d$3gul,m7n6th0;)Dk;!my;ni7s6;f-,sus,t0;&,#0;`>ic,r`a4;gi9k0n8rtyr,t6y2;e,=)6;`;ag0iac;ci1#ra.;a7e2Cieut%a4o6;rd,s0v0;b_0d7ndlo6<,u(a.,wy0ym1;rd;!y;!s2B;e8o7u6;ggl0;gg0urna2W;#0;c&,dol,llu3Vmmigra4n6; l9[l,fa4habi43nov3s7ve6;/2#ig3;pe0Nt6;a1Hig3ru0M;aw;airFeBi#oAo8u6ygie1M;m>6sb>d;!-a8;bo,#6usekN;age,*;=1;ir,r6;m7o6;!@e;-;d(<0#y2E;aLeIho#Girl28ladi3oCr>d7u6;e5ru;c9daug0Jfa8m7pa6s&;!(4;a,o6;th0;hild;al7d6lf0;!d*;ie,k6.28;eep0;!wr6;-0;^ha,n6;i6tl04;us;mbl0rd%0;aDella,iAo7r6;eela2Oi%d;e,(6#$ pa(4;be),m1r6#0;unn0;>[,gZlmm1An>ci0r6tt0;e6# lady; m)shal,figXm1;rm0th0;c&oEdD?ct=Cm8n7x6;am@0[ll%cy,i?;emy,t(pr%eur,vir&m%ta1L;c8p6;$2loye6;e,r;ee;ci1;-2;mi5;aKeBi8_k,=7u6we04;],t`*;ft0v0;ct3e+7plom~,(6va;ct2;ci1+1;aDc_3f%cC-y,nAput9s7.ctLvel6;op0;[1He6ign0;rt0;ee,y;iz6;%;em1;c&,l0;d8nc0(]v7ug6;ht0;il;!dy;a09e07fo,hZi+z%YlVoCr9u6;r3#om$6;! (p(s%t~6;ive;e3i6;$,t6;ic;lKmHnB_dArp_al,u7w6;boy,_k0;n7r6;i0+0;ciUt*;@3;fida/Ag(<Ts9t6;e0Kr6;ibut2o6;ll0;tab?,ul1N;!e;edi1m6pos0ra];a0EeRi<i6;&0;?ag8&7um6;ni5;el;ue;e6own;>0r6;ic,k;!s;a9e7i6um;ld;$?6f;ad0;ir8n[7p6ract0;la@;ll2;m1wH;?b=6o;ty;dAr6shi0;e7pe6;/0;r,t6;ak0;et;aMeLiJlogg0oErBu6;dd0Eild0rgl9s@*6;m1p7w6;om1;$s&;);i7o6;!k0th0;cklay0],gadi0;hemi1oge8y6;!f=e6;nd;ym1;>;cyc6sQ;li5;~box0@gs;by,nk0r6;b0&7.6;nd0;!*;c03dVge4nPpKrGsEt9u7y~ull6;ah;/6tG;!ie;h8t6;e6_ney;nda4;ie5?6;.;s^00tr&6;aut,om0;`b^8i#7+s6;>,t;ocrU;hop;o#9p6;)i6r%+S;+6;&;?;a9[#2im3nou8y6;bo6;dy;nc0;ly5rc6;hi5;mi8v6;%tur0^2;$;ni7r6;al;#r3;~2;_;counBquai/>Arob9t6;ivi5_,(6;<;#;~;[;ta4;/","Adj|Noun":":!1:#$%&()*+-:re,er,al,ra,ni,oi,ts,oc,ne;%linav,ba&,ci18d12e0Ef0Cg(0Ahs09k08lUmQnLoKrGsDt2woll6xelMy0;bbE&0;n)siv,ropmetn+;a9$cFhgil,lu8n4#pxe,s0;ap,eb,i0;car,laicIn0rorY;im0)ss$pmi,#dom,u01;ef;a2e0;bmucOc0dis$,itap,tOuti*n+,vlE;onNselo1;i&v,*M;da;f,uqs;ioegruFria*pu,se0tun;cxe,lem0;oh;a$,e2iaf,)0;n0#pus;es;dle,imeItt%,vlis;obat,rp;a3e2gie#v1)na0;pm+;os;et,kot;cilbupUidem,t;i#t6ott2u0;i0rdmuh;dem,me9;ob;a1e0lews;bOvon;cid)#p,edi,i7n4pic(5r2t1udivid0vo;(;nLrX;e0om;bil,-g;im1)ssefo0;rp;#t;c1r0t-top;es,t;iE#0;mmQ;c%s,n%b,r2;ar,ibbur,ul;ggan,lr0nnuc;ad;ei0lah;hc,rb;ci*Mdurc,gas,lF(ErutDt7v0;arg,i0;s-4t0;a1iguf,pac,uce0;xe;l0n#tla,#poEt-s$p0virU;$;ffo;a3$cnBi0urb;le,r0soppo;ov0uov0;af;(drob0udaD;us;ai(m,uf;&m,tuor;am5b2i0os;b0-v5;om;a1it#vn0;+;irF*;!ef;uj;ehs#taw,iu3lo2n0&dna*;obagBuo0;rg#dnu;c,g;lf,q0;il;hparg4m3pe,rt2ss%c,t0;anul,c&0s%p;!tna;em;edaca,+;!om0;ed;av","Adj|Past":":!1:#$%&()*+-./<=>?@[]^_`~:ts,er,rp,re,cs,ar,es,ro,uo,la,ne,mi,ed,ht,ra,xe,ni,el,ol,as,us,ps;0:4P;1:3A;2:3U;3:4R;4:43;5:2C;d9ekow,n7t6;*pu,f],nrub,s^,uhs;e6+w,wonk;korb,zorf;e6n-b,oo#&dnu;br4Qc4Gd45etu_,ffu4g3Sh3Hi2Wk2Ml27m20n1Mp1Hr0Xs0JtIvEwDxiCyaBz6;a9i6;disb`,.6mo#uc,nag+,+>ua;ice~,rt/c6;!=;d,ma;c2l2;f,m;en0^ley;iec0lov1o7&s6;bo,$;l,m0%6;!<;aRb=1cLeg?t,fiJhgil2iIlem,nEoDpC+Bs8t6um;if,o6;nk,~,r;ap,e7i6ujda;l,wt;gg`,r2Ruq0;p<,#3;ecca,oda;n,uq,v2;ahc/,emg8i7-6;(3m;ap,op,%;)f,ua;c@,<l,nu,v1;g,l6;pu;e6ir#0;f9j0l8p6r3to%;s6@;$,`;*,gen;fa,[,&p;cIdHeGiElB<A[9picitAr8#,vit6;l6om;uc;b]ec,egga@,g27oc2t/cn5ut_;(af,mulli;na;e7f1osi,u6;c.c,g0<s;!r;c6ruf1;aG$ppa,o0S;h,p0s;!ilo04pu;i6ude;d2lpm5xot1;aGiuF/cEoCs7u6;!cof,fn5;)?b9e6ip;co%,lb,r6;p6#3;!=,po;me;lc,p6;o%,@;il;rb;b,e6ib;l6rc1t;$,p;aOb1eGiFoErCu6;cAj1o9s7tca6;funam,rf;a6/,sa;em;l5vaG;!*;efe6i4;d,%;b,l5#0vaC;~1t,uq0;dB>Wmmah,t6v5;.,s8t6;a6ulc;b,(;ig0u6;lf;i6liweb;sn5;(,ef,hs,p$p;a(e,ir4m8^ev2p6?w,yto$e4;)t,i6;r4uqe;)c,u6;p,#;eFiAn8o7ru6;b,t;dnaba,sa*;a6u4;lp,t;a7bm5fe6lpi1Em&t2oj;d,r;r7#6;!`;!d,t;$(,>gn$4k8pmad,t6;a$>,hgi6;rf;aew;aBlehwV<Pr7u6;ssa;a7of6;=,[;!h6.;!c;e4rf,t;aJbHcyc0eFffab,iDk[rw,l9t7zz6;ad,up;nurgs3t6;*,ob;i7ortn5;oc;hc,r6;g,>;a6ob;f,t2;ll)ap,v6;];_3muh,-6;rt;*;aEcAiZo7?6;m,p;ms,o6#;c,h,l6;&vo;a7ip,o6;hs,l;p,r6;c,t;b,os;fAl8pucco7r6t;av,d,f,+w;!$p;l),p6;<,pa;i6sit_;ceJdIlGnFrEsAt6;)8r7s6;uj,ym;ec;!g;n7sa6;lc;et1;[;ev,+h;g3u;auq,pm6;is;e,om;~;cDs6;aw,i6uT;l9n6r-n;i7r6;at;f,m3;bat6op;se;+7ta6-t;>,r6w;(;aCdA].,g8n6?hc;)2^oV;=;a6ulp;j,n;]wonk6uj;ca;!c,gUm8n7r-6;(3;am;ad;#;_;aFeEiug,n9oc,r7wo6;rc;a6oc0;ug,wa;apGe7ilb,u6;ow;mmoc0~7t6;[,@;`;en;f,hs,^;alp0n7&ip,ud6;$,o7;a8ei&p7-no6;%;@;h8l7v6;da;ab;/;$;os7u#3;id;ba",Singular:":!1:#$%&()*+-./<=>?@[]^_`~:re,oc,ni,na,et,ir,ra,ta,ts,ht,er,ro,am,ed,or,ot,it,oh,el,on,ci,ne;0:5T;1:5Y;2:51;3:5I;4:5C;av_5Z`5Id4We2Qfeihcsim,g2Jh29k26l1Hm1Dn0Zoy oy,pu g^,r0Ks0Jt04u02v01wZx/ t,y5;aWdVgQlKmJnnIppHrAs6t5;e)av,ic;p7s5;abme,u5;h,p;@ua,yg;a6o+5;ngis,<bal,v#3F;l8&7t5;i5~mucod,_,u1O;lim,ng2;c,rg;as,grDubacov;op,up;arg,ub;mut,_$e;=o&,f8i7l5op_om,po&p;a,e5of,ug;b,j;maf,od;dag,/if,nogaI#tt5y=;ub;(ar-,g8iffe,%.,#5;l6n5;e,ys;c,la;ip,od;egart,ob;r5w; x,*;eiv3Do5;hs vt,r;>,t;~m,r. evi5;rd;cEev,hg) &muh,~7s5u&ep;af1Fi5;aw,eh,rw;csAd8i7lat,r6t5ve;n$s2xe;ef0#t4;`ffe$,lc,pic0touq;ic5?,u-;ca,%;!a;e6i5;d#v,r-2;l6ps5s29;a,?p;a2l(%;e`d%,#.o,ucu1;aFe5ood;faw,i7m<f0n6y5;al;n2wo;calg,da~Wh1l>&3p9r6ssod,t5;!em,n?f;d,r5;a5(;b,c;!$5ucco;!@W;c,ewr2Al5%mes,w livic;l5pmexe;ec,ip#t1o5;c,d su;aGe9i8o5rut/ xat,ur0w?b hsah;[5ss^,tn1;`d/p,isop5;/p,s2;su$,+leg;g]+p,iAk9%l,s]#d^,t7v5;a5o;eh,h,r;^eks,ti5;k,m;`3opstuo;la,pas;e5ol tn>u-;b,co;a6e5o?,ume.&syr3;lb?p,%m] da,-ys;(,ls d&5;rg;aAebal dr$0l8o6ufd&h,wob5;! r3M;]cs5*c s=-)3;! h1F;ac en5iX;]p;binn1cMdeLeKiImGnErAt6u5;rcca,t);eJi6@bus,<p,s>ep,t5;iuqca,ub0;c0p5;ac,s];de.1en7r5um;efe5$;d,r;im,uf;ac,es*,)u,ruoj,u5;b)t;i5m=;c4&;n4pus*m,r5;(=,@ut,ub;d<,m+o,#c;m,p;>,i+bbM;c6*m noi-e5;uq;iDurt pmud;cDgu?Asi6t5;a4olc;m6n*5*p,tef;g,v;^b,ri5;ks;.5ob,t;kae5;rb;iwdn9nY;ge,ip,%5;ddup,.9k&b,l6n5;eve,%,<m;b6iec,p5;as;is;!_;b)t,dis17g0Yk$,l0Nm0Hn0Cs05tFuqEv6z5;ah;i5#s tfos;ssAt5;a8ce6~c%5om;!s2;j5ps#p;bo,da;go#rp,[iAr1T;im;aHe3inumm$,<t,som;aHiCo8u5;lf,t5;a-,i-5;%;d6nyek,y5;ep,$;ce5[5;&;csibe8dd7n5ps0r,s,teppa,us;!ab5@;ru;ul;lp;b0`f[rGgFipo,lCmi-/Rng=,p,r8t5;e6s5;e,oL;ca; tluaf4b(#v7dyhobr1ip,@c6t5;in,sbus;^e,od;!%;$o3p6u5;sn$;!m(;)f,?rus;ec;a^/ sseAi6opr5;up;dar7me8r5;h5nus,p#t~;gih;ap;rp;ac,o5;em7hpdaeh,m<h,t5;r5s;>nu;os;ag o>iv,i8o5;h,s5;e/5ruof;.;l,t5;#vo;ahw,b6pma5;xe;a7i5;cuRdn5;=;ll9t5;e6nr5;ut;g5m[;ev;ys;at7d)5;f,r5tr1;op;l9n6<hs,t5;$;av6ecr5;ep;da;ov;nw5pu;od;rt;eGiEluIn8r5;a5ow;c tide5ug yt)ucN;rc;e5uo* yJ;div2g7if,kc6piOtno5;rf;ab;^;id;leye,maryp,p5rg;il;b7p6+%d<$5;nu;om;aAh+4#6t5;];t6v5;);aw;>;es;dK.e,lHmGnEpoDrBt5;!c9$8si5+;#tca*3+5;-;hc;*n;at;b5@ehr;af;ib,t;`p,i5ut;lc;!>ipe;bup0$,r5;ag;/;em;!as1r5;ep5;us;ac","Person|Noun":":a0Cbreh,d0Ae02ffilc,gZhtiaf,jd,kXlSmRnKoJrFsDtBxAy0;a8bur,d6ks,l4nn3oj,s2t0ug;i0tik;nirt,raM;iHtap;af,ep,os;il,lo0;d,h;d0naQolem;ap,e;j,r;am,er;a0cidenOeloiv,ra;m,n;dle8kn4rebmaBt0unev;am,tW;e0ime;k1mmus,t0;nuh,top;ab;b,derfTel,lf;a3i2n1ref,w0;ad;if;bGhc;e1itsir0v;hc;d,j;ac,ron;atsyrc,e3iag,l1op,rae0;!p;ah,i0;g,h;wej,zah;c9oo0;rb;n1r0;eb;aw,ik;d6g5i3n2s1v0;e,ilo;or;al,eg,ims3;loj,x0;id;ap;aj;eer,or,r0ub;aw;jed,l1m0yam;la;o0ue;iv","Actor|Verb":":dreLeIfoog,hcaHkGloof,mooKnEpmDr3ss2t0yll9;c0iurcer,ne6olBpircsnGsoh,uocs;etihcra,idda;entAob;e2o0ueffuB;htua,t0;cod,nem,ut;e3h1nt0;rap;ct0su;ub;n0tnulov;igne,o0;ip;iw;am,iatpac,oipm0;ahc;eeg,o0;oc;diug,gduj,mim,ta0;geled,iliffa,uda0;rg;hpehs,n",MaleName:"!1:#$%&()*+-./<=>?@[]^_`~:an,ri,en,on,er,el,ha,in,ar,is,ie,nd,st,al,as,or,us,es,ne,to,il,ed;0:GJ;1:FD;2:DD;3:G3;4:D0;5:G9;6:CJ;7:F5;8:EB;9:BL;A:FZ;B:FR;aEQbDMcC9dB5eACf9Lg8Lh7Wi7Kj6Ik63l5Dm40n3Mo3Dp2Zqu2Xr22s1Bt0Pu0Mv0AwRxavi2yHzC;aC@0;cChid,ka$a,nAC;!hDkC;!-y;!-72(y;aIevg%BBoEuC;%,rFBsCv>;if,uf;nCsef,[sef;aCg;s,tC;#,h0;nCrosDNss08;.,nC;!ick;aPeNiDoCyatt;jc/ch,lfg#g,odrFutR;lFnC;f8IsC;lCt1;ow;bGey,frEh)m,lC;-d,iCy;am,e,s;~5iC;d,~;e9ur;i,<)l,rn2sC;!l8t1;lDyC;l1^;lDtC;!(;ace,y;aK(nCXiFladDoC;jtech,lodymyr;!iC;mir,sCY;cF*0kt@,nceDrg`,vC;a0ek;!nC;t,zo;!e4Mt@;lCnce,s`y;!%tC;+94;lCm6Q$,sm0;$Cyss];ch,k;aVeQhMiKoFrDurki,yC;!l2r&e,s1;av.,eC.t0oy,um0;ntCFv@,y;bFdAImCny;!?DmC;?o,/,y;!z;i?,y;mCt6;!my,othy;adEeoDiago,omC;!?;!d@8N;!de6;dFrC;%ce,rC;#ce,eCy;ll,nce;!dy;dgh,*,iCnn2req,tsuki;chi,ka;aXcotVeShOiLlobod0oKp%c2tEurDv%A0yCzym1;~,lve=2;aj,]h;#FeDuC;!a9;f#15phE6vCwa9;e6X/;!.laCl8;v,w;lom1rBuleym#e;dDgmu<,lCm1yab&ga;?,vio;!d*rt*,n8;aEeClomo;lCrm0;d1t1;hid,^,qu1Hun,wn,y^;aDba=iDUkou,lim,pp,rgCth,ymour;e1Bio;m6n;!tC;!/,y;e~,lFmEnCqib,_shi,ul;dCjay,t+o;eep,ro;!iAHk)o,mBQu4;!vat@e;aZeUhett,iRoGuDyC;#,ou;b8WdDf6pe9ssC;!)DX;ol00y;#,bLcco,dJ),geIh0lHmGnEry,sDyC;!ce;a$o,coe,s;!aCnBG;ld,n;#,eo;a72f;lio,r;e38g2n8olfo,$C;go;bB9eCZ;cCl8;-do,c7Th4WkCo;!ey,/,y;cFece,gDid,ubByCza;#sh,n05;g/,iC;n>d,s;ep;chid,fa4hH+2j]h,lGmF<EoHp*4sDul,wi$,yC;#,m&d;*d,m6;>D9olph;iro,&;f,ph;ul;e90+C;cy,t1;aNeKh`IiErCyoF;ak?h,eC;m,=1;eDoC;tr;rre,tC;(,ro;!ipClip;!p6I;dro,rcy,tC;-,e98rC;!o7;blo,draig,olo,sc>,t$5RulCv86;!/,o;ctavio,i2lHmG<rej,rFsDtCumAwB;.,_;ama,cAkAm0vCw>d;>do;i,vR;-,(;aDeks#dr,ivC;(,i2;f,v;atNeLguyBiFoC;aD),l0rC;be9m0;h,m;cF)s,g4`o,kDlC;],s;!h`,l?,olaC;!i,y;hCkCol?;ol?;>,d,`,ls1vC;`le;e,h#C;!a4i4;aXeUiLoGuDyC;l],r1;*mDrad,=aC;fa,p*;~,mG;dibo,e,*mE.],ntD$tz,sC[sa;],he;e,y;ad,~,mC;ad,~;cFgu4*i,kElDna_,tchC;!)l;ho[e,o7t1;a(e,eBP*`,olaj;ah,hDkC;!ey,y;aDeC;>,l;),l;hDlv3rC;le,$ll,v4M;di,met;ay0c00gn6hWjd,ksim,lTmadZnSrKsXtDu$c7OxC;im`B6w)l;eHhEi?,tC[,y?;!eo,hCia7;ew,i?;eDiC;?,eu,s;[,w;j,o;cHiGkFlEqu.,s*ll,tCv3;iCy;!m,n;+,&;),o7[;#o,o7[;!)C+,o7[;!l5o;fr~,.h,ny,u4;acDcoCik;lm;hy;amDdi,]h,mC;oud;adCmad;ou;aulC/j;ay;aXePiNloyd,oJuDyC;le,<1;cFdEiDkCth2uk;a7e;gi,s,z;ovic,vig,wig;!?,iC;#o,%;g0nn/,r%EuCvro,w)l;!iC;e,s;!zo;am,n6oC;n4r;a9Kevi,l#d,nHoF=2t*EvC;eCi;nte;bo;nCpold;!a7S),id;!nC;a9y;mE<1rDszlo,ur%Cwr6C;ce,t;ry,s;-,be9&t;aMeH*lGiEla6&rad,rCu5Jyle;.tCzysz_f;i0oph2;(0ngsl8p,rC;`9Vk;~,id;%0iFnCrmit,v4R;!dDnCt1;eth,y;$ck;r,th;cp2mErDspAuC;$;im,l;>,`;a03eXiVoFuC;#,lC=3;%,iC;#,%,o,[;aQeOhKnIrGsDzC;ef;eDhCiah,ue;!ua;!f,ph;dCge;i,&;!aCny;h,s,th6E;#DnC;!ath6C/,n6U;!nC;!];!l,sCy;ph;o,qu3;#,mC;!i,m6N;d,ffFns,rCs6;>d,emDma+e,oCry;me,nimo;iah,y;!(y,rC;ey,y;cKdBkImHrEsDvi2yC;dBs1;&,p2;~,oDrCv.;ett,od;d,s5W;>,]5R.1;a,e,oCub;b,v;ob,qu];aRbLgKke4Xlija,&ut,rIsEtCv0;ai,suC;ki;aD*0iah,maCsac;),`;ac,iaC;h,s;a,v+Cw3;!g;nacio,@;ai,rahC;im;aReLoIuC;be9gGmFsC;eyDsC;a3e3;+,n;b(_;h,o;m2raDsse3wC;-d,/;c45tio;ath,ct@,iGnDrC;be9m#07;d$k,rC;iCy2I;!k,que;n0Pt@;bJlImza,nHo,rEsDyC;a_,dB;#,s0;lDold,r2DuCv8;hi_,ki,_;#,ey;k,s;!im;ib;a07eZiUl%ToQrMuCy@gy;iHnFsC;!taC;f,vC;!e,o;nAtC;(,h2;do,lC;h(DlC;auC(P;me;aEegCov2;!g,@C;!io,y;dy,*m;dfr8nz>o,rDttfC;$~;#,d45;!n;acoFlDno,oC[eppe;rgi5v#ni;be6A],lC;];mo;oFrC;aD*rd,rCt;it,y;ld,rd5;ffErgC;!e7iCy;!os;!r8;bElBrCv3;eCl#d,r4Dth,y;th;e,$4;aXeSiQlO@re=,rCyod@;aH~FiC;~DtC;s,z;$ch;!d40e$10$C;ck,k;nCs2;cEkC;/,lC;+,yn;]L.C;!co,zek;etch2oC;$0yd;d4lC&n;ip;de$FliEng,rC;d+aCg6n#do;<5;pe,x;co;bCdi,hd;iE$C;ce,zC;io;#,%,o;b%ez2dYfrXit0lSmLnIo3rE=eb0th0ug%DvCzra;#,(ett,g%y;!e;iDnCrol,v3w3;e=5/,=;cCk;!h,k;och,$Czo;co,qC;ue;aH(GiDmC;aGett;lCrh0;!iC;#o,o,s;s1y;nu4;be9d1iEliDm2t1viCwood;n,s;ot2As;!?,jah,ot,sC;*;a3%;!dGgAmFoDua2PwC;a2O+;-C;do;oZuZ;/;a04eTiOmitrNoFrag0uEwDylC;#,l0;ay^,ight;#e,dl8nc0=3;m+FnD$0ugCvydGyle;!lF;!>d,nCov0;)l,/,y;go,iDykC;?;cCk;!k;i,y;-muFetDll1mit$7^C&,rk;sh;(,mA$C;ch;id;#dLepak,j0lbe9met$6nI&,rGsEvDwCxt2;ay^,ey;%,+;*wn,moC;<;ek,$C;ck;.,nC;.,y;rt;re;#,le,mKnIrEvC;e,iC;!d;%,iEn)l,rCyl;eC+,yl;l3Zn;n,o,[;!iCny;),lo;iC&;#,%,&;a0He0Eh04i-0lSoKrFuDyrC;`,[;rtC;!.;aF.tC;iaDobC;>;no;ig;dy,lInErC;ey,n)iCy;s,[;nE@,rD=aC;nt3;ad;@;by,e,+,l3t1;aHeEiCyde;fCnt,ve;f@d,t1;m%Dt6;[;s,t;rFuDyC;!t1;dCs;e,io;%C;ce;aHeG$sC;!_C;phCs;!eC;!r;=2t;d,rCs;b4leC;s,y;);cDdrCsA;ic;`;lHmFrC;ey,lDroCy;ll;!o7t1;(1iC;lo;!eb,v3;a06eW`Vj@n,laUoSrEuCyr1;ddy,rtK=2;(;aKeFiEuDyC;#,ce,&;ce,no;#,ce;nDtC;!t;dDtC;!&;#,&;dFnC;dD.C;lav;%,&;!foLl8y;bby,gd0rCyd;.;+e,ke;>,lK;nIrC;at,nEtC;!raC;m,<;aD*C/;rd;rd5;!iDjam3nCs1;/,y;_;kaMlazs,nHrC;n8rDtC;!holomew;eCy;tt;ey;dCeD;-,iC;le;-1Hb18d11f&so,gu=3hm0Xi0Ul07m05nRrGsaFugu=EveDyCziz;a0kh0;ry;o,[;hi;ata,chiKiJjun,mHnE&,tCy0;em,hC/,ur5;ur;aDoC;!ld;ud,v;aC+;#,<5;!),ki;baCe;ld;aMdHg)5tCwA;hoFoC;iDnC;!i5y;^;ny;(7rCy;eDzC;ej;!?,i,j,s,w;!s;s,_lC;iCy;!y;-,iCmAos;^,r,t;aVbSdBeJfHiGl00&Fph&sEt1vC;aP+;&;e,o;so,zo;!sR;!&YrC;~;c,jaHksFssaHxC;!#dC;(,rC;e,os,u;#dCei;-,(,r;<C;ro;%;eDrecC;ht;rt5;dd3+,n,sC;taC;ir;dDmA;-;#,%;ad,eC;d,t;+;so;aGi,olErDvC;ik;i#5;f5ph;!o;mCn;!a;dGeFraDuC;!bakr;hCm;am;!l;>lE),oulaye,ulC;!lDrahm0;#;ah;av,&",Uncountable:"!1:#$%&()*+-./<=>?@[]^_`~:er,te,th,is,en,se,ne,ur,ar,or,in,re,ta,ic,ti,ce,na,us,le,ss,an,gh;0:2B;1:30;2:2I;3:39;a2Sb2Jc28d21e1Qf1Mg1Fh17i12j0Zk0Xl0Sm0In0Fo0Ep05r01sKt9+`],v7w4you guys;-mBh&ky,i5oo4;d,l;ldlife,*;ap.,#[culKi4;*gJol1O=e;eDhB/,o9r5un4yr`ny;a,gs$n;aff>,ea1Ko5ue n.4;%;ops,u4;b^shoot2Ns#s,t;nBo%pas$,wn4;foHsfoH;#4und2;e,mod2S;a,nn&;aHcGeFhEiDkiCoBpAt8u4weeps=k0;g6n4shi;l4shi*;i~t;-;a?08e4;am,el;a@2Heci0;ap,cc2me%29;n,ttl0;lk;eep,/gl0.ts;lf,[$,ri0;eX&s.s;d0Ufe1l5nd,t4;&h,+n;mon,t;abi0e5>4;e,kets;c4/s,laxa0Z)-ch;ogni0Y<a0Y;aAe9hys8luto,o6<4ut1;amb^,m&0s4t4;();l4rk;i25l(,yH; ed,i3;a@,trol;nt4?0K;i0s;bs$tri3v#crowd1Nxyg(;a?o[l )c+i1e5owada4u$lla;ys;ptu*,ws;aBe9o6u4;m4s>;ps;n4o);ey,o4;gamy;a4cha0Dl`choly,rch`d&e,=ll+gy;sl0t;chi4g>,j1Frs,%ema1O;n#y;au~t2e7i6ogi5u4;ck,g10;c,s1K;~tn16ngu&1Jt#atVv2;a%2&U_;-a$,/d#g-tQn4;>k#s,ow^dge;e4upit2;a4llyfiHwelry;ns;@,gn.7mp6n4;f.maZt#4;*t,s=$;a?R.t4rov;`@;a8e7&t.y,o4ung2;ckey,mew.k,*5o4rs#adi9spi=li1u) -<st;ky;s1y;adqu-$W<;ir,libut,ppiGs4;hi4$;sh;(e9l7o6r4um,ym[s0Z;a4eY;niT_;lf,<;ut4y@0D;(; edit0G?3;aO>Glo+,o5+nit4;+e;od,rgive4+i2wl;*_;-Dcono0LducaC^ctrAn8quip9%i3v#y7x4;&t5p#4;t&e;(@;body,o*,%07;joy4t#=/4;m(t;>i1o4;ni3;?S;n/gs,%;em&e,i7o5rau~4y[s1;ts;pe,u~,wns=i4;rs;abet0@,s4;honZ<pu4;$;aDelciChAivi3l8o4+r(cy;al,mm(=6n4ral,ttI]coB;f]iHt 4;ed;ry;a_i3o%0;es;aos,e4;eNwL;];d,rP;a9i7lood,owlI<ad6u4;ntHtt2;#;!%;lli-Ks4;on;g4_;ga4;ge;cLdviK#oHirGmCn7r5spi4%^M;r/;i%met4s(4;>;i7y4;o5%4;/g;*;);(6n4;es1;ty;ds;craft;bi3d4[u8;y[4;mi3;@;id,o]4;?3;cs",Infinitive:":!1:#$%&()*+-./<=>?@[]^_`~:xe,ni,ts,rt,er,ar,ed,uq,ae,or,re,eb,la,mi,ra,lp,it,il,ne,oc,ps,sa;0:8E;1:7O;2:7U;3:8L;4:6U;5:8N;6:8C;7:7Z;8:7G;9:87;A:7I;b8Sci8Qd83e42f3Yg3Uh3Bk2Zl2Km2Bn1Oo1Lp1Gr10s0RtSwMxi86yB;aIdo80eHfFlDn2oCrB;av,c2ub;j4@2;(,pB;[lum,m1;eBs[as;d,+];bo,vn1;lC&Bws;<,rop;`,s;)dhtiw,eFoB;dDl=Cm,nk,rBs,%<;g7Orob;!ws;ahs6Q^;hcse,r%,s;-h0c04e02fi01iX=#,nRol=,pOrHsCuB;cr14.;eEiC_AuB;bm1&4;l4oh,sB#1;b5e7An6S/p;f8g8lom,tta,v22;aFeDoBuh;ba,h#,pB;*,rup,s1N;s~,vB#;a,b5(,id,$;pBwht;*,>;ada,urCyrcB;*,^;e,rNs3;aFeCiopB.4Suomr5;$p,pa;l0m/f,s(CvB;e7mucric;!p0;usrup,w;awa,bCc]os,de,ef9fo&0mBo@#,`,siv0+,#;b5da,]2o;ahBih64;$,_;@u,s;ba,g9mmu@,rprB;et8;aEele,iDuB;dBr1B;ba,*;de7p2;d0(,^,rf0s0Y;sCuB;cof0$m;aGeBucs3;fErpDsB;bo,sB;a,op;>,p5;n1o7;pr5?h;-ppa,eColiat,ucB;co,n1;bmMdJff3gnIhGpEtB+n1ves;=f,^,sCtaB;hs,lf;e+es,i$mda,lob;maBso7;h,p,t;pic2tB;iw,ob;ad4];i.60liw<,nB;aBeg4ih,ual;+s,w;em0uB;c4n5X;aEeew,mav0oDrihc,uB;(,oB;c0rg0;hc,lev4;(,ndik;d6gB;e9rB;*6;-lg,eNgiMiaJme3MoHrCuhs,wB;a`,.d;aEeDoda,uB;oBtr4Q;jda,m;cs3t8vog;e,we9;isBkc0mm5sirp>;iv4simm3M;@#,&CtB;bo,n1ta;^,sn1;=,s~;dJ(ac,fIhGkFpEsDtBv];a(ht,eews,hgieh,~B;f,h;row,sE;e2ir,pah,?hs;aw4O?d;guot,tgnB;el;a2fi%;a.b,iw;aIees,iaGlEo%ucArB;i2PofB;n1/p,sB;na&;a4Wehw/B;d6vo;lcBm;o7#;ls,.;-NeKiFlDoBunO;rBt#;^,tap;aBi5H.4;%8;aDev6fluf,oC/p>,%B;id,$;`,r4K;r2sBtruc;~;enk,pCvB;)6(,irJ;(,#;cn1nB%;na;-LcJeIluHnErBsuh;aBi,ul;bBmr-;*,me;aCirBub2;hs;ht;ac;es;ajih,iBol6;ffa&,>m;ns,rw;cNsCtB;-+<,r-6;aKiB;bruf0lHnG/FuBv);gnCqB;$l0s;al,[B;s3#;hc,p,vop>;av,e@0ruf;oBpm_A;ba,m2;el6+;aD^CtB;aMe;&4+;e7oCtB;*,ta;p,rc4;<,id,$CuB;b2@6;lBrw,%;c,f;eirb2fClug4ooB;`;iBub0;ns;c2Xd2He2Dg22ht20i1Zk1Vl1Cmu1Bn17r0Ws09tSuPvDzB;aBing1K;ma,rg;aKeiIiFloC.pB/R;pa,s3;sCveB;!d;!ba;aw,ecCg9l0rBv0;*,?,%;n1/p;hAleB&0;b,r;ew,h<,p,rB;c,g4;b>,gn)CrcAsrB;up;ah;aIiGoEuB;llCt[B;sn1;op;mo7nB;*,n1;cBdep#;!$;ciIdFeE[i8mBpic[rLu=ve,v[A;ag=ma,iBotua;c2lB;b5cA;m/p,rc;iBnu8;cuM=v,+B;];d8xot8;aTiPnNoKpaJrGuDy=B;na,rB;ap;cAfn1LoBr1D;pB?;se;eCod4ubB;>0s3;m>,`3;le;lcCnga3oBpp5;hc;e9^,s3;-lc,eB;dn1`3;)C?B;!mm5;dnBpF;uf;eCrB;e,hp0;c,@s3pB;pa;alc2eveKiFoEuB;co7giCjn1sB;$,~;fn1;@2ngi;fkcZpDt0+B;ca,nB;e,i;snB#;aNi;r,s/p;evn1iCoB;dn1;d,f2hs,mBpo;a#,/t*e7;h#,sn1;aSbmPcric4d$wd,fNgKiIkcHpDtB;nams3tB;),]<;maDpCuB;_2;)g,ot;&;at;cnBpm1ug<;_0;gCnB;)%,im;ig,ums;fBi%;ab;esCuB;rc,t;(,~;hNpO;aD],ovBup;eB$;!r;rb,s9;t6v;ab,oB;os;aJdeIluHnErB;al4eBof;mb5vB;id,n1;)?,evacs,ipCupB;#;>;d8v3;rd;g4siv4;^;lf,rDsB;e9rB;evo;c2ga;aMiIoHuB;lC&B#;$,o7;cCe,lB;a,_;e7nB#;i,_;c2rr1;bDcCfn1lBsb5vo7;l1s;*,$1;!a;usCvB;$,rC;rBs3;ep;aLiKnGrEseCudo&8;$;i+A=1;ca;e1ofnB;e,i0;emm1im,uonB;eBna;d,r;_;ff5oj0;f2pCrB;bme;tuo;aUePiNlKnHo7rCu)f2;*;aCoB;ffa;bmBcs3;ob;rp;eC_sBuoB;ba;irfNl;eCohB;<,pu;iw;b9ova,r;rof;dnuof6eB;cCf%-B;rb;c5#;nu;ehCol0;(;<;l.f,mB;im;aGmucc5rB;osDuB;%3;id;da;us;%",Person:":!1:#$%&()*+-./<=>?@[]^_`~:ni,na,ar,re,el,ir,li,ad,ra,or,la,lo,er, e,al,no,am, a,ht,b ,w ,at;a1Zciveso*m $dobols,d1Je0Vf0Sg0Rhgog $v,i0Ok0Ll0Im0HnWoPpp)t,rKsFtCuBvok-m,y1z0; yNe#,$rf;[]se&^,b8dd+ ffup,e3l1r&0sk$b;_(/h,p;l0uj +$r5;en,i=,ut;l*=,n2r1s0;<`/#drNs)rom;f#`h%po,h6;m. tt0sid t/w;im;om,s.c g#b;hlu^c,l,oleg$]y[,rhen /l-hawC;d$rbm=,e@m,ibizx,<_#asu,$yrb>bok,-0sew>y$k,tahb;ehfee_#~pGgo_y=h0wets d.;pmuh;a3e1in$ig,k$_%yt,m+a y+sendew,$Qtaek,u0;?c]1DicufnVm+%tson;demihc-,m0t%cos,vy;aj n.b(,<h kcol&hs;gHi*,n,t@hacop;a*p,e1o0-ts og#r,ukahs caput;^,ly~;cuahc,dav ^r+,hctuk @thsa,ltih,mlDp0;ip,p)>^ kc0;aj;d/5h#d/n.,i<Mk^.,l*m4n2t0y>n;a0tuh_rizaneb;lp,vol im9;[. y%,icap0Eo0; Fb;ac;n.,v);aEeBi7o0;(opan,ops&^iw>se=,s4t0;g#hsa`lezn2l0#lc,sag;+,ih s)0;ap;ed;[,i0Jr0s$hoj tt(-cs,ug&f;ac,effej;as2lr5pohc0wdoR;! ci&de0;rf;suh m+das,uh;aiss1ik<t rrj,@ 0rrA;okoy;em;goh kl4m1n0vy;oc; &d1&0wY;d0pus;ips;uh;%flWe#Hut~;e1itrYl=&f l*w,ohr0uapur;aw;ikeze,seid n9;c1e0fj;potaz (iC-bum;eb,oA;ff%,hsak~,juy,m0n$y,-h]tDss. o#tn(1;aws,ur;av;(o,god poons,iwdT#lw. kj;fo#$mhc%,<0uoeb?]iC;ow]i#gr0`kcid;iv;cKdH(,iFk%d,lCnAop,r4ssag? *&3tn1yt0;og;+,o0;rb;me;aepseka4eil3i~<v,o0;g 1m(kc0;[;/,&ppN;om;hs;%c s(in,giv? l)va,opac0; /;a1ep,totsi0;-;_$its)Tg#thgin>cn=olf;ffe,ss?es (iLtt0;en;l1o0;ow;ih;a1@y0;eb;&bil,tsue;abnEe)fgeEiC<8n4ooh #b3rof 0;@si1yrn0;eh;rrA;.;a0omm8;l0r nya;abm0&^us &feik;it;gi1h#0;=;tn0;as;hs4m0;ah;is;fi/hk zCgag yd?,hsBma8n3ro,s0yne,zr;(a`hc1i0;%;(;ayt3$h2od%[ oge1y0;hc;id;);~;bo kc%1l i?0;+;ab;ek;iw",Adjective:":!1:#$%&()*+-./<=>?@[]^_`~:ni,re,ts,ra,et,ro,ne,no,er,la,lo,os,el,na,il,nu,ae,se,ps,af,oh,or;0:97;1:8O;2:82;3:9S;4:8J;5:9P;6:9N;7:95;8:94;9:55;A:8I;B:88;a9Zb9Xc9Nd77e49f44g3Rh3Mi3Lk3Jl37m36n2Po2Lp2Hr24s22t0Eutis 1ve3wolBx0DyCzessial;a0Bb&en,d09lZnYoc,peeXrGsEtDwePzC;oow,t#O;farc,ippu,liug,#op,s(;a-g,d>h,(uc,k/f,tCwoS;>,&;aLeIiah,oD^,rC;em,<;sFtC;cDiClus4uta%;bih1dua;_sitas,idartn2;iv9Llupm2*s;eDif,p71tCwolf;aw,tij;hc;dnHeGit$t,mF`,rCs]cen;(?,oDtC;ib&,n2;+h,pm(;i3o%O;rd;eg=,oces;ls,rc;am,)ht;d#k,(al,ht+m,iad,kKlirf,mees,nI`,rDthgiCur0;n,s0;aFeDobhgien,uC;`,s;dCt&uq;le,);ey,/hcs;amow,oegdumrC;uc;eew,&^;dum,ee^,lC>h;eiw0om;dy$ve,ko,wr7;al,u_;[b0Yc0Te0Sfih]k5hgi0Pi0MluciffAnPoom,pNrKsGuCxen;oCpak; C%,v4;dCg@r%;ekcahw,/s;aEeD#aga,omCub~;!$ttu;dom,+h;-9fd[%;aw.%,eC;#,p,voC;!c;a,eCirc]d+n,ur9;da,#;aTeEiojD~f C;#,pu;n2sA;b,c]OdnMgJiHnE^0&pDs9vC;/s1$f;pa,s>Z;am$p,iC;mCt$p;e,mi,o3;ciffus 20deC;bo,pxe;lud1#r%,oc,rC;eCu;me,vA;epedCo^4;!#,$t1;iuqca,)uC;lf;cPd@OgNhc*MlLmK+s8pmar,rHtEvCzing2;=-C$sbo;!ri;cul8luxe,r2OsC;iCn2;d,s8;biv,eDgaCongi,$9tic.c8;lf,rf,v;buxe,/t;ada,)d;ahc+n,igiv;rt;avartxe,=e,~&;ba,d8;av,ifingis49;c?Cf~p+n;li,pC;mi,xe;ewDnr75r.,tC;pu,ria;$4Zt5L;-28iv<,l&cs,m0;aFeD?-4#C;cc6%A;f$pmi,j9^mucric,rC;e,id1r2B;r2Qt1xe;ffo,pu;[sr6Vd&wkcab,iCpeek )f,ugob;$*g i6targ;aNeGoC;iDj5#m,odC;#,tuo;@j,rC;ef1p;bm<,d0ehs,g[HhtGm)f,n1pEss=,tDvoC;!cr7;awr7si3Juo;~pCpu,us;!mi;egot,o;!m;=c l2V?im_,pb6;eeEo%+n,u C;dCt*p;ef,&h;d #ks,lR;hDrtiv 1tc_ C;ed,<pi; gnCc5;ug;aPeJgiIiGot>w,rDwoC;d edispu,rg1;eCobbu%;dom,htC%ew;)n,u<;aCtu.fhgih;m,t$c;e)f,nB;dGesFhEko^0rrDttPvC;arc,e0;ab;sa;e)f0@;/g,oow;bruDi.Wpda4sit&pCti/p~tem;!ib;!b6;a-%#5$t07uti#f# da;aEivD.Co`cs55ufituaB;!r5P;ic;bolg,gIhtH#f,sGuFvDyC;~;an,ihcC;&;qe,su;$vi0sol2;=;=13uC;jn2rf;ciCo,sirb;$v5s2V;baj@p,#m,)irp a;guo*,siFtC;[nDoC;mm5;eb,r7;fles;#Cums;cMdnJhHk)w1BllGmFogE$bmul,tDwoCylr7zite4Q;lbd#m,nk;aisuan,ce^48*l3Rod;e)f,+,ys[;och0Gussa0;a4Les%B;ca- &f,taC;cs;a%DeC;c]O@,pmi;g+l;a*m,#v+c0;fo EooC;.,rpC;d@<,$htaD;llC&f;ew;c_d/b,d21ew,ga1Zh1Yid1k1Vl1Bm16n0Wr0Ps0FtKuHvDzC;al9+rb;a3CiCo9;cC.;$2uC;dn2;dDqiC;@,t>;!@,r4G;aNeKiFuC;ca,/sDtC;i%4sa;ba,-;d+c8lF#fErtDsiuqCtep,us *;xe;!n2;!ed18#;opmi;lDrC;csA;<bo,pmH;bSc?4iRmiOnHrCuqeda13vi3;a^AeDi,opr2uC;cca11s*mm2;disnD*g4pCt?N;m(,s4;oc1;iG#,oiD$t.,uC;t)f;ssapDtC;ceffa,)po3;!m2;d)Cm$ted1;bus1#;tCxo3;ig=Clu;!li;demQrp~ppa0N;=C~p8;ec;ebo,iI.f,*Hotam2rFuC;fo3rC;%9;ba;a^,evC;da,id,$p;mHt1;cDwkcolcC;!$t@2;e3n2;awa,bac5coidem,eHit*,oE&zib,uC;m4tamC;mi;cDm C;on;d&h;c01m,%E;aKeIiFoEuC;mmiotCyacip;ua; + e+,d,.;lC#mQ%i3;ak.,ffo,lC+,ucs5;a%yrc;csbo,rC;es;fo3muh,#,s1;as,-p6iC~hco+m;lb6tC;gCir5;ib,nC;ol;aSbMgLiDoTpC;i1Fma;cIgaHhwF$%,tCv;aDrCs`;ef;/v,s$v;htrC%$;ow;!rf;od;#s;aCu/sD;!bo3eeDu.vC;!#;rDs-C;of;ga;csD]/C;hw;pu;aT?C;a,hsuC;rb;cuag,t?b;*Cr7;(;am GiC&g t>va,un;fEsC;eb,#,tC;uo; anEanE;emC;`;ob;[1OeYiP/OnJoH&C;d>%b6eh0obFwC;kD)fthgiarC;%;wa;a,+,r1L;hsCog;p?s;ahDiCoyButo);hBlb;fD$C;d0vo;fo;c eci,s0t0;aHbFdEoDprCug>l;ot;>&p,tamuehr,v4;*lY)s;ar,rC;om;lp,pDrC;fa;e3@;c0Yd0Vg0Shct0Rirr0Rk0Pl0Kma0Jn0Hppat0r0Cs03tJudb6vIwFyolpme0zC;aDiC;ngocPsr7;rc;ollDylwC;en;ah;/sKolB;aPec_iNiInFpur$t05&Cs(0upY;ehtChc0;hgC;?;aDeC;dec-p0.t,mucod0;r&w0w0;eEriDuqC;-0;^;cn2;oc;tlC;um;ba0ci%ihpGg?FlBrutas@ylDuqitC;>;op;eb;bo;<;[HiFoDpC;al;lcCppo0;sid0;cmucric0v$pC;us0;c4sA;id;ed;arf1cEomaDusC;#0;*;as;#;ialpxe0oihs_Cwon8; d/;f,n0;bRlDttes0zziC;rg;aDiC;ks;ppa;anCceF;! kcub;am0;a =ddD=ivirpr7*l.C;hc0;im;aj,ic7n(ta0&t8;-;ed0;ap %Diton0>un;@;_;hCrp]diw;a,rC;evo;aid&c,iD` C;da;lG>gFvC;aDic,lC;ep;ls;);bD`ocC;.;up;$p6;us;gGmi3rtEs$v ecDt*g5;am;iv;lu,xe;rp;em",Pronoun:"elle,h4i3me,she,th1us,we,you0;!rs;e0ou;e,m,y;!l,t;e,im",Preposition:":aZdWeTfSgnOhLlKmoJnFoDpCrAs7t1urNyb0zehc;!ereM;a4ceffe3pecxe,rap3s1uo0;!bVhI;di0gno0;ma; ni;!ht os;a0drPedisAiv a siv,nas,oporpa,sorca,usrev;! 0erehw;gnolKhcus;e0of;p,tfa;ota,u;/w,tn0;i,o;a7eewt2i1o0wod;!pu;!ht4;eb;hw ht2rf;itAlit;guor1t0;iw;ht;i1o0;la,ma;dnatshtiwton,r0;rab,ud;fo,o;cnis,kil1lohw a0tipsed; sa;nu;im1nuora,r0;awot;!a;cric,iv,uq",SportsTeam:":!1:#$%&()*+-./<=>?@[]^_`~:na,al,er,ar,ra,no,la, s,ni,ro, e,ti,ts,it,ap,lo,ne,el,b ,ub, o,le;$liv )1Ncs w%c+_mu1Me1I)i1Dr1Bs6t5xos 3y0zzaj hatu;<c 0x$ag $;eko=,ffidGre=e0sas#k g-t.ps;ci],hc#m;d% 15e<hw0;!`1F;aehSc?mi *%t)m;$*d cf,buc1Cc>10d0We0Hfeihc0Gg-k0Fk06lXm&+04nMoKpace<hw revuoc#v,r6t2y0;a0obwoc0B;j/ulb6rE;e2@c+i@pFn0oirt?14;aig 0iasS;k0Qocsic#rf0K;ggunFjUm0On.h/ttol(hc;augaj/lliv)skcaj,e2o0;ir(w/ta= [d@g,tp&0;`t).t;bmi9c? 8d7e#cc_6g2ht#p a-@1i*vacLk0~e=0C-(mYppilc 5vor nr_kc$b,w%00z$^li&9;$3c? ya^[%g;(c;dod1>B#r 0;k(p+[euq,saxF;! 0;s]eg#+ol; ya^?mat;i&0LnuosQ;a#id-;t d#lt.p;c)rb0r0V; revn3;a5ev&01i3o0us xi[ohp,worb8;c*f Xil0=ip0; <ort0;ed;hp@d0ksd%06l(m0; imaS;ci~p3id1<t/essenn0;et;-0(ug0; d#~v]c;+#].0B;a3l0;i^o*ff_,u^0;d%0o0D; kU;g[bXn0yorE;id(c 0o>anU;aAs0;iuol 0;=;c2wah0; Daes0;/lttaes;abd)maid3i1u0;b/ekuawl9;nkIrevam0;+$*d;! a0;)zi(;`t[m&cAiv3; y<c+as#k;ek#yCi9kauqht(e/soj7l5rd?,t&ip4v0;&^2@wrebm>0; atosenn0;im;at#lta; hgr_st<p;gae Loi.0; %om>*b; n0;as;kco6l0;lihp0zzirg+ihpmem;! F;! k0;.yC;%2ipa1(ziw0; )tg-hsaw;r`d&oG; >an-c-c;]hta2~c0;! 0;)=ob; d#lkao;ednuht y<c amoh$ko,upstoh mah[tt0;ot;nu 2tu@v%0; d#lg[0; wen;aihp~d$i0;hp;k$ t*s *%,rif0;`0;gaci0;hc;@c;=a",Unit:"a07b04cXdWexVfTgRhePinYjoule0BkMlJmDnan08oCp9quart0Bsq ft,t7volts,w6y2ze3\xB01\xB50;g,s;c,f,n;dVear1o0;ttR; 0s 0;old;att,b;erNon0;!ne02;ascals,e1i0;cXnt00;rcent,tJ;hms,unceY;e4i0m\xB2,\xB2,\xB3;/h,cro2l0;e0liK;!\xB2;grLsR;gCtJ;it1u0;menQx;erPreP;b5elvins,ilo1m0notO;ph,\xB2;!byGgrEmCs;ct0rtzL;aJogrC;allonJb0ig3rB;ps;a0emtEl oz,t4;hrenheit,radG;aby9;eci3m1;aratDe1m0oulombD;\xB2,\xB3;lsius,nti0;gr2lit1m0;et0;er8;am7;b1y0;te5;l,ps;c2tt0;os0;econd1;re0;!s","Noun|Gerund":":!1:#$%&()*+-./<=>?@[:er,oc,ts,ae,us,il,ni,or,re,ra,rt,lc,ro,rd,cs,dn,ps;g*0;b3Rc3Md35f32g2Vh2Mk2Cl1Tm1On15+ez,p0Vr0Hs0AtBug.,v8w5xal#,y1zi0;la(iv,n0E;a2du%,evr(,fi%uj,l1r0t.p;c,=w;!lub;lp,rp,s;a>,eiv-tXo0;ns,r0;!.h;eirg,i1r0;ac,es;d,>,vr(;aQbuod,cJeHfGhgif,iFluLnBov,plu?,rAs5t0uohs;a3e2i0;nk,s0;!ybab;b,s;hc,m4;a1e0),+f;finam,t,v.h;c0t;!da+b,e0;=f;)f,op#;ahc2evFi1u0;h,$ca;ap,rp;!ne;aw,b,m),rw;arc,);e0gdub,k.m;m,rg;a3e2u0;@$,/0;sn$;ll$,[4rR;!r0;et2t0;b(,ta;bYc6d,e5g4itogen,ks,luvo,*?af,o3r1tidem,von0;*;!belec,e0$W%ulli;neg,po;b,c,lb;elTivan;!h,s;inumm$,ude;&5i3nec),o06r2s0;e0+c;c+p,lb,>;&h#,un;c-6n0t-vda;ag=;l,t;&Ce5i4o1utc0;afunXur%#;?,l0tinom;$,p0;xe;h,w;@5e4ff3htY[ihw,tac,v0;)C$0;!s0;id;o,(;hc,*gne,tnulov;#,ow;<,ws;ee7m6o4p0rub,yt;a1i0oO;hs,t;<,r0;!w;c,lev0;ed;ac,ud;k0ls;ec&p,koob;&HeCgis,i8n6o2.0way;e0w;l,y;@aba,it1<,ri,s0z;a#,i1;is0seuq;op;a0igeb,ur;lp,t;a0gami,m;l1/,t*0;am;pm$;dr3#Gpo,t0;=1s0;);hs;ag;<,m;a#3it,miws,o1r0(sa;af;c-0oz;vo;?,d;angHbbiGcycF@EeBgguAi9l6ooh5ruc,t3u2w0;a0oh;rc;deh2r;s#w,t0;ab;?;e1i0;f,k;[,ty=%,v3wd,y;as,f;j,rZ;d1ef,v0;a/;om;ah;!#;>;is;a8c6ih,lat,*5o3r0;ap,ow0;!t0;en;ms,o0;b,c;ht,>;a0ik,oK;b,/;b,tU;c4gual,s2t0;&0o<;rb;aw,i0;f,lbup;a1t0;aw,#Bib;et,o0;c,rppa;a3d2goj,n0;is,ol0;eb;ol,uj;!kc1ss0%;em;ap;fu1o+,r0;(;%;aEdew,iDlBn5o2r0;aob0$5;etaks,wons;c,lp1o0;lf;mi;a3e1if,o[0uf;#;![,te0;rp;l,rb,%0;-@u;i0oh;ub;lg,r,ug;e0/;nk,r;i,n0;a1ef,ivn0;$;d,n0;if;bu1m0;i0ob;<",PhrasalVerb:"!1:#$%&()*+-./<=>?@[]^_`~:up,in,do,e ,t ,k ,ba,aw,p ,ck,ar,l ,d ,n ,for,h ,r ,ut,sh,y ,ow ,nd;0:95;1:99;2:8K;3:8Y;4:8E;5:87;6:89;7:9B;8:93;9:8J;A:90;B:8U;C:91;D:8X;E:8V;F:85;G:74;H:9A;I:7L;a9Hb7Xc6Ud6Me6Kf5Ig4Zh4Airon0j45k3Yl3Cm2Zn2Wo2Up2Aquie(Fr1Vs0JtYuWvacuu6TwMyammerBzJ;ero Ei-KonJ;e0k0;by,ov9#;aPeLhKiJor45rit&81;mp0n3Dpe0r5s5;a.Aee<Ei0Q;aKiJn31;g@3Urd0;>E[J;%1$,o7L;i(7Ck5l)Krm 6As@Jt86v61;+3%1o7#;+3$,oD;rgeBsJ;&2herG;aZeXhUiQoPrLuJypO;.Gr>J;%1$,o7D#;aKiJot0_2Y;.l82-H;c)FdJ;&5Z;n7Z-3Cs5L;c)LdK&Jghte>6me0-o0Pre0;+3*4%1$,#;&I_2;by,oC;$)Kr`J;+3*4$,#;*4ov9#;aJ&7All65;m 2[5N;.Bk&Kl)J;ov9^it,u47;aJ*4%1$,leave,o4D#;*4ft9p/t,w3;a0Tc0Re0Kh0Gi0Dl07m06n05o04pZqu/5HtOuNwJ;e/LiJ;ngKtc@J;+3*4o8M; by;c33i6Em 2ss0;aQePiOoMrJud35;aigh2Cet79iJ;k&7Vng J;al72#;-Jrm2E;by,$,oC;c3Ln3L[2tc4P;-H;c3Jmp0n=KrJveA_2N;&F(2K;*4%1#;/3GeMiLlKrJurB;ead0$gBuc5;a4Ai(6L;c5l<o3C>2;a)He1Wll0;a3Bbe[2rt0un=like;a-5Z`Euggl5;as@6Roke0;ee-MiJ`6;cK-J;o6H#;&6Ck4D;$,oJ;ff,v9;de18g>4PnJ(6Kz5;gJkG; al6Ele0;aLoJu60;o(Jr5]0w 7P;+3*4?,oD;c2WdeGk6IveA;&Oll1Mn=Nrv5tJ; Jtl5N;%1foK$,o7#J;!on;ot,rth;+3*4%1$,o34#;oDto;al6Ao]0rJ;ap69ew 6M;ilAv5;aWeTiRoNuJ;b 62le0>Jstl5;aK*4%1$Jo2Ith4Ru5T;!to;c2Yr8w3;l<Lo(KpeAuJ;g3J~16;a2X?,o7;/8$,o7#;ng 6B-oJs5;ff,pen;aJelA$Gnt0;c6K=J;o4H#;c27t0;aYeXhase0iVlSoPrNsyc36uJ;l<Ln5O(J;aJ*4%1$,o51to4B#;p/t,w3;a3L%1$,o21to49#;attleBess JiMo-2;ah2Gon;iK-Jr53u1Gwe[6Q;%1$,o6Q#;nt0;aKuJ;gGm-6;c&u21_6G;c)Jg0l&4E>6p5F;o4P#;e<5QncilG;c57i[3Bn0ss LtK_J;*4oC; Fc2S;+3*4$,o4K;pJw52;e51(E;aKerd0oJ;dAt57;i<Frr`F;aSePiOoKuJ;ddl5l<I;c1FnkeyL-6]hAv&J;aJ%1$,o4P#;l4Rw3; with;ss0x 2;asur5e3WlKss J;a22#;(6;k&K>6rJs2Bx0;)6ryA;%,fun,oDsure,#;a01eUiPoKuJ;.0s(I;aMc4Jg LoJse0;)Jse4H;aft9*4%1?w3B$to,o0Zu4A;$,o3W;=6;&MghtLnKsJv&Z;te>H;&2)2; 2e4A;/8%1$;aL(KvelJ; oD;%1go,$,o7#;nGv&J;$,oJ;pJ];en;c5-2s@KtchBughA_J;%1o5C;$to,o7;eLic)Knoc)J;%1oD#;oD#;eK_J;$,#;<I-J;+3*4%1f04$,o39to,#;aLoKuJ;ic5mpG;ke3W(F;cJzz 2;)2N;a00eViSoOuJ;nKrrJs@6;_2;keK(J;/8%1;[F;lJneGrse3N;=J&2low0;*4dJfast,o0C#;e/,o1;d&K(J;*4on,#;+3o7;aJlp0;=L<I[J(2;fJof;rom;?,$,o03uW;cOm 2nK^0v&Jz2S;at,it,to;=Kg JkerO;%1$,o2W#;%1$,oJ;],v9;)2;aZeTiv&Rloss IoLrKunJ; ?;ab hold,$45`2X; Kof J;/8oC#;aLb1Oit,oKr8th1KuJ;~9;ff,n,v9;bo7ft9hPw3;+3bJ%1$,o25rise,#,w3;a4irth;/ 6ek0(J;aKb1H%1$,oJr8#;ff,n,],v9;cKhJl2Hr8t,w3;ead;ross;=aJng 2s 2;bo7;a0Ee07iXlToPrLuJ;c)Je2P;/8#;eKighte>JownB_2;+3oC;eJ^e29; 2z5;g 2lLo<Jr)I;aJwith;bo7r8;=6l`2;aKeJip0;^0;g 6ke0mJrJtte>F;&H;gQlOnMrKsJzzle0;@H;&Jm 2;+3*4#;d0isJ;@2;&J<1V;+3fP$,o7;htJure0; *4;eOnKsJ;s 2;cL=J;fJoC;or;&E;d05<2;cMl<Jrm0t1H;aKbJ%1$,o0A^ort,th09victim;a4eh$d;p/t;&J;%1oC#;a(Jdge0n=13y5;$,o7#;aPiOoNrJ;aLess 6oJuO;neB-J;+3b03$,oD;gBwB; Ile0ubl1B;&F^0;m 2;a09h04l01oNrKu(J;+3*4%1oD#;a.Bee-KoJy0;ss Ewd0;by,%1$,o0T#;m&MoKuntJ; o28;)6<J;%1oC;aQbP?N$,oMtJu0N;hKoJrue;geth9;rough;ff,],v9;th,wJ;/d;a4y;paJr8w3;rt;eaKos&J;$,oD#;>6[H;aMeKiJ;ll0pG;c)Ee[Jw H;on,#;(2;lQncel0rNsLtc@KveG; $;o1L#;@E(J;%ubt,oC;r_KvJ;&07;+3oL;<Jm F;aK*4%1oJ#;ff,n,];r8w3;a0Te0KiteAl0Eo03rPuJ;bblM.l04il0Cl)6~l04rKsJtL_HzzA;(Z;>0FsJ;(E;&I;ov9;anVeaTiKus@J;oC#;ghPng J;aM*4%1?L$,oKuJ;~9p;n,];th;bo7lJr8w3;ong;teJ;>2;)J;%1$,o7#;ch0;/Sg 6iQn5oOrMssLttlKunc&Jx E;+3*4;&6; /8;&F;%1;)E(2;&2;<6;%1#;=2;aNeed0oJurt0;c)Lw J;+3*4%1o7#;.;$,oD;.0nk0stA; oPaMef 2lt0n=J;%1ov9#;er;#;[K(J;%1$,oD#;%1o7;ff,nJ;to;c)Oil0nLrgKsJ;@E;a$B&E;g EkB; on;$,o7;+3%1$,oD#;ff,];ay;c(HdPir0s)LuctionA; oC;ff;/8o7;ouJ;~; o7;=J;%1oJ#;ff,n;wn;o7#;]",ProperNoun:":anilatGdFeDgniCitsirBl9no5o4s3weivriaf,xaja,y0;brik,el0ssim;bmew,ekr0se9tn0;eb;edecrem,in;cn2mle,rue;sduh,t0;e1lra4nih,pm0;arf;eb,lr7;eir,l0;ewhtor,igcm;hc;dlaps,lr3;cnerolf,i0nwodsdnal;brab,suohlad;iba,oowrehs,rofsog;ac","Person|Place":":a5ebok,n2o0rodavl6tnek,yendys;dnalro,g0;aitn4eid;adroj,i1ot0;limah,suoh;tsua,wrad;i1ram0;as;nigr1r0;dnaxela,otc0;iv",LastName:"!1:#$%&()*+-./<=>?@[]^_`~:er,an,ar,ll,ng,ch,is,hi,el,as,ri,na,va,in,da,ni,al,la,en,ro,ra,to;0:96;1:8Q;2:90;3:8Y;4:8R;5:8I;6:8G;7:8L;8:6N;9:6D;a8Sb7Oc6Nd62e5Wf5Jg4Xh4Fi4Cj45k3Ml37m2Cn23o1Vp1Hqu*pe,r0Ys0At02vWwMxLyDzA;hAimm#m4L;aAou,u;(,o;aEeun71iBoAun;koyama,s+?;!lA;diAmaz;/m,z;maA(;?,g3Omo~,sAza9;a9+ta;iao,u;aFeDiBoA/ght,u;jcik,lff,(;lAmm0nkl0s@ews9;ki8Hliams25s3;bA*s,lt0;b,#,st0;age,gn0lBtA;$abe,s3;k0sh,tA;#s,on;aCes-6RiAogt;?l,&[Ass0=ldi;ba,obos;lBn dArg.;^ b4Gijk,yk;^zu-a,v#de;aGeix18hDi1j7oCrBsui,urA;c1n0;$,emb]y,yn*9;ls~y,m5rr2th;at)0i&,oA;mAr]cius;ps3s3;kah7A<ka,te,v%2;aS)NeMhKiImGoEtBuAvobo?,zabo;bot5&iv1zu9;aBeAoica;-e,>1Pphe8v^s1H;l7rm0;sa,~,uA;(,sa;itAyth;!h;l=,mmo8nArbu;at6c]ir,gh;aAehu,imizu;],rma;gu6>f-d,oh,pulve?,rr$o;evi4iltz,miBneid0_ed0uAw%z;b#t,lz;dBtA;!t,z;!t;h7i~,ka3AlDnAr5sa9~,und#s;dBtAz;$a,e,os;b3K#s;.,o;aPeMiJoDuByA;a4oo,u;bio,iz,sA;so,u;bE)a,d/gu2g#s,j.,mDosev-t,sCtBux,wA;e,li4;%i,h;^b3Bsi;$o,#o;#ts0Ni6Z;bei_,cBes,vAzzo;.,e6;ci,h%ds0K;ag1es,iBut0yA;es,nolds;s,t0;dBmAv4K;os;ic,u;aLeIhGiDoCrAut7;.ad,ifti,o)azA;ka;p23rti58we&;cB#o,nA;.,~;.so,hl0;aAi&ips;k,m,n4P;a6PeteW<,rAt#s04;eAic,ki8;i6`,tz;h66k,rk0tA;-,te6L;bGconnor,g1RlDnei&,rBsborne,we8zA;demir,turk;e&$a,tAwe&;ega,iz;iAs3;vAynyk;ei6;aI/^;aFeEiDoAun2ym1;rBvAwak;ak,otn4I;o?hl,r*;)olsNemi,kol5x3;ils3mec;gy,kaA`y1sh,v%_;jiAmu6s+A;ma;aXcUePiOoFuByeA;rs;lCnBrAssol>i;ati,pT`y;oz,te3R;d0l0;h1lHnGore,rBsAz%t;#,s;aDeCiBr*At3;!on;!n0C;au,i6no,tti;!l2;_e,tgom#y;i<,l0;c`)i,&0;hmeti,iDjia,lBnd2rci0ssiAy#1J;!#;nAo;yk;#,j0;c%tBlA;aughl7e1;hy;d/g[,e?,i0j#us,k-a,m$i,nFrCtByA;#,r;ei,ic,su11th5C;iAqu2_qu7ti8;$i,c,nA;!o;c>i,n;aNeIiFoDuByA;!n);k5nAo;d,gu;mb%Ap2vr5we;di;!nAu,y$age;coln,dA;b11holm,st_m;feChm0Fitn0kaBn7rAw*;oy;!j;bvAvA;re;>e,mmy,(,u,voie,ws3;aNeMh1iKlIoFrDuBv%1woA;k,n;ce6m%A;!a;aAem0*h<,yeziu;m0s@qi,us2F;bay3R),=Aw[s9;cAl;!ic,s;e7uiveA;rt;eff0kAl5mu6;u)i;&0nnedy;hn,&Dm>s9ne,pBst`ti,~,ur,yA;a,s0;l1oA;or;oe;aE^Dha4oBuA;(,r5;hnsAn2u4;on,t3;ki8@(s;cAnsse8;ks3obs;glesi.,ke?,l07noTonBs+kA~,v$ou;awa;escu;aJeIiHj[t[7oCuA;!aAb0gh2ynh;m1(;a4dz5fCjga%d,k,lBpIrAwe,xha;ak,=t;m2t;#,fm2WmA;$n;ggi8t)cock;ikki],mi(way,nde3Rrre6ss;dz5g^,qGrFsDuCwByA;.+,es;ki8;g^,(;$i,+A;mo~;di4p0r*,t;ue;aNeorgMheorghe,iLjonKoFrDuAw3;#rAo,zm1;a,eA;_;ayli4e^e,g5iffithAub0;!s;ldCm2nBodA;e,m1;c[v2z[2;bAs02;#g;aj,i;bs3l,or?H;ie=;gnGlDmaCnd+,o,rAs+,ut+0;cAdn0za;ia;ge;eaBlA;agh0i,o;no;e,on;aL#IiFj-dsted,lEoCrBuA;)s,^t2jita,&0;eem1iedm1;ntaArt7ur@0wl0;<;emi4or2;sBtzg#aA;ld;)0h0;n$d2rA;%Aei6;a,i;b0rre&;dD>sCsA=8;cob%,pAt`?;>oza,osiJ;te7;#,*3w%A;ds;aQeJiHjurhuGoEr*co&,uBvorA;ak;%te,boBmitru,nn,rAtta;$d,ic;*;g1he0DtA;~;us;aAcki1Wss$ayake,x3;s,z; Cb<BlAmir,rv*+,vi,w1;gado,ic;th;bo0g_ot,jo4lBsilAv/2;=;a cruz,e3uA;ca;hl,mcevs9nBtta,viA;ds3es,s;i-s,ku];ki;a03eYhLiobKl%kJoCrAun@(ham;awford,ivAuz;e&i;h^,lEntDoCrAsta,x;byn,reA;a,ia;ke,p0;i,r#.;em1li8;ns;!e;$u;aGeEiu,oAu4we;i,(,p6uBwAy;!dB;dA(;huD;!n,onAu4;!g;kDnCpm1ttBudhA;ry;#jee,o0O;!d,g;ma,`boA;rty;bDlZ(5rA;eghetBnA;a,y;ti;$,ot%i;c#2ld#3mpbeFrCstA=diX;iA_;&o;doBr,t0uA=lho;so;so,zo;&;a00eOhLiKlJoHrEuCyA;rFtyA;qi;)$1rA;ke;iem,oAy$t;oks,wA;ne;nFruya,su,u)aAyko,z5;rd;$co,on?l;$cLdMshw.;aZoAuiy1;umAwmA;ik;ckJethovIgu,ktGnnOrA;gC*Bn.coA;@;ha;#,mA;$A;!n;.A;+;^;#,hA;am;b5),hKiley,kk0ldw7nFrBshAt2u0;ir;bCnBtlAua;ett;es,i0;ieSosa;dAik;a6yoA;padhyA;ay;`;k,(;ic;bbYcosXdVgSkhtTlPnJrFsl1tDyA;aBd7;>;];)*3kiA;ns3;aCmst_4sl1;$;(;ujo,ya;dBsaA;/;eBrA;ews;rs3;on;meiBv2;es;?;%wBuilA;%;[;ams,l0;#;ta;.",Ordinal:"eBf7nin5s3t0zeroE;enDhir1we0;lfCn7;d,t3;e0ixt8;cond,vent7;et0th;e6ie7;i2o0;r0urt3;tie4;ft1rst;ight0lev1;e0h,ie1;en0;th",Cardinal:"eBf5nine7one,s4t0zero;en,h2w0;e0o;lve,n5;irt6ree;even2ix2;i3o0;r1ur0;!t2;ty;ft0ve;e2y;ight0lev1;!e0y;en",Multiple:":d5noilli0;b,m,r2t0;ni2p0x0;es;da0t;uq;erdnuh,nasuoht",City:"!1:#$%&()*+-./<=>?@[]^_`~:an,ra,la,al,ng,er,in,ch,ha,es,is,ar,to,ba,ta,sa,sh,or,ad,en,pe,hi;0:75;1:62;2:6H;3:6K;4:5T;5:5M;a6Ab55c4Kd4Ae46f3Yg3Jh3Bi33j2Yk2Gl24m1Nn1Do1Ap0Xq0Vr0Ps06tSuRvMwExiCyAz6;a8h6ibo,uri+;a6e6o([0;(3J;greb,nzib<;#g2e6oko-ma,unfu;kat)*3Jrev0;a6n0R;m5n;<sCeBi7roclCu6;h0xi,zhou;c8n6;d6ni`g,t)th4;hoek,s];~?,klow;l65xf]d;aw;a9e7i6%divos=k,olgog$d;_3lnius;nice,r6;o3@ill.;l_cia,ncouv),r3ughn;l# >=r,rumqi,tre+t;aGbil/i,eFheEiCoAr8u6;l@,n/,r6;*,ku;i6ondh64;.te,poli;kyo,msk,ron=,ulo6;n,uT;#6jua3l2Vm/oa$,$3;j*,[ui; -gue,ss&oniki;gucig&pa,hr0l aviv;briz,i7ll*n,mp)e,(6rtu,[k2T;i),[0;#,+u1n0`i,yu0;aFeEh9kopje,owe=,t8u6;$6zhou;>ya,t;at_ /57ockholm,$sbourg,uttg<t;#9e7i6;jiazhua1llo1m%,y0;f52n6;ya1zh5;g-i,=u;attle,oul,v46;c$m_=,*t DlCn6o paulo,pp]o,$jevo; 8aa,t6;a 6o domi(o;a3fe,m1O;#=nio,diego,fr#c/co,j6`dro,s&v^];o6u0;se;em,t %ke city,z27;lou/,`t)s26;aAe9i7o6;me,s=v,t5B;ga,o6y^h;! de j#eiro;cife,ims,nn.,ykjavik;>t,ip4leigh,n+i,w&p*di;i(dao,u6;ez2i=;aGeFhEiDoAr8u7yo(6;ya1;eb%,ya1;a6e=ria;gue,=;rt6zn0; 6l#d,o;au pr*ce,elizabeth,@id;ls5$eus,tts28;i%delp~a,nom p_h,o_ix;ki1?h tikva;dua,l)Znaji,r/,t6;na,$s;ak46d.@,msk,r7s6t?wa;aka,lo;#,dos;a8ew6i(bo,ovosibirsk,yc; 6castle;del~,]le#s,?i`i;g9irobi,n6pl.,[v35t+ez,v0;+7ji1t6;.,o1;a1o1;a7o6p4;ya;no,@ki;aFeDiAo7u6;m>i,ni+,scat;g^/hu,nt7s6;cow,ul;evideo,`lli),re&;ami,l7nsk,s6;kolc,s/@uga;#,waukee;cca,d6lbourne,mph/,ndoza,ssi3;#,ell*,i3;cau,drBkass<,lAn9r6[-d;aca7ib6$k.h,se2N;];ibo,y;aus,+Gda%y,i%;mo;id;aEeBi9o7u6vUy2;#Ncknow,d~a3;n6s #gel.;d2g bea+;brev2Dege,ma6nz,sb2v)pool;!ssol; m#s,i6;c6pzig;.t); p7g6h]e,n0Es vegas,us#ne;os;az,%?;aJ-rHiD%i`CoA$kow,u8y6;iv,o6;=;a% lump4n6;mi1[0;~ma,lka?,pavog4si6wlo2;ce;da;ev,n7r6;kuk,ov;gst2s-6;@;k6=um;iv;bIdu3l%kuri+i,mpa%,n7ohsiu1$6unas,wagu+i;+i,j;d6o,p4;a-r,y;a8e7i6oh#n.W;l*,n0;ddah,rus&em;ip4k6;<?;>d0mph&,nBrkutVs8?Yz6;mir,?pa%6;pa;fah0l7t#b6;ul;am30i2I;+e2d6;i#ap2N]e;aBe8o6yd)2X; +i mi6ms,nolulu;nh;f7ls*6$kli2;ki;ei;ifa,lifax,mDn6rb*,va3;g9nov),oi;aGd#F_EhDiQ%sgCoA$z,u6;a6j$t;d&7(6yaquil;zhou;aja$,u`;ld coast,th_6;burg;ow;_t;eva,oa;sk;lw8n6za;d~6g=k;nag<;ay;a/&2A.,o9r7ukuya6;ma;#kfu6.no;rt;rt6[0; w]7&e6;za;th;d6*dhov5l paso,ss5;*6mont2;bur6;gh;aCe9-ka,/p4o8r.d5u6;b6.seld]f,nkirk,rb0[#be;ai,l*;-,(gu0rtmund;h$dTl7nv6troit;);~;do(hJe7k<,l6mascus,r . @%am,ugavpiZ;i0lV;gu,je2;aKebu,hBleve0Wo6$iova,uriti>;lo8n7p_-g5r6;do>,k;akLst0W;gVm6;bo;aC_9i7o(qi1r/t+ur6;+;#g m8ca6t?go1;go;g7n6;ai;du,zho1;(6t=g$m;+9s-,zhou;gli<i,iAlga9may_Kn7` =wn,r6t#P;acDdiff;b)$,c6;un;ry;ro;aXeOhLirmi(-m,oKrAu6;+<eUda`U_os air8r6s0tu0;g6@;as;.;aA/7usse6;ls;>7t6;ol;ne;sil9t/%8zzav6;il6;le;va;ia;go?,st2;op7ub#.hw6;<;&;iDlA(9r6;g5l6n;*;_;&uru,-zi;fa7g$de,o h]izon6;te;st;ji1rut;ghd^,kGnAot9r8s7y# n4;ur;el,$h;celo3i,r#quil%;ou;du1g7ja lu6;ka;&o7k6;ok;re;(;)s6u;field;a06b03cc$,dd/ a>>,g<?%,hmedYizawl,lTmQnIqa>,rFsCt8uck6;%6;nd;he8l6;#6;?;ns;h6unci2;dod,gab6;at;li6;(t2;on;a9c6kaPtw)p;ho$7o3;na;ge;h8p6;ol6;/;eim;a$vati,m0s6;t)d6;am; 8buqu)q7eppo,gi)s,ma6;ty;ue;>s$h & q^im6mawsil & j^id6;ah;ab6;^;%;>;$;idj0u d-6;bi;#;lbo7rh6;us;rg",Region:":!1:#$%&()*+-./<=>?@[]^_`~:na,ra,at,ah,hc,ro,ar,al,re,la,sa,ni,ac,an,ss,oc,im,si,tn,is,en,rb;0:2R;a17bajnup,c13d#0We0Ign0Eh08i04k00lZmXnPoKrHsBt6u5xe?4y1zurca8;&ca$k,d#m)n,e2kcu^ek,lic_,n1r^ev@;=sut,oxas;rrZs-j0H;e,us;d> l[%,ohziug,s#g;a$jug,e3i$y>,nom2u1;citc`n@,v>K;-v;hlys,sr1;emos,od;a3d2e^ei.c/uga,i1ole)m,ttesu(a?0;*eg /<m,o<lli;eel,#ld[;cet=az,p2s#k1xet;!$;ai(,iluam%;&ib,o2up1;gnOin0;d*b+ d# d#ld0Gg#les;&#r0c3da)l@,g2hadi,i1<d$bak,or a#t<uq,$te-uq,taujaV;ho,$^o;.dP#rud;ixemXs1ubm>-p;ab%,i.j;a3eme~,_n@]w,o1;el ove1ge),k5t0F;un;cao4gi4ht/jEijuf,nuh,t1u(_,we(tak/s;=2#lek,s1;egad,ot)kh/b,$t%;uy;([;a1ikk_;)z[,s/;agneb1Fe ir0;a3ciwsnu~Klof1rJ;f1)n;us;-p,wa$s;a3ep,h&sj2iaw&,mok,ppi?i1ruo1sotop ]ul #s,xg#ij;?[;*;hg<q,t.;a5$g]tt&(,sed*p 1;a3l&ca1rT;m1nu$;ih;rhd#,yhd0;dek,tu;a3[oyw,odg1;#1;ug;hap,nep;e?`net,(epD<0r3t%s kr1uq/b;oy1; w`;aw+9ihs1;=#l,d)f7egdi~9k6m&g<5n4pm&3-tsec1ybr8;i1uolg;el;! w`;l@<l,otpm&t)n;kcub,tton;ciwrE)y;f%s,t-h,xo;ed;m=;hk5l1;ag3d2s1yr0;i edohr,nee6;nuofw`;>;*1$hj;%tu;d not2ebe1;uq;g<hs1;aw;botin0c0Id0Ge0Fh]do,iSkQlNmLn9o8r6t3uhauhi(,v2woi,y1;+&gem,n(e(;ut;o1-bJ;kad9s`n1;[;a1on9th/$h0upirt;ec,p;g,.nU;a7i2luRozi1;$;lo$c2$t= %n1;as; ht1;rHu1;os;g#l4i3r2^Dyr1;&;ap;dE]uol;et;aba1ilYoh+ko;.;a1iuhaW;cx+t,r1;ek;%>rL/1;.,~Q;bmul@ h]tiMg)eg,hKkymlJlerJnCr9?7t2vodr1;om;ayr4e2@s av1rumdu,ukay;on;hsug1?o;<;ub;aka1ek-E;hk;a2bmuc,eb1;_;kl3v3;a4igriv3)fi.c1;! aj1;ab; tsew;ms2vlysnn1;ep;%;ak;ab,/vu1;(;~;gyda,mirc;av1i)lf;`;axao,c+0_r1;@;am",Place:":!1:#$%&()*+-./<=>?@[]^_`~:ni,ra,na,ir,al,ah,ne,rb,or,ts,oc,en,ro,la,er,re,el,hc,il,ih,ac,eb;0:3Z;1:4N;a4Nbxd,c4Md3Ge2Pffulb stt/s,g2Lh2Bi29k1Zl1Pm1Dn0Bo07peew*voh,rYsQtCuBveg<,wAx9y3z2;eus,yy;auq=t,b6[4>ti [tt^,r2tnu/ eg%=;rGub2;dus,hg_;d#l,gn2>vQma+,sn$b,xo;(,ib;gid,sm&g,t2B;ai,hp,no+J;fd,gl,-$h;b^0]cip u]0;c&.id EeCf-chsa,lc,noAo9r5s2; C?c3ruh2;dnyl,*varg;e#p,ll_;op3u/2;#ga,sl$e;nov2w<;ed;hs@d>,ogizut;mkao,rf2;ek(,r3I;?. 2k$mw<;#0;g#ppohs,>ic%#f;`&ema,d%l7e4g#.),ll_ 3notpm)2s<@v#; eht;tesnus,yl@v~;d(g@ve,g%g,&fmud,k(0Dm)t,r2w[;ca2oza; n1Q;hg_,si #griv,wo2;daem,l;ataab%(u,e2hl,ia l~,oomt$d,yda%;*]tik,t4v2;& ec*rw( t#as,od2;!%;aw$[c,exe,s2;`n3e]2;l/,#w,-,rB;a2od;!l;c3fs,hos,les eoks$st,r2tnot;=ma1urt;m,o#2;=;aXeWiRo8r7wot2ylk1K; dlo,a5dMe4n2pu;apaj,w2;od;g12ttol$1;e=k,#1;evl0i`tip,ubk0G;dI*ht$p,t2y%c snwo+;aes,cGgnChg&b,kco+,lBnAp6r3s2tud;^>,ue;e2ub^);b>,v2;e,it;m2u;a2/;h2+;!t2H;^ge,uat;am,ob;(,i2;l2n*p,s*k;l2$d;im;a,ip;eew,g#2y-c;ba,tnuh;a4e.%w]su<,l2;)k2m?k %zak;as;lp oz&$c,t&b2; ta?g;dyrd,v)riaf;cauhitoet,dag0eco 2tt)n0;ci2%id#;ficap,t2;c$2%lta;!t2;%;a4[$h,u2;essol/,l2;ut;h2ntup;g7k6lep,*2rud,s@v`,ta1w<;d4t2;le1t2;ot;!ys;cIr0;&b,#2;kcub,ll~,tton,w;a9l2oopk8ta,uk;a5ew4_2;d?,g#rps,n=2x~;ht;d>c,kco.;hxuav,w2;k2nr/;c(b;ham jE&omem nl/n2;^;c6ep,gc,kb,>wd$ob,o4r3s2uu1;$yonsark,tukR;aw<,oy;o+woll2.ov;iw;iw3o2;r y<mi1.doow;r3s2;ek;aw,~;iepmop,ktapuw,$vadog,t_2;at;c7gi[yar,pleug,t2;~m(,r2;ep,o2;faI*g3wtn2;ew;diU;iw3ru]t2;_w;loSn2=n,spi;e?g;dc,kh,n2;i3ok2;em;kNppe,@kcHs%l;arsRbPc%znOdIff^cd?,gDhpmo&t ed c$,koBl8n4p-ue,=mit>b,v-g 3ztgn2;ay;[p0$d7;i4o.2;di0k2;ooG;es;ba.n3in,liv@tn2s^rV;ec;ud;o+@2+mE;hs;(liv y5d&2; <3b2;do8eca7mOxu;ip;ag;is2%rg oZ; Za5do4k2rX;oo2$p;+;ow;[;ep;m/yw,un2;ad;ok;ae.pm),lYnMoowE=f3u-Dv2;oh;d~,?DfaBgnAl8r7s6t3x2;e,o;a3r2;ad,eh;r7w;[ya,mle1tobba;),etXo;i,l~pm2;`;(;.;[7g#4k3y2;eh;ao,$p;ll3r2;ps;/;gTp0;am;(9e2h,om]4; 4br2;ev2;&;ht3.2;ae,ew;r2u8;on;g* w4hg3@dn2si ekCwol;us;_;<;eif3owhtu2;os;ek6*4sn2;am,/a2;~;!e2;rg;aw;);ida&da,um;c&fa,e7i6#]od5r3uh`&i1zti *]i1;];bm)2f;>;#;sa;kaukomua%hap5s2; d3@tt2;ab;?;ap",Country:"!1:#$%&()*+-./<=>?@[]^_`~:an,er,ar,ra,in,ma,na,al,ri,en,st,ba,el,ti,or,ia,at,ne,ic,it,ng,is;0:34;1:2I;a2Tb2Ac1Yd1Ue1Of1Ig18h16i11j0Zk0Wl0Sm0En03om#,pXq[%,rVsItAu6v4w+3yemRz2;a21im<bwe;es,l~ #d futu*;a2.ezu=a,iet*m;nu[u,>c# c_y;gRk4n_ed 3ruVs2zbeC; 28a,sr;%ab emi&tes,k(gdom;!&iU;a7haBim? le/e,o6r(idad 4u2;n~0rk2v+u;ey,me2Vs #d ca^1S;#d t2t2;o<go;go,k=au,`a;iw#,ji2nz2P;ki2R;aCcotl1eBi8lov7o5pa(,- l#ka,u4w2yr0;az2ed9_z$l1;il1;d#,r(ame;lomon1U)l0uth 2;afr2GkLsud#;ak0.0;$& leoEn2;gap?e,t )%t2;.;]gKrb0ych=lY;(t 2moa,n m%(o,udi %ab0;h=e*,luc0m%t(;epubl^ of ir0Bom2Auss0w2;#da;a3eH_cairn1Jo2u$to -M;l1rtugE;ki29l3*),pua ]w0S&2;gu6;au,e/i2;];aAe8i6?2;folk1Fth3w2;ay; k2$n m%i#a1A;?ea;c%agua,g$2ue;!@;p2th$17w ze+1;+;mib0u2;ru;a6exi5^ro08o2y#m%;ldova,n2roc4zamb9;a3gol0t2;.egro,s$&t;co;c9dagascYl6r4u-t3yot2;te;#0ius;sh+l0Ut(2;ique;a3div2i,ta;es;wi,ys0;ao,edZ;[v0e4i2uxembourg;b2echt./e(,thu1C;$0ya;b#on,sotho;azakh1Ce3i-<>,o2uwa_,yrgyz1C;rVsovo;=(g0Inya;a2$E;)13p#;c5nd4r2s&=,t+y,v?y coa/;a2=1;n,q;@,oI;=1;aiSon2u`%y;du&s,g ko`;aA$m#y,h#a,ib&lt9re7u2;a5$n4(ea2y#a;! b~s2;au;sey;d=oupe,m,te)la;e2*da;ce,nl1;%;bTmb0;a6i5r2;#ce,.ch 2;gui#a,poly2;]s0;ji,nl1;lkl#dTroeT;a/ >m6cu5gypt,l s+v5`l1qu[o-+3-tr4/2thiop0;on0; gu(2;ea;ad2;?;.m%k,jibou4om(^a3r con2;go;!n B;>;aA.t&l af-c# 9h7o4ro[0u3yprQzech2; 8@;<,&cao;c3lo2m?P`o b&zzaville,okF/a r02te de ivoiK;mb0;osD;i2-/)sF;le,*;republ^;m2*Tpe v$de,ym#9;bod0$o2;on;aFeChutZo8r4u2;lg%0r2;k(a faso,),undi;azil,i>sh 2u]i;virg(2; ~2;l#ds;liv0*i4sn@ #d h$zegoviGtswaGuvet2; ~l1;#d;re;l2n7rmuF;%2gium,ize;us;h3`ladesh,r<d2;os;am3&2;(;as;fghaElBm$An5r3u/r2z$<ijG;+0@;g.>2m.0u<;*;d?&,g4t2;%ct5igua #d b%bu2;da;o2uil2;la;^a;b2g$0;#0;@;ni2;/2;#",FirstName:":aRdys,eJfiel,holiIiHlGnBo9rialb,s6timus,y0;aHb4crad,dissac,e0rrSttU;r2s0;a0lQ;c,k;bua,dS;ag,leC;dOi0ok3;o0rk,xeI;cnarf,la;c0k0lrL;in;a1eirda,niuq,o0wahsal;irIv1;g1rik,v0;ed;er,rom;em,ladnC;ak,dFexe8ttDva;hs;duj,i3l2mi1n0;er,neye4;aj,x9;eirbag,hukolem;f2j,lra1m0ssej;aj,maj;hc;la;cul,e4ian3nim,r2t0yli;anih,tayn0;ek;d2ika;am;hs,rd0;na",WeekDay:"fri2mon2s1t0wednesd3;hurs1ues1;aturd1und1;!d0;ay0;!s",Month:"dec0february,july,nov0octo1sept0;em0;ber",Date:"ago,on4som4t1week0yesterd5; end,ends;mr1o0;d2morrow;!w;ed0;ay",Duration:"centurAd8fortnight9h7m5q4se3w1y0;ear8r8;eek0k7;!end,s;ason,c5;tr,uarter;i0onth3;llisecond2nute2;our1r1;ay0ecade0;!s;ies,y",FemaleName:"!1:#$%&()*+-./<=>?@[]^_`~:el,an,na,en,ie,in,le,ri,et,is,da,ia,on,ma,ra,la,yn,ne,sa,er,ey,ce;0:I4;1:I8;2:HG;3:HY;4:HH;5:HL;6:IL;7:IP;8:G8;9:IH;A:G1;B:GZ;C:HQ;D:IE;E:AF;F:HU;G:H1;aFSbEOcCVdC4eARfA9g9Kh92i8Sj7Pk6Rl5Cm3Sn39o36p2Uqu2Tr22s11t0Bu09vZwSxi30yOzH;aLeI)eb,oHsof4;e3Df4@,?;h2iKlI%,[H;ab,ep;/,>;/,h2iH?;%b;aJeI)g,olACu0vH;-8=CT;*0s&4;#,gmur,n,s89;aM&dD6hiCNiH;lJnH;if3TniHo0;e,f3S;h#mi0lH>;a,ow;ka0nB;aNeKiHu^5;ck7JkIl8o*AviH;$E&I4;ky,to+AT;/,l>,rHs0;a,nH=ica;a,i~;*H]sG9;nHLrH;i1y;g9rHs7;su5te;aXeThQiMoKrHu5y2;acI4iHudy;c4%,sH;hEta;nHr0F;iEya;aJff$y,nHs7;a,gtiH;ng;!nEU?;aIeHo>si0;a,l>,o7Pres1;l4ndolw-hu;g$,o7NrIssH;!a,(;eHi,+6;^,za;bOlMmKnIrHs7t<0wa0;a7G[;iHya;a,ka,s7;arEe2iHm6N?;!ka;a,iH;a,t7;at7it7;a0Bcar*tt,e07hViSkye,]za0oQ+,tNuIyH;bil,lvi1;ha,niAsIzH;$39-8(,y;$Hi6;!a,e,nH;aCe;aIeH;f$3l4Wph$5U;cH6r5;fi9KnHphi1;d2<,ja,ya;_2lv4m=1nIobh$,tH;a,i;dy;aMeIirHo0y5;a,lCU;ba,e0i5lJrH;iHr60yl;!d$;<,lD7;i>a,ki2nJrIu0w0yH;@,%;i,*9=,r=,[;aI/,<,nH=;a,=;!ya;lJrIvH;/,)j;e0ife;&1i0>;$vi,bLd57har,iBkKlJmInd2rHs7v$%C;aCi0;$t7i2;lCY>,ome;)eh,u2;)1+0;a03eYhWiToHuthCW;bRcQl7XnPsJwIxH;$AE(,y;$,e0;aIeH(,lD;$n6ll1>rCQtA;!lHnn1;iH[;e,nH;a,dE;/,i,%;h#5Rio;b),_A[;a,cIkH>s,nEta,ya;ki,o;h8Bki;ea,i$n=,oH;/,n1F;$0bIemEgi0i0nHta,y0;a7Oee;a,eH;cHkaC;a,ca;chIe,i0mo0nHqu#,y0;di,<;a#,#HiB;!e,*;e&3<0;aOeNhK<,oIrH;.cil3Aud&~;lHrt4;i0ly;iloIoebe,ylH;.,l.;me0;ggy,n#ope,r5t2;ige,m0Nn59o5rvati,tIulH;a,-8)1;+cHt4F;a,e,<;ctav4deIfCCk^0lHphCCumou;a,ga,iv4;l4t8;aTeRiLoIurHy5;!ay,ul;a,eIor,rHur;aCeF>;ll1mi;aLcJha+ka,kI@H%,s7ta;!y;a,iDBki;hoGk9HolH;a,e4G;!mh;hir,lH%,+s^;!a,lBD;dLi>,nKomi6rges,tH;aHhal3;lHs7;i1ya;cy,-8;e9iECya;a08ck&z3e00iMoJu+#,yH;a,rH;a,iM%,tG;i2llB2nH;a,iH;ca,ka,que;a,cSdo+,kaRlMmi,nKrHtzi;aIiH;am;!nB;dy,eHh,n3;nhGrva;aKdJe0ica,lH;iHy;c&t,e;red;!gros;!e5;ae5hH;ae5#3T;ag$,gNi,lKrH;edith,iI=,yH;em,l;em,s^;$3iHl.a;nHsBY;a,/;!$,h$;b07cADd05e,g03ha,i02ja,l00nZrLsoumeh,tKuIv.,xB0yHz3;b#l,?,soun;d6rH;a,eF;h82ild1t3;a,cTgPiKjor3l7Gn3s7tJwa,yH;!aHb-h,ja9lou;m,nB0;a,ha,)1;!aJb#,eIja,lD%,sHtza;!a,ol,^;!l1A;!h,m,nH;!a,e,n1;arJeI(,oHr3Yue+8;!t;!ry;-3Wi36;#4Li6Zy;dy,=,ue5;ak,&,iHlory;a,ka,nB;a,re,s3te;/Hg3;!l&1;alDd3#Hge,.=,=0;ei9)1[;#,*;a0Me0BiWoQuLyH;d4@,nH;!a,dIe2KnHs`;!a,e2J;a,s`;$n,cJ#0O.1lI%,pHz;e,iA;a,u;iHy;a2Oe,ja,l2JnB;.,l1QrItt1HuH;#5.1;aJeIi6%,rH;a9Vi6;*i,n1tA;!)1;aTbb95dSepa,lNnKsJvIzH;!a,b-h,-8z3;!<;a,-8;!a,dH;a,sHy;ay,`,i,y;a,iJja,lH;iHy;a9Qe;!aH;!nE;<,ya;!nH;!a,];aP/,e0iNjY@,nMoKsJtHx8Ry5;iHt3;c4t4;edi,lC6;@,nH?;a,(,o2;a,or1;a,gh,@H;!ni;!h,nH;a,d2e,n5K;cOd=0iNkes7mija,%,rMtJurIvHxmi,y5;_n1)4;a,e4Z(,[;as7iIoH;nya,ya;fa,s7;a,.9R;a,@;`,(,y;a01eWhaViN*a,oMrJyH;lH?;a,ee,(;.tHy67;a,&,iHy1E;!e,n55;nul,+,urt]y;aN_M*y,mJrHzzy;a,stH;&,);!b_lH;eHi,y;e,y;a,stF;!%,?;dij1w5;#7LiKlJnIrH;a,i,+;d2%,za;`,i,lB6s3y;?,s7;c`,d<tou,ede,iSlQmPrNss6EtKviAyH;!e,lH;a,eH;e,igh;!a68eIhHi4LlD+0y;ar83_83(,*FrAVy;!l[89+0;a,&,iHl5Poli0[;!>,nEs^;a5il1;eigh,i,lH;e,(;a,tl6F;a0AeZiWoOuH;$MdLlHst7U;es,iH;a88eHs^;!n9tH;!a,te;ith,y;a,iA;!$Nc#DdM#Gh$7H*Lni,sIva0yH;a,~;eH(;fHlDph7K;a,)1;&,n1;i6y;!a,e,n3X;lHng;!i$,lH;!i$;$N*0nKrJsH;ica,sH;!e,ica;i,+;!a,#Gif_,nH;a,-8iHy;!e,f_;a,eJiInH;a,eIiH;e,n1;!t8;cM/,mi,nIque27sm)Ev(2y9zH;m)6;a6eIiH;~,e,n1s;!lHs^,t0A;e,*;)Ik68lDqu#H;)1[;/,ta;/,lPmOnNo0rMsIvaHwo0;!%;aIiH@,ob#;do2;b#Hdo2;!a,e,l34;ati,&1i0>;di2es,g+d;a9#Boge9;a,e9<0o0se;aQeNiIoHyac)th;/,ll3rt&se;lI>H;+;aIdH@I;a,egard;ry;ath_,iIlHnr(tArmi9st_;&2Rga,mi;di;biba,i*y,lNnMrJsnItHwa,y*y;i~,t3;aa;iHm=y,+4Z;-H;!te;aC%C;a,`,l3;a01eViQlOoNrKunJwH;&H[-h;!dolD;ay,#;ac(I-H.#B;a,chF;!@;ld1Aogoosh;adys,&Hor4[.;a,/,%;aKgi,lI%,ov85s#Hta;a,e,*;/,liH;$;!n0;mLnJorgIrH;ald5Ki,m3Btrud6;-8i4U;a,eH%;s.,v(ve;>;bH*,rn-,yG;iI+#H;a,l1;!ja;aTeQiPlorOoz4rH;$JeIiH;/,eB;/,ja;!cH;esIiHo.e;n1sca;!ca;a,&c4;&,o0;lIn0rnH;$B;ec4ic4;nArKtHy6;emIiH>,ou>A;ha,>,n;eh;ah,iB?h,za0;cr),d0Qevi,i*Fk0Ol07mXnid,rUsOtNuMvHwa;aK#IiH;!e,ta;)E[;!a;!ng#4O;g&i1ni~;h#,i&9ta;mLp_$KtH;eIhHr#5;_;l2Zr6;za;a,e?lB;iH>,]4E[;cHka,n;a,ka;aPeOiLmH;aIeH(,y;li9;!li9nuH;#G;lHn1;e6iHy;a,e,ja;ly,?ld;!nue5;aWeUiNlM>,no2oKsJvH;a,iH;%,?;a,(;iHuiH;se;a,&,(,y;a0c4/,e,f,nMsJzaH;!b-HveA;e,h;aHe,ka;!beH;th;!a,or;$or,nH;!a,i;!)1%;ate1Pta;vi;eIiH%,wi0;e,th;l,n;aYeMiLj&eKoH;lores,m)ique,n39rHtt3;a,eF.,@,othHthy;ea,y;ba;$09%C=9ya;$QbPde,eOiMlJm-r4nHsiree;a,iH;~,se;a,iI@,orHphi9;es,.;a,@h;dHrdH;re;!dee,%;!b2Eo?C?C;a,d2nH;!a,e;hl4i0@l,mNnLphn1rIvi1VyH;*,%;a,by,cI<,lH;a,&1;`,(;a,-8iH;!ca,#19ka;arH<;.;a0Qe0Mh04i02lUoJ+stI[H;di,th4;al,i0;lPnMrIurH;tn1C;aJd2IiHn2I+9;!nH;a,e,n1;!l3;~pci=,n3sH;t$Hu#o;~,za;eH*F;&,t8;aJeoIotH;ilde;!pat2;ir6rJudH;-8iH;a,];a,e,iH;~,sY;a2_2ndH;i,y;aQeNloe,rH;.JyH;stH;al;sy,tH;a1M&,iHy;$1e,n1;lseIrH;!i6yl;a,y;nMrH;.KlImH;ai9;a,eHot8;n1t8;!^;d2#GtH;al,#G;cIlH;es8i41;#4ilH;e,<,y;itlYlXmilWndVrMsKtHy5;aIeIhH+0;_1D*FrDy;+0;a32sH;a31(;a,iOlLmeJolIrH;(,ol;!e,)1[;lHn;!a,@;a,eI(,otHy;a,ta;],y;%,s^;a~,i~;a,e,l1;.Al3;),[;arb0Je02iZlXoUrH;$di6eRiJoIyH;$0nn;nwDoke;$3BdgMgiLtH;]y,tH;!aInH;`,i,y;ny;d,t8;-H;!t6;$0e,nH;/,%;bbi6g@rInH;iAn3;ka;$cHythe;a,he;$ca,lja0nH;iAtH;ou;aVcUl)BniArPssOtJu@CvH;!_lH;`,y;hJsy,tH;e,iHy6;e,%;!$H;(,y;!(;nItHyl;ha,(;adIiH;~;-8i9;ca,ky;!t+H;~,z;a2o2?;a2Sb2Md23g1Zi1Qj5l16m0Xn09oi,r04sVtUuOvNwa,yHz2;aKes7gJlIn,seH;!l;);un;!nH;a,%;a,i2J;drLguJrIsteH;ja;#4;stH;)1;a,`,y;aahua,he0;hIiya,ja,miAtrH;id;aLlHt=;eIi6yH;!n;e,iHy;gh;!nH;ti;iJ*Io7piA;ta;&,n1t8;aH#G;!n1J;a01dje5eZgViTjRnKtoHya;)-8nH;#5<;te;!aKeIiHmJ;e,ka;!mHtt6;ar3;!b#IliHmU;^;!l1;a,#iH;ca;ka,sHta;a,^;#H(;a,iH;a,ca,n1qH;ue;!tH;a,te;!bImHstasiMya;ar4;#;aLb_K#iJiHy;e,l4%H;!ta;a,ja;!ly;hGiIl4nB;/;a,?;*;aWba,ePiMlKthJyH;a,c4sH;a,=,^;ea;iHys=;e,s=;a,cIn1sHza;a,e,ha,=,^;e,<,ja;c4.7jaKk^K%,sJxH;aH<;!nd2;<,^H;nd2;?;<;i0nIyH;ah,%;a,.,%C;@;c7/,*FmNnLsH;haClH;)HyY;g,n;!h;a,o,slH;`;ee;&;at7g3nIusH;ti0;es;(;aWdiT#MrH;eJiH;$M&H;a,e,];$0;%;!aLeKiIyH;nn;a,n1;a,e;!];!iH;de;e,lDsH;=;[;!lH;i9[;];aKbIiHrL;!e,gaK;`,i6y;!e;gaH;il;dKliyJ?dhIs7;ha;ya;ah;a,ya",Honorific:"director1field marsh2lieutenant1rear0sergeant major,vice0; admir1; gener0;al","Adj|Gerund":":!1:#$%&()*+-./<=>?@:er,ts,ra,uo,ir,ar,it,xe,la,ps,ed,re,lf,us,im,ob;0:38;1:2Z;2:3C;3:3G;gni4;b3Fc3Bd2Mg2Eh28k22l1Pm1Jn1Bogt&,p19r0Vs0LtRuQvKwoJxHy8z4;ama,e#f,i4;g<2-4noga,<msem;rom0t4;iv#,nat;aBf6l5nap0Donna,r4zz3;av,t;l),t&;i4s*as;r5t4;)g,sym;r4tcele;et,oh;c0p;at,e4;lp<p,v;!=,rg;a8i7lov#,o6r4;a$,e4;nnu,s0;l,m;ec0l,rht;r,sefil;g(tXniCs2;aKcIeHfiGhgil0iFlEnDpmet,roCs6t4ub(B;es4if,uc;ffo,pu;a7#6i5u4;ah+,gs3rt;wt,+;!etQ%;l,r4;tn1;fm1pp>;ess3ioppas3uad;em,>L;c+,vK;lpu,rd;kcoryks,pm1v(;a4i=n1;r2D+;cixotFdCg*?,iBlumi$,nAoZr7t5v*4;om,pac;i4sav0;lib0rri;alih+,e5g,o4$urf;givAprocA;le8.a+;evuj#,?ulli;l?uh,ruf7;?*6om4;mo4;cca;ni;a#cCiAo8s5u4;fn1ma;)%bme,#4?;p4$3;!/;lc,p4;mi,po;-tiv#,morp4rpr>,urb;!m1;/,ni;aFe9i6@,ri$,u4;d2l-,ssaKt4;am,run;.4t;a,n4;i,oc;d7gga$,tta6wo4;=,p4;me,r14;=;liweb,na4;em;c,d,/2lg,o4;r,s;eews,ols,p4;alr0X(g;aeAe6gi#,i4nuV<cn1;am#,f/4hs,lc0;!#;dda6t4vil2;a#Ihgi4%ehs3;rf;m,s;l,m0;a7l6o5%4;hc,-,s3wt%eh;cV@;ac,ehwr0L;e4=;lg,$;aeFbCeuLfBgg@,iAk%.,l5pp(c,t4w).,zzZ;%Gsub,tesnu;)ht2e7i5or4;!tn1;fluf,hc,r4w;ht;pm1t,uFws;av#p,ms,@;fab,i6;a2m4&5;),e4um;rt;h,ppa,vP;a6c5(4ovorp;$;al,ohs;#bdn&5os,thtae4;rb;rg;c6s4toos;ad,#fHin4ur;otKup;a,e#cs,(2%rWt4&t;ef,iw4;eb;a8gal,n6r4;e4>;me;a4el-4ulp;hc;g2m5r4;!&c2;ad;aQdPeM(rLlJn6o5%w4;#;b#of,lpE;aBe9i7o.#r1&4;f,rr5t4;sa;>;b4lb;!lleF;f4m,p;fo;m6p5$t4;&;+;/,m1;oc;eiy,of4;nu;evo;ce5e4;.;rp;ub;el,f,rg0;/;*2n4<ip;etnes,u4;@;ne;m7r4;osba,u4;$3;id;un",Comparable:":!1:#$%&()*+-./<=>?@[]:rg,ae,ir,ar,ol,ra,ee,il,er,ts,os,us,oo,ah,as,iw,lb,uo;0:3N;b3Tcitnamor,d39e23f21g1Yh1Tk1Ol19m17n12p0Zr0Usso#,t0Hw0Dy1;a0Bc09d02e01f=g,hs,kcul,lKmInEpp>,rBs8t3v2xes,z1;oc,t%,zid;$h,=#,v?;aMf4iurf,l3nacs,r1;$h,i1;d,lf;?,uaf;eh,(;$,e0Sion,o2u1;b,(;n,r;a2dwat,*l,gn1@,r4w;a,uh;cs,ew,w;az,i2n1ohp,up;uf;&,h1t;s,w;aof,+s,=1;lg,r;bbin,dGeDgu,htr$,iCkciBl8nev$h,r6s4t1w(;hg%ps,ni?,s1;>g,o1;c,hg;!a1i#;em;$,u1;b,c;ems,i1oj;h1s;!c;rp,s;o,w;k+,m2n(,ta0v1;+,(;it,oh;$d,duc,ne%f,)woc;c%p,gac,#;a5dig,*#,it,n4=3r2u1wab;ag,oS;>,en,u0;[,m;-t,@;e1hs;h,.;i1n]b;!ps,uj;g,#;&,en,(1;!l1;aXe1;m,y;aBc%0e8f7hgi6n2oh,)Ws1;av,iom;a1egell0Ria7;drev,i2ng-p,s$lp,tis1;eh;g,ll%b;&0ls,rb,t;i3/;e2i1;uq;ws;e1lf;n,#;a4e1=p;dne2ppad,ttib,ve1;lc;ls;e1Wf,gluv;a2*1m+,)DsiH;d,.;ehc;e3ia2mel/,ommoc,re.1uf;!$;lp,v;dd<,e1;k,#;i1odn&;ls,#;a8eu7i5l1;a3i1uf;!r1;hs;ms,t;aHl,uqna1ve;rt;rc;-6i2mro1yW;f,n;c2tn1;a.b<,esse;e1ifrep<,nanif,/;ps;!r<;$w,c3*2n1)0;ip,urd;ls,m;a[,i1;ht,s,uq;g3s1;&b,e1rX;rf;ih,]1;r,t;ib,n1;o1]y;l,r0;aDf1;i0ub;c02d01f?,gY%*,lQmKnHpGrCs8t2u1vian;gav,[,rt;a4i2om-,u1;c,m;hw,l1;op;idemr1l,mit8;et7;@,n3o2)1;oc;(;ed;&,ev3id,/,u1;ces1p;ni;es;%;adnum,i1;unBv1;id;a5-txe,/1;dn3e1;u1wa;#;>;l,t;a0b6p5t1;b3n2t1;+;eg;<;mis,rup;*f,m1on;in,uh;n&1)l,uh;o,.;?;@,ur;in,r1;a2e1;if;cs;aIdo,eGiCl9n5r3]2w1;el;l,rp;>,i1<ba;ew;a3ik,o2]fo1;rp;f,[;[,#;ab,i2o1;!b;m,w;l3muh,p1;&,u0;.;/;gg1kc@,r;&;b,ed,lg,m,o1s;rb;+g,mu1;d,n",Adverb:"!1:#$%&():ar,ea,st,er,on,or;a01bYde XeVfOheMinKju%Jkinda,likewiWmHnEoBp9quite,r8s3t1up0v&y,we4; to,w#ds5;h0oo,wiL;en,us;eldom,o1ti0uch;ll;!me1(,rt0; of;how,times,w07;a01$lI;# excellenD&0; Lhaps;f1n0utright;ce,ly; courIten;ewCo0; l(gVt 0w;(Awith%andB;aybe,$nwhiL)e0;!ovS;! aboW;d0%eW;eed,o)s;lla,n0;ce;)4u0;ck2l1rth&0;!moH;ly;ing; 0evH;examp8good,suD;n mas0vF;se;juAtrop;ackw#d,y 0;f#,no0; m$ns,w; GbroFd naus$m,gain,l7ny5p#t,s4t 2w0;ay,hi0;le;be8l0mo8w)8;#ge,$7; so(,i5;mo0way;re;l 4mo3(gsi2r$dy,so,toge0ways;th0;&;de;%;b1t0;hat;ut;ad;lot,po%&i)i",Conjunction:":dna,eRfiNgnisoppus,hKlit,neGoDr8s4t2y1z0;oc,uc;beOlnoH;aht 0ey,on ro,sliSub;dedivorp,rBwS;a 0oc,ulp;hcum sa1noos0raf0tsuj; sa;! L;e1o0;!n;ht1ve0;neJoJreJwoh;eIie;ht,t0;! r0;edro D;h0ve;t1w 0;fi,wD; fi;cumsa8guoht0;! 0la;n2sa;! 0;e1n0sa;eve;re4;cnis w4li3rofe2s0;ac 0iwrehto,uaceb;ni;b,reht;hw;on",Currency:"$,aud,bQcOdJeurIfHgbp,hkd,iGjpy,kElDp8r7s3usd,x2y1zl0\xA3,\xA5,\u0434eh,\u0E3F,\u20A1,\u20A8,\u20AC,\u20AD,\uFDFC;!otyQ;en,uanP;af,of;h0t5;e0il5;k0q0;elK;oubleJp,upeeJ;e2ound st0y\u0431;er0;lingG;n0soF;ceEnies;empi7i7;n,r0wanzaCyatC;!onaBw;ls,nr;ori7ranc9;!os;en3i2kk,o0;b0ll2;ra5;me4n0rham4;ar3;e0ny;nt1;aht,itcoin0;!s",Determiner:"aBboth,d9e6few,le5mu8neiDplenty,s4th2various,wh0;at0ich0;evC;a0e4is,ose;!t;everal,ome;!ast,s;a1l0very;!se;ch;e0u;!s;!n0;!o0y;th0;er","Adj|Present":":dnuor,eSgnRhtooms,kcQlPmNnKpmad,rIsserpHt4wo2y0;a0cnaf,daer,rd,tpme;l,rts;l0rran;loh,s;ceAew,hg8i7n5p2r1sa0;f,l;ela,ohs;m1ur0;knab,rR;e7orp;e0iaf,ulb;seZtnO;ciKefretnuN;i0uD;la,r;frep,lLpsus,r0;id,rJ;xe;aeMe0uos;dnMttu,wol;ae0epo,iht,wo;l0m;!c;id,lac,r0;aw,if;ellarap,lud,oAuof;auq,ils;orw;eMgLkKlJmiInif,rEsAt1v0;arb,il;a0elpm5;cilp6d5gujn4lucitra,m3r0;ap4e1oba0;le;biled,dom;ixorppa,musn0;oc;es;er;n2o1uf0;ed,fid;lc;et;a2u0;c0s,tam;es,sbo;b,ps,uqs;rp;ap,buod,di;af;areva,ni0;rf","Person|Adj":"b3du2earnest,frank,mi2r0san1woo1;an0ich,u1;dy;sty;ella,rown",Modal:":a5dluo4ll2nac,ot 5stel,t0;hg0na2sum;im,uo;a0iw;hs;c,hs,w;thguo",Verb:"cannot,gonna,has,keep tabs,msg","Person|Verb":"b8ch7dr6foster,gra5ja9lan4ma2ni9ollie,p1rob,s0wade;kip,pike,t5ue;at,eg,ier2;ck,r0;k,shal;ce;ce,nt;ew;ase,u1;i2l1ob,u0;ck;aze,ossom;ff,ll","Person|Date":"a2j0sep;an0une;!uary;p0ugust,v0;ril",NonComparable:":ht3t0;natsni,s0;ae0ew0;!ht0;ron,uos",Timezone:"atlant2central 0eastern 0mountain 3pacif2western e1;d4e0s3t6;uropean4;ic 0;d1s0t3;tandard1ummer1;aylight0; t0;ime"};var Aa="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ",fm=Aa.split("").reduce(function(e,t,n){return e[t]=n,e},{}),w$=function(e){if(Aa[e]!==void 0)return Aa[e];let t=1,n=36,r="";for(;e>=n;e-=n,t++,n*=36);for(;t>0;t--){let o=e%36;r=String.fromCharCode((o<10?48:55)+o)+r,e=(e-o)/36}return r},y$=function(e){if(fm[e]!==void 0)return fm[e];let t=0,n=1,r=36,o=1;for(;n<e.length;t+=r,n++,r*=36);for(let s=e.length-1;s>=0;s--,o*=36){let i=e.charCodeAt(s)-48;i>10&&(i-=7),t+=i*o}return t},mo={toAlphaCode:w$,fromAlphaCode:y$};var v$=function(e){let t=/^([0-9A-Z]+):([0-9A-Z]+)$/;for(let n=0;n<e.nodes.length&&e.nodes[n].includes(":");n++){let r=t.exec(e.nodes[n]);if(!r||r[0].length!==e.nodes[n].length||mo.fromAlphaCode(r[1])!==n)throw new SyntaxError("Invalid efrt packed data: symbol definition");e.syms.push(mo.fromAlphaCode(r[2]))}if(e.symCount=e.syms.length,e.nodes=e.nodes.slice(e.symCount),e.nodes.length===0||e.syms.some(n=>!Number.isSafeInteger(n)||n>=e.nodes.length))throw new SyntaxError("Invalid efrt packed data: symbol target")},pm=v$;var $$=function(e){return e.replace(/\\([\s\S]|$)/g,(t,n)=>{if(n==="\\")return"\\";if(n>="a"&&n<="j")return String(n.charCodeAt(0)-97);throw new SyntaxError("Invalid efrt packed data: label escape")})},Os=$$;var k$=function(e){if(!e.nodes[0].startsWith("!1:"))return;let t=e.nodes.shift().split(":"),n=Array.from(t[1]),r=(t[2]||"").split(",");if(t.length!==3||n.length===0||n.length!==r.length||new Set(n).size!==n.length||e.nodes.length===0||n.some(o=>o.length!==1||o.charCodeAt(0)<33||o.charCodeAt(0)>126||/[A-Z0-9,;!:|]/i.test(o)||e.versioned&&o==="\\")||r.some(o=>!o||/[A-Z0-9,;!:|¦]/.test(o)))throw new SyntaxError("Invalid efrt packed data: fragment dictionary");e.dictionary=Object.create(null);for(let o=0;o<n.length;o++)e.dictionary[n[o]]=e.versioned?Os(r[o]):r[o]},mm=k$;var x$=function(e,t,n){let r=mo.fromAlphaCode(t),o=r<e.symCount?e.syms[r]:n+r+1-e.symCount;if(!Number.isSafeInteger(o)||o<=n||o>=e.nodes.length)throw new SyntaxError("Invalid efrt packed data: node reference");return o},A$=function(e){return e.nodes.map((t,n)=>{if(t===""&&e.nodes.length!==1)throw new SyntaxError("Invalid efrt packed data: empty node");let r=t[0]==="!",o=r?t.slice(1):t,s=[],i=/([^A-Z0-9,;!:|¦]+)([A-Z0-9]+|,|$)/y;for(let a=0;a<o.length;a=i.lastIndex){let l=i.exec(o);if(!l||l.index!==a||l[2]===","&&i.lastIndex===o.length)throw new SyntaxError("Invalid efrt packed data: node syntax");let c=l[2],u=e.versioned?Os(l[1]):l[1],f=e.dictionary?Array.from(u,d=>e.dictionary[d]||d).join(""):u;s.push({text:f,target:c===""||c===","?-1:x$(e,c,n)})}return{terminal:r,edges:s}})},C$=function(e){let t=A$(e),n=[],r=[{index:0,pref:"",edge:-1}];for(;r.length>0;){let o=r[r.length-1],s=t[o.index];if(o.edge===-1&&(s.terminal&&n.push(o.pref),o.edge=0),o.edge===s.edges.length){r.pop();continue}let i=s.edges[o.edge++],a=o.pref+i.text;i.target===-1?n.push(a):r.push({index:i.target,pref:a,edge:-1})}return n},j$=function(e,t=!1){let n={nodes:e.split(";"),syms:[],symCount:0,versioned:t};return mm(n),e.match(":")&&pm(n),C$(n)},gm=j$;var P$=function(e){if(e===""||e===null||e===void 0)return{};if(typeof e!="string")throw new TypeError("efrt unpack expects a string");let t=e.split("|").reduce((r,o)=>{let s=o.split("\xA6");if(s.length!==2||Object.prototype.hasOwnProperty.call(r,s[0]))throw new SyntaxError("Invalid efrt packed data: category separator or duplicate category");return r[s[0]]=s[1],r},Object.create(null)),n={};return Object.keys(t).forEach(function(r){let o=t[r],s=o.startsWith("!2;");if(s&&(o=o.slice(3),!o||o===":"))throw new SyntaxError("Invalid efrt packed data: missing versioned trie");let i=o[0]===":",a=gm(i?o.slice(1):o,s);r==="true"&&(r=!0);for(let l=0;l<a.length;l++){let c=i?Array.from(a[l]).reverse().join(""):a[l];Object.prototype.hasOwnProperty.call(n,c)?Array.isArray(n[c])===!1?n[c]!==r&&(n[c]=[n[c],r]):n[c].includes(r)||n[c].push(r):Object.defineProperty(n,c,{value:r,writable:!0,enumerable:!0,configurable:!0})}}),n},Ca=P$;var h="Noun",G="Singular",S="Plural",D="ProperNoun",B="Pronoun",R="Possessive",w="Adjective",We="Comparative",Ge="Superlative",$="Adverb",I="Determiner",v="Verb",C="Infinitive",k="PastTense",T="Gerund",ht="Participle",A="PresentTense",go="FutureTense",Y="Copula",pe="Modal",je="PhrasalVerb",he="Auxiliary",yn="Passive",ce="Imperative",nn="Negative",W="Conjunction",J="Preposition",ve="Expression",jt="QuestionWord",Rn="Prefix",O="Person",Z="Place",L="Organization",Ve="FirstName",Oe="LastName",Wt="Honorific",hm="MaleName",_m="FemaleName",we="Actor",Ue="Uncountable",Vt="SportsTeam",kr="Country",bm="City",xr="Region",ue="Unit",z="Value",ye="Cardinal",ze="Ordinal",it="TextValue",qe="NumericValue",Pt="RomanNumeral",ke="Fraction",zs="Money",j="Date",rn="WeekDay",_e="Year",Ds="FinancialQuarter",ho="Season",Fe="Time",et="Timezone",Ls="Connector",Ar="Abbreviation",Pe="Acronym",at="HashTag",vn="AtMention",on="Emoji",St="Emoticon",Jn="SlashedTerm",$n="Email",lt="PhoneNumber";var _t="Month",kn="Hyphenated",Te="Noun|Verb",Ke="Plural|Verb",tt="Noun|Gerund",ct="Adj|Past",bt="Adj|Noun",Gn="Adj|Gerund",Un="Adj|Present",Ht="Actor|Verb",sn="Person|Noun",qn="Person|Verb",Kn="Person|Adj";var Qn=[R,B],S$={"20th century fox":L,"7 eleven":L,"motel 6":L,"23andme":L,"4chan":L,"yahoo!":L,u2:L,g8:L,vh1:L,"76ers":Vt,"49ers":Vt,q1:j,q2:j,q3:j,q4:j,km2:ue,m2:ue,dm2:ue,cm2:ue,mm2:ue,mile2:ue,in2:ue,yd2:ue,ft2:ue,m3:ue,dm3:ue,cm3:ue,in3:ue,ft3:ue,yd3:ue,"at&t":L,"black & decker":L,"h & m":L,"johnson & johnson":L,"procter & gamble":L,"ben & jerry's":L,"&":W,was:[Y,k],is:[Y,A],are:[Y,A],am:[Y,A],were:[Y,k],her:Qn,his:Qn,hers:Qn,ours:Qn,their:Qn,theirs:Qn,your:Qn,vs:[W,Ar],closer:We,closest:Ge,sooner:We,soonest:Ge,may:pe,babysat:k,blew:k,drank:k,drove:k,forgave:k,skiied:k,stung:k,swam:k,swung:k,guaranteed:k,nears:A,nearing:T,neared:k},wm=S$;var ym=e=>{let t={};return e.forEach(([n,r])=>{r.split(",").forEach(o=>{t[o]=n})}),t},ja=ym([["Honorific","first lieutenant,second lieutenant,third lieutenant"],[Vt,"atlanta united,dc united,minnesota united,manchester united,newcastle united,sheffield united"],[ve,"excuse me"],[L,"financial times,guns n roses,la z boy,labour party,new kids on the block,new york times,the guess who,thin lizzy"],[we,"prime minister"],[G,"free market,lay up,spin off"],[Ue,"appeal court,cold war,gene pool,machine learning,nail polish,time off"],[C,"take part"],[O,"bill gates,doctor who,he man,iron man,kid cudi,run dmc,rush limbaugh,snow white,tiger woods"],[w,"brand new,en route,left wing,off guard,on board,part time,right wing,so called,spot on,straight forward,super duper,tip top,top notch,up to date,win win"],[Vt,"brooklyn nets,chicago bears,houston astros,houston dynamo,houston rockets,houston texans,minnesota twins,orlando magic,san antonio spurs,san diego chargers,san diego padres"],[D,"iron maiden"],[kr,"isle of man,united states,united states of america"],[xr,"prince edward island"],[Z,"cedar breaks,cedar falls"],[$,"point blank,tiny bit"],[W,"by the time,no matter"]]),Pa={...ja,...ym([[L,"20th century fox,7 eleven,motel 6"],[G,"living room"],[S,"living rooms"],[O,"dr who"],[S,"civil wars,credit cards,default rates,free markets,head starts,home runs,lay ups,phone calls,press releases,record labels,soft serves,student loans,tax returns,tv shows,video games"],[k,"took part"],[A,"takes part"],[T,"taking part"],[ht,"taken part"],[h,"light bulb,rush hour"],[ue,"fluid ounce"],[L,"the rolling stones,mcdonalds"]])};var vm=":( :) :P :p :O ;( ;) ;P ;p ;O :3 :| :/ :\\ :$ :* :@ :-( :-) :-P :-p :-O :-3 :-| :-/ :-\\ :-$ :-* :-@ :^( :^) :^P :^p :^O :^3 :^| :^/ :^\\ :^$ :^* :^@ ): (: $: *: )-: (-: $-: *-: )^: (^: $^: *^: <3 </3 <\\3 =(".split(" ");var N$={a:[[/(antenn|formul|nebul|vertebr|vit)a$/i,"$1ae"],[/ia$/i,"ia"]],e:[[/(kn|l|w)ife$/i,"$1ives"],[/(hive)$/i,"$1s"],[/([ml])ouse$/i,"$1ice"],[/^([ml])ice$/i,"$1ice"]],f:[[/^(dwar|handkerchie|hoo|scar|whar)f$/i,"$1ves"],[/^((?:e|(?:our|them|your)?se)l)f$/i,"$1ves"],[/((?:ca|ha|she|wo)l|lea|loa|shea|thie)f$/i,"$1ves"]],h:[[/((?:hier|mon|olig|[mp]atri)arch|eunuch|loch|tech)$/i,"$1s"]],i:[[/(octop|vir)i$/i,"$1i"]],m:[[/([ti])um$/i,"$1a"]],n:[[/^(oxen)$/i,"$1"],[/^(?!.*(?:brah|ca[iy]|ger|hu|nor|otto|pull|ro|sha|talis)man$)(.*)man$/i,"$1men"]],o:[[/(al|ad|at|er|et|ed)o$/i,"$1oes"]],s:[[/(ax|test)is$/i,"$1es"],[/(alias|status)$/i,"$1es"],[/sis$/i,"ses"],[/(bu)s$/i,"$1ses"],[/(octop|vir|radi|nucle|fung|cact|stimul)us$/i,"$1i"]],x:[[/(matr|vert|ind|cort)(ix|ex)$/i,"$1ices"],[/^(ox)$/i,"$1en"]],y:[[/([^aeiouy]|qu)y$/i,"$1ies"]],z:[[/(quiz)$/i,"$1zes"]]},_o=N$;var E$=/([xsz]|ch|sh)$/,T$=function(e){let t=e[e.length-1];if(Object.hasOwn(_o,t))for(let n=0;n<_o[t].length;n+=1){let r=_o[t][n][0];if(r.test(e))return e.replace(r,_o[t][n][1])}return null},O$=function(e="",t){let{irregularPlurals:n,uncountable:r}=t.two;if(Object.hasOwn(r,e))return e;if(Object.hasOwn(n,e))return n[e];let o=T$(e);return o!==null?o:E$.test(e)?e+"es":e+"s"},xn=O$;var z$=/\|/,D$=["uk","usa","ussr"],an={...wm,...ja},Ms={},L$={two:{irregularPlurals:po,uncountable:{}}};Object.keys(xa).forEach(e=>{let t=Ca("true\xA6"+xa[e]);if(!z$.test(e)){Object.keys(t).forEach(n=>{an[n]=e});return}Object.keys(t).forEach(n=>{if(Ms[n]=e,e===Te){let r=xn(n,L$);(r!==n||po[n]===n)&&(Ms[r]=Ke)}})});an.if=[W,"Condition"];D$.forEach(e=>{an[e]=[kr,Pe]});vm.forEach(e=>an[e]=St);delete an[""];delete an[null];delete an[" "];var M$=["beforeTags","afterTags","beforeWords","afterWords"],B$=(...e)=>{let t={};return M$.forEach(n=>{t[n]=Object.assign({},...e.map(r=>r[n]))}),t},$e=B$;var I$=(e,t)=>{let n={};return e.split(" ").forEach(r=>{n[r]=t}),n},M=I$;var Sa=[O,Z,L],$m={Noun:{aliases:[null,"NN"],not:[v,w,$,z,I]},Singular:{aliases:[null,"Sing","SG","NN1"],is:h,not:[S,Ue]},ProperNoun:{aliases:["Prop","NNP","PROPN","NP0"],is:h},Person:{aliases:[null,"Pers"],is:G,also:[D],not:[Z,L,j]},FirstName:{aliases:[null,"First"],is:O},MaleName:{is:Ve,not:[_m,Oe]},FemaleName:{is:Ve,not:[hm,Oe]},LastName:{aliases:[null,"Last"],is:O,not:[Ve]},Honorific:{aliases:["Hon"],is:O,not:[Ve,Oe,z]},Place:{is:G,not:[O,L]},Country:{is:Z,also:[D],not:[bm]},City:{is:Z,also:[D],not:[kr]},Region:{is:Z,also:[D]},Address:{aliases:["Addr"]},Organization:{aliases:["Org"],is:D,not:[O,Z]},SportsTeam:{aliases:[null,"Team"],is:L},School:{is:L},Company:{is:L},Plural:{aliases:[null,"Plur","NNS","PL","NN2"],is:h,not:[G,Ue]},Uncountable:{is:h},Pronoun:{aliases:[null,"Pron","PRP","PRON"],is:h,not:Sa},Actor:{is:h,not:[Z,L]},Activity:{is:h,not:[O,Z]},Unit:{is:h,not:Sa},Demonym:{aliases:[null,"Dem"],is:h,also:[D],not:Sa},Possessive:{aliases:["Poss"],is:h},Reflexive:{aliases:[null,"Refl"],is:B}};var km={Verb:{aliases:["Vb","V","VB"],not:[h,w,$,z,ve]},PresentTense:{aliases:["Pres","PRS"],is:v,not:[k,go]},Infinitive:{aliases:["Inf","VVI"],is:A,not:[T]},Imperative:{aliases:["Imp"],is:v,not:[k,T,Y]},Gerund:{aliases:["Ger","VBG"],is:A,not:[Y]},PastTense:{aliases:["Past","VBD","PST"],is:v,not:[A,T,go]},FutureTense:{aliases:["Fut"],is:v,not:[A,k]},Copula:{aliases:[null,"Cop"],is:v},Modal:{aliases:[null,"Mod","MD"],is:v,not:[C]},Participle:{aliases:[null,"VBN"],is:k},Auxiliary:{aliases:["Aux"],is:v,not:[k,A,T,W]},PhrasalVerb:{aliases:["Phrasal","PhrV"],is:v},Particle:{aliases:[null,"RP"],is:je,not:[k,A,Y,T]},Passive:{aliases:[null,"Pass"],is:v}};var xm={Value:{aliases:["Val","Num"],not:[v,w,$]},Ordinal:{aliases:[null,"Ord"],is:z,not:[ye]},Cardinal:{aliases:[null,"Card","CD"],is:z,not:[ze]},Fraction:{aliases:[null,"Frac"],is:z,not:[h]},Multiple:{aliases:[null,"Mult"],is:it},RomanNumeral:{aliases:[null,"RomNum"],is:ye},TextValue:{aliases:[null,"TxtNum"],is:z,not:[qe,Pt]},NumericValue:{aliases:["Numeric"],is:z,not:[Pt]},Money:{is:ye},Percent:{aliases:[null,"Perc","Pct"],is:z}};var Am={Date:{not:[v,$,w]},Month:{is:j,also:[h],not:[rn,_e,Ds,ho,Fe,et]},WeekDay:{is:j,also:[h],not:[_e,Ds,ho,Fe,et]},Year:{is:j,not:[Pt,Ds,ho,Fe,et]},FinancialQuarter:{is:j,aliases:[null,"Quarter"],not:[ke,ho,Fe,et]},Holiday:{is:j,also:[h]},Season:{is:j,not:[Fe,et]},Timezone:{is:j,aliases:[null,"Tz"],also:[h],not:[D]},Time:{is:j,not:[vn,et]},Duration:{aliases:[null,"Dur"],is:j,also:[h]}};var F$=[h,v,w,$,z,jt],Cm={Adjective:{aliases:["Adj","JJ","ADJ","AJ0"],not:[h,v,$,z]},Comparable:{is:w},NonComparable:{is:w,not:[We,"Superlative"]},Comparative:{aliases:[null,"Comp","JJR","AJC"],is:w},Superlative:{aliases:[null,"Sup","JJS","AJS"],is:w,not:[We]},NumberRange:{aliases:[null,"NumRange"]},Adverb:{aliases:["Adv","RB","ADV"],not:[h,v,w,z]},Determiner:{aliases:["Det","DT","DET"],not:[h,v,w,$,jt,W]},Connector:{not:[h,v,w,$,jt,I]},Conjunction:{aliases:["Conj","CC"],is:Ls,not:F$.concat([J])},Preposition:{aliases:["Prep","IN","ADP"],is:Ls,not:[h,v,w,$,jt,I,W]},QuestionWord:{aliases:[null,"QW"],not:[I]},Currency:{is:h},Expression:{aliases:["Expr"],not:[h,w,v,$]},Abbreviation:{aliases:["Abbr"]},Url:{aliases:[null,"URL"],not:[at,v,w,z,Jn,$n,lt,vn,on,St]},PhoneNumber:{not:[at,v,w,z,vn,on,St]},HashTag:{},AtMention:{is:h,not:[at,on,St]},Emoji:{not:[at,v,w,z,St]},Emoticon:{not:[at,v,w,z,Jn]},SlashedTerm:{not:[St,"Url",z]},Email:{not:[at,v,w,z,lt,vn,on,St]},Acronym:{not:[Pt,B,j]},Negative:{aliases:[null,"Neg"],not:[h,w,z,ve]},Condition:{is:Ls,aliases:[null,"Cond"],not:[v,w,h,z]},There:{aliases:[null,"EX"],not:[v,w,h,z,W,J]},Prefix:{not:[Ar,Pe,D]},Hyphenated:{}};var W$={...$m,...km,...xm,...Am,...Cm},Bs=W$;var V$=$r(Bs),ie=V$;var{Sing:de}=ie,wt={beforeTags:{Determiner:de,Possessive:de,Acronym:de,Noun:de,Adjective:de,PresentTense:de,Gerund:de,PastTense:de,Infinitive:de,Date:de,Ordinal:de,Demonym:de},afterTags:{Value:de,Modal:de,Copula:de,PresentTense:de,PastTense:de,Demonym:de,Actor:de},beforeWords:{the:de,with:de,without:de,...M("of for any all on",de),...M("cut cuts increase decrease raise drop",de),...M("save saved saves make makes made minus plus than another versus neither about",de),...M("favorite best daily weekly linear binary mobile lexical technical computer scientific security government popular formal no more one let her his their our",de),sheer:de,...M("monthly yearly current previous upcoming last next main initial final beginning end top bottom future past major minor side central peripheral public private",de)},afterWords:M("of system aid method utility tool reform therapy philosophy room authority says said wants wanted is did do can wise",de)};var{Inf:ae}=ie,An={beforeTags:{Modal:ae,Adverb:ae,Negative:ae,Plural:ae},afterTags:{Determiner:ae,Adverb:ae,Possessive:ae,Reflexive:ae,Preposition:ae,Cardinal:ae,Comparative:ae,Superlative:ae},beforeWords:{...M("i we you they to please will have had would could come should do did does can must us me let even when help",ae),...M("he she it being",ae),...M("bi co contra de inter intra mis pre out counter nobody somebody anybody everybody",ae),...M("now go said says say who what",ae)},afterWords:{...M("the me you him us her his them they it himself herself itself myself ourselves themselves something anything",ae),a:ae,an:ae,up:ae,down:ae,by:ae,out:ae,off:ae,under:ae,what:ae,all:ae,to:ae,because:ae,although:ae,...M("how otherwise together though into yet more here there away now",ae)}};var jm=$e(An,wt);var{JJ:De}=ie,Rt={beforeTags:{Determiner:De,Possessive:De,Hyphenated:De},afterTags:{Adjective:De},beforeWords:{...M("seem seemed seems feel feels felt stay appear appears appeared also over under too it but still",De),...M("really quite well very truly how deeply hella",De),...M("profoundly extremely so badly mostly totally awfully rather nothing something anything not me is",De),face:De,faces:De,faced:De,look:De,looks:De,looked:De,reveal:De,reveals:De,revealed:De,...M("sound sounded sounds remains remained prove proves proved",De),...M("becomes stays tastes taste smells smell gets grows as rings radiates conveys convey conveyed of",De)},afterWords:M("too also or enough as",De)};var{VBG:ut}=ie,Is={beforeTags:{Adverb:ut,Connector:ut},afterTags:{Adverb:ut,Possessive:ut,Person:ut,Pronoun:ut,Determiner:ut,Copula:ut,Connector:ut,Comparative:ut},beforeWords:{...M("been keep continue stop am be me",ut),...M("began start starts started stops stopped help helps avoid avoids love loves loved hate hates hated",ut)},afterWords:M("you me her him his them their it this there on about for up down",ut)};var{VBG:Jt,JJ:Cn}=ie,H$={beforeTags:{Imperative:Jt,Infinitive:Cn,Plural:Jt},afterTags:{Noun:Cn},beforeWords:{is:Cn,are:Jt,was:Cn,of:Cn,...M("suggest suggests suggested recommend recommends recommended",Jt),...M("imagine imagines imagined consider considered considering",Jt),...M("resist resists resisted avoid avoided avoiding",Jt),except:Cn,accept:Cn,...M("assess explore fear fears appreciate question help embrace",Jt),with:Cn},afterWords:{to:Jt,not:Jt,the:Jt}},Pm=$e(Rt,Is,H$);var R$={beforeTags:{Determiner:void 0,Cardinal:h,PhrasalVerb:w},afterTags:{},beforeWords:{...M("are is was be",w),off:w,out:w}},Sm=$e(Rt,wt,R$);var{VBD:He,JJ:bo}=ie,J$={beforeTags:{Adverb:He,Pronoun:He,ProperNoun:He,Auxiliary:He,Noun:He},afterTags:{Possessive:He,Pronoun:He,Determiner:He,Adverb:He,Comparative:He,Date:He,Gerund:He},beforeWords:{be:He,who:He,get:bo,...M("had has have been being it as",He),for:bo,more:bo,always:bo},afterWords:{...M("by back out in up down before after for the with as on at between to into us them his her their our me",He),about:bo}},Nm=$e(Rt,J$);var G$={beforeTags:{Adverb:void 0,Negative:void 0},afterTags:{Noun:w,Conjunction:void 0},beforeWords:{have:void 0,had:void 0,not:void 0,went:w,goes:w,got:w,be:w},afterWords:{to:void 0,as:w}},Em=$e(Rt,An,G$);var U$={beforeTags:{Copula:T,PastTense:T,PresentTense:T,Infinitive:T},afterTags:{Value:T},beforeWords:{...M("are were be no without",T),...M("you we they he she",T),us:T,them:T},afterWords:{the:T,this:T,that:T,me:T,us:T,them:T}},Tm=$e(Is,wt,U$);var{Sing:jr,Inf:Yn}=ie,q$={beforeTags:{Adjective:jr,Particle:jr},afterTags:{ProperNoun:Yn,Gerund:Yn,Adjective:Yn,Copula:jr},beforeWords:{is:jr,was:jr,of:jr,have:null},afterWords:{instead:Yn,about:Yn,his:Yn,her:Yn,to:null,by:null,in:null}},Om=$e(An,wt,q$);var{Person:jn}=ie,Gt={beforeTags:{Honorific:jn,Person:jn},afterTags:{Person:jn,ProperNoun:jn,Verb:jn},ownTags:{ProperNoun:jn},beforeWords:M("hi hey yo dear hello",jn),afterWords:M("said says told tells feels felt seems thinks thought spends spendt plays played sing sang learn learned wants wanted",jn)};var{Month:Pr,Person:K$}=ie,Q$={beforeTags:{Date:Pr,Value:Pr},afterTags:{Date:Pr,Value:Pr},beforeWords:{...M("by in on during after before between until til sometime of this next last previous following",Pr),with:K$},afterWords:M("sometime in of until the",Pr)},zm=$e(Gt,Q$);var Dm=$e(wt,Gt,{beforeWords:{i:C,we:C}});var Lm=$e(wt,Gt,An);var{Place:wo}=ie,Y$={beforeTags:{Place:wo},afterTags:{Place:wo,Abbreviation:wo},beforeWords:M("in by near from to",wo),afterWords:M("in by near from to government council region city",wo)},Mm=$e(Y$,Gt);var Bm=$e(Gt,Rt);var{Unit:Na}=ie,Z$={beforeTags:{Value:Na},afterTags:{},beforeWords:M("per every each square cubic sq metric",Na),afterWords:M("per squared cubed long",Na)},Im=Z$;var Sr={[Ht]:jm,[Gn]:Pm,[bt]:Sm,[ct]:Nm,[Un]:Em,[Te]:Om,[tt]:Tm,[sn]:Dm,"Person|Date":zm,[qn]:Lm,"Person|Place":Mm,[Kn]:Bm,"Unit|Noun":Im},Fs=(e,t)=>{let n=Object.keys(e).reduce((r,o)=>(r[o]=e[o]===C?A:S,r),{});return Object.assign(n,t)};Sr[Ke]={beforeWords:Fs(Sr[Te].beforeWords,{had:S,have:S}),afterWords:Fs(Sr[Te].afterWords,{his:A,her:A,its:A,in:null,to:null,is:A,by:A}),beforeTags:Fs(Sr[Te].beforeTags,{Conjunction:A,Noun:void 0,ProperNoun:A}),afterTags:Fs(Sr[Te].afterTags,{Gerund:S,Noun:A,Value:A})};var Fm=Sr;var Wm={[Oe]:"ov ez ev sen vic nen ova akis chuk czyk enko sson marek auskas opoulos sdottir",[G]:"ea rol sis ogy oid ian ield iend ette iary wner tion ique vice lier fier gent lite site rite mite bite mate date ndal vent note cide ence holic phite osome tment ndent scent rient dient parent cedent ionary cklist",[h]:"ia eer ger ber ton tage tors dorf esty ology archy pathy opoly embly phate worth",[w]:"ic azy ffy lar mum nny ous que ful bal mned gone less llen made some tive wide iant nary ghty uent ggly bbly zzly bound rough iable borne gnant inant igent atory",[$]:"ly fore fully wards where",[v]:"'n 't end ends",[k]:"oed ued xed ped eld amed aped ched lked rked reed nded cted dged wned tized urned eased",[pe]:"'ll ould",[Y]:"'re",[C]:"ify ize ibe ect ict ign oze cede gate ruct vide ract duce pose eive lyze lyse ounce",[T]:"ing",[A]:"zes ects fies poses ishes tches",[ht]:"ken ven ten",[Z]:"pur bury wych dale folk vale abad sham wick burgh mouth ceter ville hurst stead endon brook shire ridge brooke brough cester ington cliffe ingham chester borough",[S]:"ices ints ines ions ners pers lers ians ances ettes ities ports tures",[we]:"tist pist rist mist yist vist ists uist gist erer elist onist anist alist olist icist maker keeper logist worker master writer logists",[ze]:"tieth",[D]:"field",[z]:"teenth"},Ea=[null,null,{},{},{},{},{},{}];Object.keys(Wm).forEach(e=>{Wm[e].split(" ").forEach(t=>{Ea[t.length][t]=e})});Ea[3][" so"]=$;var Vm=Ea;var{JJ:dt,NN:me,V:yo}=ie,Hm=[null,null,{},{neo:me,bio:me,"de-":yo,"re-":yo,"un-":yo,"ex-":me},{anti:me,auto:me,faux:dt,hexa:me,kilo:me,mono:me,nano:me,octa:me,poly:me,semi:dt,tele:me,"pro-":dt,"mis-":yo,"dis-":yo,"pre-":dt},{anglo:me,centi:me,ethno:me,ferro:me,grand:me,hepta:me,hydro:me,intro:me,macro:me,micro:me,milli:me,nitro:me,penta:me,quasi:dt,radio:me,tetra:me,"omni-":dt,"post-":dt},{pseudo:dt,"extra-":dt,"hyper-":dt,"inter-":dt,"intra-":dt,"deca-":dt},{electro:me}];var{JJ:Le,Inf:Ta,Pres:Oa,Sing:ln,VBD:Qe,Expression:cn,Actor:X$,V:Rm,NN:Jm,Last:za}=ie,Gm={a:[[/.[aeiou]na$/,Jm],[/.[oau][wvl]ska$/,za],[/.[^aeiou]ica$/,ln],[/^([hyj]a+)+$/,cn]],d:[[/[aeiou](pp|ll|ss|ff|gg|tt|rr|bb|nn|mm)ed$/,Qe],[/.[aeo]{2}[bdgmnprvz]ed$/,Qe],[/.[aeiou][sg]hed$/,Qe],[/.[aeiou]red$/,Qe],[/.[aeiou]r?ried$/,Qe],[/[^aeiou]ard$/,ln],[/[aeiou][^aeiou]id$/,Le],[/.[vrl]id$/,Le],[/..led$/,Qe],[/.[iao]sed$/,Qe],[/[aeiou]n?[cs]ed$/,Qe],[/[aeiou][rl]?[mnf]ed$/,Qe],[/[aeiou][ns]?c?ked$/,Qe],[/[aeiou]gned$/,Qe],[/[aeiou][nl]?ged$/,Qe],[/.[tdbwxyz]ed$/,Qe],[/[^aeiou][aeiou][tvx]ed$/,Qe],[/.[cdflmnprstv]ied$/,Qe]],e:[[/.[^aeiou]ise$/,Ta],[/.[aeiou]te$/,Ta],[/.[^aeiou][ai]ble$/,Le],[/.[^aeiou]eable$/,Le],[/.[ts]ive$/,Le],[/[a-z]-like$/,Le]],h:[[/.[^aeiouf]ish$/,Le],[/.v[iy]ch$/,za],[/^ug?h+$/,cn],[/^uh[ -]?oh$/,cn]],i:[[/.[oau][wvl]ski$/,za]],k:[[/^(k){2}$/,cn]],l:[[/.[gl]ial$/,Le],[/.[nrtumcd]al$/,Le],[/.[^aeiou][ei]al$/,Le]],m:[[/.[^aeiou]ium$/,ln],[/[^aeiou]ism$/,ln],[/^[hu]m+$/,cn],[/^\d+ ?[ap]m$/,j]],n:[],o:[[/^no+$/,cn],[/^(yo)+$/,cn],[/^wo{2,}[pt]?$/,cn]],r:[[/.[bdfklmst]ler$/,"Noun"],[/[aeiou][pns]er$/,ln],[/[^i]fer$/,Ta],[/.[^aeiou][ao]pher$/,X$],[/.[lk]er$/,"Noun"],[/.ier$/,We]],t:[[/.[di]est$/,Ge],[/.[icldtgrv]ent$/,Le],[/[aeiou][^aeiou\r\n\u2028\u2029]*ist$/,Le],[/^[a-z]et$/,Rm]],s:[[/.[^aeiou]ises$/,Oa],[/.[rln]ates$/,Oa],[/.[^z]ens$/,Rm],[/.[lstrn]us$/,ln],[/.(ok|wak)es$/,Oa],[/[aeiou][^aeiou]is$/,ln],[/[a-z]'s$/,Jm],[/^yes+$/,cn]],y:[[/.[cts]hy$/,Le],[/.[st]ty$/,Le],[/.[tnl]ary$/,Le],[/.[oe]ry$/,ln],[/.[gk]y$/,Le],[/[bszmp]{2}y$/,Le],[/.[ai]my$/,Le],[/[ea]{2}zy$/,Le],[/.[^aeiou]ity$/,ln]]};var{V:Re,NN:be}=ie,Um={leftTags:{[w]:be,[R]:be,[I]:be,[$]:Re,[B]:Re,[z]:be,[ze]:be,[pe]:Re,[Ge]:be,Demonym:be,Honorific:O},leftWords:{i:Re,first:be,it:Re,there:Re,not:Re,because:be,if:be,but:be,who:Re,this:be,his:be,when:be,you:Re,very:w,old:be,never:Re,before:be,a:be,the:be,been:Re},rightTags:{[Y]:be,[k]:be,[W]:be,[pe]:be},rightWords:{there:Re,me:Re,man:w,him:Re,it:Re,were:be,took:be,himself:Re,went:be,who:be,jr:O}};var Pn={Comparative:"0er:oad,ead|3ore:uch|0:her|4better:well~0r:e|1ier:y|2ier:ricey,agey|0:emier,esser|0er:d,ng,k,h,t,eat,f,m,p,n,r{ea,ga,ai,oo,e},ss,l,mb,w,ay,shy,rey|0der:ad|0ger:g|2urther:far|0ter:t{a,we,o,i}|4better:good|0mer:im,um|0per:ip|0ner:un,hin,tan|0ber:b|3worse:bad|3ore:many~1:er{wid,rud,ang,fak,uch,t{u,a,o,i},saf,som,am,ip,in,sever,l{b,pa,ta,t,p}}|2:ainer~0r:eerie|0der:red",Gerund:"3e:ing{com,creat,neat,erout,r{fe,rseve,dhe,o{st,pl,c,gn,sh,d}},al{s,c,b,h,p}}|3:ing{k{ea,oa,ya,oo},th{moo,hea,uea,r,u},iphon,iven,icit,hip,l{el{s,t,w,f,m,y},e,enci}}|4:lling{nse,ise,ua,na}~3:ing{e,g{n{ba,cla,i,o},alo},w,s{s,ocu,ucu,ia},k,p{,elo,llo,oo,ssi,ea},d{r,ea,oa,ee,l,n,oi,ai,w,oo,ou,au},t{,lle,ou,ea,mba,oa,oo,ilo,ivo},n{,i{a,rg,o,e,u}},h,y,o,l{l,a,ai,ei,oi,o,au,ou,r,w},m{r,ai,ee,ea,oa,l,o},r{e,ffe,mfe,o,ou,eu,ea,oa,ga,ai},mb,rb,x,f,i,isc,ync,zz,tz,au,a}|3e:ing{m,g{,in{cr,fr,p,h}},k{u,a,i,o},th,n{o{t,dr,l,p,b,h,z,ond},i,u,ve,la,wa},t{i{p,wr,v,c,ped,n},a,o,u,le,ompe,cre,as{t,w,p}},d,s,v,r,c,u,z,l,b,p{a,o,y,i}}|4ie:rlying|4:ing{gg,gass,k{rek,ic{m,f,n,ol}},pp{o,te,i,a},dd,tt{e,i{ys,m,qu,f,h,l,n,p,w},u,a,o},nn{i,a,u},ll{a{ot,ti,r,h},e,isti,ci,ntro,atro,xto},mm,rr,bb,izz}|5is:being~0ing:inge,t{e{e,arg,dg,k,pr,iv,m,c,i,mp},imi,nefi,profi},an{e,h,g,o},el{nrav,d,e,rc,l,k}|0ring:fer,deter,bhor~3e:ing{ow,bor,bit,ach}|3:ing{add,hang,egg,bath,spell,cue}|4:ing{itt{s,b},donn,penn}|4ie:ying{d,t,l,v}",Participle:"~1:en,wn,dived,mt|3ose:osen|4ake:woken|2:en{be,t,l},ned,one|0:me,run|3e:tten,dden|4eave:woven|4eeze:ozen|3ine:hone|5et:otten|2in:un|4eak:oken|3ink:unk|5eek:ought|1d:t|3:bidden|5ead:odden|3ing:ung|2im:um|1l:pilt|4eal:olen|2y:in|3y:flown|3ear:orn|4ear:borne~~",PastTense:"2:ed{iven,cott,icit,hang,stroll,encil,el,eak,oak,ook,hip}|1:ed{eat{cr,n,m},chang,r{dhe,eve,fe,o{sh,b,pl,c,st,gn,p}},al{b,p,h,c}}|3:lled{ispe,a}|2ay:ew~2:ed{t{,lle,debu,ou,o{il,o,iv,i},ea,oa},d{ea,oa,r,ai,oi,n,u,ee,l,w,oo},n{,i{a,o,e,u}},h,rb,mb,ss,ias,ocus,oy,ay,ey,m{o,r,ai,ee,ea,oa,l},r{e,ffe,ai,o,ea,oa,eu,ou,mu},x,w,l{ou,au,a,ai,oi,ei,l{,a{c,r,st,w},e{w,qu,h,sm,sp,y}},o,r,w},k,g{ban,on,alo,s},tz,zz,f,p{ea,r,velo,llo,oo,see,m,ssi,s,ou,l},o,ync,ki,xi,a}|0:t{se,le,we,cas,hrus,rs,cu,pu,hu,hi,li,hur,bea},read,bid|3:ed{tt{be,re,ne,u,i{qu,m,f,n,w},o,a},dd,nn{i,a,u},bb,gass,mm,rr,ll{nu,lfi,ci,e,tro,xto},k{rek,ic{m,n,f}},gg,izz,pp}|2et:orgot|1et:met|2it:ysat,pat|1ot:hot|5ight:fought|2ead:trod|1ad:sled|3id:orbade|1d:t{en{rsp,b,s},il}|3and:tood|4ind:ound|1ed:bred|3old:held|2in:gan,spun|2un:ran|1:d{e{t{a,u,as{b,t,w},i{c,ped,n,v,p},ompe,le,cre,o},d{a,e,lu,ru,o,i},g,v,s,ath,r,c,e,z,u,l,m{u,lco,a,i,ram,y},n{u,o{b,l,h,p,t,z,ond},i,ca,wa,ve},k{a,i,o,u},no,pto,b,nti,p{a,o,i,y},dy},hear},dealt,leapt|3ite:ote|0e:bit,slid,hid|3ide:rode|3ive:ve{dro,tro,do,ga}|2ave:eft|3eave:wove|2ose:ose|2ee:saw|3eeze:oze|3ome:ame|3ine:shone|3ake:woke,ook{s,t,h}|2ke:made|3ike:ruck|2ie:ay|5each:taught|4tch:caught|3is:was|3y:ied|2y:flew,aid{isl,p}|5uy:ought|2im:wam|3ear:ore{b,w,t}|2ow:ew{bl,r,n}|2aw:drew|3eal:tole|2el:elt{f,n}|3all:ell|3ell:old|3ick:tuck|3ink:nk{ra,sa,tu}|5ink:hought|3eak:oke{br,sp},nuck|5eek:sought|3ang:hung|3ing:ng{u,pra,sa}|5ing:brought|2ig:dug|2ep:ept|2o:did|4go:went~0ed:pret,imit,nefit,d{rea{b,h},min,cin},ean,oan,rrow,el{an,e,ev,ab,l},pedo,argo,ngo|0d:pride,ueeze|0red:deter,fer,bhor|0led:al{iti,h,v}~1:ed{ach,i{d,l,p,t,v},ey,ho,ow,rout,stak},meant,pent|2:ed{add,egg,wing,err,sever,shear,model}|3ise:rose{,a}|3eat:ate|0:t{be,cos,fi,qui},shed|1ed:ed{bl,f,sp}|3:ed{donn,tt{pi,ve,pe}}|1e:fled,lost|2et:got|1ve:had|2y:aid{l,s}|1ad:led|1d:ent{l,r,sp}|1ght:lit|3ing:rang|2it:sat|4are:were|2in:won",PresentTense:"1:es{pto,no,beli,rli,th}~3is:are|2:es{ocus,ss,ias,o,h,x,zz}|3:gasses,uizzes|1:s{e,ngo,io,oo,n,d,t,w,r,y{a,o,u,e},p,k,m,g,gh,ph,th,l,b,f,c,i}|3y:ies~~1ve:has|1:es{i{l,d,t,v},ho}",Superlative:"0est:oad,ead|1t:orse|3ost:uch|4best:well~0st:e|0est:d,ng,r{e,ea,ga,ai,oo},k,t,eat,h,f,n,m,p,l,ss,mb,w,ay,rey,shy|0dest:ad|1iest:y|2iest:ricey,agey|0gest:g|0test:t{a,i,o,we}|2urthest:far|0nest:un,hin,tan|0mest:im,um|0pest:ip|4best:good|0best:b|3worst:bad|3ost:many|0most:astern,ner,uter|0:east~2:est{wid,rud,ang,sever,cer,fak,t{u,a,i,o},uch,saf,in,som,am,ip,l{b,t,pa,ta,p}}|3:ainest~0st:eerie|0dest:red",AdjToNoun:"0ness:t,sant,pant,s,d,ied,red,e{,tiv{rac,ta,isi},nabl},f,ing{ld,o,h},adic,l,msical,oy,ay,m,n,p,r,k,h,w|0ion:ect|1ce:nt|1cy:nt{a{vagr,br,li,n,h},icie,ete}|2tion:vant,reet|5tiquity:cient|3or:ent{rd,v}|0y:est|1s:ost|1m:fist|2eat:ot|0itude:pt|2n:ious{bit,ut,ic}|3ty:acious{d,n,v}|2sity:ous{curi,ner,umin}|4y:rious{fu,xu,te,t},etic,tiful|4ur:lamorous|3:ous{umor,gor,e,al,d,y},nate,ortive,ing{st,w,k},atic,ful{orce,ace,se,wer,ight,ct,oy,l,s}|4:ltuous,able{rt,ect,e}|3sy:teous|3ity:ous{ne,ol,il,m}|3inousness:umous|1ment:ed|2ment:hed|2ion:ted{a,o}|2:nted,cused,ical{g,us},tty|2ation:ized,mined|1:ed{is,lin,c}|0ity:id,tund,tic,al,ar|0edness:and|2cy:ate|1ion:erate,lute|2nce:mperate|3e:unate,pensive,ing{ar,ov}|2on:ive{t{c,a,i,rcep},gress,sess,as}|1ity:e{tiv{ac,ea,si},il,r,n,im}|4ce:fensive|0ty:aive,yal,ain|0ry:ave|2ility:ble|3lity:pitable|3tion:irable|4e:uable|3ility:mble|1icity:imple|0ties:btle|1dom:wise|0dom:ee|6fulness:begone|2th:ng|3ement:ing|3edom:ring|3ance:uring|3ation:iring|4sion:ding|0:anding|3eness:ving|1ess:ning|3ength:ong|2y:ic,estic|3m:stic|5:tistic|3y:tastic|2ry:antic|3ce:mantic|1on:omatic|1sm:ic{gmat,m,o}|0ism:otic,conic,ional|2ism:stical|1iness:y|0th:rm|0liness:an|2pth:ep|3arity:ear|2verty:or~~~"};var qm=["fwd","both","rev","ex"],Qm=/[~|:,{}0-9]/;var ek=function(e,t){let n=t.match(/^[0-9]+/),r=n?Number(n[0]):0,o=n?t.slice(n[0].length):t;return e.slice(0,e.length-r)+o};var yt=function(e="",t={}){if(typeof t=="string")throw new Error("suffix-thumb: convert expects a model - uncompress() a packed string first");let{ex:n={},fwd:r={},both:o={}}=t;if(Object.hasOwn(n,e))return n[e];for(let s=0;s<=e.length;s+=1){let i=e.slice(s);if(Object.hasOwn(r,i))return e.slice(0,s)+r[i];if(Object.hasOwn(o,i))return e.slice(0,s)+o[i]}return e},Km=function(e={}){return Object.fromEntries(Object.entries(e).map(([t,n])=>[n,t]))},Da=function(e={}){return{reversed:!e.reversed,both:Km(e.both),ex:Km(e.ex),fwd:e.rev||{},rev:e.fwd||{}}};var vo=function(){throw new Error("suffix-thumb: invalid packed model")},Ym=function(e,t="",n=[]){let r=0;do{let o="";for(;r<e.length&&e[r]!==","&&e[r]!=="{";)o+=e[r],r+=1;if(Qm.test(o)&&vo(),e[r]==="{"){let s=1,i=r+1;for(;s>0&&i<e.length;)e[i]==="{"?s+=1:e[i]==="}"&&(s-=1),i+=1;(s!==0||i<e.length&&e[i]!==",")&&vo(),Ym(e.slice(r+1,i-1),o+t,n),r=i}else n.push(o+t);r+=1}while(r<=e.length);return n},tk=function(e=""){let t=Object.create(null);return e?(e.split("|").forEach(n=>{let r=n.indexOf(":"),o=n.slice(0,r),s=o.match(/^[0-9]+/);(r<0||!s||Qm.test(o.slice(s[0].length)))&&vo(),Ym(n.slice(r+1)).forEach(i=>{Number(s[0])>i.length&&vo(),t[i]=ek(i,o)})}),{...t}):{...t}},Ws=function(e=""){if(typeof e!="string"||e[0]==="{")throw new Error("suffix-thumb: uncompress expects a packed string. Models made before v6 must be learned again.");let t=e.split("~");e!==""&&t.length!==qm.length&&vo();let n={};return qm.forEach((r,o)=>{n[r]=tk(t[o])}),n};var La={Past:Pn.PastTense,Present:Pn.PresentTense,Gerund:Pn.Gerund,Participle:Pn.Participle},Ma={Comparative:Pn.Comparative,Superlative:Pn.Superlative},Sn={};Object.keys(La).forEach(e=>{Sn["from"+e]=Ws(La[e])});Object.keys(La).forEach(e=>{Sn["to"+e]=Da(Sn["from"+e])});Object.keys(Ma).forEach(e=>{Sn["to"+e]=Ws(Ma[e])});Object.keys(Ma).forEach(e=>{Sn["from"+e]=Da(Sn["to"+e])});Sn.adjToNoun=Ws(Pn.AdjToNoun);var Vs=Sn;var Zm=[[ea,$n],[ta,"Url"],[na,"Url"],[/^[PMCE]ST$/i,et],[/^ma?c'[a-z]{3}/,Oe],[/^o'(?!clock)[a-z]{3}/,Oe],[/^ma?cd[aeiou][a-z]{3}/,Oe],[/^(lol)+[sz]$/,ve],[/^wo{2,}a*h?$/,ve],[/^(hee?){2,}h?$/,ve],[/^(un|de|re)-[a-z\u00C0-\u00FF]{2}/,v],[/^(m|k|cm|km)\/(s|h|hr)$/,ue],[/^(ug|ng|mg)\/(l|m3|ft3)$/,ue],[/[^:/]\/\p{Letter}/u,Jn]];var Xm=[[/^#[\p{Number}_]*\p{Letter}/u,at],[/^@\w{2,}$/,vn],[/^([A-Z]\.){2}[A-Z]?/i,[Pe,h]],[/.{3}[lkmnp]in['‘’‛‵′`´]$/,T],[/.{4}s['‘’‛‵′`´]$/,R],[/^[\p{Emoji_Presentation}\p{Extended_Pictographic}]/u,on]];var eg=[[/^@1?[0-9](am|pm)$/i,Fe],[/^@1?[0-9]:[0-9]{2}(am|pm)?$/i,Fe],[/^'[0-9]{2}$/,_e],[/^[012]?[0-9](:[0-5][0-9])(:[0-5][0-9])$/,Fe],[/^[012]?[0-9](:[0-5][0-9])?(:[0-5][0-9])? ?(am|pm)$/i,Fe],[/^[012]?[0-9](:[0-5][0-9])(:[0-5][0-9])? ?(am|pm)?$/i,Fe],[/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}/i,j],[/^[0-9]{1,4}-[0-9]{1,2}-[0-9]{1,4}$/,j],[/^[0-9]{1,4}\/[0-9]{1,2}\/([0-9]{4}|[0-9]{2})$/,j],[/^[0-9]{4}\.(0?[1-9]|1[0-2])\.(0?[1-9]|[12][0-9]|3[01])$/,j],[/^(0?[1-9]|[12][0-9]|3[01])\.(0?[1-9]|[12][0-9]|3[01])\.([0-9]{4}|[0-9]{2})$/,j],[/^[0-9]{1,4}-[a-z]{2,9}-[0-9]{1,4}$/i,j],[/^utc ?[+-]?[0-9]+$/,et],[/^(gmt|utc)[+-][0-9]{1,2}$/i,et],[/^[0-9]{3}-[0-9]{4}$/,lt],[/^(\+?[0-9][ -])?[0-9]{3}[ -]?[0-9]{3}-[0-9]{4}$/,lt],[/^[-+]?\p{Currency_Symbol}[-+]?[0-9]+(,[0-9]{3})*(\.[0-9]+)?([kmb]|bn)?\+?$/u,["Money",z]],[/^[-+]?[0-9]+(,[0-9]{3})*(\.[0-9]+)?\p{Currency_Symbol}\+?$/u,["Money",z]],[/^[-+]?[$£]?[0-9]([0-9,.])+(usd|eur|jpy|gbp|cad|aud|chf|cny|hkd|nzd|kr|rub)$/i,["Money",z]],[/^[-+]?[0-9]+(,[0-9]{3})*(\.[0-9]+)?\+?$/,[ye,qe]],[/^(?!0+[a-z])[0-9]+(,[0-9]{3})*(st|nd|rd|r?th)$/,[ze,qe]],[/^\.[0-9]+\+?$/,[ye,qe]],[/^[-+]?[0-9]+(,[0-9]{3})*(\.[0-9]+)?%\+?$/,["Percent",ye,qe]],[/^\.[0-9]+%$/,["Percent",ye,qe]],[/^[0-9]+(\.[0-9]+)?\/[0-9]+(st|nd|rd|th)?s?$/,[ke,qe]],[/^[0-9.]{1,3}[a-z]{0,2}[-–—][0-9]{1,3}[a-z]{0,2}$/,[z,"NumberRange"]],[/^[0-9]{1,2}(:[0-9][0-9])?(am|pm)? ?[-–—] ?[0-9]{1,2}(:[0-9][0-9])?(am|pm)$/,[Fe,"NumberRange"]],[/^[0-9.]+(?!(st|nd|rd|th)s?$)([a-z°]{1,4})$/,qe]];var tg=M("academy administration agence agences agencies agency airlines airways army assoc associates association assurance authority autorite aviation bank banque board boys brands brewery brotherhood brothers bureau cafe co caisse capital care cathedral center centre chemicals choir chronicle church circus clinic clinique club coalition coffee collective college commission committee communications community company comprehensive computers confederation conference conseil consulting containers corporation corps corp council crew data departement department departments design development directorate division drilling education eglise electric electricity energy ensemble enterprise enterprises entertainment estate etat faculty faction federation financial fm foundation fund gas gazette girls government group guild herald holdings hospital hotel hotels inc industries institut institute institutes insurance international interstate investment investments investors journal laboratory labs llc ltd limited machines magazine management marine marketing markets media memorial ministere ministry military mobile motor motors musee museum news observatory office oil optical orchestra organization partners partnership petrol petroleum pharmacare pharmaceutical pharmaceuticals pizza plc police politburo polytechnic post power press productions quartet radio reserve resources restaurant restaurants savings school securities service services societe subsidiary society sons subcommittee syndicat systems telecommunications telegraph television times tribunal tv union university utilities workers",!0);var ng=M("atoll basin bay beach bluff bog camp canyon canyons cape cave caves cliffs coast cove coves crater crossing creek desert dune dunes downs estates escarpment estuary falls fjord fjords forest forests glacier gorge gorges grove gulf gully highland heights hollow hill hills inlet island islands isthmus junction knoll lagoon lake lakeshore marsh marshes mount mountain mountains narrows peninsula plains plateau pond rapids ravine reef reefs ridge river rivers sandhill shoal shore shoreline shores strait straits springs stream swamp tombolo trail trails trench valley vallies village volcano waterfall watershed wetland woods acres burough county district municipality prefecture province region reservation state territory borough metropolis downtown uptown midtown city town township hamlet country kingdom enclave neighbourhood neighborhood ward zone airport amphitheater arch arena auditorium bar barn basilica battlefield bridge building castle centre coliseum cineplex complex dam farm field fort garden gardens gymnasium hall house levee library manor memorial monument museum gallery palace pillar pits plantation playhouse quarry sportsfield sportsplex stadium terrace terraces theater tower park parks site ranch raceway ave st street rd road lane landing crescent cr way tr avenue",!0);var nk="birdie|boogie|brownie|budgie|collie|cutie|foodie|genie|goalie|groupie|hippie|hoodie|laddie|lassie|magpie|menagerie|necktie|newbie|pixie|potpie|prairie|reverie|smoothie|veggie",$o=[[/((?:^|docu|mini|sub|web)series|species)$/i,"$1"],[new RegExp(`(${nk})s$`,"i"),"$1"],[/^([dlpt])ies$/i,"$1ie"],[/([^v])ies$/i,"$1y"],[/(ise)s$/i,"$1"],[/(kn|^l|[^o]l|w)ives$/i,"$1ife"],[/^((?:e|(?:our|them|your)?se)l)ves$/i,"$1f"],[/((?:ca|ha|she|wo)l|lea|loa|shea|thie)ves$/i,"$1f"],[/((?:^|back|belly|ear|head|heart|stomach|tooth)ache|cache|(?:cl|n|qu)iche|avalanche|creche|douche|mo?ustache)s$/i,"$1"],[/^(dwar|handkerchie|hoo|scar|whar)ves$/i,"$1f"],[/(antenn|formul|nebul|vertebr|vit)ae$/i,"$1a"],[/(octop|vir|radi|nucle|fung|cact|stimul)(i)$/i,"$1us"],[/(buffal|tomat|tornad)(oes)$/i,"$1o"],[/(emphas|hypnos|thes)es$/i,"$1is"],[/(bias)es$/i,"$1"],[/(tz)es$/i,"$1"],[/(ious)es$/i,"$1"],[/(ause|ease|eese|ouse|ose|..ase)s$/i,"$1"],[/(..[aeiu]s)es$/i,"$1"],[/(ap|cod|cort|ind|vert|vort)(ices)$/i,"$1ex"],[/(matr|append)(ices)$/i,"$1ix"],[/^(can|ob|tipt|[fhtw])oes$/i,"$1oe"],[/(shoe)s$/i,"$1"],[/([xo]|ch|ss|sh)es$/i,"$1"],[/men$/i,"man"],[/(n)ews$/i,"$1ews"],[/([ti])a$/i,"$1um"],[/([^aeiouy]|qu)ies$/i,"$1y"],[/(m)ovies$/i,"$1ovie"],[/(cris|ax|test)es$/i,"$1is"],[/(alias|status)es$/i,"$1"],[/(ss)$/i,"$1"],[/(ic)s$/i,"$1"],[/s$/i,""]];var rk=function(e){return Object.keys(e).reduce((t,n)=>(t[e[n]]=n,t),{})},ok=function(e,t){let{irregularPlurals:n}=t.two,r=rk(n);if(Object.hasOwn(r,e))return r[e];for(let o=0;o<$o.length;o++)if($o[o][0].test(e))return e=e.replace($o[o][0],$o[o][1]),e;return e},Ba=ok;var sk=function(e,t){let n=[e],r=xn(e,t);r!==e&&n.push(r);let o=Ba(e,t);return o!==e&&n.push(o),n},rg={toPlural:xn,toSingular:Ba,all:sk};var og={Gerund:"ing",Actor:"erer",Infinitive:"ate ize tion rify then ress ify age nce ect ise ine ish ace ash ure tch end ack and ute ade ock ite ase ose use ive int nge lay est ain ant ent eed er le unk ung upt en",PastTense:"ept ed lt nt ew ld",PresentTense:"rks cks nks ngs mps tes zes ers les acks ends ands ocks lays eads lls els ils ows nds ays ams ars ops ffs als urs lds ews ips es ts ns",Participle:"ken wn"},sg={};Object.keys(og).forEach(e=>{og[e].split(" ").forEach(t=>{sg[t]=e})});var Ia=sg;var ik=function(e){for(let t of[3,2]){let n=e.substring(e.length-t);if(Object.hasOwn(Ia,n))return Ia[n]}return e.endsWith("s")?A:null},Hs=ik;var ak=/^(back|be|brow|fore?|ghost|inter|mis|out|over|par|re|under)/,ig=(e,t)=>{let n=t.one.lexicon||{};return n[e]==="Participle"||n[e]===w},lk=function(e,t){let{toPast:n,toPresent:r,toGerund:o,toParticiple:s}=t.two.models;if(e==="be")return{Infinitive:e,Gerund:"being",PastTense:"was",Participle:"been",PresentTense:"is"};let[i,a=""]=e.split(" "),l={Infinitive:i,PastTense:yt(i,n),PresentTense:yt(i,r),Gerund:yt(i,o),FutureTense:"will "+i},c=yt(i,s);if(/(came|ran)$/.test(l.PastTense))l.Participle=i;else if(c!==e&&c!==l.PastTense){let u=!l.PastTense.endsWith("ed");(ig(c,t)||u&&ig(c.replace(ak,""),t))&&(e==="play"&&(c="played"),l.Participle=c)}return a&&Object.keys(l).forEach(u=>{l[u]+=" "+a}),l},Zn=lk;var x=(e,...t)=>t.some(n=>e.tags.has(n)),N=e=>new Set(e.split(" "));var ck=function(e,t){let n="",r=t.one?.prefixes||{},[o,s]=e.split(/ /);return s&&r[o]===!0&&(n=o,o=s,s=""),{prefix:n,verb:o,particle:s}},uk=N("are were been is am was be being"),ag={[ht]:"fromParticiple",[k]:"fromPast",[A]:"fromPresent",[T]:"fromGerund"},dk=(e,t,n)=>{let{fromPast:r,fromParticiple:o}=n.two.models,s=n.one.lexicon||{},i=l=>{let{PastTense:c,Participle:u}=Zn(l,n);return c===e||u===e};return i(t)?t:[yt(e,r),yt(e,o)].find(l=>s[l]&&i(l))||t},fk=function(e,t,n){let{prefix:r,verb:o,particle:s}=ck(e,t),i="";n||(n=Hs(e));let a=e.toLowerCase();if(uk.has(a))i="be";else if(Object.hasOwn(ag,n))i=yt(o,t.two.models[ag[n]]),(n===k||n===ht)&&!o.endsWith("ed")&&(i=dk(o,i,t));else return e;return s&&(i+=" "+s),r&&(i=r+" "+i),i},ko=fk;var pk=function(e,t){let n=Zn(e,t);return delete n.FutureTense,Object.values(n).filter(r=>r)},lg={toInfinitive:ko,conjugate:Zn,all:pk};var Rs=e=>(t,n)=>n.one.lexicon[t]==="NonComparable"?t:yt(t,n.two.models[e]),xo=Rs("toSuperlative"),Ao=Rs("toComparative"),cg=Rs("fromComparative"),ug=Rs("fromSuperlative"),dg=(e,t)=>yt(e,t.two.models.adjToNoun);var mk=(e="",t=[],n,r,o)=>{let s=e.length;for(let i=n;i>=r;i-=1){let a=o?e.substring(0,i):e.substring(s-i,s);if(Object.hasOwn(t[a.length],a))return a}return null},Nr=mk;var gk=function(e="",t=[]){let n=e.length,r=Nr(e,t,Math.min(n-1,6),1);return r===null?null:e.slice(0,n-r.length)+t[r.length][r]},Js=gk;var hk=new Set("analyt chem class clin crit ecolog electr empir frant grammat ident ideolog log mag mathemat mechan med method mus phys polit pract rad satir statist techn technolog theoret typ vert whims".split(" ").map(e=>e+"ically")),_k=[null,{},{ly:""},{ily:"y",bly:"ble",ply:"ple"},{ally:"al",rply:"rp"},{ually:"ual",ially:"ial",cally:"cal",eally:"eal",rally:"ral",nally:"nal",mally:"mal",eeply:"eep",eaply:"eap"},{ically:"ic"}],bk=N("early only hourly daily weekly monthly yearly mostly duly unduly especially undoubtedly conversely namely exceedingly presumably accordingly overly best latter little long low"),fg={wholly:"whole",fully:"full",dully:"dull",shrilly:"shrill",eerily:"eerie",truly:"true",gently:"gentle",singly:"single",customarily:"customary",idly:"idle",publically:"public",quickly:"quick",superbly:"superb",cynically:"cynical",well:"good"},wk=function(e){return e.endsWith("ly")?hk.has(e)?e.replace(/ically/,"ical"):bk.has(e)?null:Object.hasOwn(fg,e)?fg[e]:Js(e,_k)||e:null},pg=wk;var yk=[null,{y:"ily"},{ly:"ly",ic:"ically"},{ial:"ially",ual:"ually",tle:"tly",ble:"bly",ple:"ply",ary:"arily"},{},{},{}],mg={whole:"wholly",full:"fully",dull:"dully",shrill:"shrilly",true:"truly",due:"duly",undue:"unduly",eerie:"eerily",sly:"slyly",wry:"wryly",good:"well",idle:"idly",public:"publicly",single:"singly",special:"especially"},vk=function(e){if(Object.hasOwn(mg,e))return mg[e];let t=Js(e,yk);return t||(t=e+"ly"),t},Fa=vk;var $k=function(e,t){let n=[e];return n.push(xo(e,t)),n.push(Ao(e,t)),n.push(Fa(e)),n=n.filter(r=>r),n=new Set(n),Array.from(n)},gg={toSuperlative:xo,toComparative:Ao,toAdverb:Fa,toNoun:dg,fromAdverb:pg,fromSuperlative:ug,fromComparative:cg,all:$k};var hg={noun:rg,verb:lg,adjective:gg};var Wa=(e,t,n,r)=>{t.one.lexicon[n]||(e[n]||=r)},_g=(e,t,n,r,o)=>{Wa(t,r,n.two.transform.noun.toPlural(e,r),o)},Va={Singular:(e,t,n,r)=>{_g(e,t,n,r,S)},Actor:(e,t,n,r)=>{_g(e,t,n,r,[S,"Actor"])},Comparable:(e,t,n,r)=>{let{toSuperlative:o,toComparative:s}=n.two.transform.adjective;Wa(t,r,o(e,r),Ge),Wa(t,r,s(e,r),We),t[e]=w},Demonym:(e,t,n,r)=>{let o=n.two.transform.noun.toPlural(e,r);t[o]||=["Demonym",S]},Infinitive:(e,t,n,r)=>{let o=r.one.lexicon,s=n.two.transform.verb.conjugate(e,r);Object.entries(s).forEach(i=>{!o[i[1]]&&!t[i[1]]&&i[0]!==go&&(t[i[1]]=i[0])})},PhrasalVerb:(e,t,n,r)=>{let o=r.one.lexicon;t[e]=[je,C];let s=r.one._multiCache,[i,a]=e.split(" ");o[i]||(t[i]||=C);let l=n.two.transform.verb.conjugate(i,r);delete l.FutureTense,Object.entries(l).forEach(c=>{if(c[0]==="Actor"||c[1]==="")return;!t[c[1]]&&!o[c[1]]&&(t[c[1]]=c[0]),s[c[1]]=2;let u=c[1]+" "+a;t[u]||=[c[0],je]})},Multiple:(e,t)=>{t[e]=["Multiple",ye],t[e+"th"]=["Multiple",ze],t[e+"ths"]=["Multiple",ke]},Cardinal:(e,t)=>{t[e]=[it,ye]},Ordinal:(e,t)=>{t[e]=[it,ze],t[e+"s"]=[it,ke]},Place:(e,t)=>{t[e]=["Place",D]},Region:(e,t)=>{t[e]=["Region",D]}};var kk=function(e,t){let{methods:n,model:r}=t,o={},s={};return Object.keys(e).forEach(i=>{let a=e[i];i=i.toLowerCase().trim(),i=i.replace(/'s\b/,"");let l=i.split(/ /);l.length>1&&(s[l[0]]===void 0||l.length>s[l[0]])&&(s[l[0]]=l.length),Object.hasOwn(Va,a)&&Va[a](i,o,n,r),o[i]||=a}),delete o[""],delete o[null],delete o[" "],{lex:o,_multi:s}},bg=kk;var xk=function(e,t){let n=/^[0-9]+$/,r=e[t];if(!r)return!1;let o=N("may april august jan");if(r.normal==="like"||o.has(r.normal)||x(r,Z,j))return!1;if(e[t-1]){let i=e[t-1];if(i.tags.has(j)||o.has(i.normal)||i.tags.has(w)||r.tags.has(w))return!1}let s=r.normal;return!((s.length===1||s.length===2||s.length===4)&&n.test(s))},Ak=function(e){let t=/[,:;]/,n=[];return e.forEach(r=>{let o=0;r.forEach((s,i)=>{t.test(s.post)&&xk(r,i+1)&&(n.push(r.slice(o,i+1)),o=i+1)}),o<r.length&&n.push(r.slice(o,r.length))}),n},wg=Ak;var yg={e:"mice lice antennae formulae nebulae vertebrae vitae".split(" "),i:"tia octopi viri radii nuclei fungi cacti stimuli".split(" "),n:["men"],t:["feet"]},Ck=N("israelis menus logos"),jk="bus mas was ias xas vas cis lis nis ois ris sis tis xis aus cus eus fus gus ius lus nus das ous pus rus sus tus xus aos igos ados ogos 's ss".split(" "),Pk=function(e){if(!e||e.length<=3)return!1;if(Ck.has(e))return!0;let t=e[e.length-1];return Object.hasOwn(yg,t)?yg[t].find(n=>e.endsWith(n)):!(t!=="s"||jk.find(n=>e.endsWith(n)))},Er=Pk;var Co={two:{quickSplit:wg,expandLexicon:bg,transform:hg,looksPlural:Er}};var Sk=function(e){let{irregularPlurals:t}=e.two,{lexicon:n}=e.one;return Object.entries(t).forEach(r=>{n[r[0]]||=G,n[r[1]]||=S}),e},vg=Sk;var Ha={one:{lexicon:{}},two:{models:Vs}},Nk={[Ht]:we,[Gn]:w,[bt]:w,[ct]:w,[Un]:w,[Te]:G,[tt]:T,[sn]:h,"Person|Date":_t,[qn]:Ve,"Person|Place":O,[Kn]:"Comparable",[Ke]:S,"Unit|Noun":h},xg=function(e,t){let n={model:t,methods:Co},{lex:r,_multi:o}=Co.two.expandLexicon(e,n);return Object.assign(t.one.lexicon,r),Object.assign(t.one._multiCache,o),t},Ek=function(e,t){return Object.keys(e).forEach(n=>{e[n]===Ue&&(t.two.uncountable[n]=!0,e[n]=Ue)}),t},$g=function(e,t,n){let r=Zn(e,Ha);t[r.PastTense]||=k,t[r.Gerund]||=T,n&&(t[r.PresentTense]||=A)},kg=function(e,t,n){let r=xo(e,n);t[r]||=Ge;let o=Ao(e,n);t[o]||=We},Tk=function(e,t){let n={},r={},o=t.one.lexicon;return Object.keys(e).forEach(s=>{let i=e[s];if(n[s]=o[s]==="NonComparable"?o[s]:Nk[i],i===Ht){let a=xn(s,t);e[a]===Ke&&(r[a]=[S,we])}if([Te,qn,Ht].includes(i)&&$g(s,o,!1),i===Un&&($g(s,o,!0),kg(s,o,t)),i===Kn&&kg(s,o,t),[Gn,tt].includes(i)){let a=ko(s,Ha,T);o[a]||(n[a]=C)}if([tt,bt,sn].includes(i)&&(o[xn(s,t)]||=S),i===ct){let a=ko(s,Ha,k);a!==s&&!o[a]&&(n[a]=C)}}),Object.assign(n,r),t=xg(n,t),t},Ok=function(e){return e=xg(e.one.lexicon,e),e=Ek(e.one.lexicon,e),e=Tk(e.two.switches,e),e=vg(e),e},Ag=Ok;var Ra={one:{_multiCache:{},lexicon:an,frozenLex:Pa},two:{irregularPlurals:po,models:Vs,suffixPatterns:Vm,prefixPatterns:Hm,endsWith:Gm,neighbours:Um,regexNormal:Zm,regexText:Xm,regexNumbers:eg,switches:Ms,clues:Fm,uncountable:{},orgWords:tg,placeWords:ng}};Ra=Ag(Ra);var Cg=Ra;var K=(e,t,n,r)=>n.methods.one.setTag(e,t,n,null,r),Tr=/^\p{Lu}[\p{Ll}'’]/u,Xn=(e,t,n)=>n||!Tr.test(e.text)?!1:t===0?e.tags.has(G):!0;var zk=function(e,t,n,r){if(t===0&&e.length>=3){let o=/:/,s=e[0].post;if(o.test(s)){if(x(e[1],z,$n,lt))return;K([e[0]],ve,r,"2-punct-colon''")}}},jg=zk;var jo="1-hyphen",Dk=(e,t,n,r)=>{let o=e[t];o.post==="-"&&e[t+1]&&K([o,e[t+1]],kn,r,jo);let s=e[t-1];if(!s||s.post!=="-")return;let i=e[t-2];if(/^(under|over|out|re|mis)$/.test(s.normal)&&o.switch===Te&&i&&x(i,B,pe)){K([s],Rn,r,jo),K([s],v,r,jo),K([o],C,r,jo);return}let a=s.normal==="off"&&o.normal==="white",l=s.tags.has(z)&&o.normal==="fold",c=s.tags.has(C)&&!s.tags.has(je)&&!x(o,je,B),u=s.switch===Te&&o.tags.has(k)&&i&&x(i,Y,I);(a||l||c||u)&&K([s,o],w,r,jo)},Pg=Dk;var Sg=/^(under|over|mis|re|un|dis|semi)-?/,Lk=function(e,t,n){let r=n.two.switches,o=e[t];if(Object.hasOwn(r,o.normal)){o.switch=r[o.normal];return}if(Sg.test(o.normal)){let s=o.normal.replace(Sg,"");s.length>3&&Object.hasOwn(r,s)&&(o.switch=r[s])}},Ng=Lk;var Mk=function(e,t,n){if(!t||t.length===0||e.frozen)return;e.tags||=new Set;let r=H.tags?H.before(e):null;typeof t=="string"?e.tags.add(t):t.forEach(o=>e.tags.add(o)),r&&H.log(e,r,n)},Q=Mk;var Eg={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9},Ja={ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fourty:40},Bk=/['’]s$/,Ik=function(e){let[t,n,r]=[...e.slice(0,-1),e.at(-1).replace(Bk,"")];return t!=="twenty"||!Object.hasOwn(Ja,n)?null:e.length===2?2e3+Ja[n]:e.length===3&&(n==="twenty"||n==="thirty")&&Object.hasOwn(Eg,r)?2e3+Ja[n]+Eg[r]:null},Tg=Ik;var Ga=/^( +|-)$/,Fk=[z,ue,"Currency","Duration"],Wk=/^(times|euro|penny|quid|nickels|kms|kgs|lbs|metres?|tons|degrees?|calories|watts)$/,Vk=/^(at|won|lost|tied|drew)$/,Hk=/^(vision|hindsight|foresight|eyesight|cricket)$/,Rk=function(e,t){for(let n=3;n>=2;n-=1){let r=e.slice(t,t+n);if(r.length===n&&r.slice(0,-1).every(s=>Ga.test(s.post))&&Tg(r.map(s=>s.normal))!==null)return r}return null},Jk=function(e,t){let n=e[t-1];if(!n||!Ga.test(n.post))return!1;if(Vk.test(n.normal))return!0;let r=e[t-2];return n.tags.has(ye)&&!r?.tags.has(_t)&&!/^(march|may)$/.test(r?.normal)},Gk=function(e,t){let n=e.at(-1);return n.post==="-"?!0:!t||!Ga.test(n.post)?!1:Fk.some(r=>t.tags.has(r))||Wk.test(t.normal)?!0:e.length===2&&e[1].normal==="twenty"&&Hk.test(t.normal)},Uk=function(e,t){if(e[t].normal!=="twenty")return null;let n=Rk(e,t);return n===null||Jk(e,t)||Gk(n,e[t+n.length])?null:(n.forEach(r=>Q(r,[_e,j,z,it,ye],"2-spoken-year")),!0)},Og=Uk;var Gs="3-fill-tags",qk=[Pe,Ar,D,Ue,R,B,"Activity",Wt,_t],Kk=function(e){!e.tags.has(h)||x(e,S,G,...qk)||(Er(e.normal)?Q(e,S,Gs):Q(e,G,Gs))},Qk=function(e){let t=e.tags;if(t.has(v)&&t.size===1){let n=Hs(e.normal);n&&(Q(e,n,Gs),(n===C||n===T)&&Q(e,A,Gs))}},Yk=function(e,t,n){let r=e[t];if(r.frozen)return;let o=r.tags.size;for(let s of r.tags){if(o===0)break;o-=1;let i=n.one.tagSet[s]?.parents;if(i)if(H.tags)Q(r,i,` -inferred by #${s}`);else for(let a=0;a<i.length;a+=1)r.tags.has(i[a])||r.tags.add(i[a])}Kk(r),Qk(r,n)},Ut=Yk;var Ua="2-case",Zk=/[0-9]/,Xk=[j,_t,rn,ue,ve],ex=/[IVX]/,tx=/^[IVXLCDM]{2,}$/,nx=/^M{0,4}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/,rx=N("li dc md dm ml"),ox=function(e,t,n){let r=e[t];r.index||=[0,0];let o=r.index[1],s=r.text||"";return o!==0&&Tr.test(s)&&!Zk.test(s)?x(r,...Xk)||r.tags.has(We)&&e[t+1]?.normal==="than"||t===0&&r.tags.has(T)&&e[t+1]?.tags.has(I)||r.tags.has(T)&&e[t-1]?.tags.has(v)&&!Tr.test(e[t+1]?.text||"")||/["']$/.test(r.pre)||r.normal==="the"?null:(Ut(e,t,n),!r.tags.has(h)&&!r.tags.has(it)&&!r.frozen&&_n([r],"*",n.one.tagSet,Ua),Q(r,D,Ua),!0):s.length>=2&&tx.test(s)&&ex.test(s)&&nx.test(s)&&!rx.has(r.normal)?(Q(r,Pt,Ua),!0):null},zg=ox;var qa="2-suffix",Ka=function(e="",t=[]){let n=Nr(e,t,Math.min(e.length-1,7),2);return n===null?null:t[n.length][n]},sx=function(e,t,n){let r=e[t];if(r.tags.size===0){let s=Ka(r.normal,n.two.suffixPatterns);if(s!==null)return Q(r,s,qa),r.confidence=.7,!0;if(r.implicit&&(s=Ka(r.implicit,n.two.suffixPatterns),s!==null))return Q(r,s,qa),r.confidence=.7,!0}let o=r.machine||r.normal;return r.tags.size===1&&r.tags.has(D)&&!Object.hasOwn(n.one.lexicon,o)&&Ka(o,n.two.suffixPatterns)===Oe?(Q(r,Oe,qa),!0):null},Dg=sx;var Lg=/['‘’‛‵′`´]/,Po=function(e,t){for(let n=0;n<t.length;n+=1)if(t[n][0].test(e))return t[n];return null},ix=(e="",t)=>Po(e,t[e[e.length-1]]||[]),ax=function(e,t,n,r){let{regexText:o,regexNormal:s,regexNumbers:i,endsWith:a}=n.two,l=e[t],c=l.machine||l.normal,u=l.implicit||l.text;Lg.test(l.post)&&!Lg.test(l.pre)&&(u+=l.post.trim());let f=Po(u,o)||Po(c,s);return!f&&l.tags.size===0&&c!==l.normal&&(f=Po(l.normal,s)),!f&&/[0-9]/.test(c)&&(f=Po(c,i)),!f&&l.tags.size===0&&(f=ix(c,a)),f?(K([l],f[1],r,"2-regex"),l.confidence=.6,!0):null},Mg=ax;var lx=function(e="",t=[]){let n=Nr(e,t,Math.min(e.length-3,7),3,!0);return n===null?null:t[n.length][n]},cx=function(e,t,n){let r=e[t];if(r.tags.size===0){let o=lx(r.normal,n.two.prefixPatterns);if(o!==null)return Q(r,o,"2-prefix"),r.confidence=.5,!0}return null},Bg=cx;var Wg=1400,Vg=2100,ux=/^[0-9]{4}'s$/,dx=N("the early mid late"),fx=N("in on by until since for to during throughout through within before after of this next last circa around post pre budget classic plan may"),Qa=e=>e&&x(e,j,_t,rn,_e),Ig=function(e){if(!e)return!1;let t=e.normal||e.implicit;return!!(fx.has(t)||Qa(e)||e.tags.has(D))},Fg=function(e){return e?!!(e.tags.has(ze)||e.tags.has(ye)&&e.normal.length<3||e.normal==="is"||e.normal==="was"):!1},px=function(e,t){let n=parseInt(e[t].normal,10);return n<=Wg||n>=Vg||n%10===0&&(n<2e3||dx.has(e[t-1]?.normal))?null:Q(e[t],[z,ye,qe,_e,j],"2-tagYear-possessive")},mx=function(e,t){let n=e[t];if(n.normal.length===6&&ux.test(n.normal))return px(e,t);if(n.tags.has(qe)&&n.tags.has(ye)&&n.normal.length===4){let r=Number(n.normal);if(r&&!isNaN(r)&&r>Wg&&r<Vg){let o=e[t-1],s=e[t+1];if(Ig(o)||Ig(s))return Q(n,_e,"2-tagYear");if(r>=1920&&r<2025){if(Fg(o)||Fg(s))return Q(n,_e,"2-tagYear-close");if(Qa(e[t-2])||Qa(e[t+2]))return Q(n,_e,"2-tagYear-far");if(o&&x(o,I,R)&&s&&s.tags.has(h)&&!s.tags.has(S))return Q(n,_e,"2-tagYear-noun")}}}return null},Hg=mx;var gx=function(e,t,n,r){let o=e[t],s=[k,A,he,pe,"Particle"];o.tags.has(v)&&(s.find(a=>o.tags.has(a))||K([o],C,r,"2-verb-type''"))},Rg=gx;var Us=N("that there let here everywhere he she it"),qs=N("gonna gotta got been"),Jg=N("and or nor but & of per"),Ks=N("in by for of at with to on from about into"),hx=/^[0-9]{1,3}0['’]s$/,Qs=e=>!e.tags.has("Year")&&hx.test(e.normal);var _x=/'s$/,Ug=/[,;:]/,Gg=(e,t)=>e.tags.has(D)&&t?.tags.has(D)===!0&&!Ug.test(t.post),bx=e=>e?.tags.has(I)===!0||e?.tags.has(R)===!0&&e.tags.has(B),wx=function(e,t,n){let r=e[t];if(!_x.test(r.normal)||r.implicit||r.tags.has(R)||r.tags.has(jt)||Qs(r)||Us.has(r.normal.slice(0,-2)))return;let o=e[t+1];if(o&&qs.has(o.normal))return;let s=!o||Ug.test(r.post);o&&(s||=Jg.has(o.normal)||o.tags.has(z),s||=o.tags.has(Ge)&&o.normal!=="most"&&!r.tags.has(Ve));let i=t-1;if(Gg(r,e[i])&&(i-=1),Gg(r,e[i])&&(i-=1),e[i-1]&&bx(e[i])&&(i-=1),s||=e[i]!==void 0&&Ks.has(e[i].normal),!!s){if(r.tags.has(_e)){r.tags.add(R);return}n.methods.one.setTag([r],R,n,null,"2-possessive")}},qg=wx;var Kg="3-attributive",yx=N("still only very further"),vx=N("this that these those"),$x=[w,$,T,z,I,J,W,B,nn],kx=function(e,t,n){let r=e[t],o=e[t-1],s=e[t+1];if(!o||!s||!yx.has(r.normal)||vx.has(o.normal)||!x(o,I,R))return;let i=s.switch||"";s.tags.has(v)&&!i.includes(h)&&!i.includes(S)||x(s,...$x)||(_n([r],$,n.one.tagSet,Kg),Q(r,w,Kg))},Qg=kx;var Zg=/^[A-Z]('s|,)?$/,Xg=/^[A-Z-]+$/,eh=/^[A-Z]+s$/,xx=/^([A-Z]\.)+[A-Z]?,?$/,Ax=/^[A-Z]{2,}('s|,)?$/,Cx=/^([a-z]\.)+[a-z]\.?$/,th=N("I A"),nh=N("la ny us dc gb uk"),jx=function(e,t){let n=e.text;if(Xg.test(n)){if(nh.has(e.normal))return!0}else if(n.length>3&&eh.test(n))n=n.replace(/s$/,"");else return!1;return n.length>5||th.has(n)||Object.hasOwn(t.one.lexicon,e.normal)?!1:!!(xx.test(n)||Cx.test(n)||Zg.test(n)||Ax.test(n))},Or="3-acronym",Yg=(e,t)=>{_n([e],"*",t.one.tagSet,Or),Q(e,[Pe,h],Or)},Px=function(e,t,n){let r=e[t];return x(r,Pt,Pe)||r.frozen?null:jx(r,n)?(Yg(r,n),nh.has(r.normal)&&Q(r,Z,Or),eh.test(r.text)&&Q(r,S,Or),!0):!th.has(r.text)&&Zg.test(r.text)?(Yg(r,n),!0):r.tags.has(L)&&r.text.length<=3?(Q(r,Pe,Or),!0):r.tags.has(L)&&Xg.test(r.text)&&r.text.length<=6?(Q(r,Pe,Or),!0):null},rh=Px;var oh=(e,t)=>e&&Object.hasOwn(t,e.normal)?t[e.normal]:null,sh=(e,t)=>{if(!e)return null;let n=Object.keys(t).find(r=>e.tags.has(r));return n?t[n]:null},Sx=function(e,t,n){let{leftTags:r,leftWords:o,rightWords:s,rightTags:i}=n.two.neighbours,a=e[t];if(a.tags.size===0){let l=null;if(l||=oh(e[t-1],o),l||=oh(e[t+1],s),l||=sh(e[t-1],r),l||=sh(e[t+1],i),l)return Q(a,l,"3-[neighbour]"),Ut(e,t,n),e[t].confidence=.2,!0}return null},ih=Sx;var Ya="3-org-word",Nx=N("chronicle courier dispatch examiner gazette globe herald inquirer journal post sentinel star telegraph times tribune"),ah=function(e,t,n){return!e||x(e,Ve,Z)?!1:x(e,D,L,Pe)?!0:Xn(e,t,n)},Ex=function(e,t,n,r,o){if(!Nx.has(o)||!Xn(e[t],t,r))return!1;let s=e[t+1];if(s&&(Xn(s,t+1,r)||s.tags.has(ye)&&!s.tags.has(ze)&&!s.tags.has(_e)||o==="post"&&s.normal==="office"||o==="times"&&s.normal==="square"))return!1;let a=t;for(let l=t-1;l>=0;l-=1){if(x(e[l],Z,L)&&Xn(e[l],l,r)){a=l;continue}break}return a===t||e[a-1]?.normal!=="the"?!1:(K(e.slice(a,t+1),L,n,Ya),delete e[t].switch,!0)},Tx=function(e,t,n,r){let o=n.model.two.orgWords,s=e[t],i=s.machine||s.normal;if(Ex(e,t,n,r,i))return!0;if(o[i]===!0&&ah(e[t-1],t-1,r)){K([e[t]],L,n,Ya);for(let a=t;a>=0&&ah(e[a],a,r);a-=1)K([e[a]],L,n,Ya)}return null},lh=Tx;var ch="3-place-word",Ox=/'s$/,uh=N("athletic city community eastern federal financial great historic historical local memorial municipal national northern provincial southern state western spring pine sunset view oak maple spruce cedar willow"),zx=N("center centre way range bar bridge field pit"),dh=function(e,t,n){return!e||x(e,L,R)||Ox.test(e.normal)?!1:x(e,D,Z)?!0:Xn(e,t,n)},Dx=function(e,t,n,r){let o=n.model.two.placeWords,s=e[t],i=s.machine||s.normal;if(o[i]===!0){for(let a=t-1;a>=0;a-=1)if(!uh.has(e[a].normal)){if(dh(e[a],a,r)){K(e.slice(a,t+1),Z,n,ch);continue}break}if(zx.has(i))return!1;for(let a=t+1;a<e.length;a+=1){if(dh(e[a],a,r))return K(e.slice(t,a+1),Z,n,ch),!0;if(!(e[a].normal==="of"||uh.has(e[a].normal)))break}}return null},fh=Dx;var Lx=function(e,t,n){let r=!1,o=e[t].tags;(o.size===0||o.size===1&&(o.has(kn)||o.has(at)||o.has(Rn)||o.has(Jn)))&&(r=!0),r&&(Q(e[t],h,"3-[fallback]"),Ut(e,t,n),e[t].confidence=.1)},ph=Lx;var hh=/^[A-Z][a-z]/,_h=/[^\s-]/,qt=(e,t)=>e[t].tags.has(D)&&hh.test(e[t].text)?h:null,mh=(e,t,n)=>t===0&&!e[1]?n:null,Mx=function(e,t){return!e[t+1]&&e[t-1]&&e[t-1].tags.has(I)?h:null},Bx=function(e,t,n){return t===0&&e.length>3?n:null},Ix=N("why when where how"),Fx=N("do does did"),Wx=(e,t)=>{let n=Ix.has(e[0].normal)?1:0;if(n===0&&!e[e.length-1].post.includes("?"))return null;let r=e[n];if(!r||!Fx.has(r.normal)&&!r.tags.has(pe))return null;if(n+=1,e[n]&&x(e[n],I,R))for(n+=1;n<t&&x(e[n],w,$);n+=1);if(n>=t||!e[n]?.tags.has(h))return null;for(n+=1;n<t&&x(e[n],$,nn);n+=1);return n!==t||e.slice(t+1).some(o=>!x(o,$,j))?null:C},bh=N("a an this that each every another"),gh=e=>x(e,h,Fe)||e.switch===bt,Vx=(e,t)=>{if(e[t+1]||!e[t-1]||!gh(e[t-1]))return null;for(let n=t-1;n>=0;n-=1){let r=e[n];if(_h.test(r.post))return null;if(bh.has(r.normal))return A;if(r.normal.endsWith("'s")||r.normal==="couple"||r.tags.has("Duration")||r.switch===tt&&e[n-1]?.tags.has(h)||!gh(r)&&!x(r,w,$))return null}return null},Hx=(e,t)=>{let n=e[t-1];return!e[t+1]&&n?.tags.has(S)&&!n.tags.has(D)&&!_h.test(n.post)?S:null},Rx=(e,t)=>{let n=e[t-1],r=n?.tags.has(B)&&!n.tags.has(R);return/^(are|were)$/.test(e[t+1]?.normal)&&!r?S:null},Jx=(e,t)=>bh.has(e[t-1]?.normal)&&e[t+1]?.switch===Ke&&!e[t+2]?h:null,Gx=/^(really|truly|still|always|quite|badly|deeply|totally|rather|mostly|profoundly)$/,Ux=/^(i|he|she|we|they)$/,qx=(e,t,n)=>{let r=e[n];if(!Gx.test(e[t-1]?.normal)||!r?.tags.has(h)||r.tags.has(R)||r.normal.includes("'")||/^(me|him|us|them)$/.test(r.normal))return null;let o=e.slice(0,n).some(i=>i.tags.has(v)||i.normal==="with"),s=e[t+1];if(o||=s?.tags.has(pe)||s?.normal==="about",Ux.test(r.normal)){let i=e[n-1]?.tags.has(nn)?2:1;o=e[n-i]?.tags.has(Y)}return o?null:k},Kx={[Gn]:qt,[bt]:(e,t)=>qt(e,t)||Mx(e,t)||Jx(e,t),[Ht]:qt,[ct]:(e,t)=>{let n=t-1;for(;n>=0;n-=1){let r=e[n];if(!(r.tags.has($)||r.normal==="since"||r.normal==="still")&&!r.tags.has(nn))break}return/^(have|has|had)$/.test(e[n]?.normal)?k:qx(e,t,n)||qt(e,t)},[Un]:(e,t)=>{let n=t-1;return e[n]?.tags.has(nn)&&(n-=1),e[n]?.tags.has(Y)?w:qt(e,t)},[tt]:qt,[Te]:(e,t)=>{let n=e[t-1]?.normal,r=e[t-2],o=n==="still"&&r?.normal.endsWith("'s");return(n==="even"||n==="still")&&r?.tags.has(I)||o?G:Wx(e,t)||t>0&&qt(e,t)||mh(e,t,C)},[Ke]:(e,t)=>{let n=e[t-2]?.normal;return e[t-1]?.normal==="still"&&(n==="this"||n==="that")?A:e[t-1]?.normal==="still"&&(n==="these"||n==="those")?S:qt(e,t)||Vx(e,t)||Hx(e,t)||Rx(e,t)||mh(e,t,A)||Bx(e,t,S)},[sn]:(e,t)=>{let n=e[t-1];return n&&x(n,I,R)?G:hh.test(e[t].text)&&(t>0||e[t+1]?.tags.has(v)&&!e[t+1].tags.has(Y)&&e[t+2]?.tags.has(B))?O:null},[qn]:(e,t)=>t!==0?qt(e,t):null,[Kn]:(e,t)=>t===0&&e.length>1?O:qt(e,t)?O:null},Za=Kx;var wh=/^(under|over|mis|re|un|dis|semi)-?/,yh=(e,t)=>{if(!e||!t)return null;let n=e.normal||e.implicit,r=null;return Object.hasOwn(t,n)&&(r=t[n]),r},vh=(e,t={},n)=>{if(!e||!t)return null;let r,o=-1;for(let s of e.tags)if(t[s]){let i=n[s]?n[s].parents.length:0;i>o&&(r=s,o=i)}return r=t[r],r},Qx=function(e,t,n,r){if(!n)return null;let o=t-1,s=e[o];s&&s.text==="also"&&(o=Math.max(0,t-2)),s?.normal==="each"&&/^(we|they)$/.test(e[t-2]?.normal)&&(o=t-2);let i=r.one.tagSet,a=yh(e[t+1],n.afterWords);return a||=yh(e[o],n.beforeWords),a||=vh(e[o],n.beforeTags,i),a||=vh(e[t+1],n.afterTags,i),a},Yx=function(e,t,n){let r=e[t];if(!r.switch)return;let o=n.model,{switches:s,clues:i}=o.two,a=r.normal||r.implicit||"";wh.test(a)&&!s[a]&&(a=a.replace(wh,""));let l=r.switch;if(x(r,Pe,je,Vt))return;let c=Qx(e,t,i[l],o);Za[l]&&(c=Za[l](e,t)||c),l===Ht&&c===G&&(c=we),l===sn&&c===G&&Er(a)&&(c=S),a==="drew"&&(c===v||c===C||c===A)&&(c=k),c&&(K([r],c,n,`3-[switch] (${l})`),Ut(e,t,o))},$h=Yx;var Zx=N("there this it him her us"),Xx=N("hard high fast slow"),eA=N("so such rather enough"),Xa="3-[imperative]",tA=function(e,t){let n=e[0],r=e[1];if(e.length===2&&n.tags.has(C)&&!n.tags.has(kn)&&!eA.has(r.normal)&&(x(r,w,$)||Xx.has(r.normal))){K([n],ce,t,Xa);return}let o=n.normal==="go"&&r?.normal==="to"&&e.length>=3,s=n.normal==="keep"&&r?.normal==="it"&&e[2]?.tags.has(w);if(o||s){K([n],ce,t,Xa);return}let i=t.model.one._multiCache||{};if((n.switch===Te||n.tags.has(C))&&e.length>=2){if(e.length<4&&!Zx.has(e[1].normal)||!n.tags.has(je)&&Object.hasOwn(i,n.normal))return;x(e[1],h,I)&&(!e.slice(1,3).some(c=>c.tags.has(v))||n.tags.has("#PhrV"))&&K([n],ce,t,Xa)}},kh=tA;var el="3-[first-word]",xh={beforeAdj:N("well so okay now"),withComma:N("shoot say like")},nA=function(e,t){let n=e[0].normal;xh.beforeAdj.has(n)&&(e[1]&&!e[1].tags.has(w)&&K([e[0]],ve,t,el),e.length===1&&K([e[0]],ve,t,el)),xh.withComma.has(n)&&/,/.test(e[0].post)&&K([e[0]],ve,t,el)},Ah=nA;var tl="3-[ambig-date]",rA=N("this next last"),oA=N("this that next last"),sA=N("up down back toward"),Ye=(e,...t)=>!!e&&x(e,...t),Ch=e=>Ye(e,W,J),jh=(e,t)=>Ye(e,C)||e?.normal==="have"||e?.normal==="not"||t&&Ye(e,B),nl=(e,t,n)=>jh(e[t+1],n)||Ye(e[t+1],$)&&jh(e[t+2],n),Ph=(e,t,n)=>!Tr.test(t.text)&&(Ye(e,B,S)||n&&Ye(e,I)),iA=function(e,t,n){let r=e[t],o=r.normal==="may";if(!o&&r.normal!=="march")return;let s=e[t-1],i=e[t+1],a=[],l=!1;if(s&&rA.has(s.normal)&&((o?nl(e,t):Ye(i,C))||(l=!0,a.push(s))),!Ph(s,r)){let u=i;i?.normal==="the"&&(u=e[t+2]),Ye(u,z)&&(l=!0,a.push(i,u))}if(s?.normal==="of"&&Ye(e[t-2],z)&&(l=!0,a.push(e[t-2],s)),Ye(s,qe)&&!(o&&nl(e,t))&&(l=!0,a.push(s)),!Ph(s,r,!0)){let u=i;i&&!Ye(i,j)&&(Ch(i)||oA.has(i.normal))&&(u=e[t+2]),l||=Ye(u,j)}let c=s;s&&!Ye(s,j)&&Ch(s)&&(c=e[t-2]),Ye(c,j)&&!(o&&nl(e,t,!0))&&(l=!0),l?(K(a,j,n,tl),K([r],_t,n,tl)):!o&&!Ye(r,j)&&i&&sA.has(i.normal)&&K([r],C,n,tl)},Sh=iA;var aA=function(e){if(e.filter(n=>!n.tags.has(D)).length<=3)return!1;let t=/^[a-z]/;return e.every(n=>!t.test(n.text))},lA=function(e,t,n){e.forEach(r=>{jg(r,0,t,n)})},cA=function(e,t,n,r){for(let o=0;o<e.length;o+=1)e[o].frozen||(Ng(e,o,t),Og(e,o),r||zg(e,o,t),Dg(e,o,t),Mg(e,o,t,n),Bg(e,o,t),Hg(e,o,t))},uA=function(e,t,n,r){for(let o=0;o<e.length;o+=1){Qg(e,o,t);let s=rh(e,o,t);Ut(e,o,t),s||=ih(e,o,t),s||=ph(e,o,t),qg(e,o,n)}for(let o=0;o<e.length;o+=1)e[o].frozen||(lh(e,o,n,r),fh(e,o,n,r),$h(e,o,n),Rg(e,o,t,n),Pg(e,o,t,n),Sh(e,o,n));kh(e,n),Ah(e,n)},dA=function(e){let{methods:t,model:n,world:r}=e,o=e.docs;lA(o,n,r);let s=t.two.quickSplit(o);for(let i=0;i<s.length;i+=1){let a=s[i],l=aA(a);cA(a,n,r,l),uA(a,n,r,l)}return s},Nh=dA;var rl=(e,t,n)=>t.methods.two.transform.verb.toInfinitive(e,t.model,n),Eh={Possessive:e=>e.replace(/'s$/,""),Plural:(e,t)=>t.methods.two.transform.noun.toSingular(e,t.model),Copula:()=>"is",PastTense:(e,t)=>rl(e,t,k),Gerund:(e,t)=>rl(e,t,T),PresentTense:(e,t,n)=>n.tags.has(C)?e:rl(e,t,A),Comparative:(e,t)=>t.methods.two.transform.adjective.fromComparative(e,t.model),Superlative:(e,t)=>t.methods.two.transform.adjective.fromSuperlative(e,t.model),Adverb:(e,t)=>t.methods.two.transform.adjective.fromAdverb(e)},fA=function(e){let t=e.world,n=Object.keys(Eh);U(e.docs,r=>{let o=n.find(s=>r.tags.has(s));if(o){let s=r.machine||r.normal||r.text,i=Eh[o](s,t,r);r.normal!==i&&(r.root=i)}})},Th=fA;var Ys="NNP",Oh="VB",zh="MD",Dh={[$]:"RB",[We]:"JJR",[Ge]:"JJS",[w]:"JJ",[pe]:zh,[he]:zh,[T]:"VBG",[k]:"VBD",[ht]:"VBN",[A]:"VBZ",[C]:Oh,Particle:"RP",[v]:Oh,[B]:"PRP",[ye]:"CD",[W]:"CC",[I]:"DT",[J]:"IN",[jt]:"WP",[ve]:"UH",[R]:"POS",[D]:Ys,[O]:Ys,[Z]:Ys,[L]:Ys,[G]:"NN",[S]:"NNS",[h]:"NN",There:"EX"},pA=function(e){if(/^[*/+=<>|~^×÷±≠≤≥]+$/.test(e.text))return"SYM";if(e.text==="$")return"$";if(e.text==="\xA3"||e.text==="#")return"#";if(e.tags.has(D)&&e.tags.has(S))return"NNPS";if(e.tags.has(R)&&e.tags.has(B))return"PRP$";if(e.normal==="there")return"EX";if(e.normal==="to")return"TO";let t=e.tagRank||[];for(let n=0;n<t.length;n+=1)if(Object.hasOwn(Dh,t[n]))return Dh[t[n]];return null},mA=function(e){e.compute("tagRank"),U(e.docs,t=>{t.penn=pA(t)})},Lh=mA;var ol="NOUN",Mh="ADJ",sl="ADV",Ih="PRON",il="DET",er="NUM",Zs="X",Bh={[h]:ol,[v]:"VERB",[w]:Mh,[$]:sl,[B]:Ih,[I]:il,[J]:"ADP",[ye]:er,[z]:er,[W]:"CONJ",Particle:"PRT",[ze]:Mh,[nn]:sl,Percent:er,NumberRange:er,[lt]:er,[_e]:er,[j]:ol,[Pe]:ol,[ve]:Zs,There:il},al={},Xs=(e,t)=>e.split(" ").forEach(n=>al[n]=t);Xs("when where why how",sl);Xs("who what whom whose my your his her its our their mine yours hers ours theirs",Ih);Xs("which",il);Xs("to","PRT");var gA=[at,"Url",$n,on,St],hA=e=>{let t=e.implicit||e.normal;if(/^[\p{Sc}#]$/u.test(e.text)||/^(?:[.?!,:;…#]+|[-=]>|<-|[-–—])$/.test(e.text))return".";if(/^[*/+=<>|~^×÷±≠≤≥]+$/.test(e.text)||gA.some(r=>e.tags.has(r)))return Zs;if(e.tags.has(Fe)&&!e.tags.has(h))return er;if(!e.tags.has(D)&&!e.tags.has(Pe)&&Object.hasOwn(al,t))return al[t];let n=e.tagRank||[];for(let r=0;r<n.length;r+=1)if(Object.hasOwn(Bh,n[r]))return Bh[n[r]];return Zs},_A=e=>{e.compute("tagRank"),U(e.docs,t=>{t.universal=hA(t)})},Fh=_A;var Wh={preTagger:Nh,root:Th,penn:Lh,universal:Fh};var Vh={compute:Wh,methods:Co,model:Cg,tags:Bs,hooks:["preTagger"]};var Hh=/[,)"'”’;:\-–—.…!?]/,bA=function(e,t){for(let n=0;n<e.length-1;n++){let r=e[n];if(Hh.test(r.post))return}e[0].implicit=e[0].normal,e[0].text+=t,e[0].normal+=t,e.slice(1).forEach(n=>{n.implicit=n.normal,n.text="",n.normal=""});for(let n=0;n<e.length-1;n++)e[n].post=e[n].post.replace(/ /,"")},wA=function(e,t,n){e.docs.forEach(r=>{(n||!Hh.test(r[r.length-1].post))&&bA(r,t)})},yA=[["(we|they|you) are","'re"],["(he|she|they|it|we|you) will","'ll"],["(he|she|they|it|we) is","'s"],["#Pers is","'s"],["#Pers would","'d"],["(is|was|were|had|would|should|could|do|does|did|have|has) not","n't",!0],["can not","'t",!0],["(i|we|they) have","'ve"],["(would|should|could) have","'ve",!0],["i am","'m"]],vA=function(){let e=this.not("@hasContraction");return yA.forEach(([t,n,r])=>{let o=e.match(t);n==="n't"&&(o=o.ifNo("@hasContraction")),wA(o,n,r)}),this},Rh=vA;var $A=/^['’]?\p{Lu}[\p{Ll}'’]/u,kA=function(e=""){return e=e.replace(/^ *[a-z\u00C0-\u00FF]/,t=>t.toUpperCase()),e},xA=function(e){class t extends e{expand(){return this.docs.forEach(r=>{let o=$A.test(r[0].text);r.forEach((s,i)=>{s.text=s.implicit||s.text,delete s.implicit,i<r.length-1&&s.post===""&&(s.post+=" "),s.dirty=!0}),o&&(r[0].text=kA(r[0].text))}),this.compute("normal"),this}}t.prototype.viewType="Contraction",e.prototype.contractions=function(n){let o=this.match("@hasContraction").getNth(n);return new t(o.document,o.pointer)},e.prototype.contract=Rh},Jh=xA;var AA=function(e,t,n){let[r,o]=t;!n||n.length===0||(n=n.map((s,i)=>(s.implicit=s.text,s.machine=s.text,s.pre="",s.post="",s.text="",s.normal="",s.index=[r,o+i],s)),n[0]&&(n[0].pre=e[r][o].pre,n[n.length-1].post=e[r][o].post,n[0].text=e[r][o].text,n[0].normal=e[r][o].normal),e[r].splice(o,1,...n))},Gh=AA;var{isUpperCase:ll}=Ct,So=e=>Ct.hasComma(e)||Ct.hasSemicolon(e)||Ct.hasColon(e),Uh=e=>Ct.isTitleCase(e)||ll(e),tr=/'/;var CA=N("been become got gotten gone come had left fallen arrived lived worked moved looked talked happened stayed appeared improved increased failed escaped expanded developed turned reacted responded listened agreed returned"),jA=N("what how when if too"),PA=N("too also enough outside inside here there"),SA=N("called supposed meant located allowed headed married"),NA=N("said believed thought reported rumored estimated claimed"),EA=N("for by to from with as at in into around"),TA=(e,t)=>{for(let n=t+1;n<e.length;n+=1){let r=e[n];if((r.normal==="kind"||r.normal==="sort")&&e[n+1]&&e[n+1].normal==="of"){n+=1;continue}if(CA.has(r.normal))return"has";if(jA.has(r.normal)||r.tags.has(T)||r.tags.has(I)||r.tags.has(w))return"is";let o=e[n+1],s=e[n+2];if(NA.has(r.normal))return e[t].normal==="it's"||o&&o.normal==="to"&&s&&s.tags.has(v)?"is":"has";if(SA.has(r.normal)&&!(o&&(o.tags.has(B)||r.normal!=="called"&&o.tags.has(I)))||r.switch===ct&&(!o||So(r)||o.tags.has(W)||PA.has(o.normal)||x(o,J,$)||o.tags.has(w)&&!(s&&s.tags.has(h))))return"is";if(r.tags.has(k))return o&&EA.has(o.normal)&&!(o.normal==="to"&&s&&s.tags.has(v))?"is":"has";if(x(r,h,J,W))return"is"}return"is"},OA=function(e,t){let n=e[t].normal.split(tr)[0];if(n==="let")return[n,"us"];let r=e[t+1];if(r&&r.normal==="gotta"&&r.implicit==="have"){let o=e[t+2];return o.text=r.text,o.normal=r.normal,o.pre=r.pre,e.splice(t+1,1),[n,"has"]}return TA(e,t)==="has"?[n,"has"]:[n,"is"]},qh=OA;var zA=N("better done before it had"),DA=N("have be"),LA=(e,t)=>{for(let n=t+1;n<e.length;n+=1){let r=e[n];if(zA.has(r.normal))return"had";if(DA.has(r.normal))return"would";if(r.tags.has(k)||r.switch===ct)return"had";if(x(r,A,C))return"would";if(r.tags.has(I)&&!(e[n+1]&&x(e[n+1],A,C)))return"had";if(r.tags.has(w))return"would"}return!1},MA=function(e,t){let n=e[t].normal.split(tr)[0];return n==="how"||n==="what"?[n,"did"]:LA(e,t)==="had"?[n,"had"]:[n,"would"]},Kh=MA;var BA=function(e,t){for(let n=t-1;n>=0;n-=1)if(x(e[n],h,B,S,G))return e[n];return null},IA=function(e,t){let n=e[t].normal;if(n==="ain't"||n==="aint"){let o=BA(e,t),s=o?o.normal:"",i=s==="we"||s==="they"||s==="you"||o!==null&&o.tags.has(S);return e[t+1]&&e[t+1].normal==="never"?o&&!i&&s!=="i"?["has"]:["have"]:s==="i"?["am","not"]:i?["are","not"]:["is","not"]}return[n.replace(/n't/,""),"not"]},Qh=IA;var Zh=N("dinner lunch breakfast supper work school college home here there"),FA=N("too also enough about"),WA=N("is are did were could should must had have"),VA=N("is are was were am"),Yh=N("made had done did took taken gave given saw seen went came said"),HA=N("said thought knew heard felt hoped guessed realized figured decided meant"),No=e=>!!e&&!Zh.has(e.normal)&&!ll(e)&&e.tags.has(G)&&!x(e,D,B,Ue,j),Eo=(e,t)=>{for(let n=t;n<e.length;n+=1){let r=e[n];if(x(r,pe,Y,k,A)||n===t&&r.normal==="of")return!0;if(x(r,W,B)||So(r))return!1}return!1},RA=(e,t)=>{let n=e[t],r=x(n,O,we),o=e[t+1];if(n.normal==="it's"){if(o&&o.normal==="own")return!0;let c=!!o&&(No(o)||o.tags.has(C))&&!x(o,T,Y),u=e[t+2],f=u&&(u.tags.has(B)||u.normal==="to"||u.tags.has(v)&&!x(u,Y,pe));if(!c||f)return!1;let d=e[t-1];return d&&(d.tags.has(J)||d.tags.has(k)&&!HA.has(d.normal))?!0:t===0&&!!u&&x(u,Y,pe)}if(Us.has(n.machine||n.normal))return!1;if(n.tags.has(R))return!0;if(n.tags.has(jt)||n.normal==="he's"||n.normal==="she's")return!1;if(!o||t>0&&t<3&&e[0].tags.has(Y))return!0;if(qs.has(o.normal))return!1;if(o.tags.has(I)&&Uh(o))return!0;let s=c=>n.tags.has(D)&&c?.tags.has(D)===!0&&!So(c),i=t-1;s(e[i])&&(i-=1),s(e[i])&&(i-=1);let a=e[i];if(a&&e[i-1]&&(a.tags.has(I)||a.tags.has(R)&&a.tags.has(B))&&(i-=1),e[i]&&Ks.has(e[i].normal))return!0;if(o.switch===tt){let c=e[t+2];return c?!!(x(c,Y,pe,k)||No(c)&&Eo(e,t+3)):x(n,we,D)}if(o.tags.has(v)){if(VA.has(o.normal)||o.tags.has(C))return!0;if(o.tags.has(T))return No(e[t+2])&&Eo(e,t+3);if(o.tags.has(A))return!0;let c=e[t+2],u=e[t+3];if(c&&o.tags.has(k)&&!Yh.has(o.normal)){let f=c.tags.has(h)&&!x(c,D,B,j),d=t===0&&c.tags.has(S)&&!e.some((E,q)=>q!==1&&E.tags.has(v)),b=c.tags.has(Ue)&&!(u&&u.tags.has(h)),y=Eo(e,t+3)||!r&&!b;if(f&&!Zh.has(c.normal)&&!d&&y||u&&c.tags.has(w)&&u.tags.has(h)&&!u.tags.has(B))return!0}return!1}if(o.switch===bt){let c=e[t+2];if(!c)return!1;if(WA.has(c.normal))return!0;if(FA.has(c.normal))return!1}if(o.tags.has(h)){let c=o.machine||o.normal;if(c==="here"||c==="there"||c==="everywhere")return!1;let u=x(o,G,S);return!(o.tags.has(R)&&!u||(n.tags.has(we)||n.machine==="name")&&o.tags.has(O)&&o.tags.has(D)&&!e[t+2])}let l=o.tags.has($);if(o.tags.has(w)||l){let c=e[t+2];if(o.normal==="busy"&&c&&(c.tags.has(T)||c.switch===tt))return!1;let u=y=>{let E=e[y],q=e[y+1];if(x(E,w,ze))return!0;if(!q)return!1;if(["and","or","&"].includes(E.normal))return q.tags.has(w);if(E.tags.has(T))return q.tags.has(h)&&Eo(e,y+2);let ge=E.tags.has(k)&&!Yh.has(E.normal);return l&&ge&&No(q)&&(!r||Eo(e,y+2))},f=t+2;for(;f<t+4&&e[f]&&u(f);)f+=1;let d=e[f];if(!d)return!1;if(l&&f===t+2&&o.normal!=="only"){let y=e[f+1];return No(d)&&!!y&&x(y,pe,Y,k)}if(o.normal==="only"&&d.normal==="human")return!1;let b=x(d,pe,k,Y)||d.normal==="have";if(!l&&f===t+2&&b&&!d.implicit)return!0;if(d.tags.has(h)&&!d.tags.has(B)&&d.normal!=="here"&&d.normal!=="there"){let y=o.normal;return!(y==="above"||y==="below"||y==="behind")}return d.switch===Te}return!1},Xh=RA;var JA=e=>e&&x(e,I,B,R),GA=function(e,t){if(e[t].normal!=="wanna")return!1;let n=e[t+1],r=e[t+2];return!n||n.implicit!=="to"||!r||x(r,v,$)||JA(e[t+3])?!1:(e[t].post=n.post,e.splice(t+1,1),!0)},e_=GA;var UA=function(e,t){let n=e[t];if(n.normal!=="there's"||n.implicit!=="there")return!1;let r=e[t+1],o=e[t+2];return!r||r.implicit!=="is"||!o||!o.tags.has(S)?!1:(r.implicit="are",r.machine="are",!0)},t_=UA;var r_="2-contraction",qA=1e3,o_=function(e){e.forEach((t,n)=>{t.index&&(t.index[1]=n)})},KA=function(e,t,n,r){let o=t.update();o.document=[e];let s=n+r;n>0&&(n-=1),e[s]&&(s+=1),o.ptrs=[[0,n,s]],o.compute(["freeze","lexicon","preTagger","unfreeze"]),o_(e)},n_={d:Kh,t:Qh,s:(e,t,n)=>Qs(e[t])?null:Xh(e,t)?(In(e[t]),e[t].tags.has(_e)?(e[t].tags.add(R),null):K([e[t]],R,n,r_)):qh(e,t)},QA=function(e,t,n){In(n,e);let r=t.fromText(e.join(" "));return r.compute("id"),r.docs[0]},YA=e=>{let{world:t,document:n}=e;n.forEach((r,o)=>{if(!(r.length>qA))for(let s=r.length-1;s>=0;s-=1){if(e_(r,s)){In(r[s],["want"]),o_(r);continue}if(t_(r,s)){In(r[s],["there","are"]);continue}if(r[s].implicit)continue;let i=null;tr.test(r[s].normal)?i=r[s].normal.split(tr)[1]:r[s].normal==="aint"&&(i="t");let a=null;if(Object.hasOwn(n_,i)&&(a=n_[i](r,s,t)),a){let l=r[s].tags.has(_e);a=QA(a,e,r[s]),Gh(n,[o,s],a),KA(n[o],e,s,a.length),l&&K([n[o][s]],_e,t,r_);continue}}})},s_={contractionTwo:YA};var i_={compute:s_,api:Jh,hooks:["contractionTwo"]};var a_=(e,t=!1)=>{if(Array.isArray(e))return e.map(r=>a_(r,t));if(typeof e!="string")return e;let n=t?/#?[a-z][a-z0-9]*/gi:/#[a-z][a-z0-9]*/gi;return e.replace(n,r=>{let o=r.startsWith("#")?"#":"",s=r.slice(o.length);return o+(Object.hasOwn(ie,s)?ie[s]:s)})},nr=a_;var ZA={n:"notIf",u:"unTag",s:"safe"},XA=e=>e.map(([t,n,r,o={}])=>{r&&typeof r=="object"&&(o=r,r=null);let s={match:nr(t)};return n!=null&&(s.tag=nr(n,!0)),typeof r=="number"?s.group=r:/\[/.test(t)&&(s.group=0),Object.keys(o).forEach(i=>{s[ZA[i]||i]=nr(o[i],i==="u")}),s.reason=s.match,s}),ei=XA;var eC="(#NN && !#Poss && !@hasComma)",tC="(#Det|#Poss)? #Adv+? #Adj+?",Nt=`${tC} ${eC}`,un="#Adv+? not? (#V && !#Ger && !#Particle)";var nC="(hard|fast|late|early|high|right|deep|close|direct)",rC="(feel|sense|process|rush|side|bomb|bully|challenge|cover|crush|dump|exchange|flow|function|issue|lecture|limit|march|process)",oC="(i|we|they)",sC="(inc|ltd|llc|co|corp|corporation|company|limited)",ti="(the|this|that|each|every|last|final|next|#Ord|#Poss)",f_=["art","arts","history","science","design","industry","technology","culture"],To=`(${f_.join("|")})`,iC="(#Multiple|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)",l_="a|an|this|that|each|every|another",aC="#Inf|have|not",c_="(lieutenant|corporal|sergeant|captain|admiral|major|colonel|marshal|president|queen|king|minister|senator|governor|chancellor|mayor|judge|congressman|chairman|professor|ambassador)",cl="(#Cop|be|been|being|remain|remains|remained) #Adv+?",u_="the (poor|rich|young|old|elderly|unemployed|homeless|disabled)",d_="impersonating|practicing|considering|assuming",lC=[["let (#Det|#Poss)? #Adj+? #NN [(%Noun|Verb% && !#Plur)] (overnight|outside|inside|here)$",C],["got (#Past|#VBN)",yn],...["were","was","is","are","am"].map(e=>[`${e} (#Past|#VBN)`,yn]),["(was|were|is|are|am) being (#Past|#VBN)",yn],["(had|have|has) been (#Past|#VBN)",yn],["will be being? (#Past|#VBN)",yn],["#NN (am|is|are|was|were) #Adv? [(#Past|#VBN)] by (the|a) #NN",yn],["[(is|are|am|was|were)] off white$",Y,{u:je}],["(is|are|am|was|were) [off white]$",w],["[(all|both)] #Det #NN",h],["#Sing is #Adv? [%Adj|Past%]$",w],["[#Past] #Sing is",w],["(#NN && !#Poss)? [#Past] #Plur are",w,{n:"(#NN && !#Poss) #Past"}],["#Cop [fucked up?]",w],["#Cop #Adj? [(out|in|through)]$",w],["^[(#Adj && !near && !inside && !outside && !opposite)] (the|your) #NN",C,{n:"(all|even)"}],["(#Adj && #Hyphenated) [(#Hyphenated && #Past)]$",w],["[#Hyphenated (#Hyphenated && #Past)] (#NN|#Conj)",w,{n:"#Adv"}],["[#Hyphenated (#Hyphenated && #Ger)] (#NN|#Conj)",w,{n:"#Adv"}],["[#Past (#Hyphenated && #PhrV)] (#NN|#Conj)",w],["#Cop [far too] #Adj",$],[`#V [${nC}] !#NN?`,$,0,{n:"(#Cop|be|been|being|get|got|getting|become|became|becoming|feel|feels|feeling|#Det|#Prep)"}],["[#Plur] a lot !like?",A],["found it #Adv? [isolating]$",w],["a (little|bit|wee) bit? [#Ger]",w],["#Ger [#Ger] #NN",w,0,{n:`(${d_}|enjoying|avoiding|stopping|starting|finishing)`}],["(looked|look|looks) #Adv? [%Adj|Gerund%]",w,{n:`(${d_})`}],["%Noun|Gerund% %Adj|Gerund%","Ger #Adj"],["(his|its) [%Adj|Noun%] !#NN?",h,{n:"#Hyphenated"}],["#Cop #Adv? [(all && !#Adv)]",h],["(have|had) [#Adj] #Prep .",h],["#Ger (giant|capital|center|zone|application)",h],["#Prep (a|an) [#Adj]$",h],["[brand #Ger?] new",$],["(must && #Hyphenated) .",w],["#Det [#Adj]$",h,{n:"(this|that|#Comp|#Sup)"}],["(#NN && #Hyphenated) (#Adj && #Hyphenated)",w,{n:"(this|that|#Comp|#Sup)"}],["[(%Adj|Noun% && !#Tz && !#Val)] #NN",w,{n:"(#Pron|#Prop)"}],["[way] #Adv #Adj",$],["[way] (too|more|less|so) #Adv",$],["#V  [like]",$,{n:"(#Mod|#PhrV|do|does|did)"}],["(#V && @hasComma) [like]",$,{n:"(#Mod|#PhrV)"}],["even left","#Adv #V"],["#Pres [(hard|quick|bright|slow|fast|backwards|forwards)]",$,0,{n:"(#Cop|feel|feels|look|looks|seem|seems|appear|appears|sound|sounds|smell|smells|taste|tastes|become|becomes|grow|grows|get|gets|stay|stays|remain|remains)"}],["a [(little|bit|wee) bit?] #Adj",$],["(become|fall|grow) #Adv? [#Past]",w],["(a|an) #Adv [#VBN] #NN",w],["(do|does|did) #Adv? [(better|worse)]",$],["#Ger #Adv? [close]",$,{n:"(getting|becoming|feeling)"}],["(#Pres|#Past) [back]",$,{n:"(#PhrV|#Cop)"}],["#Det [well] !#Past?",h,{n:"well made"}],["(#Pres && !#Cop) [well]",$],["[sun] the #Ord",rn],["#Date (on|this|next|last|during)? [sun]",rn],[`(as|than) [may] #Adv? (${aC})`,pe],["#Val of #Month",j],["#Month #Val to #Val",j],["#Month the #Val",j],["(#WeekDay|#Month) #Val",j],["#Val (#WeekDay|#Month)",j],["#Month #Ord #Card",j],["(#Place|#Dem) (standard|daylight|central|mountain)? time",et],["due to [#V]",h],["#Poss #Ord [#Past]",h],["(the|this|those|these) #Adj [%Noun|Verb%]",h,{n:"#Cop"}],["(the|this|those|these) #Adv #Adj [#V]",h],["the [#V] #Prep .",h],["#Det #NN of [#V]",h,{n:"#Ger"}],["#Past #Prep [#Pres]",h,{n:"#Ger"}],["(#Sing && #Hyphenated && !must) (#Pres && #Hyphenated)",h],["is no [#V]",h],["(the|those|these|a|an) #Adj? [(#Pres && !#Ger && !#Cop && !seem && !appear && !include) #Particle?]",h,0,{n:u_}],["#NN #Actor",we,{n:"(#Pers|#Pron)"}],["#Ger #Actor",we],["co #Sing",we],["[#NN+] #Actor",we,{n:"(#Hon|#Pron|#Poss)"}],["(urban|cardiac|cardiovascular|respiratory|medical|clinical|visual|graphic|creative|dental|exotic|fine|certified|registered|technical|virtual|professional|amateur|junior|senior|special|pharmaceutical|theoretical)+ #NN? #Actor",we],["(#NN && !#Pron) (coach|chef|king|engineer|fellow|personality|boy|girl|man|woman|master)",we],["chief . officer",we],["chief of #NN+",we],["senior? vice? president of #NN+",we],["#V (a|an) [#Val]$",G],["#First #Acronym? (#Poss && #Last)",R],["#Org+ #Poss",R],["#Place+ #Poss",R],["#Poss #Pres #Particle?",h,{n:"(#Ger|#Cop|her)"}],["(my|our|their|her|his|its) [(#Plur && #Actor)] #NN",R],["#Val of a [second]",G,{u:z}],[`#Det #NN [${rC}] !(#Prep|to|#Adv)?`,h],["[#Pres] (of|by|for) (a|an|the) #NN #Cop",S],["#Inf and [%Noun|Verb%]",C],["#NN and [#V] and #NN",h],["the #Card [%Adj|Noun%]",h],["#Cop the [%Adj|Noun%] #NN",w],["#Past #Poss [#V]",h,{n:"(saw|made)"}],["#Val [%Plural|Verb%]",S,{n:"(one|1|a|an)"}],["#Val (#Dur && #Sing) [%Noun|Verb%]",h],["had [%Noun|Verb%]",h,{n:"(#Ger|come|become)"}],["(%Adj|Noun% && !#Tz) %Noun|Verb%","#Adj #NN",{n:"#Prop #NN"}],[`(${l_})? #Adv+? #Adj+ #NN [%Plural|Verb%]$`,S,{n:`(#Pron|${l_})`}],["#Poss #NN [(colors|colours)]$",S],["(this|that|the|a|an) [#Ger #Inf]",G],["(that|the) [#Ger #Pres]",S,{ifNo:"#Cop"}],["#Adj [#Ger]",h,{n:"(still|even|just)"}],["[#Ger] #Adv? not? #Cop","Activity"],["#Cop [(#Ger|#Activity)] #Cop",T],["#Sing for [%Noun|Gerund%]",T],["#Comp (for|at) [%Noun|Gerund%]",T],["(#Past|#Pres) for [%Noun|Gerund%]",T],["#Pres the [#Ger]",h],["#Det only [%Noun|Gerund%]",h],...["click","clicks"].map(e=>[`(#Pron|#Sing|#Plur) [${e} (submit|save|cancel)]$`,"Pres NN"]),...["runs","walks","barks","sleeps"].map(e=>[`^(#Det|#Poss) #Adj+? #Sing #Adv+? [${e}] #Adv+?$`,A]),["#Inf (this|that|the) [#Inf]",h],["#Ger #Det [#Inf]",h],["#Det (only|further|just|more|backward) [#Inf]",h],["(the|this|a|an) [#Inf] #Adv? #V",h],["#Det #Adj #Adj? [#Inf]",h,{n:u_}],["#Det #Dem [#Pres]",h],["#Adj #NN+ [#Inf] #Cop",h],["at some [#Inf]",h],["(go|goes|went) [to (sleep|work)]","Prep NN"],...["a","an"].map(e=>[`${e} #Adj? #NN [#Inf] (#Prep|#NN)`,h,{n:"from"}]),["(a|an) #NN [#Inf]$",h],["#Ger #Adj? for [#Inf]",h],["#Plur on [#Inf]",h],["number of [#Pres]",h],["(try|use|attempt|build|make) [%Noun|Verb% #Particle?]",h,{n:"(#Cop|#NN|sure|fun|up)"}],["^[#Inf] (is|was)",h],["[cause] #Pron #V",W],["this [#Plur]",A,{n:"(#Prep|#Date)"}],["#NN [that %Plural|Verb%]","Conj Pres",{n:"(#Prep|#Pron|way)"}],...["let","make","made"].map(e=>[`${e} (him|her|it|#Pers|#Place|#Org)+ [#Sing] (a|an|the|it)`,C]),["#V (all|every|each|most|some|no) [#Pres]",h,{n:"#Mod"}],["(had|have|was|were) #Adj [#Pres]",h,{n:"better"}],["#Val #Adj [#Pres]",h,{n:"#Cop"}],["#Past #Adj+ [#Pres]",h,{n:"(#Cop|better)"}],["(many|few|several|couple) [#Pres]",h,{n:"#Cop"}],["#Det #Adv #Adj [%Noun|Verb%]",h,{n:"#Cop"}],["from #NN to [%Noun|Verb%]",h],["(for|with|of) #NN (and|or|not) [%Noun|Verb%]",h,{n:"#Pron"}],["#Adj #Adj [#Pres]",h,{n:"#Cop"}],["#Ger #Adv? #Comp [#Pres]",h,{n:"#Cop"}],["to #Pres #NN [#Pres] #Prep",h],["#Ger like #Adj? [#Pres]",S],["some #Adj [#Pres]",h],["for some [#Pres]",h],["(same|some|the|that|a) kind of [#Pres]",h],["(same|some|the|that|a) type of [#Pres]",h],["#Ger #Adj #Prep [#Pres]",h],["(get|got|have) #Comp [#Pres]",h],["#PhrV #Particle #Prep [#Pres]",h],["there (are|were) #Adj? [#Pres]",S],["#Val [#Pres] of",S,{n:"(one|1|#Cop|#Inf)"}],["[#Pres] (are|were) #Adj",S],["^[(hope|guess|thought|think)] #Pron #V",C],["#Poss #Adj [#V]",h,{n:"#Cop"}],["[(tastes|smells)] #Adv? #Adj",A],["#Cop (#Ger && !being) [(#Pres && !#Ger && !#Cop)] !by?",h,{n:"going"}],["#Det #Adj? [(shed|thought|rose|bid|saw|spelt)]",h],["how to [%Noun|Verb%]",C],["(ready|available|difficult|hard|easy|made|attempt|try) to [%Noun|Verb%]",C],["(bring|went|go|drive|run|bike) [to (market|work|court|school|bed|church|prison)]","Prep NN"],["#Mod #NN [%Noun|Verb%]",C],["#Cop just [#Inf]",h],["^%Noun|Verb% %Plural|Verb%","Imp #Plur"],["#Adj #Plur and [%Plural|Verb%]","#Plur"],["#Det #Year [#V]",h],["#Det [(#PhrV && !#Past) #Particle]",h],["#Det [(%Adj|Noun% && !#Val)] #NN",w,{n:"(#Pron|#Poss|#Prop)"}],["^[%Noun|Verb%] or #Inf",C],["to #Inf [#Pres]",h,{n:"(#Ger|#Cop|help)"}],["[(#NN && !#Pron)] me",v],["%Plural|Verb% %Plural|Verb%","#Pres #Plur"],["i [#NN] the #NN",C],["(did|does|will) the #NN [%Noun|Verb%]",C],["#Val #NN of [%Noun|Verb%]",h],...["stops","looks","rings"].map(e=>[`(when|whenever|before|after|until|since|as|while|than) (#Det|#Poss) #Adj+? #NN [(%Plural|Verb% && ${e})]$`,A,0]),["(sun|moon|river|water|tide|temperature|prices|he|she|we|they|i) [rose] #Adv+?$",k],["#Money and #Money #Currency?",zs],["#Val #Currency [and] #Val (cents|ore|centavos|sens)",zs],["#Val (mark|rand|won|rub|ore)","#Money #Currency"],["a pound","#Money #Unit"],["#Val (pound|pounds)","#Money #Unit"],["[(a|one) (half|quarter)] of? (a|an|the)",ke,{u:j}],[`${ti}? [(a|one)? (half|quarter)] of #Pron`,ke,{n:`${ti} (half|quarter)`,u:j}],[`${ti}? #Adj? [(half|quarter)] of? (a|an|the)`,ke,0,{n:`${ti} #Adj? (half|quarter)`,u:j}],["#Card and a half",ke],["[#Card and (a|one) (half|quarter)] (of|past|to)?",ke,{n:"(half|quarter) (of|past|to)"}],["#Card [and] #Val (halves|quarters|thirds|fourths|fifths|sixths|sevenths|eighths|ninths|tenths)",ke],["[(a|one) (half|quarter)] #Mult",ke,{u:j}],["(a|one) (half|quarter) [of a] #Mult",ke],["#Val (halves|halfs|quarters)",ke],["[#Card+] (#Frac && /s$/)",ke],["[(#Numeric && #Ord)] of .",ke],["the? [(a|one) #Card?+ #Ord] of",ke,{n:"the one #Mult+ (#Val && !#Mult)"}],...["^",`!${iC} `].map(e=>[`${e}[(a|one) #Card+? (#Ord && !first && !second)]$`,ke,{n:"(a|one) #Mult+ (#Val && !#Mult)"}]),["(a|one) (half|quarter)$",ke],["#Card+ out? of every? #Card",ke],["(version|ver|v|build|patch|firmware|kernel|revision|rev|release) [(#Date && /\\.[0-9][0-9]?$/)]",G,0,{u:j}],...["hundred","thousand","million","billion","trillion"].map(e=>[`!once? [(a|an)] ${e}`,z]),["!once? [a] dozen",z,{hook:"dozen"}],["(1|+1) #Val #PhoneNumber",lt],["#Numeric #PhoneNumber",lt],["#Dem #Currency","Currency"],["[#Val+] #Currency",zs],["#Val+ [#Currency]",ue],["#Unit an hour",ue],["#Mult+ and #Val",z],["#Val #Unit [(per|an) (hr|hour|sec|second|min|minute)]",ue],["#Card percent","#Pct #Unit"],["#Cop [(#NN|#Pres)] #Last",Ve,{n:"#Ger"}],["(sister|pope|brother|father|aunt|uncle|grandpa|grandfather|grandma) #Prop",O,{s:!0}],["#First [#Det #NN] #Last",O],["#Prop (b|c|d|e|f|g|h|j|k|l|m|n|o|p|q|r|s|t|u|v|w|x|y|z) #Prop",O,{s:!0}],["#Acronym #Last",O,{s:!0}],["#Hon #Acronym",O],["#First [(b|d|e|f|g|h|j|l|m|n|o|p|q|s|t|v|w|x|y|z)]",[Pe,O]],["#NN van der? #NN",O,{s:!0}],["(king|queen|prince|saint|lady) of #NN",O,{s:!0}],["(prince|lady) #Place",O],["(king|queen|prince|saint) #Prop",O,{n:"#Place"}],["al (#Pers|#Prop)",O,{s:!0}],["#First de #NN",O],["#First (bin|al) #NN",O],["#First #Acronym #Prop",O],["#Hon #First? #Prop",O],["#First the #Adj",O],["#Prop (van|al|bin) #Prop",O,{s:!0}],["#Prop (de|du) la? #Prop",O,{n:"#Place"}],["#Sing #Acronym #Last","#First #Pers .",{s:!0}],["[#Prop] #Pers",O,{s:!0}],["#Pers [#Prop #Prop]",O,{n:"#Poss",s:!0}],["(#First && !#Poss) #Acronym? [(#Prop && !#Acronym)]",Oe],["#First #Acronym #NN",O,{s:!0}],["#First [(de|di|du|van|von)] #Pers",Oe],[`[${c_} ${c_}?] (#Prop && !#Place)`,Wt],["[(senior|executive|deputy)? (vice|prime|deputy) (#Actor|premier|chair|principal)] #Prop",Wt],["[(private|general|major|rear|prime|field|count)] #Hon? #Pers",[Wt,O]],["[(miss && @isTitleCase)] #Pers",[Wt,O]],["#Hon #First [#Sing]",Oe,{n:"#Poss",s:!0}],["[(his|her) (majesty|honour|worship|excellency|honorable)] #Pers",Wt],["#Hon #Actor",Wt],["[first lady] #Pers",Wt],["#Pers the? #RomNum",O],["(give|gives|gave|giving|lend|lends|lent|hand|hands|handed|buy|buys|bought)? #First [#NN]$",Oe,0,{n:"(#Poss|#Org|#Place|#Pron|there|/things?$/|someone|anyone|everyone|somebody|anybody|everybody|nobody|@isTitleCase !@isTitleCase|#Verb . !@isTitleCase)"}],["#First (#Acronym|#Hyphenated)$",". #Last",{n:"(#Poss|#Org|#Place|#Pron|!#NN)"}],["%Person|Date% #Acronym? #Prop",O],["%Person|Noun% #Acronym? #Prop",O,{s:!0}],["%Person|Noun% #Org",L],["(%Person|Verb% && #Pers) #Acronym? #Prop",O,{ifNo:"#Actor"}],["[%Person|Verb%] (#Adv|#Comp)",v],["(will && @isTitleCase) #Prop",O],["(#First && !#Poss) [#Sing] #V",Oe,{s:!0}],["^[#Sing] #Pers #V",O,{s:!0}],["#Cop [(pretty|dead|full|well|sure)] #Adj",$],["(#Mod|i|they|we|do) not? [like]",A],["(#NN && !#Poss) #Adv? [left]",k],["#NN #Adv? [(bit && #Inf)]",k],["will #Adv? not? #Adv? [be] #Ger",Y],["will #Adv? not? #Adv? [be] #Adj",Y],["(#Pron|#Plur|#Mod) #Adv+? [home] to",C],[`${cl} [subject] to`,w],[`${cl} subject [to]`,J,{u:W}],[`${cl} subject to [%Noun|Verb%]`,h],["(#Cop|be|been|being) #Adv+? home [to] #Adj+? #NN",J,{u:W}],["(were|was) being [#Pres]",k],["(had|has|have) [been (#Past && /[ew]n$/)]","Aux VBN"],["(had|has) #Adv? [been] #Adv? #Past",he],...["had","has"].map(e=>[`${e} to [#NN] (#Det|#Poss)`,C]),["(do|does|did|#Mod) (this|that|these|those) [work]",C],["(has|have|had) read","Aux VBN"],["#Plur that %Noun|Verb%",". #Prep #Inf"],["[works] for me",A],["as #Pron [please]",C],["[(co|mis|de|inter|intra|pre|re|un|counter)] (#V && !#Cop && !#PhrV)",[v,Rn],0,{n:"(#Acronym && @isUpperCase)"}],["[(out|under|over)] #Inf",[v,Rn]],["#Past and [%Adj|Past%]",k],["[(%Adj|Past% && !#Adj)] and #Past",k],["#Cop #Pron [%Adj|Past%]",w],["^[developed] (#Adj|#Prop)+? (backend|frontend|software|architecture|applications|apps|systems)",k,0,{n:"(#Pres|#Cop|#Mod)"}],["does (#Adv|not)? [%Adj|Present%]",C],["[(fine|okay|cool|ok)] by me",w],["i (#Adv|do)? not? [mean]",A],["will #Adj","Aux Inf"],["#Pron [#Adj] #Det #Adj? #NN",v],["#Adj and [(%Adj|Gerund% && #Ger)] !#Prep?",w],["(seem|seems|seemed|appear|appeared|appears|feel|feels|felt|sound|sounds|sounded) (#Adv|#Adj)? [#Past]",w],["a (bit|little|tad) [#Past #Particle?]",w],["not be [%Adj|Past% #Particle?]",w],["#Cop just [%Adj|Past% #Particle?]",w],["[%Adj|Past%] and #Adj",w],["(#Det|#Prep) #Adj? #NN or [#Past] #NN",w,{n:"(#Cop|#Pron)"}],["#Cop #Adv? #Adj and [(overworked|overwhelmed|overpaid|underpaid|overqualified|underqualified|understaffed)]$",w,0],["#Poss [#Past] #NN",w,{n:"#Cop"}],["#Cop #Pron [%Adj|Present%]",w],["#Cop [%Adj|Past%] with",w,0,{n:"(associated|worn|baked|aged|armed|bound|fried|loaded|mixed|packed|pumped|filled|sealed)"}],["#Cop #Adv? [%Adj|Present%]$",w],["being #Adv? [%Adj|Present%]",w],["(does|will) #Det #NN [%Adj|Present%]$",C],["ought (#Adv|not)+? [to] (#Adv|not)+? #V",he],["ought (#Adv|not)+? to (#Adv|not)+? [be] (#Adv|not)+? #V",he],["will (#Adv|not)+? [have] (#Adv|not)+? #V",he],["[#Cop] (#Adv|not)+? (#Ger|#Past)",he],["[(#Mod|did)+] (#Adv|not)+? #V",he],["#Mod (#Adv|not)+? [have] (#Adv|not)+? [had] (#Adv|not)+? #V",he,1],["[(do|does|did|will|have|had|has|got)] (not|#Adv)+? #V",he,{n:"#Prop"}],["[(got|had|did)] #Adv+? (#Particle && !to)",k],["[(have|do)] #Adv+? (#Particle && !to)",C],["[(has|does)] #Adv+? (#Particle && !to)",A],["[about to] #Adv? #V",[he,v]],["#Mod (#Adv|not)+? [be] (#Adv|not)+? #V",he],["[(be|being|been)] #VBN",he],["#Cop (#Adv|not)+? [(be|being|been)] #Adv+? #Past",he],["[(be|been)] (#Adv|not)+? #Ger",he],["[used to] #Pres",he],["#Cop (#Adv|not)+? [going to] #Adv+? #Pres",he],["going to (#Adv|not)+? [be] (#Adv|not)+? #Past",he],["(is|was) #Adv? [no]","Neg"],["[(been|had|became|came)] #Past",he,{n:"#PhrV"}],["[(being|having|getting)] #V",he],["[better] #Pres",pe,{n:"(#Cop|#Ger)"}],["(#V && @hasHyphen && !#Past) up",je],...["off","over","out"].map(e=>[`(#V && @hasHyphen) ${e}`,je]),["[#V (in|out|up|down|off|back)] (on|in)","PhrV Particle",{n:"#Cop"}],["(lived|went|crept|go) [on] for",je],["#V (up|down|in|on|for)$","PhrV #Particle",{n:"#PhrV"}],["#PhrV (in && #Particle) #Det","#V #Prep #Det",{u:je}],...["up","down"].map(e=>[`#V (him|her|it|us|himself|herself|itself|everything|something) [${e}]`,$]),["#PhrV [around] the #NN",J],["^do not? [#Inf #Particle?]",ce,{n:oC}],["^please do? not? [#Inf #Particle?]",ce],["^just do? not? [#Inf #Particle?]",ce],["^[#Inf] (up|down|over) #Det",ce],["^[#Inf] (your|my|the|a|an|any|each|every|some|more|with|on)",ce,{n:"like"}],["^[#Inf] (him|her|it|us|me|there)",ce],["^[#Inf] #Adj #NN$",ce],["^[#Inf] (#Adj|#Adv)? (and|or) #Inf",ce],...["go","stop","wait","hurry"].map(e=>[`^[${e}] please?$`,ce]),["^let (us|me) [#Inf]",ce],["^[(shut|close|open|start|stop|end|keep)] #Det #NN",ce],["^[#PhrV #Particle] #Det #NN",ce],["^(can|could|will|would) you (#Adv|not)+? please (#Adv|not)+? [#Inf]",ce],["^please (can|could|will|would) you (#Adv|not)+? [#Inf]",ce],["^(can|could|will|would) you (#Adv|not)+? [#Inf] .+? please$",ce],["^come #Inf",ce,{n:"on"}],["^come and #Inf","Imp . Imp"],["^(and|but)? (then|please)? [#Inf] (yourself|yourselves)",ce],["^[#Inf] what .",ce],["^[#Inf] (to|for|into|toward|here|there)",ce],["^[#Inf] #Adj? #Sing #Sing",ce],["^do not (forget|omit|neglect) to [#Inf]",ce],["^[#Inf] #Val #NN",ce],["#NN [(who|whom)]",I],["^#QW #Adv+? #Cop #Adv+? [(this|that|these|those)] #Adv+?$",B],["#V [(this|that|these|those)] #Adv+? (yesterday|today|tonight|tomorrow)?$",B],["some sort of","Det NN Prep"],["of some sort","Prep Det NN"],["^[some] #Inf #NN",B],["(put|puts|putting|place|placed|leave|left) #Pron [there]",$],["[such] (a|an|is)? #NN",I],["[there] (#Adv|#Pron)? #Cop","There"],["#Cop [there] .","There"],["#Mod #Adv? [there]","There"],...["who","which"].map(e=>[`#Det #NN+ [${e}] #V`,J]),["guess who","#Inf #QW"],["[fucking] !#V","#Ger"],["university of #Place",L],...[" !#Place","$"].map(e=>[`[(@isTitleCase && bank && !#Organization) of (#Country && !north && !south && !east && !west) #Country*]${e}`,L,{n:"@hasComma #Country"}]),...f_.map(e=>[`(museum && #Place) of #Place{0,3} [(@isTitleCase && ${e})]`,Z]),[`(museum && #Place) of #Place{0,3} ${To} [and ${To}]`,Z,{n:"and !@isTitleCase"}],["[(@isTitleCase && national)] #Place{0,2} (gallery && #Place)",Z],[`#Org [(museum && #Place) of #Place{0,3} ${To}?]`,L],[`#Org (museum && #Place) of #Place{0,3} ${To} [and ${To}]`,L,{n:"and !@isTitleCase"}],["#Prop & #Prop",D],[`#Pers & #Pers ${sC}`,L],["#Last & #Last",L],["#Org #Country",L],["#Prop #Org",L,{n:"#First"}],["#Prop (ltd|co|inc|dept|assn|bros)",L],["[government of the? #Place+]",L],["(world|global|international|national|#Dem) #Org",L],["#NN+ (public|private) school","School"],["#Place+ fc",Vt],["#Place+ #NN{0,2} (club|society|group|team|committee|commission|association|guild|crew)",L],["(west|north|south|east|western|northern|southern|eastern)+ #Place",xr],["#City [(al|ak|az|ar|ca|ct|dc|fl|ga|id|il|nv|nh|nj|ny|oh|pa|sc|tn|tx|ut|vt|pr)]",xr],["portland [(or && @isUpperCase)]",xr],["with [(turkey && !@isTitleCase)]",Ue,{u:Z}],["#Prop+ (cliff|place|range|pit|place|point|room|grounds|ruins)",Z],["#Val (#NN && !#Dur && !#Unit)+ (st|street|rd|road|crescent|cr|way|tr|terrace|avenue|ave|lane|boulevard|blvd|drive|dr|parkway|way)","Address",null,{n:"(#TxtNum && !@isTitleCase)"}],["(port|mount|mt) #Prop",Z],...["who","what","where","why","how","when"].map(e=>[`[${e}] #NN #Cop #Adv? (#V|#Adj)`,W]),["#NN [that] #V #Adj",W],["#V #Adv? [that] (#Plur && !#Prop && !%Plural|Verb%) #Sing?",W,{n:"that #Plur #Sing"}],["#NN #Cop not? [that] #Adj",$],["[to] (#NN && !#V)",J,{u:W}],["#V #Adv? #NN [(that|which)]",J],["@hasComma [which] (#Pron|#V)",J],["(me|him|her|us|them|it) [like] #NN",J],["a #NN [like] (#NN|#Det)",J],["(#Adv && !lot) [like]",v],["(#Cop|be|been|being) (not|never) [like]",J],["a lot [like] #NN",J],["#Inf #Pron [like]",J,{n:"do (i|you|we|they)"}],["[(#QW && !do && !does)] (#Pron|#Det) !#Cop",J,{n:"what the (hell|heck)"}],["#Plur [(who|which|when)] .",J],["^come on",ve],["(#NN && @hasComma) [like] #NN",J],...["everyone","everything","anyone","anybody","anything","nobody","nothing","all"].map(e=>[`${e} [but] (me|him|her|us|them|#Det|#Poss|#Prop)`,J,0]),["#NN [like] #NN+ (do|does|did)$",J],...["","#Place "].map(e=>[`#Plur [like] ${e}(#Place && @hasComma) #Place`,J]),["^[like] (#Det|#Poss)? #Adj+? (#NN && @hasComma)",J],[`@hasComma [like] ${Nt} ${un}`,W],[`#NN [that] ${Nt} ${un}`,W,{n:"#Month that #Date"}],["#V (#Det|#Poss)? #NN+? [(before|since)]$",$,{n:"@hasQuestionMark"}],["^(who|whom) #V #Pron #V [before]$",J],["#Mod #Inf [when] #Det",W],...["[(#Cop|been)] #Adv+? [tired]$"].flatMap(e=>[[e,Y,{u:yn}],[e,null,{u:he}],[e,w,1]]),["#Det [sleeping] (#Actor|#Pers|puppy|kitten|dog|cat|baby|babies|child|children)",w],["^[%Noun|Verb%] #Past (#Det|#Poss) #Adj+? #NN",h],["#Det [present] #Adv+$",h],["[(fall|falls|fell) in] #Month","#V #Prep"],["^[had] #NN+ (#Adv|not)+? #Past","Condition",{n:"@hasQuestionMark"}],["^[were] #NN+ to #Inf *$","Condition",{n:"@hasQuestionMark"}],["^[had] #NN+ (#Adv|not)+? (#Past && @hasQuestionMark)$",he,{n:"@hasComma"}],["^[had] #NN+ (#Adv|not)+? #Past * @hasQuestionMark$",he,{n:"@hasComma"}],["[this] #Adv+? #Mod #Adv+? #Inf",B],...["read","put"].map(e=>[`(has|have|had) (#Adv|not)+? [${e}]`,ht]),["#Pers and #Pers [(%Noun|Verb% && !@isTitleCase && !@isUpperCase)]$",C],...["near","on","under","beside","behind"].flatMap(e=>[[`#Plur [${e}] #Det #Adj+? #NN [%Noun|Verb%]$`,J],[`#Plur [${e}] #Det #Adj+? #NN [%Noun|Verb%]$`,C,1]]),["(has|have|had) (#Adv|not)+? #Past (and|or) #Adv+? [drunk]",ht],["#Plur and [%Plural|Verb%] #Mod",S]],cC=ei(lC),p_={two:{matches:cC}};var ni="(#Det|#Poss)? #Adj+? #NN+",uC="(daily|weekly|monthly|overnight|together|early|late)",dC="(here|upstairs|downstairs|outdoors|inside|outside|nearby)",ri="(#Date|#Adv)+?$",fC=[...["",ni].map(e=>[`(#V && !#Cop && !be && !been && !being) ${e} [${uC}] ${ri}`,$]),...["",ni].map(e=>[`${e?"#V":"(#V && !#Cop)"} ${e} [${dC}] ${ri}`,$]),["(go|goes|went|walk|walked|walks|work|works|worked|come|came|comes|going|walking|working|coming) [(home|downtown)] (together|#Date|#Adv)+?$",$],...["#Pron",ni].map(e=>[`(chauffeur|chauffeurs|chauffeured|chauffeuring|drive|drives|drove|driven|driving|escort|escorts|escorted|escorting) ${e} [home] ${ri}`,$]),[`(boss|bosses|bossed|bossing) ${ni} [around] ${ri}`,$],["here [now]$",$]],m_=fC;var g_="(#V && !#Aux && !#Mod && !do && !does && !did && !have && !has && !had)",h_="^(which|what) #Adj+? #NN (did|does|do|#Mod) #Pron [sit] [on]$",pC=[...m_,["(#Val && !#Year) #Address+",null,{n:"(#Address && !@isTitleCase && !@isUpperCase)$",u:"Date"}],["at (#Val && !#Year) #Address+",null,{u:"Date"}],...[["%Noun|Verb%","#Inf"],["%Plural|Verb%","#Pres"],["thanks","#Pres"]].map(([e,t])=>[`(#NN && @hasComma) #NN (and|or) [(${e} && ${t})]`,h,{n:"#Cop"}]),...["before","after","since","until","till","as","than","when","whereas"].flatMap(e=>[[`[${e}] ${Nt} ${un}`,W,{n:`${e} (#NN && !#Pron && !#Prop && !#Actor) #Prop`}],[`[${e}] ${Nt} (from|of|with|in|on|at|beside|near) ${Nt} ${un}`,W]]),...["before","after","until","when"].map(e=>[`^[${e}] ${Nt} and ${Nt} ${un}`,W]),[`@hasComma [for] ${Nt} ${un}`,W],[`${g_} [like] (#NN|#Det|#Poss)`,J],[`${g_} [like] ${Nt} ${un}`,W],[h_,null,{u:je}],[h_,J,1],["(#Past && @hasComma) and [%Adj|Past%] #Adv+?$",k],["being #Adv+? [%Adj|Past%] (and|or) #Adv+? (#Past|#VBN)",k],["(#NN && @hasComma) [including] all? #Det? #Card+? #Adv+? #Adj+? #NN",J],["^(can|could|will|would) you (#Adv|not)+? [(#Inf && @hasComma)] please$",ce],["^(can|could|will|would) you (#Adv|not)+? [#Inf] * @hasComma please$",ce],["%Person|Verb% (the && #Pers) #Pers",O],...["","(#Prop && !#Hon && !#Poss && !@hasComma) "].map(e=>[`#Hon ${e}[(#Prop && !#Hon && @isTitleCase)]`,O,0,{n:"(major|#Poss #Prop|@hasColon)",s:!0}]),["#Imp #Det #NN+ [%Adj|Past%]",w],["[(twenty && #Year) #Year #Year?] #Unit",null,{u:"Date"}]],__=ei(pC);var mC=N("above below under over beside behind against outside inside near beneath underneath aboard"),gC=N("this that these those"),hC=N("do does did"),_C=N("very remarkably extremely quite unusually"),bC=/^\p{Lu}[a-z'\u00C0-\u00FF]/u,wC=e=>{let t=[],n=(r,o,s)=>t.push([r,o,s]);return e.forEach(r=>{let o=r.length-1;r[o]?.switch===Ke&&/^(barks|snores)$/.test(r[o-1]?.normal)&&/^(that|which|who)$/.test(r[o-2]?.normal)&&r[o-3]?.tags.has(G)&&n([r[o-1],r[o]],A,"relative-main-verb"),r.forEach((s,i)=>{let a=r[i+1],l=r[i-1];if(s.normal==="read"&&/^(he|she|it)$/.test(l?.normal)&&r[i-2]?.tags.has(h)&&!r[i-2].tags.has(v)&&n([s],k,"embedded-read"),s.switch===ct&&l?.tags.has(S)&&l.tags.has(kn)&&!a&&n([s],k,"hyphen-subject-past"),s.normal==="type"&&l?.post==="-"&&r[i-2]?.post==="-"&&r[i-3]?.tags.has(I)&&a?.tags.has(h)&&r[i-2].tags.has(je)&&n([r[i-2],l],w,"phrasal-type-adjective"),s.switch===Ke&&l?.tags.has(G)&&!l.tags.has(D)&&!l.tags.has(R)){let c=i-2;for(;c>=0&&x(r[c],w,$);c-=1);for(/^(this|that)$/.test(r[c]?.normal)&&n([s],A,"demonstrative-predicate");c>=0&&!(r[c].post.includes(",")||!x(r[c],G,w,$));c-=1);r[c]?.normal==="each"&&(!a||!a.tags.has(h)||a.tags.has(B))&&n([s],A,"each-predicate")}if(s.switch===tt&&l?.tags.has(h)&&l.post.includes(",")&&a?.normal==="and"&&r[i+2]?.switch===Ke&&(n([s],h,"noun-list-gerund"),n([r[i+2]],S,"noun-list-plural")),s.switch===Ke&&l?.tags.has(A)&&l.post.includes(",")&&a?.normal==="and"&&r[i+2]?.tags.has(A)&&n([s],A,"coordinated-present"),!!a){if(mC.has(s.normal)&&!s.tags.has(v)&&x(a,I,R,B,D)&&n([s],J,"space-obj"),gC.has(s.normal)){let c=i+1;for(;c<r.length&&r[c].tags.has($);c+=1);let u=r[c]?.tags;u?.has(C)&&(hC.has(l?.normal)||l?.tags.has(pe))&&n([s],B,"dem-q"),(s.normal==="this"||s.normal==="that"&&(!l||x(l,W,v)))&&u?.has(A)&&!x(r[c],C,T)&&n([s],B,"this-finite-subj")}s.normal==="will"&&bC.test(s.text)&&(a.tags.has(k)&&n([s],Ve,"will-past-subj"),(a.machine||a.normal)==="is"&&n([s],Ve,"will-is-subj")),s.switch===bt&&a.tags.has(we)&&_C.has(l?.normal)&&r[i-2]?.tags.has(I)&&n([s],w,"degree-actor"),s.tags.has(it)&&s.tags.has(j)&&!s.tags.has(_e)&&a.tags.has(it)&&n([s,a],j,"textvalue-date")}})}),t},b_=wC;var w_=null,y_=null,yC=function(e,t){let{methods:n}=t;y_||=n.one.buildNet(__,t);let r=b_(e),o=n.one.bulkMatch(e,y_,n);n.one.bulkTagger(o,e,t),r.forEach(([s,i,a])=>n.one.setTag(s,i,t,null,`[post-local] ${a}`))},vC=function(e){let{world:t}=e,{model:n,methods:r}=t;w_||=r.one.buildNet(n.two.matches,t);let o=e.docs,s=r.two.quickSplit(o);r.two.leftRight(s,n.two.leftRight,t);let i=r.one.bulkMatch(s,w_,r);return r.one.bulkTagger(i,s,t),yC(o,t),e.uncache(),e.unfreeze(),e},$C=e=>e.compute(["freeze","lexicon","preTagger","postTagger","unfreeze"]),v_={postTagger:vC,tagger:$C};var kC=e=>Math.round(e*100)/100;function $_(e){e.prototype.confidence=function(){let t=0,n=0;return U(this.docs,r=>{n+=1,t+=r.confidence||1}),n===0?1:kC(t/n)},e.prototype.tagger=function(){return this.compute(["tagger"])}}var xC={api:$_,compute:v_,model:p_,hooks:["postTagger"]},k_=xC;var AC=function(e){return Object.keys(e.hooks).filter(t=>!t.startsWith("#")&&!t.startsWith("%"))},CC=function(e,t){let n=AC(t);if(n.length===0)return e;e._cache||e.cache();let r=e._cache;return e.filter((o,s)=>n.some(i=>r[s].has(i)))},x_=CC;var jC=function(e,t){let n=t;typeof t=="string"&&(n=this.buildNet([{match:t}]));let r=this.tokenize(e),o=x_(r,n);return o.found?(o.compute(["index","tagger"]),o.match(t)):r.none()},A_={lib:{lazy:jC}};var PC=function(e,t){let n=e.methods.two.transform.verb.conjugate,r=n(t,e.model);return e.has("#Ger")?r.Gerund:e.has("#Past")?r.PastTense:e.has("#Pres")?r.PresentTense:t},SC=function(e,t){let n=[];return e.forEach(r=>{let o=t;r.has("#Inf")||(o=PC(r,t));let s=r.replaceWith(o);n.push(...s.fullPointer)}),e.ptrs=n,e},C_=SC;var NC=function(e,t,n){let r=n,o=e.termList(),s=!1;if(o.length===1&&e.has("%Noun|Gerund%")){let i=e.methods.two.transform.verb.conjugate;s=o[0].normal===i(t.toLowerCase().trim(),e.model).Gerund,s&&(r=i(n,e.model).Gerund)}if(!s&&e.has("#Plur")){let i=e.methods.two.transform.noun.toPlural;r=i(n,e.model)}return e.replaceWith(r,{possessives:!0}),e},EC=function(e,t){let{toAdverb:n}=e.methods.two.transform.adjective,r=n(t);return r&&e.replaceWith(r),e},TC=function(e,t){let{toComparative:n,toSuperlative:r}=e.methods.two.transform.adjective,o=t;return e.has("#Comp")?o=n(o,e.model):e.has("#Sup")&&(o=r(o,e.model)),o&&e.replaceWith(o),e},OC=function(e,t,n){let r=e.split(/ /g).map(i=>i.toLowerCase().trim()).filter(i=>i).map(i=>`{${i}}`).join(" "),o=this.match(r);if(n&&(o=o.if(n)),!o.has("#Verb")&&!o.has("#NN")&&!o.has("#Adv")&&!o.has("#Adj"))return this;this.uncache();let s=[];return o.forEach(i=>{let a=i;i.has("#Verb")?a=C_(i,t):i.has("#NN")?a=NC(i,e,t):i.has("#Adv")?a=EC(i,t):i.has("#Adj")?a=TC(i,t):a=i.replaceWith(t),s.push(...a.fullPointer)}),o.ptrs=s,o},j_=OC;var zC=function(e){e.prototype.swap=j_},P_={api:zC};var DC=/^(?:#[A-Za-z][A-Za-z0-9]*|[\p{L}\p{N}][\p{L}\p{N}'’-]*)$/u,LC=/^!?#[a-z][a-z0-9]*$/i,S_=(e,t)=>{let n=e.startsWith("(")&&e.endsWith(")"),r=n?e.slice(1,-1).split("|"):[e];(n&&r.length<2||r.some(i=>!DC.test(i)))&&t();let o=new Set,s=[];return r.forEach(i=>{i.startsWith("#")?s.push(i.slice(1)):o.add(i)}),{words:o,tags:s}},MC=(e,t)=>{let n=()=>{throw new Error(`Invalid left-right rule for "${e}": ${t}. Expected "[pre] _ [post] -> #Tag | !#Tag".`)};typeof t!="string"&&n();let r=t.split("->").map(l=>l.trim());r.length!==2&&n();let o=r[1].split("|").map(l=>l.trim()).map(l=>(LC.test(l)||n(),l.startsWith("!")?{unTag:l.slice(2)}:{tag:l.slice(1)})),s=r[0].split(/\s+/),i=s.indexOf("_");(i<0||i>1||s.length-i>2)&&n();let a={actions:o,reason:t};if(i===1){let l=s[0];l.startsWith("^")&&(l=l.slice(1),a.start=l?1:0),l&&(a.pre=S_(l,n))}if(i<s.length-1){let l=s[i+1];l.endsWith("$")&&(l=l.slice(0,-1),a.end=l?1:0),l&&(a.post=S_(l,n))}return a},BC=e=>{let t={};return Object.entries(e).forEach(([n,r])=>{if(typeof r!="string"&&!Array.isArray(r))throw new Error(`Left-right rules for "${n}" must be a string or an array.`);let o=[r].flat().map(i=>MC(n,nr(i)));(n.startsWith("%")?[n]:nr(n).split("|")).forEach(i=>{let a=i;i.startsWith("#")?a=i.slice(1):i.startsWith("%")&&i.endsWith("%")&&(a=i.slice(1,-1)),t[a]||=[],t[a].push(...o)})}),t},oi=BC;var Oo="_ #Adj -> #Adv",ul="^ _ #Adj -> #Imp",dl="^ _ #NN -> #Imp",fl="_ #Ger -> #Inf",xe=e=>`#Cop _ ${e} -> #Ger`,IC={cold:"(bit|ice) _ -> #Adj",unknown:"#Adv _ -> #Adj",lunatic:"_ fringe -> #Adj",fringe:"lunatic _ -> #Noun",here:["(#Verb|#Noun) _ $ -> #Adv","#Verb _ (#Date|now) -> #Adv"],too:"_ much -> #Adv",much:[Oo,"(too|bit) _ -> #Adj"],bit:["a _ -> #Sing","a _ much -> #Adv"],live:"long _ -> #Inf",rights:["_ of -> #NN","equal _ -> #Plural"],over:"#Particle _ #NN -> #Prep",under:["#V _ (#Det|#Poss|#Pron) -> #Prep","(labor|labour|panic|labors|labours|panics|labored|laboured|panicked|laboring|labouring|panicking) _ (#Adj|#Noun) -> #Prep","#Particle _ #NN -> #Prep"],"am|pm":"#Value _ -> #Time",well:"_ #Past -> #Adv",cool:"it _ $ -> #Adj",long:["_ after$ -> #Adv","_ live -> #Adv"],"minus|negative":"_ #Value -> #Value","point|decimal":"#Value _ #Value -> #Value",fine:["#Poss _ $ -> #Singular","#PhrasalVerb _ $ -> #Adjective"],lieutenant:"(1st|2nd|3rd) _ -> #Hon",dozen:"(a|#Cardinal) _ -> #Multiple | #Cardinal",how:"_ (#Det|#Cop|#Mod|#Past) -> #QW",rival:"(#Det|#Poss) _ #Noun -> #Adjective",bill:"(#Det|#Poss) _ -> #Singular | !#Person | !#ProperNoun",air:"_ force -> #NN",said:"the _ #NN -> #Adj",still:"(#Determiner|#Possessive) _ #Noun -> #Adjective",so:[Oo,"do _ -> #Adv","_ #NN -> #Conj"],"cleaner|lighter|fitter|stranger":["^ _ than -> #Comp","(#Verb|#Adv|#Noun|#Pron|much|even) _ than -> #Comp"],further:"_ than -> #Comp",way:"_ (#Comp|#Adj) -> #Adv",all:["_ #V -> #Adv","assign _ (#Pres|#Plur) -> #Det","(we|us) _ -> #NN"],even:["#Det _ #NN -> #Adj","(barely|hardly) _ -> #Adv","_ (#V|#Comp|#Det|#Poss) -> #Adv"],later:"_ #Pres -> #Adv",enough:["#Adj _ -> #Adv","soon _ -> #Adv"],pretty:"_ soon -> #Adv",least:[Oo,"#Det _ -> #Adv"],sun:["_ #Date -> #WeekDay","#Det _ -> #Sing"],more:["_ #NN -> #Adj","(the|any) _ -> #Sing"],u:["#Conj _ -> #Pron","_ #V -> #Pron","_ r -> #Pron"],r:"u _ -> #Cop",half:["^ _ $ -> #Frac","#Det _ #Unit -> #Value","#Adv _ -> #Frac","_ the -> #Frac","#Det _ #Ord -> #Value"],second:["(half|quarter) _ -> #Unit | #Singular","#Card _ -> #Unit","(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety) _ -> #Ord","_ #NN -> #Ord"],will:["_ #Inf -> #Mod","^ _ #Past -> #First"],march:["#Mod _ -> #Inf","(in|by|before|during|on|until|after|of|within|all) _ -> #Month","(early|late|mid) _ -> #Month","_ #Adv -> #V"],may:["_ be -> #V","(early|late|mid) _ -> #Month","_ #Adv -> #V"],open:"_ #Det -> #Inf",be:["will _ #Past -> #Aux",ul],about:"#Prep _ -> #Adv",plenty:"_ of -> #Uncountable",no:"#V _ -> #Neg",turkey:["(eat|ate|eating|roast|roasted|thanksgiving) _ -> #Uncountable | !#Place","_ (roast|dinner|sandwich|burger) -> #Uncountable | !#Place","(#Place|in|near|nearby|to|from) _ -> #Country"],that:["^ _ #Cop -> #Pron","#V _ #Pron -> #Conj","#NN _ #Cop -> #Conj"],like:["nothing _ -> #Prep","^ _ #Det -> #Prep"],enduring:"_ (symbols|legacy|legacies|appeal|influence|value|values) -> #Adj",running:"(have|has|had|#Det|#Poss) _ water -> #Adj",wit:"_ (me|it) -> #Prep",leads:["_ (to|from) -> #Pres","(that|this) _ -> #Pres"],look:["_ #Adj -> #Pres",dl],finish:fl,help:[fl,dl],right:["_ (before|after|in|into|to|toward|above|below|under|over) -> #Adv","_ of -> #NN","(#Det|#Poss) _ to -> #NN"],there:"(always|nearly|barely|practically) _ -> #Adj",mine:"(then|than) _ -> #Poss",sorry:"(say|says|said) _ -> #Expr",wed:"(in|by|before|during|on|until|after|of|within|all) _ -> #WeekDay | #Singular",quarter:["#Det _ #Unit -> #Value","#Det _ #Ord -> #Value"],kind:["(#Det|#Comp|new|different) _ of -> #NN","same _ of -> #NN","(#Det|#Comp|new|different) _ $ -> #NN"],close:["#Det _ #NN -> #Adj","#Det _ $ -> #NN"],sat:["(in|by|before|during|on|until|after|of|within|all) _ -> #WeekDay | #Singular","^ _ #Date -> #WeekDay | #Singular"],read:"^(he|she|it|#Pers) _ -> #Past",stay:["^ _ (out|away|back) -> #Imp",ul],keep:ul,shoot:"^ _ $ -> #Expr",seconds:"#Value _ -> #Plur | !#Value",premier:["the _ #NN -> #Adj"],frequent:"#Pron _ #Det -> #Inf",google:"^ _ #Pron -> #Inf",left:"even _ $ -> #Past",since:"(has|have|had) _ #Past -> #Adv",time:"had _ $ -> #NN","closing|growing":"#Cop _ -> #Ger",penny:"a _ $ -> #Currency",next:"#Time _ (sun|#WeekDay) -> #Date",to:["start _ finish -> #Prep","_ (#Det|#Poss|#Pron|#Email|#Url) -> #Prep | !#Conj","#V _ #Value -> #Prep | !#Conj"],in:["_ prayer -> #Prep","_ #Month -> #Prep"],pope:"_ #Pers -> #Hon",prince:"_ #Prop -> #Hon",born:"being _ -> #Past",ya:"(are|#Mod|see|do|for) _ -> #Pron",after:"(shortly|soon|long) _ $ -> #Adv",yet:"#Past _ $ -> #Adv",before:"_ (#Det|#Poss|#NN|#Ger|#Date) -> #Prep",below:"_ #Value -> #Prep",alongside:"_ (#Det|#Poss|#Pron|#Prop) -> #Prep",behind:"#Past _ (#Det|#Poss|#Pron) -> #Prep",do:"^ _ (you|we|they) -> #QW",does:"^ _ (he|she|it|#Prop) -> #QW",me:"#Past _ #NN -> #Poss",train:"by _ -> #Noun",exercise:"(after|from) _ -> #Noun",past:"#V _ #Det -> #Prep",against:"#V _ #Noun -> #Prep",praise:"such _ -> #Noun",concerning:"(spoke|talked|wrote) _ #Det -> #Prep",lasting:xe("longer"),longer:"lasting _ $ -> #Adv",empowering:xe("#Adj"),escape:"at _ -> #Noun",pending:"#Past _ #Noun -> #Prep",lagging:xe("behind"),owing:"_ #Noun -> #Ger",lacking:"(sadly|sorely) _ $ -> #Adj","absorbing|baffling|contributing|exacting|foreboding":xe("#Noun"),"booming|skyrocketing":xe("again"),"budding|flowering":xe("early"),screeching:xe("outside"),early:"(budding|flowering) _ $ -> #Adv","accelerating|dashing|drifting|rushing|sloping|staggering":xe("toward"),"meandering|rambling|speeding|surging":xe("through"),"decaying|fading|flaming|gleaming|maturing|sparkling|swelling|thriving":xe("in"),"glaring|remaining|roaring|smiling":xe("at"),"appealing|conspiring|intriguing|leaning|raging":xe("against"),"conflicting|corresponding|trembling|trifling":xe("with"),"agonizing|reigning":xe("over"),"aching|ensuing":xe("after"),"bustling|revolving":xe("around"),"dissenting|emerging":xe("from"),living:xe("near"),prevailing:xe("despite"),plunging:xe("into"),flowing:xe("under"),soaring:xe("above"),sprawling:xe("across"),"1st|2nd|3rd":"_ lieutenant -> #Hon","who|what|where|why|how|when":"#Cop _ #NN -> #Conj","dark|bright|flat|light|soft|pale|dead|dim|faux|little|wee|sheer|most|near|good|extra|all":Oo,"march|may":"#Prep _ -> #Month","shit|damn|hell":"#Det _ -> #NN","shit|hell":"to _ -> #NN","can|will|may":"the _ -> #Sing","foot|feet|k|gb|pa|ft|m":"#Value _ -> #Unit","shit|damn":"^ _ them -> #Inf","super|pretty":Oo,"must|while":"a _ -> #Sing","sound|sounds|looks":"_ #Adj -> #Pres","start|stop|starts|stops|begin|begins":"_ #Ger -> #V","start|stop|end|make":"help _ -> #Inf","start|stop":fl,"start|stop|ask|wear|pay|show|watch|act|fix|kill|turn|try|win":dl,"eastern|mountain|pacific|central|est|pst|gmt":"#Time _ -> #Timezone | #Singular","dance|rock|rap|swing":"_ (music|class|lesson|night|party|festival|league|ceremony) -> #NN","buck|bucks|grand":"#Value _ -> #Currency","square|cubic":"#Value _ #Unit -> #Unit","just|alone":"#Cop _ $ -> #Adj","go|come":"^ _ home -> #Imp","ok|alright|hell|anyways":"^ _ -> #Expr","dude|man|girl":"^ _ #Pron -> #Expr","un|contra|extra|inter|intra|macro|micro|mid|mis|mono|multi|pre|sub|tri|ex":"_ #Adj -> #Adj | #Prefix","over|under":"(is|was|were) _ #Past -> #Adv","shit|damn|fuck":"_ (#Det|#Poss|them) -> #Verb","poor|weary|public":"the _ #Verb-> #Noun"},N_=IC;var FC={"#Val":["_ (am|pm) -> #Time"],"#QW":["_ #VBN -> #Prep"],"#Adv":["#Cop _ $ -> #Adj"],"#Pers":["(a|an) _ $ -> !#Pers"],"#Prop":["in _ -> #Place"],"#Past":["well _ -> #Adj","(over|under) _ -> #Adj"],"#Ger":["as _ as -> #Adj","more _ than -> #Adj","(so|very|extremely) _ -> #Adj","#Det _ #NN -> #Adj","_ #Mod -> #Activity","#Inf _ #Pres -> #Noun"],"#Adj":["(#Det|#Adj) _ #Cop -> #NN","no _ #Mod -> #NN","a _ #Prep -> #NN","#Cop _ (well|badly|quickly|slowly) -> #V","the _ #Det -> #NN"],"#VBN":["(the|those|these|a|an) _ #NN -> #Adj"],"#V":["(a|an|the) _ of -> #NN","(become|became|becoming|becomes) _ -> #Adj"],"#Sing":["(the|these) _ (were|are) -> #Plur","#Det _ said -> #Actor"],"#Inf":["(in|about) _ -> #Sing","(any|no) _ -> #NN","as _ as -> #Adj","^(somebody|everybody) _ -> #Imp","^never _ -> #Imp","^ _ #Ger -> #Imp","much _ -> #NN"],"#Pres":["(taught|teaches|learns|learned) _ -> #NN","(many|any|some|several) _ for -> #NN","whose _ #Cop -> #NN"],"#Abbr":["#Value _ -> #Unit"],"#First":["#First _ -> #Last"],"#Card":["_ #Month -> #Date"]},E_=FC;var WC={"%Adj|Gerund%":["#Cop _ #Det -> #Ger","#Cop _ (#Pron|#Poss|#Reflexive) -> #Ger","#Poss _ #NN -> #Adj"],"%Adj|Noun%":["#Poss _ #NN -> #Adj","#Det _ #Conj -> #NN"],"%Noun|Verb%":["to _ #Prep -> #Inf","which _ #NN -> #Inf","(which|what|whose) _ #Pron -> #NN","^ _ #Url -> #Imp","^ _ to -> #Imp"],"%Plural|Verb%":["(which|what|whose) _ #Pron -> #Plur","#Ger _ -> #Plur","and _ #Ger -> #Plur"],"%Person|Verb%":["_ (will|had|has|said|says|told|did|learned|wants|wanted) -> #Pers"],"%Person|Place%":["_ (harbor|harbour|pier|town|city|place|dump|landfill) -> #Place","(west|east|north|south) _ -> #Place"],"%Adj|Present%":["(slowly|quickly) _ -> #V"]},T_=WC;var O_={two:{leftRight:{byWord:oi(N_),byTag:oi(E_),bySwitch:oi(T_)}}};var VC=(e,t)=>{if(t===void 0||t==="")return!0;if(!e)return!1;if(typeof t=="string")return t.startsWith("#")?e.tags.has(t.slice(1)):e.normal===t;if(t.words.has(e.normal))return!0;for(let n=0;n<t.tags.length;n+=1)if(e.tags.has(t.tags[n]))return!0;return!1},pl=VC;var HC=(e,t,n)=>{let{setTag:r,unTag:o}=n.methods.one,s=[e],i="2-left-right: "+(t.reason||""),a=t.actions||[t];for(let l=0;l<a.length;l+=1){let c=a[l];if(c.unTag){o(s,c.unTag,n.model.one.tagSet,i);continue}if(r(s,c.tag,n,t.safe,i),c.tag===h){let u=n.methods.two.looksPlural(e.text)?"Plural":G;r(s,u,n,t.safe,i)}}},z_=HC;var ml=(e,t,n,r)=>{if(e)for(let o=0;o<e.length;o+=1){let s=e[o];s.start!==void 0&&n!==s.start||s.end!==void 0&&n!==t.length-1-s.end||pl(t[n-1],s.pre)&&pl(t[n+1],s.post)&&r.push([t[n],s])}},RC=(e,{byWord:t,byTag:n,bySwitch:r={}},o)=>{let s=[];U(e,(i,a,l)=>{Object.hasOwn(t,i.normal)&&ml(t[i.normal],a,l,s),i.tags.forEach(c=>{Object.hasOwn(n,c)&&ml(n[c],a,l,s)}),i.switch&&Object.hasOwn(r,i.switch)&&ml(r[i.switch],a,l,s)}),s.forEach(([i,a])=>z_(i,a,o))},JC={two:{leftRight:RC}},D_=JC;var GC={model:O_,methods:D_},L_=GC;wn.plugin(Vh);wn.plugin(i_);wn.plugin(k_);wn.plugin(A_);wn.plugin(L_);wn.plugin(P_);var si=wn;var Yt=e=>new Set(e.split(" ")),M_=Yt("can could will would should must may might shall cannot can't couldn't won't wouldn't shouldn't mustn't can\u2019t couldn\u2019t won\u2019t wouldn\u2019t shouldn\u2019t"),Kt=Yt("the a an this that these those my your his her its our their each every some any no another one"),B_=Yt("i you he she it we they"),ii={is:"are",was:"were",has:"have",does:"do",are:"is",were:"was",have:"has",do:"does"},gl=Yt("folk folks percentage proportion people police family team group staff class crowd government public media data majority minority number rest lot couple pair half part percent range variety series species fish sheep deer means crew army audience committee company band club press youth none all some most any more each both what who which that there here bit plenty bunch host handful dozen hundred thousand million billion kind sort type today tomorrow yesterday tonight politics mathematics physics economics news others other same latter former following poor rich young old elderly math maths something anything everything nothing everyone someone anyone everybody somebody anybody nobody"),Do=Yt("information advice homework furniture equipment knowledge money water music traffic luggage research software hardware rice food weather health education time work air electricity pollution nature society technology transport transportation history science art love life happiness success energy power oil gas gasoline sugar salt milk bread meat coffee tea paper glass wood sand snow rain heat light help fun luck progress evidence behavior behaviour business experience english medicine space land soil dirt trash garbage waste labor labour violence freedom peace war crime trouble damage importance attention interest access content feedback sleep stuff vocabulary grammar cash mail clothing jewelry lack use sunlight oxygen carbon blood hair skin fluoride internet trust unemployment poverty culture communication competition entertainment safety security tourism production consumption agriculture industry literature poetry psychology biology chemistry philosophy religion democracy capitalism marketing advertising shopping travel exercise growth development support care effort pressure stress memory choice fire stone rock metal plastic cotton iron gold silver steel fuel wildlife scenery ocean sea nowadays much little less lots"),UC=Yt("year month week day hour minute second dollar mile meter metre kilometer kilometre km foot inch pound degree star story storey door bedroom page way part piece point person man woman million billion thousand hundred percent time dozen"),I_=Yt("pence mews gallows summons millennia bacteria criteria phenomena atria alumni fungi nuclei stimuli media data people children men women feet teeth mice geese fish sheep deer species series aircraft offspring means dozen pair hundred thousand million billion percent much more less most enough such"),Qt=Yt("student teacher book friend boy girl car house dog cat school lesson computer picture table chair tree bird flower bag pen pencil doctor worker farmer question answer problem exam song word sentence movie film game room city village country idea job person child man woman way day week month year reason example thing place company member product subject topic result method effect part system difference advantage disadvantage advertisement student's opinion fact concept skill parent animal plant car bus train plane bicycle vehicle driver customer consumer scientist lawyer engineer artist player leader museum hotel restaurant shop store market bank hospital university college course class test project plan goal dream decision choice mistake solution situation process moment event trip tour guide story article report letter message email website phone machine device tool program application camera television newspaper magazine photo language culture tradition holiday party family team group neighbour neighbor citizen politician president manager boss employee employer owner expert specialist professor lecturer lecture essay statement argument issue factor cause aspect feature area region field step stage level type kind chance opportunity challenge risk benefit resource disease accident building road street bridge park garden beach river lake mountain island planet star body hand eye head heart mind"),ai=e=>({person:"people",child:"children",man:"men",woman:"women",life:"lives",foot:"feet",tooth:"teeth"})[e]||(/[^aeiou]y$/.test(e)?e.slice(0,-1)+"ies":/(s|sh|ch|x|z)$/.test(e)?e+"es":e+"s"),hl=e=>({people:"person",children:"child",men:"man",women:"woman",lives:"life"})[e]||(/ies$/.test(e)?e.slice(0,-3)+"y":/(ss|sh|ch|x|z)es$/.test(e)?e.slice(0,-2):e.replace(/s$/,"")),qC=e=>e==="have"?"has":e==="be"?"is":/(s|sh|ch|x|z|o)$/.test(e)?e+"es":/[^aeiou]y$/.test(e)?e.slice(0,-1)+"ies":e+"s",_l=e=>e==="has"?"have":/[^aeiou]ies$/.test(e)&&e.length>4?e.slice(0,-3)+"y":/(ss|sh|ch|x|zz|o)es$/.test(e)?e.slice(0,-2):e.replace(/s$/,""),wl=si.methods().two.transform.verb,yl=si.model(),bl=e=>{if(/(?:cept|empt)$/.test(e))return e;let t=wl.toInfinitive(e,yl,"PastTense"),n=wl.conjugate(t,yl);return n.PastTense===e||n.Participle===e?t:e},KC=e=>wl.conjugate(e,yl);var QC=e=>/^([aeio]|u(?!ni|s[ei]|rop|til))/i.test(e)&&!/^(one|eu)/i.test(e)||/^(hour|honest|honou?r|heir)/i.test(e)?"an":"a",rr="The verb doesn\u2019t match who or what it is about.",zo="More than one: use the plural.",li="The verb stays plain here.",YC=/^(be|lay|cast|burst|set|split|put|cut|let|hit|read|cost|hurt|shut|spread|quit|beat|bid|rid|shed|thrust|last)$|(did|wound|sought|stood|took|held|went|came|gave|built|bent|sent|kept|ran|sat|saw|led|fed|bled)$/,ZC=Yt("because but so although though while if when whereas since until unless and"),F_=Yt("say says said think thinks thought believe believes believed know knows knew show shows showed shown mean means meant see fact find found true feel felt hope clear obvious agree sure reason opinion");function W_(e){let t=[];for(let n of si(e).json({offset:!0,terms:{offset:!0,tags:!0,text:!0,pre:!0,post:!0}}))XC(e,n.terms,t);return t}function XC(e,t,n){let r=t.map(p=>{let V=p.offset.start+0,ne=e.slice(V,V+p.offset.length);return{w:ne,l:ne.toLowerCase(),s:V,e:V+ne.length,pre:p.pre||"",post:p.post||"",g:new Set(p.tags)}}).filter(p=>p.w),o=r.length,s=p=>p>=0&&p<o?r[p].l:"",i=(p,V)=>p>=0&&p<o&&r[p].g.has(V),a=p=>p<0||p>=o||/\S/.test(e.slice(r[p].e,p+1<o?r[p+1].s:r[p].e)),l=(p,V,ne,nt,...En)=>{n.push({s:r[V].s,e:r[ne].e,k:p,m:nt,r:[...new Set(En)]})},c=p=>!r[p]||e[r[p].e]==="-"||e[r[p].s-1]==="-"||!/^[a-z]+$/i.test(r[p].w)||/^[A-Z]/.test(r[p].w)&&p>0&&!/[.!?]\s*$/.test(r[p-1].post),u=p=>!c(p)&&(I_.has(s(p))&&/^(people|children|men|women)$/.test(s(p))||i(p,"Plural")&&/[^su]s$/.test(s(p))&&!gl.has(s(p))&&!/(ics|sis|news|ss|ous)$/.test(s(p))),f=p=>!c(p)&&i(p,"Noun")&&!i(p,"Plural")&&!i(p,"Pronoun")&&!i(p,"Verb")&&!i(p,"Adjective")&&!i(p,"ProperNoun")&&!gl.has(s(p))&&!I_.has(s(p))&&!/s$/.test(s(p))&&s(p).length>2,d=p=>f(p)||!c(p)&&Qt.has(s(p))&&!i(p,"Adjective"),b=p=>i(p,"Noun")&&!i(p,"Pronoun"),y=p=>/^(is|was|has|does)$/.test(s(p))||!c(p)&&i(p,"PresentTense")&&/[^su]s$/.test(s(p))&&!i(p,"Noun"),E=p=>/^(are|were|have|do)$/.test(s(p))||!c(p)&&i(p,"Infinitive")&&!i(p,"Noun")&&!/s$/.test(s(p))&&!YC.test(s(p))&&bl(s(p))===s(p),q=p=>ii[s(p)]||(/s$/.test(s(p))?_l(s(p)):qC(s(p))),ge=o&&/^(when|if|although|though|because|while|after|before|since|as|in|on|at|for|however|therefore|moreover|furthermore|today|nowadays|also|first|second|finally|firstly|secondly)$/.test(s(0)),Ze=p=>p===0||(a(p-1)?/[,;:.!?]\s*$/.test(r[p-1].post)&&(!/,\s*$/.test(r[p-1].post)||!!ge&&r.slice(0,p).filter(V=>/,/.test(V.post)).length===1):ZC.has(s(p-1))&&s(p-1)!=="and"||s(p-1)==="that"&&F_.has(s(p-2)));for(let p=0;p<o;p++){let V=s(p),ne=p+1<o&&!a(p);if(ne&&p>0&&r[p].w!=="May"&&(M_.has(V)||/^(do|does|did)(n['\u2019]?t)$/.test(V)||V==="not"&&(M_.has(s(p-1))||/^(do|does|did)$/.test(s(p-1))))){let _=/^(also|not|always|never|only|just|really|easily|even|still|often|probably)$/.test(s(p+1))&&!a(p+1)?p+2:p+1,F=V==="not"?p-2:p-1;if(_<o&&!c(_)&&!Kt.has(s(F))&&!i(F,"Adjective")&&!i(F,"Preposition")&&!(i(_,"Noun")&&!/^(goes|does|makes|has|gives|takes|comes|gets)$/.test(s(_)))){if(y(_)&&s(_)!=="needs"&&s(_)!=="is"&&s(_)!=="was")l("AfterModal",_,_,li,_l(s(_)));else if(i(_,"PastTense")&&!i(_,"Adjective")&&!/^(put|cut|set|let|hit|read|cost|hurt|shut|spread|quit|bet|better|found|born|have|be)$/.test(s(_))){let X=bl(s(_));X!==s(_)&&l("AfterModal",_,_,li,X)}}}if(V==="to"&&ne&&!c(p+1)&&!i(p+1,"Noun")&&!a(p+1)&&(Kt.has(s(p+2))&&s(p+2)!=="that"||/^(me|him|us|them|you)$/.test(s(p+2)))){if(y(p+1)&&s(p+1)!=="is"&&s(p+1)!=="was")l("AfterTo",p+1,p+1,li,_l(s(p+1)));else if(i(p+1,"PastTense")&&!i(p+1,"Adjective")&&!/^(put|cut|set|let|hit|read|cost|hurt|found|left|given|united)$/.test(s(p+1))){let _=bl(s(p+1));_!==s(p+1)&&l("AfterTo",p+1,p+1,li,_)}}if(/^(have|has|had)$/.test(V)&&ne&&B_.has(s(p-1))&&!c(p+1)&&i(p+1,"Infinitive")&&!i(p+1,"Noun")&&!/^(to|come|become|run|put|cut|set|let|hit|read|need|use|work|help|fun|plan|control|access|respect|experience|love|trust|question|become|overcome)$/.test(s(p+1))&&(Kt.has(s(p+2))||i(p+2,"Pronoun")||i(p+2,"Preposition")||/^(to|that|how)$/.test(s(p+2)))){let _=KC(s(p+1)),F=_.Participle||_.PastTense;F&&F!==s(p+1)&&l("AfterHave",p+1,p+1,"After \u201Chave\u201D the verb changes.",F)}if(/^(who|which|that)$/.test(V)&&ne&&p>0&&(!a(p-1)||V==="who"&&/^,\s+$/.test(e.slice(r[p-1].e,r[p].s)))&&!(V==="that"&&F_.has(s(p-1)))){let _=r.slice(Math.max(0,p-6),p-1).some(X=>/^(of|one|and|or)$/.test(X.l)),F=/^(also|always|often|never|usually|really|only)$/.test(s(p+1))?p+2:p+1;(u(p-1)&&y(F)&&(ii[s(F)]||V==="who"&&!(i(F+1,"Verb")||i(F+1,"Auxiliary")||/(ists|ians|ers|ors)$/.test(s(F))))&&!r.slice(Math.max(0,p-6),p).some(X=>X.l==="one"||X.l==="of")||V!=="that"&&f(p-1)&&!_&&/^(are|were|have|do)$/.test(s(F))&&(Kt.has(s(p-2))||i(p-2,"Adjective")))&&l("WhoHas",F,F,rr,q(F))}if(V==="one"&&s(p+1)==="of"&&/^(the|my|his|her|our|their|your|its|these|those)$/.test(s(p+2))){let _=p+3;for(;_<o&&!a(_)&&(i(_,"Adjective")||i(_,"Superlative")||s(_)==="most"||i(_,"Adverb")||b(_)&&b(_+1)&&!u(_));)_++;d(_)&&(Qt.has(s(_))||/(er|or|ion|ment|ity|ist)$/.test(s(_)))&&!/^(family|party|team|group|class)$/.test(s(_))&&!i(_,"Adjective")&&!(b(_+1)&&!a(_))&&!Do.has(s(_))&&_-p<8&&l("OneOfThe",_,_,zo,ai(s(_)))}let nt=/^(of)$/.test(V)&&/^(lot|lots|plenty|number|variety|kinds|types|thousands|hundreds|millions)$/.test(s(p-1))&&!(s(p-1)==="lot"&&s(p-2)!=="a"),En=/^(many|several|various|numerous|these|those|few|two|three|four|five|six|seven|eight|nine|ten)$/.test(V),kl=/^(other|different)$/.test(V)&&!(Kt.has(s(p-1))&&!/^(my|your|his|her|its|our|their)$/.test(s(p-1)))&&!/^(is|are|was|were|be|each|very|far|quite|many|or|and|some|any|no|way|a|so|completely|totally|in)$/.test(s(p-1))&&p>0;if((nt||En||kl)&&ne){let _=p+1;for(;_<o-1&&!a(_)&&!Kt.has(s(_))&&(i(_,"Adjective")||b(_)&&b(_+1)&&!u(_));)_++;let F=s(_+1),X=_===o-1||i(_+1,"Adverb")||a(_)||i(_+1,"Preposition")||i(_+1,"Conjunction")||i(_+1,"Copula")||i(_+1,"Auxiliary")||i(_+1,"Modal")||i(_+1,"Pronoun")||Kt.has(F)||/^(that|who|which|to|and|or|in|of|for|such|than|when|where)$/.test(F);d(_)&&X&&!Do.has(s(_))&&(Qt.has(s(_))||En&&!/ing$/.test(s(_))&&!/^(these|those)$/.test(V)&&s(_).length>3)&&!(kl&&!Qt.has(s(_)))&&_-p<4&&!(UC.has(s(_))&&i(p,"Value")&&/^(old|long|high|tall|and|or)$/.test(F))&&!(V==="many"&&/^(a|an)$/.test(s(p+1)))&&!(s(_)==="subject"&&F==="to")&&l("ManyOne",_,_,zo,ai(s(_)))}if(/^some$/.test(V)&&ne&&Qt.has(s(p+1))&&!/^(day|way|time|part|place|group|person|one|reason|point|idea|man|woman|child|language)$/.test(s(p+1))&&(i(p+2,"Infinitive")||/^(are|were|have|who)$/.test(s(p+2)))&&!a(p+1)&&l("ManyOne",p+1,p+1,zo,ai(s(p+1))),V==="few"&&/^(year|day|week|month|hour|minute)$/.test(s(p+1))&&l("ManyOne",p+1,p+1,zo,ai(s(p+1))),/^(a|an|another|every|each)$/.test(V)&&ne){let _=p+1;i(_,"Adjective")&&!a(_)&&!/^(few|many|great|good|lot)$/.test(s(_))&&_++;let F=_+1;u(_)&&!/^(people|men|women|years|days|weeks|months|hours|minutes|sports|mews|gallows|sideways|miners|savings|sales|goods|arms|customs|lots|dollars|hundreds|thousands|millions|times|times|others|does|has|was|is)$/.test(s(_))&&!(_===p+1&&i(_,"Verb"))&&(Qt.has(hl(s(_)))||F>=o||a(_)||i(F,"Preposition"))&&!/^(communications|armaments|hosts|resources|systems)$/.test(s(_))&&!(b(F)&&!a(_))&&!/^(old|long|and|or)$/.test(s(F))&&l("OneMany",_,_,"Only one: no -s here.",hl(s(_)))}if(/^an?$/.test(V)&&ne&&/^(information|advice|homework|furniture|equipment|evidence|research|software|hardware|luggage|traffic|pollution|electricity|transportation|progress|clothing)$/.test(s(p+1))&&!(b(p+2)&&!a(p+1))&&l("NoA",p,p+1,"This can\u2019t be counted, so no \u201Ca\u201D.",r[p+1].w,"some "+r[p+1].w),V==="there"&&ne&&/^(is|was)$/.test(s(p+1))&&!a(p+1)){let _=p+2;for(;_<o-1&&!a(_)&&(i(_,"Adjective")||/^(also|many|several|some|so|two|three|few|other|still|always)$/.test(s(_)))&&!u(_);)_++;u(_)&&_-p<6&&!(b(_+1)&&!a(_))&&!r.slice(p+2,_).some(F=>/^(a|an|the|no|one)$/.test(F.l))&&l("ThereIs",p+1,p+1,zo,q(p+1))}if(V==="there"&&ne&&/^(are|were)$/.test(s(p+1))&&/^(a|an|another)$/.test(s(p+2))){let _=i(p+3,"Adjective")?p+4:p+3;Qt.has(s(_))&&!/^(group|part|family|team|class|kind|type|level)$/.test(s(_))&&s(_+1)!=="of"&&s(_+1)!=="and"&&!(b(_+1)&&!a(_))&&l("ThereIs",p+1,p+1,"Only one thing.",q(p+1))}if(/^(is|was|became|become|as)$/.test(V)&&ne&&s(p-1)!=="such"&&s(p-1)!=="same"&&s(p-1)!=="well"){let _=p+1;/^(very|really|not|also|only|always)$/.test(s(_))&&_++;let F=_;(i(_,"Adjective")&&!a(_)&&!/^(same|first|second|last|next|only|own|such|enough|many|much|more|most|other|another|no|worth|part|common|due|able|like|less|top|main|former|good|bad|best|worst)$/.test(s(_))||/^(good|bad|common|big|great)$/.test(s(_))&&Qt.has(s(_+1)))&&_++,Qt.has(s(_))&&!i(_,"Verb")&&!a(_-1)&&!/^(room|man|woman|star|chance|evidence|part|head|hand|kind|class|type|way|car|bus|train|plane|bicycle|school|university|college|hospital|president|manager|television|phone|email|risk|president|professor|course|cause|test|leader|owner|body|language|culture|tradition|system|mind|heart|day|year)$/.test(s(_))&&(_===o-1||a(_)||/^(in|of|for|to|that|who|which|because|and|at|from|with|when|but|or)$/.test(s(_+1)))&&!(V==="as"&&(s(p-1)==="as"||s(_+1)==="and"))&&l("NoArticle",F,_,"One of them: it needs \u201Ca\u201D or \u201Cthe\u201D.",QC(s(F))+" "+e.slice(r[F].s,r[_].e),"the "+e.slice(r[F].s,r[_].e))}if(Ze(p)){let _=p,F=s(p);if(B_.has(F)&&ne){let X=/^(also|always|often|never|usually|really|only|still|just|now)$/.test(s(p+1))?p+2:p+1;if(X<o&&!a(X-1)){let vt=/^(he|she|it)$/.test(F),di=/^(if|though|wish|that)$/.test(s(p-1));(vt&&E(X)&&!(di&&/^(were|have|do)$/.test(s(X)))&&s(p-1)!=="that"&&!i(X,"PastTense")&&!/^(put|cut|set|let|hit|read|cost|hurt|shut|spread|come|become|run|beat)$/.test(s(X))||!vt&&F!=="i"&&y(X)||F==="i"&&y(X)&&!/^(was)$/.test(s(X))&&!i(X,"Copula"))&&l("Subject",X,X,rr,q(X))}}else{let X=Kt.has(F);for(X&&_++;_<o&&!a(_)&&(i(_,"Adjective")||i(_,"Possessive")||i(_,"Adverb")&&i(_+1,"Adjective"))&&!i(_+1,"Verb")&&!b(_);)_++;for(;_<o-1&&!a(_)&&b(_)&&!i(_,"Pronoun")&&b(_+1)&&!i(_+1,"Pronoun");)_++;let vt=_,di=/^(each|every|another|a|an|this|that|one)$/.test(F),U_=/^(these|those)$/.test(F);if(_<o-1&&b(_)&&!i(_,"Pronoun")&&!a(_)){let le=_+1;if(s(le)==="of"&&!gl.has(s(vt))){let Ie=le+1;for(Kt.has(s(Ie))&&Ie++;Ie<o&&!a(Ie)&&i(Ie,"Adjective");)Ie++;for(;Ie<o-1&&!a(Ie)&&b(Ie)&&b(Ie+1);)Ie++;b(Ie)&&!a(Ie)?le=Ie+1:le=o}if(/^(also|always|often|never|usually|really|only|still)$/.test(s(le))&&le++,le<o){let Ie=s(le-1)==="and"||s(vt-1)==="and",q_=s(p-1);(u(vt)&&!Ie&&y(le)&&!di&&(vt>0||Qt.has(hl(s(0)))||/(tions|ments|ities|ers|ors|ists|ices|ges|ses)$/.test(s(0)))&&(ii[s(le)]||!i(le+1,"Verb"))||f(vt)&&!Ie&&!U_&&(X||Do.has(s(vt))||/^(teacher|professor|student|author|writer|speaker|lecturer|history)$/.test(s(vt)))&&!/^(set|split|put|cut|let|hit|read|cost|hurt|shut|spread|quit)$/.test(s(le))&&!(i(le+1,"Verb")&&!ii[s(le)])&&F!=="no"&&F!=="any"&&F!=="some"&&E(le)&&!i(le,"PastTense")==!/^were$/.test(s(le))&&!(/^(were|have|do)$/.test(s(le))&&/^(if|that|though)$/.test(q_))&&(/^(are|were|have|do)$/.test(s(le))||vt===le-1&&(Kt.has(s(le+1))||i(le+1,"Preposition")||i(le+1,"Pronoun")||/^(to|that|how|more|many|very|people|us)$/.test(s(le+1)))))&&l("Subject",le,le,rr,q(le))}}}}}}var ej=["SplitWords","MergeWords","UpdatePlaceNames","DisjointPrefixes","MissingPreposition","SingleBe","AvoidAndAlso","CondenseAllThe","LongSentences"],tj="/viewers/harper/harper-3.2.0.wasm.packed",Nn,R_=(async()=>{let e=fetch,t="https://engine.invalid/harper.wasm";globalThis.fetch=async(r,o)=>{if(String(r.url||r)!==t)return e(r,o);let s=await e(tj);if(!s.ok)throw new Error("no engine");return new Response(s.body.pipeThrough(new DecompressionStream("gzip")),{headers:{"content-type":"application/wasm"}})},Nn=new Zl({binary:Pi(t,"slim"),dialect:Gr.American}),await Nn.setup();let n=await Nn.getDefaultLintConfig();ej.forEach(r=>{r in n&&(n[r]=!1)}),await Nn.setLintConfig(n),await G_("The student has written one of the reports.")})();R_.then(()=>postMessage({ready:!0}),()=>postMessage({fail:!0}));var nj=new Set(["Readability","Style","Enhancement","Formatting","Regionalism"]),rj=[[/(?<=^(?:un|dis|mis|out|be|en)?(?:col|fav|flav|hon|hum|lab|neighb|behavi|rum|sav|vap|vig|harb|parl|rig|splend|tum|val|arm|cand|clam|demean|endeav|ferv|glam|od|savi|ard|ranc))our/,"or"],[/is(e|es|ed|ing|ation|ations|er|ers)$/,"iz$1"],[/(?<=^(?:cent|epicent|theat|amphitheat|(?:kilo|centi|milli|nano|micro)?(?:met|lit)|fib|lust|spect|calib|meag|sab|somb|och|mit|manoeuv|goit|scept|sepulch))re(s?)$/,"er$1"],[/ll(ed|ing|er|ers)$/,"l$1"],[/(?<=^(?:def|off|lic|pret))ence(s?)$/,"ense$1"],[/ys(e|es|ed|ing)$/,"yz$1"],[/ogue(s?)$/,"og$1"],[/ae/,"e"],[/oe/,"e"],[/ey/,"ay"],[/mme(s?)$/,"m$1"],[/que(s?)$/,"ck$1"]],oj=(e,t)=>rj.some(([n,r])=>n.test(e)&&t.includes(e.replace(n,r))),vl=new Uint8Array(64),zr=new Uint8Array(64),Lo=new Uint8Array(64);function Mo(e,t,n=9){let r=e.length,o=t.length;if(Math.abs(r-o)>n||r>60||o>60)return 99;for(let s=0;s<=o;s++)zr[s]=s;for(let s=1;s<=r;s++){Lo[0]=s;let i=s;for(let l=1;l<=o;l++){let c=Math.min(zr[l]+1,Lo[l-1]+1,zr[l-1]+(e[s-1]===t[l-1]?0:1));s>1&&l>1&&e[s-1]===t[l-2]&&e[s-2]===t[l-1]&&(c=Math.min(c,vl[l-2]+1)),Lo[l]=c,c<i&&(i=c)}if(i>n)return 99;let a=vl;vl=zr,zr=Lo,Lo=a}return zr[o]}var ui=e=>e.toLowerCase().replace(/[^a-z]/g,"").replace(/ph/g,"f").replace(/[sz]|c(?=[eiy])/g,"s").replace(/ck|[ckq]/g,"k").replace(/(.)\1+/g,"$1").replace(/[aeiouyhw]/g,""),Bo=new Map(Si.map((e,t)=>[e,t]));rc.forEach(e=>Bo.set(e,Math.min(Bo.get(e)??1500,600)));var V_=[...Bo.keys()].map(e=>({w:e,b:ui(e)})),Dr=e=>/[aeiou]/.test(e)?"a":e==="k"?"c":e,ci=new Map;function J_(e,t){let n=ci.get(e);return n||(ci.size>3e3&&ci.clear(),ci.set(e,n=sj(e,t))),n}function sj(e,t){let n=e.toLowerCase(),r=e.length,o=r<6?1:r<8?2:r<10?3:4,s=new Set(t),i=ui(e),a=(l,c)=>c===i&&i.length>1&&Dr(l[0])===Dr(n[0]);if(!t.some(l=>Mo(n,l.toLowerCase())<=o)&&!(r>4&&V_.some(l=>a(l.w,l.b)&&Mo(n,l.w,o+1)<=o+1)))return[];if(/^[a-z]+$/.test(n))for(let{w:l,b:c}of V_){let u=r>4&&a(l,c)?o+1:Math.min(2,o);Math.abs(l.length-r)<=u&&Mo(n,l,u)<=u&&s.add(/^[A-Z]/.test(e)?l[0].toUpperCase()+l.slice(1):l)}return[...s].map(l=>{let c=l.toLowerCase(),u=Mo(n,c),f=Bo.get(c),d=/['\u2019]/.test(l)&&!/['\u2019]/.test(e)&&!/^[a-z]+(n't|'m|'re|'ve|'ll)$/i.test(l);return{x:l,d:u,v:u+(d?1:0)-(ui(l)===i?r>4&&Dr(c[0])===Dr(n[0])?1:.5:0)+(Dr(c[0])!==Dr(n[0])?.6:0)-(c.replace(/['\u2019]/g,"")===n?3:0)-(f==null?0:.8*(1.6-Math.log(f+1)/Math.log(Si.length+1)))}}).filter(l=>l.d<=o||r>4&&l.d<=o+1&&ui(l.x)===i).sort((l,c)=>l.v-c.v).map(l=>l.x).filter((l,c,u)=>u.findIndex(f=>f.toLowerCase()===l.toLowerCase())===c)}var ij=/^(?:micro|macro|nano|astro|aero|photo|electro|hydro|thermo|bio|geo|hyper|hypo|ultra|infra|multi|poly|mono|semi|pseudo|quasi|non|anti|cyber|neuro|psycho|tele|magneto|radio|exo|endo|proto|super|un(?=[a-z]{6}))([a-z]{4,})$/,$l=new Map;async function aj(e){let t=ij.exec(e.toLowerCase())?.[1];if(!t)return!1;if(!$l.has(t)){let n=await Nn.lint(t,{language:"plaintext"});$l.set(t,!n.some(r=>r.lint_kind()==="Spelling")),n.forEach(r=>r.free&&r.free())}return $l.get(t)}function lj(e,t,n,r){if(!/^[A-Za-z\u00c0-\u024f'\u2019-]+$/.test(e)||e.length<3||/^[A-Z]{2,}s?$/.test(e)||/[a-z][A-Z]/.test(e))return!1;let o=e.toLowerCase(),s=t.map(a=>a.toLowerCase()),i=o.replace(/['\u2019]s$/,"");return!(oj(o,s)||mc.has(i)||/^[A-Z]/.test(e)&&pc.has(i)||!J_(e,t).length||/^[A-Z]/.test(e)&&!n&&!(e.length>(r?5:8)&&s.some(a=>Mo(o,a)<=1)))}async function G_(e){let t=Object.values(await Nn.organizedLints(e,{language:"plaintext"})).flat(),n=[],r=e.match(/[A-Za-z]{4,}/g)||[],o=r.filter(f=>/^[A-Z]/.test(f)).length*2>r.length,s=0;for(let f of t){let d=f.span(),b=d.start,y=d.end,E=f.lint_kind(),q=f.message(),ge=e.slice(b,y),Ze=f.suggestions().map(ne=>{let nt=ne.kind(),En=ne.get_replacement_text();return nt===1?"":nt===2?ge+En:En});f.free&&f.free();let p=E==="Spelling"||E==="Typo",V=e.slice(0,b).trimEnd();if(E==="Spelling"){if(/^[a-z\u00c0-\u024f'\u2019]+$/i.test(ge)&&s++,!lj(ge,Ze,!V||/[.!?\n:]$/.test(V),o)||await aj(ge))continue;Ze=J_(ge,Ze),/^sence$/i.test(ge)&&(/\b(?:no|any|some|common|makes?|made|a|the|good|sixth)$/i.test(V)||/^\s+of\b/.test(e.slice(y)))&&(Ze=[ge[0]+"ense",...Ze.filter(ne=>!/^sense$/i.test(ne))])}else if(nj.has(E)&&!/^[cw]ant$/i.test(ge)||E==="Capitalization"&&!(/^i\b/.test(ge)&&fc(e.slice(b+1),e.slice(0,b)))||!ge.trim()||!Ze.length)continue;Ze.some(ne=>/\bpiece of\b/.test(ne))&&!new RegExp(`\\b(${ns})$`,"i").test(ge)&&!Do.has(ge.toLowerCase().split(/\s+/).pop())||/^(?:home pages?|common sense|school teachers?|work places?|web sites?|data base)$/i.test(ge)||Ze[0]===ge+" to"&&/^\s*(?:[.,;:!?]|$|(?:will|would|can|could|should|may|might|must|is|are|was|were|in|at|on|and|or|but|from|when|because|with|for)\b)/.test(e.slice(y))||/^however\b/i.test(ge)&&/^\s+(?:you|much|many|hard|long|small|big|good|bad|often|far)\b/i.test(e.slice(y))||/^everyday$/i.test(ge)&&/\b(the|an|my|our|your|his|her|its|their|these|those|some|most|many|of|for)$/i.test(V)||/[\ufffc@/\\_]/.test(e.slice(Math.max(0,b-1),y+1))||/[@/][^\s]*$/.test(e.slice(0,b))||/\w\.$/.test(e.slice(0,b))||/^\.[a-z]/.test(e.slice(y))||n.push({s:b,e:y,g:!p&&E!=="BoundaryError",k:E,m:p?"":q,r:[...new Set(Ze.map(ne=>ne.replace(/\s+$/,nt=>/\s$/.test(ge)?nt:"")))].slice(0,3)})}let i=e.match(/[A-Za-z\u00c0-\u024f'\u2019]{2,}/g)||[],a=i.length;if(a>3&&s/a>.5&&i.filter(f=>Bo.has(f.toLowerCase())).length/a<.35&&!/\b(?:the|and|with|this|that|you|my|are|because)\b/i.test(e))return[];let l=[...dc(e),...W_(e)].filter(f=>!/\ufffc/.test(e.slice(Math.max(0,f.s-2),f.e+2))).map(f=>({...f,g:!0})),c=[],u=f=>f.k==="Spelling"?0:l.includes(f)?1:2;for(let f of[...n,...l].sort((d,b)=>u(d)-u(b)||d.e-d.s-(b.e-b.s)||d.s-b.s))c.some(d=>f.s<d.e&&f.e>d.s)||c.push(f);return c.sort((f,d)=>f.s-d.s)}var H_=R_;onmessage=e=>{let t=e.data;H_=H_.then(async()=>{if(t.words){await Nn.clearWords(),t.words.length&&await Nn.importWords(t.words);return}let n=[];for(let r of t.texts)try{n.push(await G_(r))}catch{n.push([])}postMessage({id:t.id,res:n})}).catch(()=>{})};
/*! Bundled license information:

suffix-thumb/builds/suffix-thumb.mjs:
  (*! spencermountain/suffix-thumb 6.1.0 MIT *)
*/

import type { Note } from "@/models/note.ts";
(function () {
  "use strict";
  var LS = window.localStorage, KEY = "hub-cards-", STEPS = [1, 3, 7, 16, 35, 90, 180], DAY = 864e5;
  function get<T = any>(k: string, d: NoInfer<T>) { try { return JSON.parse(LS.getItem(k)!) || d; } catch (e) { return d; } }
  function day(n?: number, from?: string | number | Date) { var d = from ? new Date(from) : new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (n || 0)); return d; }
  function iso(d: Date) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function parse(h: (string | (() => string)) | string) { return new DOMParser().parseFromString("<body>" + h + "</body>", "text/html"); }
  function hash(s: string) { var h = 5381; for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function cards(html: string | (() => string)) {
    if (!/<th[\s>]/i.test(((html || "") as string))) return []; var out: { k: string; f: any; b: any }[] = [], seen: Record<string, any> = {};
    parse(html).querySelectorAll<HTMLTextAreaElement>("table").forEach(function (t) {
      var r: any = t.rows, h = r[0] && ([] as HTMLElement[]).map.call(r[0].cells, function (c) { return c.textContent.trim().toLowerCase(); }); if (!h || !/^(front|question|term|word)$/.test(h[0]) || !/^(back|answer|meaning|definition)$/.test(h[1])) return;
      for (var i = 1; i < r.length; i++) {
        var f = r[i].cells[0], b = r[i].cells[1]; if (!f || !b || !(f.textContent.trim() || f.querySelector("img,.math")) || !(b.textContent.trim() || b.querySelector("img,.math"))) continue;
        var k = hash(f.textContent.replace(/\s+/g, " ").trim().toLowerCase() || f.innerHTML); seen[k] = (seen[k] || 0) + 1; out.push({ k: seen[k] > 1 ? k + "-" + seen[k] : k, f: f.innerHTML, b: b.innerHTML });
      }
    });
    return out;
  }
  function known(id: string) { return get(KEY + id, {}); }
  function due(id: string, list: { k: string; f: any; b: any }[]) { var s = known(id), now = Date.now(); return list.filter(function (c) { return !s[c.k] || (s as Record<string, any>)[c.k][1] <= now; }); }
  function after(id: string, k: string, g: number) { var s = (known(id) as Record<string, any>)[k], n = Math.min(STEPS.length, (s ? s[0] : 0) + g); return g ? { step: n, days: STEPS[n - 1], at: day(STEPS[n - 1]).getTime() } : { step: 0, days: 0, at: Date.now() + 6e5 }; }
  function grade(id: string, k: string, g: number, live: string[]) {
    var s = known(id), a = after(id, k, g); s[k] = [a.step, a.at]; if (live) Object.keys(s).forEach(function (x) { if (live.indexOf(x) < 0 && (s as Record<string, any>)[x][1] < Date.now() - 200 * DAY) delete (s as Record<string, unknown>)[x]; });
    try { LS.setItem(KEY + id, JSON.stringify(s)); } catch (e) {}
  }
  function tasks(html: string) {
    if (!/data-due="/.test(html || "")) return [];
    return ([] as HTMLElement[]).map.call(parse(html).querySelectorAll('ul.checklist>li[data-due]:not([data-checked="true"])'), function (li) { li.querySelectorAll("ul,ol").forEach(function (x) { x.remove(); }); return { due: li.getAttribute("data-due"), text: li.textContent.replace(/[\s\u200b]+/g, " ").trim() }; });
  }
  function when(s: string) {
    var m: any = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s); if (!m) return ""; var d: any = new Date(+m[1], m[2] - 1, +m[3]), n = Math.round((d - (day() as unknown as number)) / DAY);
    return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : d.toLocaleDateString(undefined, d.getFullYear() === new Date().getFullYear() ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" });
  }
  function all(notes: Note[]) {
    var t: { id: string; note: string; due: string; text: any }[] = [], c = 0, end = iso(day());
    notes.forEach(function (n) { if (!n || n.trashed || n.kind) return; tasks(n.html).forEach(function (x: any) { t.push({ id: n.id, note: n.title, due: x.due, text: x.text }); }); var L = cards(n.html); if (L.length) c += due(n.id, L).length; });
    t.sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; }); return { tasks: t, now: t.filter(function (x) { return x.due <= end; }), cards: c };
  }
  function remind(notes: Note[], say: (msg: string, action?: string, fn?: () => void) => void) {
    var k = "hub-due-said", t = iso(day()); if (LS.getItem(k) === t) return; var a = all(notes), n = a.now.length; if (!n) return; try { LS.setItem(k, t); } catch (e) { return; }
    var text = n === 1 ? (a.now[0].text || "1 to-do") + " is due" : n + " to-dos are due";
    if (LS.getItem("hub-remind") === "1" && window.Notification && Notification.permission === "granted") { try { new Notification("Spacebar", { body: text, icon: "/logo.svg", tag: "due" }).onclick = function () { window.focus(); }; return; } catch (e) { /* phones only allow it from a service worker */ } } say(text);
  }
  window.HubDue = { cards: cards, due: due, after: after, grade: grade, tasks: tasks, when: when, day: day, iso: iso, all: all, remind: remind };
})();

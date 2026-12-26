(function () {
  "use strict";
  var LS = window.localStorage, KEY = "hub-cards-", STEPS = [1, 3, 7, 16, 35, 90, 180], DAY = 864e5;
  function get(k, d) { try { return JSON.parse(LS.getItem(k)) || d; } catch (e) { return d; } }
  function day(n, from) { var d = from ? new Date(from) : new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (n || 0)); return d; }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function parse(h) { return new DOMParser().parseFromString("<body>" + h + "</body>", "text/html"); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function cards(html) {
    if (!/<th[\s>]/i.test(html || "")) return []; var out = [], seen = {};
    parse(html).querySelectorAll("table").forEach(function (t) {
      var r = t.rows, h = r[0] && [].map.call(r[0].cells, function (c) { return c.textContent.trim().toLowerCase(); }); if (!h || !/^(front|question|term|word)$/.test(h[0]) || !/^(back|answer|meaning|definition)$/.test(h[1])) return;
      for (var i = 1; i < r.length; i++) {
        var f = r[i].cells[0], b = r[i].cells[1]; if (!f || !b || !(f.textContent.trim() || f.querySelector("img,.math")) || !(b.textContent.trim() || b.querySelector("img,.math"))) continue;
        var k = hash(f.textContent.replace(/\s+/g, " ").trim().toLowerCase() || f.innerHTML); seen[k] = (seen[k] || 0) + 1; out.push({ k: seen[k] > 1 ? k + "-" + seen[k] : k, f: f.innerHTML, b: b.innerHTML });
      }
    });
    return out;
  }
  function known(id) { return get(KEY + id, {}); }
  function due(id, list) { var s = known(id), now = Date.now(); return list.filter(function (c) { return !s[c.k] || s[c.k][1] <= now; }); }
  function after(id, k, g) { var s = known(id)[k], n = Math.min(STEPS.length, (s ? s[0] : 0) + g); return g ? { step: n, days: STEPS[n - 1], at: day(STEPS[n - 1]).getTime() } : { step: 0, days: 0, at: Date.now() + 6e5 }; }
  function grade(id, k, g, live) {
    var s = known(id), a = after(id, k, g); s[k] = [a.step, a.at]; if (live) Object.keys(s).forEach(function (x) { if (live.indexOf(x) < 0 && s[x][1] < Date.now() - 200 * DAY) delete s[x]; });
    try { LS.setItem(KEY + id, JSON.stringify(s)); } catch (e) {}
  }
  function tasks(html) {
    if (!/data-due="/.test(html || "")) return [];
    return [].map.call(parse(html).querySelectorAll('ul.checklist>li[data-due]:not([data-checked="true"])'), function (li) { li.querySelectorAll("ul,ol").forEach(function (x) { x.remove(); }); return { due: li.getAttribute("data-due"), text: li.textContent.replace(/[\s\u200b]+/g, " ").trim() }; });
  }
  function when(s) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s); if (!m) return ""; var d = new Date(+m[1], m[2] - 1, +m[3]), n = Math.round((d - day()) / DAY);
    return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : d.toLocaleDateString(undefined, d.getFullYear() === new Date().getFullYear() ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" });
  }
  function all(notes) {
    var t = [], c = 0, end = iso(day());
    notes.forEach(function (n) { if (n.trashed || n.kind) return; tasks(n.html).forEach(function (x) { t.push({ id: n.id, note: n.title, due: x.due, text: x.text }); }); var L = cards(n.html); if (L.length) c += due(n.id, L).length; });
    t.sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; }); return { tasks: t, now: t.filter(function (x) { return x.due <= end; }), cards: c };
  }
  function remind(notes, say) {
    var k = "hub-due-said", t = iso(day()); if (LS.getItem(k) === t) return; var a = all(notes), n = a.now.length; if (!n) return; try { LS.setItem(k, t); } catch (e) { return; }
    var text = n === 1 ? (a.now[0].text || "1 to-do") + " is due" : n + " to-dos are due";
    if (LS.getItem("hub-remind") === "1" && window.Notification && Notification.permission === "granted") { try { new Notification("Spacebar", { body: text, icon: "/logo.svg", tag: "due" }).onclick = function () { window.focus(); }; return; } catch (e) { /* phones only allow it from a service worker */ } } say(text);
  }
  window.HubDue = { cards: cards, due: due, after: after, grade: grade, tasks: tasks, when: when, day: day, iso: iso, all: all, remind: remind };
})();

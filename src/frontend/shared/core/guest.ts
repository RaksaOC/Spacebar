/* Spacebar without an account: everything works and stays in this browser, up to MAX. Past that, and for what needs an account
   (sharing, the phone, a lot of AI), one small window offers to make one. In the desktop app it stays on the computer and has no limits. Signing in brings the notes along (sync.ts merges them). */

export interface SAYState {
  notes: string;
  files: string;
  chars: string;
  ai: string;
  share: string;
  phone: string;
  see: string;
}

(function () {
  "use strict";
  var MAX: any = { notes: 5, files: 5, chars: 20000 }, used: (() => { notes: number; files: number; chars: number; }) = null!, open: HTMLDialogElement = null!, pill: HTMLButtonElement = null!;
  var SAY: any = { notes: "You\u2019ve filled your " + MAX.notes + " guest notes", files: "Guests can keep " + MAX.files + " files", chars: "You\u2019ve filled the guest space", ai: "Sign in to keep using AI", share: "Sign in to share", phone: "Sign in to connect your phone", see: "You\u2019re a guest" };
  /* the desktop app without an account */
  function mine() { return on() && !!StudyHubSync.local; }
  var OWN: Record<string, string> = { ai: "Sign in to use AI", see: "On this computer" };
  function on() { return !!window.StudyHubSync && !StudyHubSync.user(); }
  function go(fresh: boolean) { location.href = "/login?" + (fresh ? "new=1&" : "") + "next=" + encodeURIComponent(location.pathname + location.search); }
  function gate(kind: string) {
    if (open) return; var u = used(), here = mine(), title = (here && OWN[kind]) || (SAY as Record<string, string>)[kind], d = open = document.createElement("dialog"); d.className = "dlg gst-dlg"; d.setAttribute("aria-label", title);
    var row = function (name: string, n: number, max: number, text: string) { var p = Math.min(100, Math.round(n / max * 100)); return '<div class="gst-r' + (n >= max ? " full" : "") + '"><span>' + name + "</span><b>" + text + '</b><i><u style="width:' + p + '%"></u></i></div>'; };
    d.innerHTML = '<button class="ib gst-x" type="button" data-g="x" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h3>' + title + "</h3><p>" + (here ? "Sign in and your work syncs to your account." : "An account is free, and what you\u2019ve made comes with you.") + "</p>" +
      (here ? "<br>" : '<div class="gst-m">' + row("Notes", u.notes, MAX.notes, u.notes + " of " + MAX.notes) + row("Files", u.files, MAX.files, u.files + " of " + MAX.files) + row("Writing", u.chars, MAX.chars, Math.min(100, Math.floor(u.chars / MAX.chars * 100)) + "%") + "</div>") +
      '<div class="gst-b"><button type="button" class="btn primary" data-g="new">Create an account</button><button type="button" class="btn" data-g="in">Sign in</button></div>';
    d.addEventListener("click", function (e) { var b = (e.target as HTMLElement).closest("[data-g]"), g = b && b.dataset.g; if (g === "new" || g === "in") return go(g === "new"); if (e.target === d || g === "x") d.close(); });
    d.addEventListener("close", function () { d.remove(); open = null!; }); document.body.appendChild(d); d.showModal(); d.querySelector("[data-g=new]").focus();
  }
  /* is there room for n more? If not, say so */
  function room(kind: string, n?: number) { if (!on() || mine() || (used() as Record<string, number>)[kind] + (n || 1) <= MAX[kind]) return true; gate(kind); return false; }
  function paint() {
    var foot = document.querySelector(".side-foot"); if (!foot || !used) return; if (!on()) { if (pill) { pill.remove(); pill = null!; } return; }
    if (!pill) { pill = document.createElement("button"); pill.type = "button"; pill.className = "gst-p"; pill.addEventListener("click", function () { gate("see"); }); foot.insertBefore(pill, foot.lastElementChild); }
    var u = used(), t = mine() ? "On this computer" : u.notes + " of " + MAX.notes + " guest notes"; if (pill.textContent !== t) pill.textContent = t; pill.style.setProperty("--p", mine() ? "0%" : Math.min(100, Math.max(u.notes / MAX.notes, u.chars / MAX.chars) * 100) + "%");
  }
  window.HubGuest = { on: on, gate: gate, room: room, paint: paint, MAX: MAX,
    /* f() -> { notes, files, chars }, and the places people write in: typing and pasting stop at the limit, deleting never does */
    start: function (f, inside) {
      used = f; paint();
      document.addEventListener("beforeinput", function (e) { if (/^insert/.test(e.inputType) && inside(e.target) && on() && !mine() && used().chars >= MAX.chars) { e.preventDefault(); gate("chars"); } }, true);
      document.addEventListener("paste", function (e) { if (!inside(e.target) || !on() || mine() || !e.clipboardData) return; if (used().chars + e.clipboardData.getData("text/plain").length > MAX.chars) { e.preventDefault(); e.stopPropagation(); gate("chars"); } }, true);
    } };
})();

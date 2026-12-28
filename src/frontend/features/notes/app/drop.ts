/* Dragging things in from a web page or the computer: what a drag carries, and the places that take it besides the note itself (typing.ts) */
NotesApp.part(function (App) {
  "use strict";
  var aiEl = App.aiEl, esc = App.esc, toast = App.toast;
  App.webDrag = webDrag; App.webOf = webOf; App.dropNew = dropNew;
  function types(e: DragEvent) { return ([] as string[]).slice.call(e.dataTransfer && e.dataTransfer.types || []); }
  function files(e: DragEvent) { return types(e).indexOf("Files") >= 0; }
  /* words or a link, not a file and not something of ours. A text box takes its own */
  function webDrag(e: DragEvent) {
    var t = types(e), on = App.nodeEl(e.target as Node) as HTMLElement;
    return !App.dragNode && !App.dragImg && !files(e) && t.some(function (x) { return /^text\/(html|plain|uri-list)$/.test(x); }) && !(on && on.closest("input,textarea,[contenteditable=true]"));
  }
  /* link: when it is one link and nothing else, as from the address bar */
  function webOf(d: DataTransfer) {
    var html = d.getData("text/html"), text = d.getData("text/plain").trim(), uri = d.getData("text/uri-list").split(/\r?\n/).filter(function (x) { return x && x[0] !== "#"; })[0] || text;
    return { html: html, text: text || uri, link: /^https?:\/\/\S+$/i.test(uri) && !/<img[\s>]/i.test(html) ? uri : "" };
  }
  /* a link becomes that page as a note, anything else a note with it in, in the folder it was dropped on */
  function dropNew(d: DataTransfer, folder: string) {
    var w = webOf(d); if (w.link) return w.link.indexOf(location.origin + "/") === 0 ? undefined : App.clipPage(w.link, folder); if (!w.html && !w.text) return;
    var u = WebPics.only(d); if (u) { App.newNote("blank", { name: "Picture", folder: folder }); return App.webPic(u); }
    var b = document.createElement("div"); b.innerHTML = w.html ? App.clean(w.html.replace(/<!--[\s\S]*?-->/g, "")) : w.text.split(/\n+/).map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("");
    var h = b.firstElementChild, words = b.textContent.replace(/\s+/g, " ").trim(); if (!words && !b.querySelector("img")) return toast(NoteClean.noPic);
    var title = h && /^H[1-3]$/.test(h.tagName) ? h.textContent.replace(/\s+/g, " ").trim() : ""; if (title) h!.remove(); else title = words.length > 60 ? words.slice(0, 60).replace(/\s+\S*$/, "") + "\u2026" : words;
    App.newNote("blank", { title: title.slice(0, 200), html: b.innerHTML, folder: folder });
  }
  /* a picture on the AI panel is read as text */
  function lit(on: boolean) { aiEl.classList.toggle("drop-on", on); }
  aiEl.addEventListener("dragover", function (e: DragEvent) { if (!files(e)) return; e.preventDefault(); e.dataTransfer!.dropEffect = "copy"; lit(true); });
  aiEl.addEventListener("dragleave", function (e: DragEvent) { if (!aiEl.contains(e.relatedTarget as Node)) lit(false); });
  aiEl.addEventListener("drop", function (e: DragEvent) {
    if (!files(e)) return; e.preventDefault(); lit(false); var p = ([] as File[]).filter.call(e.dataTransfer!.files, function (f) { return /^image\//.test(f.type); })[0];
    if (!App.cur || App.cur.trashed) return toast("Open a note first."); if (!p) return toast("Drop a picture here to get its text."); App.readPhoto(p);
  });
  /* a file let go where nothing takes it: the browser would open it and leave the page */
  ["dragover", "drop"].forEach(function (k) { addEventListener(k, function (e) { var d = e as DragEvent; if (d.defaultPrevented || !files(d) || (d.target as HTMLElement).closest && (d.target as HTMLElement).closest("input[type=file]")) return; d.preventDefault(); d.dataTransfer!.dropEffect = "none"; }); });
});

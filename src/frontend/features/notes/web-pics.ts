/* Pictures from web pages: what is in a drag that comes from one, and getting the picture itself (through api/picture, as other sites don't let us read theirs).
   WebPics.has(dt)      could this drag be a picture or a link from a page? (while it is over us the browser only says what kinds of data it has)
   WebPics.urls(dt)     the addresses of the pictures in a drop
   WebPics.only(dt)     the address, when a drop is one picture and no words
   WebPics.get(u)       -> the picture, as a file
   WebPics.list(page)   -> [{ u, t: a small one, a: what it is of }], the pictures on a page */
(function () {
  "use strict";
  var IMG = /\.(png|jpe?g|gif|webp|avif|bmp|svg)([?#]|$)/i, OK = /^(https?:\/\/|data:image\/)/i;
  function has(dt: DataTransfer | null) { return !!dt && ([] as string[]).indexOf.call(dt.types || [], "text/uri-list") >= 0; }
  function urls(dt: DataTransfer) {
    var uri = dt.getData("text/uri-list").split(/\r?\n/).filter(function (x) { return x && x[0] !== "#"; })[0] || "", h = dt.getData("text/html"), out: string[] = [];
    if (h) new DOMParser().parseFromString(h, "text/html").querySelectorAll("img").forEach(function (i) { var s = i.getAttribute("src") || ""; if (OK.test(s)) out.push(s); });
    if (out.length < 2 && IMG.test(uri.split(/[?#]/)[0]) && OK.test(uri) && !/^https?:\/\/[^\/]*\bwiki[^\/]*\/wiki\//i.test(uri)) out = [uri]; /* the picture the page is showing, not the small one its code names */
    return out;
  }
  function only(dt: DataTransfer) { var l = urls(dt), h = dt.getData("text/html"); return l.length === 1 && !(h && new DOMParser().parseFromString(h, "text/html").body.textContent.trim()) ? l[0] : ""; }
  function named(u: string, type: string) { var n = ""; try { if (!/^data:/i.test(u)) n = decodeURIComponent(new URL(u).pathname.split("/").pop() || ""); } catch (e) {} return n.slice(0, 120) || "picture." + (type.split("/")[1] || "png").replace("svg+xml", "svg"); }
  function get(u: string): Promise<File> {
    var m = /^data:(image\/(?:png|jpe?g|gif|webp|avif|bmp));base64,([a-z0-9+\/=\s]+)$/i.exec(u);
    if (m) { try { return Promise.resolve(new File([Uint8Array.from(atob(m[2].replace(/\s/g, "")), function (c) { return c.charCodeAt(0); })], named(u, m[1]), { type: m[1].toLowerCase() })); } catch (e) { return Promise.reject(e); } }
    return fetch("/api/picture", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: u }) }).then(function (r) { if (!r.ok) throw new Error("" + r.status); return r.blob(); }).then(function (b) { return new File([b], named(u, b.type), { type: b.type }); });
  }
  function list(page: string): Promise<WebPic[]> {
    return fetch("/api/picture", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ page: page }) }).then(function (r) { return r.ok ? r.json() : { pics: [] }; }).then(function (j) { return Array.isArray(j.pics) ? j.pics : []; });
  }
  window.WebPics = { has: has, urls: urls, only: only, get: get, list: list };
})();

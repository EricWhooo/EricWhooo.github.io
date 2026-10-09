/* Shared behaviour for every page. No libraries, no build step. */
(function () {
  "use strict";

  /* ---- "Last updated" in the footer: uses the date GitHub Pages last deployed the page */
  document.querySelectorAll("[data-last-updated]").forEach(function (el) {
    var d = new Date(document.lastModified);
    if (!isNaN(d)) {
      el.textContent = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
      el.setAttribute("datetime", d.toISOString().slice(0, 10));
    }
  });

  /* ---- Selected / All publications switch */
  var sw = document.querySelector("[data-pub-switch]");
  var list = document.querySelector("[data-pubs]");
  var count = document.querySelector("[data-pub-count]");
  if (sw && list) {
    var items = Array.prototype.slice.call(list.querySelectorAll(".pub"));
    var apply = function (showAll) {
      list.dataset.view = showAll ? "all" : "selected";
      sw.setAttribute("aria-checked", String(showAll));
      var shown = 0;
      items.forEach(function (item) {
        var hidden = !showAll && item.dataset.selected === "false";
        // hidden papers are removed from keyboard/screen-reader order too
        if (hidden) { item.setAttribute("aria-hidden", "true"); item.inert = true; }
        else { item.removeAttribute("aria-hidden"); item.inert = false; shown++; }
      });
      if (count) count.textContent = shown + " of " + items.length;
    };
    sw.addEventListener("click", function () {
      apply(sw.getAttribute("aria-checked") !== "true");
    });
    apply(false);
  }

  /* ---- Home page photo strip: first 4 photos marked featured in photos.js */
  var strip = document.querySelector("[data-photo-strip]");
  if (strip && window.PHOTOS) {
    var base = strip.dataset.base || "";
    window.PHOTOS.filter(function (p) { return p.featured; }).slice(0, 4).forEach(function (p) {
      var fig = document.createElement("figure");
      var link = document.createElement("a");
      link.href = base + "photography/";
      link.setAttribute("aria-label", "Open photography: " + p.place + ", " + p.year);
      var img = document.createElement("img");
      img.src = base + "assets/photos/web/thumb/" + p.file;
      img.alt = p.alt || p.place;
      img.loading = "lazy";
      img.decoding = "async";
      link.appendChild(img);
      fig.appendChild(link);
      fig.appendChild(caption(p));
      strip.appendChild(fig);
    });
  }

  function caption(p) {
    var cap = document.createElement("figcaption");
    cap.className = "meta";
    var place = document.createElement("span");
    place.textContent = p.place;
    var year = document.createElement("span");
    year.className = "year";
    year.textContent = p.year;
    cap.appendChild(place);
    cap.appendChild(year);
    return cap;
  }
  window.__photoCaption = caption;
})();

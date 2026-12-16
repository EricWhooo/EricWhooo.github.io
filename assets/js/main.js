/* Shared behaviour for every page. No libraries, no build step. */
(function () {
  "use strict";

  var toggle = document.querySelector(".pub-switch");
  if (toggle) {
    var list = document.getElementById(toggle.getAttribute("aria-controls"));
    var otherPapers = list.querySelectorAll('[data-selected="false"]');

    function showPapers(all) {
      toggle.setAttribute("aria-checked", String(all));
      otherPapers.forEach(function (paper) { paper.inert = !all; });
    }

    showPapers(false);
    toggle.hidden = false;
    toggle.addEventListener("click", function (event) {
      var view = event.target.dataset.view;
      var all = view ? view === "all" : toggle.getAttribute("aria-checked") !== "true";
      list.classList.add("can-animate");
      showPapers(all);
    });
  }

  /* ---- Home page photo strip: first 4 photos marked featured in photos.js */
  var strip = document.querySelector("[data-photo-strip]");
  if (strip && window.PHOTOS) {
    window.PHOTOS.filter(function (p) { return p.featured; }).slice(0, 4).forEach(function (p) {
      var fig = document.createElement("figure");
      var link = document.createElement("a");
      link.href = "photography/";
      link.setAttribute("aria-label", "Open photography: " + p.place + ", " + p.year);
      var img = document.createElement("img");
      img.src = "assets/photos/web/thumb/" + p.file;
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

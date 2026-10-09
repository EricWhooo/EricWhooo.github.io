/* Photography page: photo grid + full-screen viewer. Photos come from photos.js. */
(function () {
  "use strict";
  var grid = document.querySelector("[data-gallery]");
  if (!grid || !window.PHOTOS) return;

  var base = grid.dataset.base || "";
  var visible = window.PHOTOS;

  var countEl = document.querySelector("[data-photo-count]");
  if (countEl) countEl.textContent = visible.length + " frames";

  /* ---- Grid */
  function render() {
    grid.innerHTML = "";
    visible.forEach(function (p, i) {
      var fig = document.createElement("figure");
      fig.style.animationDelay = Math.min(i * 40, 400) + "ms";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "frame";
      btn.setAttribute("aria-label", "View larger: " + p.place + ", " + p.year);
      var img = document.createElement("img");
      img.src = base + "assets/photos/web/thumb/" + p.file;
      img.alt = p.alt || p.place;
      img.loading = "lazy";
      img.decoding = "async";
      btn.appendChild(img);
      btn.addEventListener("click", function () { open(i); });
      fig.appendChild(btn);
      fig.appendChild(window.__photoCaption(p));
      grid.appendChild(fig);
    });
  }

  /* ---- Lightbox */
  var lb = document.querySelector("[data-lightbox]");
  var lbImg = lb.querySelector("img");
  var lbPlace = lb.querySelector("[data-lb-place]");
  var lbYear = lb.querySelector("[data-lb-year]");
  var lbIndex = lb.querySelector("[data-lb-index]");
  var at = 0;

  function show(i) {
    at = (i + visible.length) % visible.length;
    var p = visible[at];
    lbImg.src = base + "assets/photos/web/" + p.file;
    lbImg.alt = p.alt || p.place;
    lbPlace.textContent = p.place;
    lbYear.textContent = p.year;
    lbIndex.textContent = (at + 1) + " / " + visible.length;
  }
  function open(i) {
    show(i);
    if (typeof lb.showModal === "function") lb.showModal(); else lb.setAttribute("open", "");
  }
  function close() { if (lb.open) lb.close(); }

  lb.querySelector("[data-lb-close]").addEventListener("click", close);
  lb.querySelector("[data-lb-prev]").addEventListener("click", function () { show(at - 1); });
  lb.querySelector("[data-lb-next]").addEventListener("click", function () { show(at + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-stage")) close(); });
  lb.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });

  render();
})();

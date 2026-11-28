/* ==========================================================================
   Nora Ramli — small site behaviours (plain JavaScript, no libraries)
   ========================================================================== */

/* ---------- Phone menu (every page) ----------
   Below 768px the links fold away behind a "Menu" button, which opens them
   and becomes "Close". The Escape key also closes it. Without JavaScript the
   button stays hidden and the links stay visible. */

document.querySelectorAll(".site-header").forEach(function (header) {
  var button = header.querySelector(".menu-toggle");
  if (!button) return;

  function setOpen(open) {
    header.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.textContent = open ? "Close" : "Menu";
  }

  header.classList.add("has-menu");
  button.hidden = false;

  button.addEventListener("click", function () {
    setOpen(button.getAttribute("aria-expanded") !== "true");
  });

  // Choosing a link folds the menu away, so the part of the page it leads to is in view
  header.querySelectorAll(".site-nav a").forEach(function (link) {
    link.addEventListener("click", function () { setOpen(false); });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && header.classList.contains("is-open")) {
      setOpen(false);
      button.focus();
    }
  });
});

/* ---------- The seedling hint (Home) ----------
   Each time Home opens, the name shows beside the seedling (set in index.html
   before the page paints), then folds in after a moment, a hint that pointing
   at the seedling brings it back. */

if (document.documentElement.classList.contains("seedling-hint")) {
  setTimeout(function () {
    document.documentElement.classList.remove("seedling-hint");
  }, 1500);
}

/* ---------- Write to me (every page) ----------
   The cream pencil envelope draws itself once, line by line, when the band
   comes into view. For visitors who reduce motion, it is simply there. */
(function () {
  var band = document.querySelector(".write-band");
  if (!band || !window.IntersectionObserver || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
  var lines = band.querySelectorAll(".envelope-line");
  band.classList.add("is-waiting");
  var watcher = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    watcher.disconnect();
    lines.forEach(function (line, i) {
      var L = line.getTotalLength(), wait = i * 350;
      line.style.strokeDasharray = L;
      line.style.strokeDashoffset = L;
      line.classList.add("is-drawing");
      line.getBoundingClientRect();
      line.style.transition = "stroke-dashoffset 1200ms cubic-bezier(.4,.1,.3,1) " + wait + "ms";
      line.style.strokeDashoffset = 0;
      setTimeout(function () { line.style.transition = line.style.strokeDasharray = line.style.strokeDashoffset = ""; }, 1300 + wait);
    });
    band.classList.remove("is-waiting");
  }, { threshold: 0.5 });
  watcher.observe(band.querySelector(".envelope"));
})();

/* ---------- The five fields (Home) ----------
   Each field has a small pencil sketch (mortar and pestle, open book, speaking trumpet,
   two figures, seedling). They draw themselves in turn once the fields are seen, and
   again when pointed at. For visitors who reduce motion, they are simply there. */
(function () {
  var fields = document.querySelectorAll(".fields li");
  if (!fields.length) return;
  var NS = "http://www.w3.org/2000/svg";
  var still = !window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

  // Draws an SVG's lines one after another; a filled shape fades in at the end
  function drawLines(svg, total, startDelay) {
    if (still) return;
    var lines = svg.querySelectorAll("path:not(.fill), rect, line");
    var lengths = [], sum = 0;
    lines.forEach(function (p) { var L = p.getTotalLength ? p.getTotalLength() : 100; lengths.push(L); sum += L; });
    var delay = startDelay || 0;
    lines.forEach(function (p, k) {
      var L = lengths[k], d = total * L / sum;
      p.style.transition = "none";
      p.style.strokeDasharray = L;
      p.style.strokeDashoffset = L;
      p.getBoundingClientRect();
      p.style.transition = "stroke-dashoffset " + Math.round(d) + "ms ease-in-out " + Math.round(delay) + "ms";
      p.style.strokeDashoffset = 0;
      delay += d;
    });
    svg.querySelectorAll(".fill").forEach(function (f) {
      f.style.transition = "none"; f.style.opacity = 0; f.getBoundingClientRect();
      f.style.transition = "opacity .6s ease " + Math.round(delay) + "ms"; f.style.opacity = "";
    });
  }
  function whenSeen(el, then, threshold) {
    if (still || !window.IntersectionObserver) return;
    var o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      o.disconnect(); then();
    }, { threshold: threshold || 0.5 });
    o.observe(el);
  }

  var SKETCH = [
    "M5 21h30c0 9-6 14-15 14S5 30 5 21z M14 35v3h12v-3 M23 19L33 5 M31 4l4 2",
    "M3 11c6-3 12-3 17 1 5-4 11-4 17-1v21c-6-3-12-3-17 1-5-4-11-4-17-1z M20 12v21 M7 16c3-1 6-1 9 0 M7 20c3-1 6-1 9 0 M24 16c3-1 6-1 9 0 M24 20c3-1 6-1 9 0",
    "M5 17v7h5l17 9V8l-17 9z M10 24l2 9h4l-2-8 M31 15c2 3 2 8 0 11 M34 11c4 5 4 14 0 19",
    "M13 10a4 4 0 1 0 0.1 0z M4 33c0-9 4-13 9-13s9 4 9 13 M27 10a4 4 0 1 0 0.1 0z M18 33c0-9 4-13 9-13s9 4 9 13",
    "M20 37V21 M20 24c-7-8-14-5-14-5 3 7 9 9 14 5z M20 21c5-9 13-7 13-7-2 7-8 10-13 7z M13 37h14"
  ];

  // Each field's sketch, set before its name
  fields.forEach(function (li, k) {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "stop-sketch");
    svg.setAttribute("viewBox", "0 0 40 40");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    SKETCH[k].split(" M").forEach(function (d, i) {
      var p = document.createElementNS(NS, "path");
      p.setAttribute("d", (i ? "M" : "") + d);
      svg.appendChild(p);
    });
    li.insertBefore(svg, li.firstChild);
    li.addEventListener("mouseenter", function () { drawLines(svg, 900); });
  });
  if (!still) {
    fields.forEach(function (li) { li.querySelectorAll(".stop-sketch path").forEach(function (p) { var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; }); });
    whenSeen(fields[0].parentNode, function () {
      fields.forEach(function (li, k) { drawLines(li.querySelector(".stop-sketch"), 1100, 250 + k * 450); });
    }, 0.3);
  }

})();

/* ---------- Paper (every page): the faintest grain on white ---------- */
(function () {
  var size = 420;
  var sheet = document.createElement("canvas");
  var brush = sheet.getContext && sheet.getContext("2d");
  if (!brush) return;
  sheet.width = sheet.height = size;
  var seed = 21;
  function random() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var dots = brush.createImageData(size, size);
  for (var i = 0; i < size * size; i++) {
    dots.data[i * 4] = 70;
    dots.data[i * 4 + 1] = 66;
    dots.data[i * 4 + 2] = 58;
    dots.data[i * 4 + 3] = random() * 3; // barely there
  }
  brush.putImageData(dots, 0, 0);
  document.body.style.backgroundImage = "url(" + sheet.toDataURL("image/png") + ")";
})();

/* ---------- Header (every page but Home, which sets its own) ----------
   Turns solid, with its line, once the page has moved under it. */
(function () {
  var header = document.querySelector(".site-header");
  if (!header || document.body.classList.contains("page-home")) return;
  function settle() { header.classList.toggle("is-solid", window.scrollY > 24); }
  window.addEventListener("scroll", settle, { passive: true });
  settle();
})();

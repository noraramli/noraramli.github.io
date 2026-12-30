/* ==========================================================================
   Nora Ramli — Home only (plain JavaScript)
   Loading screen, the arrival, and the pencil window. Everything is already
   on the page; this file only hides things in order to draw them in. Without
   it, or with reduced motion, the page is simply complete.
   ========================================================================== */

(function () {
  var root = document.documentElement;
  window.homeReady = true; // tells the safety net in index.html that this file arrived

  function $(selector) { return document.querySelector(selector); }
  function all(selector) { return Array.prototype.slice.call(document.querySelectorAll(selector)); }
  function wait(ms) { return new Promise(function (done) { setTimeout(done, ms); }); }

  // The paper's grain is laid by assets/site.js, as on every page

  /* ---------- Header: turns solid once the page moves under it ---------- */

  var header = $(".site-header");
  function settleHeader() {
    header.classList.toggle("is-solid", window.scrollY > 24);
    // Over a green band the header goes green too
    header.classList.toggle("on-forest", all("[data-forest]").some(function (band) {
      var box = band.getBoundingClientRect();
      return box.top <= 34 && box.bottom >= 34;
    }));
  }
  window.addEventListener("scroll", settleHeader, { passive: true });
  settleHeader();

  /* ---------- The phonograph: music on and off, only ever by choice ---------- */

  var music = window.homeMusic;
  var sound = $(".sound");

  function showMusic() {
    var on = music.isPlaying();
    sound.classList.toggle("is-playing", on);
    $(".sound-label").textContent = on ? "Music on" : "Music off";
  }

  // The phonograph's own button is set up by assets/home-music.js, on every page

  /* ---------- The mantel clock tells the visitor's own time ---------- */

  function setClock() {
    var now = new Date();
    var minutes = now.getMinutes();
    var hours = now.getHours() % 12 + minutes / 60;
    $(".clock-hour").setAttribute("transform", "rotate(" + hours * 30 + " 865 564)");
    $(".clock-minute").setAttribute("transform", "rotate(" + minutes * 6 + " 865 564)");
  }

  // The second hand starts at the visitor's own second, then ticks round once a minute
  var second = $(".clock-second");
  if (second) second.style.animationDelay = -(new Date().getSeconds()) + "s";
  setClock();
  setInterval(setClock, 20000);

  /* ---------- Pencil: draw one line from its start to its end ---------- */

  function draw(path, duration, delay) {
    var length = path.getTotalLength();
    path.style.strokeDasharray = length;
    path.style.strokeDashoffset = length;
    path.getBoundingClientRect(); // makes the browser note the starting point
    path.classList.add("is-drawing");
    path.style.transition = "stroke-dashoffset " + duration + "ms cubic-bezier(.4,.1,.3,1) " + (delay || 0) + "ms";
    path.style.strokeDashoffset = 0;
    setTimeout(function () { // finished: leave an ordinary line behind
      path.style.transition = path.style.strokeDasharray = path.style.strokeDashoffset = "";
    }, duration + (delay || 0) + 100);
    return duration + (delay || 0);
  }

  /* ---------- The window ----------
     It sits on the page like a picture, on every device, and scrolling stays the visitor's own.
     Its four paintings turn by themselves, three seconds each, round and round for as long as
     the window is on screen, the credit beneath changing with them. For visitors who reduce
     motion, the page stays still. */

  var arrival = $(".arrival");
  var paints = all(".season-paint");

  // The first painting comes with the page; the other three follow quietly
  function fetchSeasons() {
    paints.forEach(function (paint) {
      if (!paint.dataset.src) return;
      paint.sizes = paints[0].sizes;
      paint.srcset = paint.dataset.srcset;
      paint.src = paint.dataset.src;
      paint.removeAttribute("data-src");
      paint.hidden = false;
    });
  }

  function turnSeasons() {
    var credits = all(".win-credit-line");
    var now = 0;
    var timer;
    var inView = false;

    // The next painting fades in over the last one, which stays beneath it until it is covered
    function show(index) {
      paints.forEach(function (paint, i) {
        paint.classList.toggle("is-last", i === now && i !== index);
        paint.classList.toggle("is-now", i === index);
      });
      credits.forEach(function (credit, i) { credit.classList.toggle("is-now", i === index); });
      now = index;
    }

    function turn() {
      var next = (now + 1) % paints.length;
      if (paints[next].complete && paints[next].naturalWidth) show(next); // else it is still on its way: wait for it
      timer = setTimeout(turn, 3000);
    }

    // The paintings rest while the window is off screen or the tab is hidden
    function settle() {
      clearTimeout(timer);
      if (inView && !document.hidden && !root.classList.contains("is-loading")) timer = setTimeout(turn, 3000);
    }

    show(0);
    arrival.classList.add("is-turning");
    var watch = new IntersectionObserver(function (entries) {
      inView = entries[entries.length - 1].isIntersecting;
      settle();
    });
    watch.observe($(".win-glass"));
    document.addEventListener("visibilitychange", settle);
    var lifted = new MutationObserver(function () { // once, as the loading page lifts
      if (root.classList.contains("is-loading")) return;
      lifted.disconnect();
      settle();
    });
    if (root.classList.contains("is-loading")) lifted.observe(root, { attributes: true, attributeFilter: ["class"] });

    return function () {
      clearTimeout(timer);
      watch.disconnect();
      lifted.disconnect();
      document.removeEventListener("visibilitychange", settle);
      show(0);
      arrival.classList.remove("is-turning");
    };
  }

  /* ---------- Three habits, one thread ----------
     Wider screens: the thread laid across the screen, with a habit at each of three points.
     Phones: the three in order. Scrolling passes through it as through any other part. */

  var how = $(".how");
  var habits = all(".habit");

  // Wider screens: the thread runs across the screen, a habit hanging from each of three points
  function layThread() {
    var board = $(".habits");
    var thread = $(".thread-line");
    how.classList.add("is-laid");

    // The thread is measured to the screen: down to the first habit, up over the second,
    // down to the third, leaving room for the words above and below
    var points = [];
    function measure() {
      var width = board.offsetWidth;
      var height = board.offsetHeight;
      var edge = (window.innerWidth - width) / 2;
      var room = 172;
      var high = Math.max(height * 0.36, room);
      var low = Math.min(height * 0.64, height - room);
      points = [[0.17, low], [0.5, high], [0.83, low]].map(function (at) { return [edge + width * at[0], at[1]]; });
      var reach = width * 0.13;
      var end = window.innerWidth;
      habits.forEach(function (habit, i) {
        habit.style.setProperty("--x", [17, 50, 83][i] + "%");
        habit.style.setProperty("--y", points[i][1] + "px");
      });
      thread.setAttribute("d",
        "M-20 " + (low - 70) +
        " C" + points[0][0] * 0.45 + " " + (low - 70) + " " + (points[0][0] - reach * 0.6) + " " + low + " " + points[0].join(" ") +
        " C" + (points[0][0] + reach) + " " + low + " " + (points[1][0] - reach) + " " + high + " " + points[1].join(" ") +
        " C" + (points[1][0] + reach) + " " + high + " " + (points[2][0] - reach) + " " + low + " " + points[2].join(" ") +
        " C" + (points[2][0] + reach * 0.6) + " " + low + " " + (end - (end - points[2][0]) * 0.45) + " " + (low - 70) + " " + (end + 20) + " " + (low - 70));
    }

    measure();
    function again() { requestAnimationFrame(measure); } // a new screen size: measured afresh
    window.addEventListener("resize", again);

    return function () {
      window.removeEventListener("resize", again);
      how.classList.remove("is-laid");
      habits.forEach(function (habit) { habit.removeAttribute("style"); });
    };
  }

  /* ---------- From the library: three volumes on a shelf ----------
     Gives each book a pencil cover. One stands in the middle; choosing it opens it.
     Arrows, dots, the arrow keys and a swipe bring the others to the middle. */

  // The same pencil marks on every visit
  function seeded(seed) {
    return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  }
  function fixed(x) { return x.toFixed(1); }

  // Cross-hatched cloth, a spine with raised bands, a ruled border and a panel for the title
  function coverDrawing(seed, slant) {
    var r = seeded(seed), W = 270, H = 369, k, j, y, lines = "", s = "";
    for (k = -H; k < W + H; k += 7) {
      j = (r() - 0.5) * 1.5;
      lines += '<line x1="' + fixed(k + j) + '" y1="0" x2="' + fixed(k + j + H * Math.tan(slant)) + '" y2="' + H + '" stroke-width="' + (0.45 + r() * 0.35).toFixed(2) + '" opacity="' + (0.22 + r() * 0.16).toFixed(2) + '"/>';
    }
    for (k = -H; k < W + H; k += 12.6) {
      lines += '<line x1="' + fixed(k) + '" y1="0" x2="' + fixed(k - H * Math.tan(slant) * 0.6) + '" y2="' + H + '" stroke-width=".4" opacity=".12"/>';
    }
    s += '<clipPath id="cloth-' + seed + '"><rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '"/></clipPath><g clip-path="url(#cloth-' + seed + ')">' + lines + "</g>";
    for (y = 4; y < H - 4; y += 3.2) s += '<line x1="3" y1="' + fixed(y) + '" x2="22" y2="' + fixed(y + r() - 0.5) + '" stroke-width=".6" opacity=".35"/>';
    s += '<path d="M22 2 L22 ' + (H - 2) + " M25 2 L25 " + (H - 2) + '" stroke-width="1.2"/>';
    [40, 62, H - 62, H - 40].forEach(function (y) { s += '<path d="M3 ' + y + " C10 " + (y - 3) + " 15 " + (y - 3) + " 22 " + y + '" stroke-width="1.3"/>'; });
    s += '<path d="M2 2 L' + (W - 2) + " 2 L" + (W - 2) + " " + (H - 2) + " L2 " + (H - 2) + ' Z" stroke-width="2"/>';
    s += '<path d="M40 20 L' + (W - 18) + " 20 L" + (W - 18) + " " + (H - 20) + " L40 " + (H - 20) + ' Z" stroke-width="1.1"/>';
    s += '<path d="M46 26 L' + (W - 24) + " 26 L" + (W - 24) + " " + (H - 26) + " L46 " + (H - 26) + ' Z" stroke-width=".7" opacity=".7"/>';
    [[40, 20], [W - 18, 20], [40, H - 20], [W - 18, H - 20]].forEach(function (c) {
      s += '<path d="M' + (c[0] - 5) + " " + c[1] + " L" + c[0] + " " + (c[1] - 5) + " L" + (c[0] + 5) + " " + c[1] + " L" + c[0] + " " + (c[1] + 5) + ' Z" stroke-width=".8" fill="#fff"/>';
    });
    s += '<rect x="56" y="' + (H / 2 - 62) + '" width="' + (W - 96) + '" height="124" fill="#fff" stroke="none" opacity=".92"/>';
    s += '<path d="M56 ' + (H / 2 - 62) + " L" + (W - 40) + " " + (H / 2 - 62) + " L" + (W - 40) + " " + (H / 2 + 62) + " L56 " + (H / 2 + 62) + ' Z" stroke-width=".8" opacity=".6"/>';
    // Computers draw the pencil grain as they go; touch screens have it drawn once (see penCovers)
    return (fineScreen ? '<g filter="url(#graphite)">' : "<g>") + s + "</g>";
  }
  var fineScreen = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var ornament = '<svg class="cover-ornament" viewBox="0 0 46 10" aria-hidden="true" focusable="false"><path d="M2 5 L18 5 M28 5 L44 5 M23 1 L27 5 L23 9 L19 5 Z" fill="none" stroke="#45443F" stroke-width="1"/></svg>';

  // The pencil grain is the costliest thing to draw, and a tablet or phone would draw it afresh
  // each time a book turns. So there each cover is drawn once, grain and all, early on, and kept
  // as a finished picture: turning a book then only moves the picture. Until it is ready, or if
  // the browser cannot make it, the clean drawing beneath shows instead.
  function penCovers() {
    var fronts = all(".book-front > svg:first-child");
    var edge = 6; // room round the cover for the pencil's wander
    var box = [-edge, -edge, 270 + 2 * edge, 369 + 2 * edge];
    var grain = $("#graphite").cloneNode(true);
    grain.setAttribute("filterUnits", "userSpaceOnUse"); // the cover and no more
    ["x", "y", "width", "height"].forEach(function (name, i) { grain.setAttribute(name, box[i]); });
    grain = new XMLSerializer().serializeToString(grain);

    function pen(i) {
      var front = fronts[i];
      if (!front) return;
      function next() { setTimeout(function () { pen(i + 1); }, 60); } // one at a time, with a breath between
      var scale = 300 / 270 * Math.min(window.devicePixelRatio || 1, 2); // sharp at a book's full size
      var width = Math.round(box[2] * scale);
      var height = Math.round(box[3] * scale);
      var picture = new Image();
      picture.onerror = next;
      picture.onload = function () {
        var sheet = document.createElement("canvas");
        sheet.width = width;
        sheet.height = height;
        var pencil = sheet.getContext("2d");
        try {
          pencil.drawImage(picture, 0, 0, width, height);
          // a look at the cover's left edge: if nothing was drawn, the clean drawing stays
          var marks = pencil.getImageData(0, Math.round(height / 2), Math.round(width / 8), 20).data;
          if (!marks.some(function (value) { return value > 60; })) return next();
        } catch (error) { return next(); }
        sheet.toBlob(function (finished) {
          if (!finished) return next();
          var cover = new Image();
          cover.className = "cover-pencil";
          cover.alt = "";
          cover.onerror = next;
          cover.onload = function () { front.replaceWith(cover); next(); };
          cover.src = URL.createObjectURL(finished);
        });
      };
      picture.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="' + box.join(" ") + '">' +
        "<defs>" + grain + "</defs>" +
        '<g fill="none" stroke="#45443F" stroke-linecap="round" filter="url(#graphite)">' + front.innerHTML + "</g></svg>");
    }
    pen(0);
  }

  function buildLibrary() {
    var library = $(".library");
    if (!library) return;
    var shelf = library.querySelector(".volumes");
    var volumes = all(".volume");
    var count = volumes.length;
    var names = [];
    var dots = [];
    var middle = 0;
    var status = library.querySelector("[data-library-status]");
    var slants = [0.42, -0.38, 0.12];
    var moving = matchMedia("(prefers-reduced-motion: no-preference)").matches;

    volumes.forEach(function (volume, i) {
      var book = volume.querySelector(".book");
      var page = volume.querySelector(".book-page");
      var label = volume.querySelector(".book-label").textContent;
      var title = volume.querySelector(".book-title").textContent;
      var cover = document.createElement("button");
      names.push(label + ": " + title);
      cover.type = "button";
      cover.className = "book-cover";
      cover.setAttribute("aria-expanded", "false");
      cover.setAttribute("aria-controls", page.id);
      cover.setAttribute("aria-label", names[i]);
      cover.innerHTML =
        '<span class="book-face book-front"><svg viewBox="0 0 270 369" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + coverDrawing(40 + i * 7, slants[i % 3]) + "</svg>" +
        ornament + '<span class="cover-title"></span><span class="cover-label"></span></span>' +
        '<span class="book-face book-back"></span>';
      cover.querySelector(".cover-title").textContent = title;
      cover.querySelector(".cover-label").textContent = label;
      book.insertBefore(cover, page); // the cover comes first, then what it opens onto
      page.inert = true;

      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "library-dot";
      dot.setAttribute("aria-label", names[i]);
      dot.addEventListener("click", function () { show(i); });
      library.querySelector(".library-dots").appendChild(dot);
      dots.push(dot);
    });

    // Inside each book, as in an old illustrated edition: the painting faces a title page
    volumes.forEach(function (volume, i) {
      var page = volume.querySelector(".book-page");
      var plate = page.querySelector(".book-plate");
      var back = volume.querySelector(".book-back");
      var frontis = document.createElement("span");
      frontis.className = "frontis";
      frontis.setAttribute("style", plate.getAttribute("style"));
      var hold = document.createElement("span");
      hold.className = "frontis-image";
      hold.appendChild(plate.querySelector("img"));
      var caption = document.createElement("span");
      caption.className = "frontis-caption";
      caption.textContent = plate.dataset.caption;
      frontis.appendChild(hold);
      frontis.appendChild(caption);
      back.appendChild(frontis);
      plate.remove();

      var title = document.createElement("div");
      title.className = "tp";
      var rule = '<span class="tp-rule" aria-hidden="true"></span>';
      var small = hold.cloneNode(true); // phones: the painting heads the title page instead
      small.className = "tp-plate";
      small.setAttribute("aria-hidden", "true");
      small.setAttribute("style", plate.getAttribute("style"));
      title.appendChild(small);
      var credit = document.createElement("span"); // phones: the painting's caption, beneath it
      credit.className = "tp-caption";
      credit.textContent = plate.dataset.caption;
      title.appendChild(credit);
      title.appendChild(page.querySelector(".book-label"));
      title.insertAdjacentHTML("beforeend", rule);
      title.appendChild(page.querySelector(".book-title"));
      title.appendChild(page.querySelector(".book-line"));
      title.appendChild(page.querySelector(".book-link"));
      page.appendChild(title);
    });

    function setOpen(volume, open) {
      volume.classList.toggle("is-open", open);
      volume.querySelector(".book-cover").setAttribute("aria-expanded", open ? "true" : "false");
      volume.querySelector(".book-page").inert = !open;
      library.classList.toggle("has-open", volumes.some(function (v) { return v.classList.contains("is-open"); }));
    }

    function show(next, quietly) {
      var hadFocus = library.contains(document.activeElement) && document.activeElement.classList.contains("book-cover");
      middle = (next + count) % count;
      volumes.forEach(function (volume, i) {
        var d = i - middle;
        if (d > count / 2) d -= count;
        if (d < -count / 2) d += count;
        volume.style.setProperty("--d", d);
        volume.style.setProperty("--a", Math.abs(d));
        volume.classList.toggle("is-middle", d === 0);
        volume.querySelector(".book-cover").tabIndex = d === 0 ? 0 : -1;
        if (d !== 0 && volume.classList.contains("is-open")) setOpen(volume, false);
      });
      dots.forEach(function (dot, i) { dot.setAttribute("aria-current", i === middle ? "true" : "false"); });
      if (hadFocus) volumes[middle].querySelector(".book-cover").focus({ preventScroll: true });
      if (!quietly) status.textContent = names[middle];
    }

    // A drag or swipe turns the shelf; it is not also a click on a book
    var startX = null;
    var dragged = false;
    shelf.addEventListener("pointerdown", function (event) { startX = event.clientX; dragged = false; });
    shelf.addEventListener("pointermove", function (event) { if (startX !== null && Math.abs(event.clientX - startX) > 8) dragged = true; });
    shelf.addEventListener("pointerup", function (event) {
      if (startX !== null && Math.abs(event.clientX - startX) > 40) show(middle + (event.clientX < startX ? 1 : -1));
      startX = null;
    });
    shelf.addEventListener("pointercancel", function () { startX = null; });

    volumes.forEach(function (volume, i) {
      var book = volume.querySelector(".book");
      var cover = volume.querySelector(".book-cover");
      cover.addEventListener("click", function () {
        if (dragged) return;
        if (i !== middle) show(i);
        else setOpen(volume, !volume.classList.contains("is-open"));
      });
      // The book in the middle leans a little towards the pointer
      if (moving && matchMedia("(hover: hover) and (pointer: fine)").matches) {
        book.addEventListener("pointermove", function (event) {
          if (i !== middle || volume.classList.contains("is-open")) return;
          var box = book.getBoundingClientRect();
          book.classList.add("is-tilting");
          book.style.setProperty("--ry", ((event.clientX - box.left) / box.width - 0.5) * 12 + "deg");
          book.style.setProperty("--rx", -((event.clientY - box.top) / box.height - 0.5) * 8 + "deg");
        });
        book.addEventListener("pointerleave", function () {
          book.classList.remove("is-tilting");
          book.style.setProperty("--ry", "0deg");
          book.style.setProperty("--rx", "0deg");
        });
      }
    });

    all(".library-turn").forEach(function (button) {
      button.addEventListener("click", function () { show(middle + Number(button.dataset.turn)); });
    });

    library.querySelector(".library-shelf").addEventListener("keydown", function (event) {
      if (event.target.closest("a")) return;
      if (event.key === "ArrowRight") { event.preventDefault(); show(middle + 1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); show(middle - 1); }
      if (event.key === "Escape" && volumes[middle].classList.contains("is-open")) {
        setOpen(volumes[middle], false);
        volumes[middle].querySelector(".book-cover").focus();
      }
    });

    if (!fineScreen) {
      if (document.readyState === "complete") penCovers();
      else window.addEventListener("load", penCovers);
    }

    library.querySelector(".library-controls").hidden = false;
    library.classList.add("is-live", "is-still"); // the books take their places at once, unseen
    show(0, true);
    requestAnimationFrame(function () { requestAnimationFrame(function () { library.classList.remove("is-still"); }); });

    // Arriving: once the shelf is in view, it draws itself and the books stand on it
    if (!moving || !window.IntersectionObserver) return;
    library.classList.add("is-waiting");
    var watcher = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      watcher.disconnect();
      all(".ledge-line").forEach(function (path, i) { draw(path, 1100, i * 180); });
      setTimeout(function () { library.classList.remove("is-waiting"); }, 150);
    }, { threshold: 0, rootMargin: "0px 0px -12% 0px" }); // as soon as the top of the shelf is in view
    watcher.observe(library.querySelector(".library-shelf"));
  }

  buildLibrary();

  /* ---------- From the writing desk ----------
     A pencil drawing of a woman writing at a table by a window, after the prototype.
     Drawn back to front, so nearer things stand in front: the wall, window and picture;
     the chair; the woman; the table before her lap; her arm, quill and the things on
     the table. It stands on the page complete; it does not draw itself. */

  function drawDesk() {
    var art = $(".lady");
    if (!art) return;
    var r = seeded(33);
    var parts = [];
    function add(d, w, o, fill) {
      parts.push('<path class="lady-line" d="' + d + '" stroke-width="' + (w || 1.4) + '" opacity="' + (o === undefined ? 1 : o) + '" fill="' + (fill || "none") + '"/>');
    }
    function shade(inner) { parts.push('<g class="lady-shading">' + inner + "</g>"); }
    function hatch(clip, x0, x1, y0, y1, step, slope, w, o) {
      var s = "<g" + (clip ? ' clip-path="url(#' + clip + ')"' : "") + ">";
      for (var x = x0; x < x1; x += step) {
        var j = (r() - 0.5) * 1.4;
        s += '<line x1="' + fixed(x + j) + '" y1="' + y0 + '" x2="' + fixed(x + j - slope) + '" y2="' + y1 + '" stroke-width="' + (w * (0.7 + r() * 0.6)).toFixed(2) + '" opacity="' + (o * (0.6 + r() * 0.5)).toFixed(2) + '"/>';
      }
      return s + "</g>";
    }

    var BODICE = "M262 182 C244 196 222 236 214 292 L250 292 C268 258 284 220 288 198 C282 192 270 186 262 182 Z";
    var SLEEVE = "M252 206 C276 214 296 236 310 252 C326 252 340 252 352 250 L352 266 C338 266 322 270 300 272 C286 266 266 252 246 236 Z";
    var HAIR = "M270 176 C258 166 258 142 272 132 C284 124 300 130 304 144 C296 142 290 146 286 152 C282 158 278 166 270 176 Z";
    var SKIRT = "M214 292 C194 318 176 352 162 392 C150 426 136 452 116 474 C170 490 236 490 278 480 C296 472 318 460 346 452 C340 420 332 380 322 338 C312 318 284 302 250 292 Z";
    var GLASS = "M38 384 L38 152 A72 72 0 0 1 182 152 L182 384 Z"; // an arched window, as at the top of the page
    var QUILL = "M367 238 C352 229 337 213 331 195 C327 181 331 166 338 158 C344 172 358 206 371 238 Z";
    var PICTURE = "M392 76 L478 76 L478 150 L392 150 Z";

    var defs = "<defs>" +
      '<clipPath id="lady-bodice"><path d="' + BODICE + '"/></clipPath><clipPath id="lady-sleeve"><path d="' + SLEEVE + '"/></clipPath>' +
      '<clipPath id="lady-hair"><path d="' + HAIR + ' M262 142 m-13 0 a13 12 0 1 0 26 0 a13 12 0 1 0 -26 0"/></clipPath>' +
      '<clipPath id="lady-shade"><path d="M214 292 C194 318 176 352 162 392 C150 426 136 452 116 474 C150 486 196 490 232 488 C232 420 236 350 236 296 Z"/></clipPath>' +
      '<clipPath id="lady-skirt"><path d="' + SKIRT + '"/></clipPath>' +
      '<clipPath id="lady-picture"><path d="' + PICTURE + '"/></clipPath>' +
      '<clipPath id="lady-drape"><path d="M392 124 C418 128 446 137 466 150 L392 150 Z"/></clipPath>' +
      '<clipPath id="lady-quill"><path d="' + QUILL + '"/></clipPath>' +
      '<clipPath id="lady-glass"><path d="' + GLASS + '"/></clipPath>' +
      '<clipPath id="lady-curtains"><path d="M10 30 C22 120 16 300 26 472 L58 472 C50 360 54 200 46 30 Z M196 30 C184 120 190 300 180 472 L148 472 C156 360 152 200 160 30 Z"/></clipPath>' +
      // The wall's tone fades softly into the paper at its edges, and stops at the glass, where the light comes in
      '<radialGradient id="lady-fade" cx="0.55" cy="0.5" r="0.62"><stop offset="0.55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>' +
      '<mask id="lady-soft" maskUnits="userSpaceOnUse" x="-60" y="-20" width="640" height="600"><rect x="-60" y="-20" width="640" height="600" fill="url(#lady-fade)"/><path d="' + GLASS + '" fill="#000"/><path d="' + PICTURE + '" fill="#000"/></mask>' +
      "</defs>";

    // The wall and floor: soft engraved tone
    var wall = hatch(null, -60, 560, 0, 470, 7, 70, 0.7, 0.15);
    var floor = "";
    for (var i = -8; i < 13; i++) floor += "M" + i * 44 + " 560 L" + (i * 44 + 80) + " 472 M" + (i * 44 + 80) + " 560 L" + i * 44 + " 472 ";
    var background = '<g class="lady-wall"><g mask="url(#lady-soft)">' + wall + '<path d="' + floor + '" stroke-width="0.6" opacity="0.25"/></g></g>';
    add("M0 472 L520 472", 1.3, 0.8);

    // The window behind her: arched, as at the top of the page, with Monet's garden beyond the glass,
    // and a sill
    add("M30 392 L30 152 A80 80 0 0 1 190 152 L190 392 Z", 1.6, 1);
    add("M34 388 L34 152 A76 76 0 0 1 186 152 L186 388", 0.8, 0.6);
    add(GLASS, 1.6, 1);
    add("M86 85 L86 384 M134 85 L134 384 M38 232 L182 232 M38 310 L182 310", 2, 1);
    add("M22 392 L198 392 L202 402 L18 402 Z", 1.4, 1, "#fff");

    // The picture on the wall: a still life in pencil, after Claude Monet's Apples and Grapes
    // (1880): a table under a white cloth, apples heaped on the left, a basket of grapes on the
    // right, a loose bunch between them and a few apples rolled to the front, in a carved frame
    add("M380 64 L490 64 L490 162 L380 162 Z", 1.6, 1, "#fff");
    add("M386 70 L484 70 L484 156 L386 156 Z", 0.8, 0.6);
    add(PICTURE, 1.1, 0.9);
    add("M380 64 C386 70 386 70 392 76 M490 64 C484 70 484 70 478 76 M380 162 C386 156 386 156 392 150 M490 162 C484 156 484 156 478 150", 0.8, 0.7);
    add("M435 64 C430 58 440 54 435 50 M429 64 C432 60 438 60 441 64", 0.8, 0.7);
    add("M435 50 L435 40 M428 40 L442 40", 0.8, 0.6);
    // the wall behind, in tone; the cloth's back edge; its front edge falling away, with folds below
    shade(hatch("lady-picture", 360, 520, 76, 96, 2.6, 8, 0.6, 0.55));
    add("M392 96 C418 93 450 90 478 88", 0.8, 0.8);
    add("M392 124 C418 128 446 137 466 150", 0.9, 0.85);
    shade(hatch("lady-drape", 380, 470, 120, 150, 3.2, -4, 0.55, 0.45));
    add("M402 128 C401 136 403 144 401 150 M414 131 C412 139 415 145 413 150 M428 134 C426 141 429 146 428 150 M442 139 C440 144 442 148 441 150", 0.6, 0.55);
    add("M400 112 C420 110 444 114 460 112 M424 120 C440 118 456 122 472 116", 0.4, 0.35);
    // the apples heaped on the left, each with its small stem
    [[404, 100, 5.2], [415, 95, 4.6], [426, 100, 4.8], [409, 110, 5.6], [421, 109, 5], [432, 107, 4.4]].forEach(function (a) {
      add("M" + a[0] + " " + a[1] + " m-" + a[2] + " 0 a" + a[2] + " " + a[2] + " 0 1 0 " + 2 * a[2] + " 0 a" + a[2] + " " + a[2] + " 0 1 0 -" + 2 * a[2] + " 0", 0.8, 0.9, "#fff");
      add("M" + a[0] + " " + (a[1] - a[2] + 1) + " C" + (a[0] + 0.5) + " " + (a[1] - a[2] - 1) + " " + (a[0] + 1.5) + " " + (a[1] - a[2] - 2) + " " + (a[0] + 2) + " " + (a[1] - a[2] - 2.5), 0.5, 0.7);
      add("M" + (a[0] - a[2] * 0.6) + " " + (a[1] + a[2] * 0.4) + " C" + (a[0] - a[2] * 0.2) + " " + (a[1] + a[2] * 0.8) + " " + (a[0] + a[2] * 0.4) + " " + (a[1] + a[2] * 0.8) + " " + (a[0] + a[2] * 0.7) + " " + (a[1] + a[2] * 0.3), 0.4, 0.45);
    });
    // the basket of grapes on the right
    var grapes = "";
    [[444, 96], [449, 94], [454, 95], [459, 93], [464, 95], [469, 97], [447, 100], [452, 99], [457, 98], [462, 99], [467, 101], [442, 101], [472, 101]].forEach(function (g) {
      grapes += "M" + g[0] + " " + g[1] + " m-1.9 0 a1.9 1.9 0 1 0 3.8 0 a1.9 1.9 0 1 0 -3.8 0 ";
    });
    add(grapes, 0.55, 0.8, "#fff");
    add("M438 101 C440 110 474 110 477 100", 0.9, 0.9, "#fff");
    add("M438 101 C446 104 470 104 477 100", 0.6, 0.6);
    add("M442 104 L444 108 M448 105 L449 109 M454 105 L455 109 M460 105 L460 109 M466 104 L466 108 M471 103 L470 107", 0.4, 0.5);
    add("M455 92 C454 88 458 86 461 87", 0.5, 0.6);
    // a loose bunch on the cloth between them
    var bunch = "";
    [[446, 114], [450, 115], [454, 114], [448, 118], [452, 119], [456, 118], [450, 122], [454, 122], [452, 126]].forEach(function (g) {
      bunch += "M" + g[0] + " " + g[1] + " m-1.8 0 a1.8 1.8 0 1 0 3.6 0 a1.8 1.8 0 1 0 -3.6 0 ";
    });
    add(bunch, 0.5, 0.75, "#fff");
    add("M452 112 C452 109 455 108 457 109", 0.5, 0.6);
    // a few apples rolled to the front
    [[460, 129, 3.4], [470, 125, 3.4], [455, 136, 3.2], [471, 137, 3]].forEach(function (a) {
      add("M" + a[0] + " " + a[1] + " m-" + a[2] + " 0 a" + a[2] + " " + a[2] + " 0 1 0 " + 2 * a[2] + " 0 a" + a[2] + " " + a[2] + " 0 1 0 -" + 2 * a[2] + " 0", 0.7, 0.85, "#fff");
    });

    // The chair: a balloon back, with its carved top rail, behind her
    add("M206 306 C186 278 176 240 180 214 C184 190 200 178 216 180 C232 182 240 198 238 218", 2, 1, "#fff");
    add("M200 292 C188 268 184 242 188 220 C192 200 204 192 214 194 C226 196 230 208 228 222", 1, 0.7);
    add("M198 186 C204 180 212 178 218 180 C214 174 206 174 200 178", 0.9, 0.8);
    add("M190 296 C178 360 172 420 168 470 M180 466 L156 470", 1.6, 1);

    // The woman, seated sideways: the skirt, its shading and folds
    add(SKIRT, 1.8, 1, "#fff");
    add("M240 300 C270 304 300 314 318 330", 1.1, 0.8);
    add("M262 310 C252 370 238 430 230 484 M290 318 C286 380 284 430 286 476 M226 300 C204 370 182 430 164 482", 1, 0.6);
    add("M116 474 C170 492 236 492 278 482 C296 474 318 462 346 454", 1.2, 0.7);
    add("M126 486 C180 498 236 500 272 492", 0.8, 0.35);
    var folds = "";
    [[262, 310], [290, 318], [226, 300]].forEach(function (f) {
      for (var k = 0; k < 5; k++) {
        var o = 2.5 + k * 2.5;
        folds += '<path d="M' + (f[0] + o) + " " + (f[1] + 8) + " C" + (f[0] + o - 6) + " 370 " + (f[0] + o - 12) + " 430 " + (f[0] + o - 15) + ' 484" stroke-width=".6" opacity="' + (0.35 - k * 0.05).toFixed(2) + '"/>';
      }
    });
    shade(hatch("lady-shade", 60, 300, 280, 500, 4, 50, 0.8, 0.42) + '<g clip-path="url(#lady-skirt)">' + folds + "</g>");

    // The table, in front of her lap: top, drawer, and turned legs filled so nothing shows through
    add("M296 268 L502 268 L506 280 L292 280 Z", 1.6, 1, "#fff");
    add("M302 280 L498 280 L498 306 L302 306 Z", 1.3, 1, "#fff");
    add("M396 293 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0", 1);
    [312, 488].forEach(function (x) {
      add("M" + (x - 6) + " 306 C" + (x - 10) + " 322 " + (x - 2) + " 330 " + (x - 6) + " 346 C" + (x - 11) + " 366 " + (x - 3) + " 400 " + (x - 5) + " 470 L" + (x + 5) + " 470 C" + (x + 3) + " 400 " + (x + 11) + " 366 " + (x + 6) + " 346 C" + (x + 2) + " 330 " + (x + 10) + " 322 " + (x + 6) + " 306 Z", 1.2, 1, "#fff");
      add("M" + (x - 8) + " 346 L" + (x + 8) + " 346", 1, 0.8);
    });

    // Bodice and sleeve, dark like an engraving; her arm rests on the table
    add(BODICE, 1.7, 1, "#fff"); add(SLEEVE, 1.4, 1, "#fff");
    add("M214 292 L250 292", 1.6);
    shade(hatch("lady-bodice", 150, 380, 170, 300, 2.3, 36, 1, 0.95) + hatch("lady-bodice", 150, 380, 170, 300, 4.6, -30, 0.7, 0.5) +
      hatch("lady-sleeve", 200, 400, 190, 280, 2.3, 36, 1, 0.95) + hatch("lady-sleeve", 200, 400, 190, 280, 4.6, -30, 0.7, 0.5));
    add("M352 248 C358 252 359 262 352 267 M350 249 C354 254 354 262 350 266", 0.9, 0.8);

    // On the table: a letter, an inkwell, a candlestick with its flame
    add("M330 266 L404 258 L414 266 L340 275 Z", 1.1, 1, "#fff"); add("M336 262 L398 255", 0.7, 0.6); add("M362 268 L402 263", 0.7, 0.5);
    add("M424 268 L424 254 C424 247 450 247 450 254 L450 268", 1.3, 1, "#fff"); add("M430 247 L430 242 L444 242 L444 247", 1.1);
    add("M470 268 C472 262 478 262 478 256 L478 224 L474 224 L474 222 L486 222 L486 224 L482 224 L482 256 C482 262 488 262 490 268", 1.2, 1, "#fff");
    add("M476 222 L476 194 L484 194 L484 222", 1.1, 1, "#fff");
    // The flame flickers, as the candles on the mantel do. It is drawn on its own, apart from the
    // rest, so that as it moves only the flame is redrawn, not the whole drawing (kinder to phones)
    var flame = '<path class="lady-line desk-flame" d="M480 192 C476 186 478 180 480 174 C482 180 484 186 480 192" stroke-width="0.9" opacity="0.8" fill="#fff"/>';

    // Her hand and quill move together, a little, as if writing (assets/home.css). They too are
    // drawn on their own, so that only they are redrawn as they move
    var drawing = parts;
    parts = [];
    // The quill: a feather broad on one side, its barbs swept towards the tip, the bare shaft
    // running down through her fingers to the nib on the letter
    var barbs = "";
    for (var yb = 164; yb <= 238; yb += 3.2) {
      var xs = 376 - (265 - yb) * 0.36; // the shaft at this height
      barbs += "M" + fixed(xs) + " " + fixed(yb) + " L" + fixed(xs - 18) + " " + fixed(yb - 9) + " M" + fixed(xs) + " " + fixed(yb) + " L" + fixed(xs + 6) + " " + fixed(yb - 4) + " ";
    }
    add(QUILL, 0.9, 0.9, "#fff");
    parts.push('<g clip-path="url(#lady-quill)">' + '<path class="lady-line" d="' + barbs + '" stroke-width="0.45" opacity="0.55" fill="none"/></g>');
    add("M352 214 C346 206 340 196 336 186 M357 222 C350 214 344 206 340 198", 0.5, 0.5);
    add("M376 265 C370 246 352 200 338 158", 1.1, 1);
    add("M376 265 L372 256", 1.5, 1);
    add("M354 252 C362 249 370 253 373 259 C369 263 361 265 354 263", 1.2, 1, "#fff");
    var hand = parts.join("");
    parts = drawing;

    // Neck, head, hair and bun
    add("M288 198 C289 192 292 188 294 184 M262 182 C266 178 268 176 270 174", 1.3);
    add("M270 176 C258 166 258 142 272 132 C284 124 300 130 304 144 L311 163 L306 166 C307 170 306 172 304 174 C305 178 302 181 297 182 C294 184 292 186 290 188", 1.5, 1, "#fff");
    add("M297 152 C299 154 302 154 304 152", 0.8, 0.8); add("M283 156 C280 158 280 164 284 166", 0.8, 0.6);
    add(HAIR, 1.3); add("M262 142 m-13 0 a13 12 0 1 0 26 0 a13 12 0 1 0 -26 0", 1.3);
    add("M274 134 C270 128 268 124 270 120 M276 134 C280 128 284 126 288 126", 0.8, 0.7);
    shade(hatch("lady-hair", 230, 330, 110, 190, 3.4, 14, 0.8, 0.5));
    add("M272 134 C280 130 292 132 298 140 M268 142 C272 136 282 134 290 138 M266 152 C268 146 274 142 282 142 M254 136 C258 132 266 132 270 136 M252 146 C256 152 264 154 270 150", 0.6, 0.55);

    // The garden beyond the glass: Claude Monet, The Artist's Garden at Vetheuil (1881), in paint
    var garden = '<image class="desk-garden" href="assets/img/monet-garden-vetheuil-520.webp" x="38" y="80" width="144" height="304" preserveAspectRatio="xMidYMid slice" clip-path="url(#lady-glass)"/>';
    // A ragdoll cat, in watercolour, sitting on the floor beneath the window
    var glow = '<circle class="candle-glow" cx="480" cy="184" r="58" fill="url(#candle-glow)"/>';
    var cat = '<image class="desk-cat" href="assets/img/cat-ragdoll.webp" x="44" y="398" width="100" height="100" preserveAspectRatio="xMidYMax meet"/>';
    // Solid white beneath the skirt and the chair's back, so the painting never shows through them
    // (the pencil grain leaves the drawing's own fills a little open)
    var solid = '<path d="' + SKIRT + '" fill="#fff"/><path d="M206 306 C186 278 176 240 180 214 C184 190 200 178 216 180 C232 182 240 198 238 218 Z" fill="#fff"/>';
    art.innerHTML = defs + garden + solid + '<g class="lady-drawing" filter="url(#graphite)">' + background + parts.join("") + "</g>" +
      '<g class="lady-drawing" filter="url(#graphite)">' + flame + "</g>" +
      '<g class="desk-hand"><g class="lady-drawing" filter="url(#graphite)">' + hand + "</g></g>" + glow + cat;
  }

  drawDesk();



  /* ---------- The menu: each link goes to its part of Home ----------
     About, A Closer Look (the library) and Writing (the writing desk). The page moves there
     at once. */

  var named = ["about", "library", "at-play", "writing"].indexOf(location.hash.slice(1)) !== -1;

  function placeOf(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    var mark = el.querySelector(".library-window, .desk-drawing, .eyebrow") || el; // a part's picture comes first, where it has one
    // a heading rests a little below the header
    return Math.max(0, mark.getBoundingClientRect().top + window.scrollY - (id === "about" ? 112 : 120));
  }

  function goTo(id) {
    var y = placeOf(id);
    if (y === null) return false;
    window.scrollTo({ top: y, behavior: "instant" });
    setTimeout(function () {
      var heading = document.getElementById(id).querySelector("h2");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
    }, 300);
    return true;
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest('.site-nav a[href^="#"]');
    if (!link) return;
    var id = link.getAttribute("href").slice(1);
    if (!document.getElementById(id)) return;
    event.preventDefault();
    history.replaceState(null, "", "#" + id);
    goTo(id);
  });

  // Arriving from another page with a part named, such as index.html#library
  function fromAddress() {
    if (!named) return false;
    return goTo(location.hash.slice(1));
  }

  /* ---------- Resting off screen ----------
     The mantel, the writing desk and the toy chest each have a quiet life (flames, glows, her
     hand). While a scene is off screen it rests, so the browser has nothing to redraw there. */
  if (window.IntersectionObserver) {
    // Mistelbrook's map lies folded until it is half on screen, then unfolds, once
    // (for visitors who reduce motion, it simply lies open)
    var mapRoom = $(".mistel");
    var mapArt = mapRoom && mapRoom.querySelector(".mb-scene-link");
    // The visitor may fold it again, and unfold it, with the button beneath it or by choosing
    // the folded map; once open, choosing the map opens Mistelbrook on the sheet
    var folder = mapRoom && mapRoom.querySelector(".mb-fold");
    function setFolded(folded) {
      mapRoom.classList.toggle("is-folded", folded);
      if (folder) folder.textContent = folded ? "Unfold the map" : "Fold the map";
    }
    if (folder) {
      folder.hidden = false;
      folder.addEventListener("click", function () { setFolded(!mapRoom.classList.contains("is-folded")); });
      mapArt.addEventListener("click", function (event) {
        if (!mapRoom.classList.contains("is-folded")) return;
        event.preventDefault();
        event.stopPropagation();
        setFolded(false);
      });
    }
    if (mapArt && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      mapRoom.classList.add("is-ready");
      setFolded(true);
      var unfold = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        unfold.disconnect();
        mapRoom.classList.add("is-seen");
        setFolded(false);
      }, { threshold: 0.5 });
      unfold.observe(mapArt);

      // Footprints along the way from the house, left and right in turn, each pointing the way it walks
      var walk = mapRoom.querySelector(".mb-walk");
      var prints = mapRoom.querySelector(".mb-prints");
      if (walk && prints && walk.getTotalLength) {
        var NS = "http://www.w3.org/2000/svg";
        var length = walk.getTotalLength();
        var steps = 0;
        for (var at = 10; at < length - 6; at += 15) {
          var here = walk.getPointAtLength(at);
          var ahead = walk.getPointAtLength(at + 1);
          var angle = Math.atan2(ahead.y - here.y, ahead.x - here.x);
          var side = steps % 2 ? 4.2 : -4.2;
          var x = here.x - Math.sin(angle) * side;
          var y = here.y + Math.cos(angle) * side;
          var foot = document.createElementNS(NS, "path");
          // a sole and a heel, drawn pointing up, then turned to face along the way
          foot.setAttribute("d", "M0 -5.2 C1.7 -5.2 2 -2.6 1.6 -0.6 C1.3 0.6 -1.3 0.6 -1.6 -0.6 C-2 -2.6 -1.7 -5.2 0 -5.2 Z M-1.2 1.6 C-1.2 0.9 1.2 0.9 1.2 1.6 C1.2 3.6 -1.2 3.6 -1.2 1.6 Z");
          foot.setAttribute("class", "mb-print");
          foot.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + (angle * 180 / Math.PI + 90).toFixed(1) + ") scale(1.6)");
          foot.style.setProperty("--step", steps);
          prints.appendChild(foot);
          steps += 1;
        }
        // the walk takes 21 seconds whatever its length, then a rest at the mill before setting out
        // again (the whole round is 28 seconds, in assets/home.css)
        mapRoom.style.setProperty("--step-gap", (21 / steps).toFixed(3) + "s");
      }
    }

    var stages = all(".win-room, .desk, .playroom, .mistel");
    var watch = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { entry.target.classList.toggle("is-offstage", !entry.isIntersecting); });
    }, { rootMargin: "100px 0px" });
    stages.forEach(function (stage) { watch.observe(stage); });

    // The games' pictures are fetched as the toy chest comes near, so each card is ready the
    // moment its toy becomes it
    var chest = $(".playroom");
    if (chest) {
      var fetchGames = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        fetchGames.disconnect();
        all(".sheet-game img").forEach(function (img) { img.loading = "eager"; var early = new Image(); early.src = img.currentSrc || img.src; });
      }, { rootMargin: "600px 0px" });
      fetchGames.observe(chest);
    }
  }

  /* ---------- The toy chest: a toy rises out of the chest, then becomes its card ----------
     Choosing a toy lifts it out; a card grows from
     where it stood, the toy fading into it, and the card opens as the game's sheet. For
     visitors who reduce motion, the sheet simply opens. */
  document.addEventListener("click", function (event) {
    var link = event.target.closest(".toy");
    if (!link || !window.homeSheet) return;
    var id = link.getAttribute("href").slice(1);
    var toy = document.querySelector('.toy[href="#' + id + '"] .toy-lift');
    event.preventDefault();
    event.stopPropagation(); // the sheet opens once the toy has become its card
    var gsap = window.gsap;
    if (!gsap || !toy || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.homeSheet.open(id, link);
      return;
    }
    if (link.dataset.rising) return;
    link.dataset.rising = "yes";
    gsap.to(toy, { y: -54, duration: 0.45, ease: "back.out(1.7)", onComplete: function () {
      var from = (toy.querySelector(".chest-line") || toy).getBoundingClientRect(); // the toy, not its glow
      // The card itself grows out of the toy: the sheet opens at once, its paper (with the game's
      // picture and words already on it) starting at the toy's size and place, then settling
      window.homeSheet.open(id, link);
      var sheet = $(".sheet");
      var paper = sheet.querySelector(".sheet-paper");
      sheet.classList.add("is-from-toy");
      var to = paper.getBoundingClientRect();
      gsap.to(toy, { autoAlpha: 0, duration: 0.2, ease: "sine.in" });
      gsap.fromTo(paper, {
        x: from.left + from.width / 2 - (to.left + to.width / 2),
        y: from.top - to.top,
        scale: Math.max(0.12, from.width / to.width),
        transformOrigin: "50% 0%",
        opacity: 0.4
      }, {
        x: 0, y: 0, scale: 1, opacity: 1, duration: 0.55, ease: "power2.inOut",
        onComplete: function () {
          gsap.set(paper, { clearProps: "transform,opacity,transformOrigin" });
          // (the sheet keeps "is-from-toy" until it is laid down, so its own fade never replays)
          // the toy goes quietly back into the chest, ready for next time
          gsap.set(toy, { clearProps: "all" });
          delete link.dataset.rising;
        }
      });
    } });
  }, true);

  if (window.gsap) {
    window.gsap.matchMedia()
      .add("(prefers-reduced-motion: no-preference)", turnSeasons)
      .add("(prefers-reduced-motion: no-preference) and (min-height: 480px) and (min-width: 900px)", layThread);
    if (document.readyState === "complete") fetchSeasons();
    else window.addEventListener("load", fetchSeasons);
  }

  /* ---------- A quiet warm-up ----------
     While the visitor is at the window, the page uses the device's idle moments to fetch and
     unpack every picture further on (the library's paintings, the cats, the garden at the desk,
     the games, the essays, Springtime), one at a time, so each is ready the moment it is reached.
     It waits until the arrival is over, works only while nothing is moving, and stops for good
     once everything is ready. Nothing is fetched twice: the browser keeps what it has. */
  (function warmUp() {
    var sources = [];
    function add(src) { if (src && sources.indexOf(src) === -1) sources.push(src); }
    all("img").forEach(function (img) {
      if (img.closest(".year")) return; // only for the still page
      if (img.srcset || img.dataset.srcset) return; // the browser chooses their size itself
      add(img.currentSrc || img.getAttribute("src"));
    });
    all("image").forEach(function (image) { add(image.getAttribute("href")); });
    var idle = window.requestIdleCallback || function (then) { setTimeout(function () { then({ timeRemaining: function () { return 8; } }); }, 250); };
    function busy() {
      // not while the tab is hidden, the arrival plays or a sheet is open
      return document.hidden || root.classList.contains("arriving") || root.classList.contains("has-sheet");
    }
    function next() {
      if (!sources.length) return;
      if (busy()) { setTimeout(next, 1000); return; }
      idle(function () {
        var picture = new Image();
        picture.decoding = "async";
        picture.src = sources.shift();
        var done = function () { setTimeout(next, 150); };
        if (picture.decode) picture.decode().then(done, done); else { picture.onload = picture.onerror = done; }
      }, { timeout: 2000 });
    }
    setTimeout(next, 2500);
  })();

  /* ---------- The arrival (first page of a visit) ---------- */

  if (!root.classList.contains("arriving")) {
    if (location.hash) {
      if (document.readyState === "complete") setTimeout(fromAddress, 60);
      else window.addEventListener("load", function () { setTimeout(fromAddress, 60); });
    }
    return;
  }

  var loader = $(".loader");
  var line = $(".loader-line");
  var shell = $(".shell");
  var skip = $(".skip-link");
  shell.inert = skip.inert = true; // the page behind waits until a choice is made
  loader.focus({ preventScroll: true });

  var hurry = function () {}; // a click, tap or key passes the loading line
  function pass() { hurry(); }
  window.addEventListener("pointerdown", pass);
  window.addEventListener("keydown", pass);

  // Really waits for the lettering and the first painting, but never longer than six seconds
  var painting = new Image();
  painting.sizes = $(".season-paint").sizes;
  painting.srcset = $(".season-paint").srcset;
  painting.src = $(".season-paint").src;
  var loading = Promise.race([
    Promise.all([
      document.fonts ? document.fonts.ready : null,
      painting.decode ? painting.decode().catch(function () {}) : null
    ]),
    wait(6000)
  ]);

  // Moves by time, not by frame, so a slow or resting tab never holds it up
  function fillLine() {
    var enough = Promise.all([loading, wait(2400)]);
    var passed = new Promise(function (done) { hurry = done; });
    line.style.transition = "transform 2400ms cubic-bezier(.3,.1,.4,1), opacity 0.7s ease";
    line.style.transform = "scaleX(0.9)";
    return Promise.race([enough, passed]).then(function () {
      line.style.transition = "transform 400ms ease-out, opacity 0.7s ease";
      line.style.transform = "scaleX(1)";
      return wait(400);
    });
  }

  // The music question. Waits for Play or silence; the Escape key means silence
  function chooseMusic() {
    var play = $(".loader-play");
    $(".loader-ask").classList.add("is-on");
    return new Promise(function (done) {
      function finish(pause) {
        document.removeEventListener("keydown", onEscape);
        setTimeout(done, pause);
      }
      function onEscape(event) { if (event.key === "Escape") finish(0); }
      document.addEventListener("keydown", onEscape);
      play.addEventListener("click", function () {
        if (music.isPlaying()) return;
        music.start();
        showMusic();
        play.classList.add("is-playing");
        finish(1500); // a moment to watch the record turn
      });
      $(".loader-silent").addEventListener("click", function () { finish(0); });
    });
  }

  function arrive() {
    wait(250)
      .then(function () { $(".loader-name").classList.add("is-on"); return fillLine(); })
      .then(function () {
        window.removeEventListener("pointerdown", pass);
        window.removeEventListener("keydown", pass);
        return music ? chooseMusic() : null;
      })
      .then(function () {
        try { sessionStorage.setItem("home-arrived", "yes"); } catch (e) { /* private browsing: it plays again */ }
        line.classList.add("is-full");
        $(".loader-ask").classList.remove("is-on");
        return wait(700);
      })
      .then(function () {
        window.scrollTo(0, 0);
        shell.inert = skip.inert = false;
        fromAddress();
        // The page behind is already whole, window and all: the loading page simply lifts off it
        root.classList.remove("is-loading");
        root.classList.add("seedling-hint"); // the name shows beside the seedling, then folds in
        setTimeout(function () { root.classList.remove("seedling-hint"); }, 2700);
        loader.classList.add("is-gone");
        loader.inert = true;
        return wait(1150);
      })
      .then(function () { root.classList.remove("arriving"); });
  }

  arrive();
})();

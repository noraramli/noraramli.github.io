/* ==========================================================================
   Nora Ramli — the sheet (Home, version 2.0)
   Everything read in full (a case now; later a game and a story) opens on a
   sheet laid over the page. Each has its own address, such as #scenario, so a
   link opens it directly. Close, the Escape key or the browser's Back button
   lays it down again, and the visitor is where they were. Without JavaScript
   the pieces simply sit at the foot of the page, and the links lead to them.
   ========================================================================== */

(function () {
  var sheet = document.querySelector(".sheet");
  var sources = document.querySelector(".sheet-sources");
  if (!sheet || !sources || typeof sheet.showModal !== "function") return;

  var body = sheet.querySelector(".sheet-body");
  var closer = sheet.querySelector(".sheet-close");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var current = null;   // the piece on the sheet
  var opener = null;    // what was chosen to open it, for focus to return to
  var pushed = false;   // whether opening added a step to the browser's history
  var playing = null;

  sources.hidden = true;

  // The piece a link names: the piece itself, or something inside it (a case's lens)
  function pieceFor(id) {
    var el = id && document.getElementById(id);
    var piece = el && el.closest("[data-sheet]");
    return piece ? { piece: piece, target: el } : null;
  }

  // A case's drawing plays three rounds as it opens, then rests (not for those who reduce motion)
  function playDrawing(piece) {
    clearInterval(playing);
    if (calm.matches || !piece.querySelector(".diagram")) return;
    var rounds = 1;
    function round() {
      piece.classList.remove("is-playing");
      void piece.offsetWidth;
      piece.classList.add("is-playing");
    }
    round();
    playing = setInterval(function () {
      round();
      rounds += 1;
      if (rounds === 3) clearInterval(playing);
    }, 3500);
  }

  function open(found, focusFrom) {
    if (current && current !== found.piece) putBack();
    sheet.classList.remove("is-from-toy"); // a piece opened any other way fades in as usual
    current = found.piece;
    opener = focusFrom || document.activeElement;
    body.appendChild(current);
    sheet.setAttribute("aria-labelledby", current.getAttribute("aria-labelledby") || "");
    sheet.classList.toggle("is-game", current.classList.contains("sheet-game")); // a game's card is green
    if (!sheet.open) {
      sheet.showModal();
      document.documentElement.classList.add("has-sheet");
    }
    sheet.scrollTop = 0;
    if (found.target !== current) found.target.scrollIntoView({ block: "start" });
    closer.focus({ preventScroll: true });
    playDrawing(current);
  }

  function putBack() {
    if (!current) return;
    clearInterval(playing);
    current.classList.remove("is-playing");
    sources.appendChild(current);
    current = null;
  }

  function close() {
    putBack();
    sheet.classList.remove("is-from-toy");
    if (sheet.open) sheet.close();
    document.documentElement.classList.remove("has-sheet");
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }

  // Laying it down: undo the step opening added, so Back and Close agree
  function layDown() {
    if (pushed) { pushed = false; history.back(); }
    else {
      history.replaceState(null, "", location.pathname + location.search);
      close();
    }
  }

  // Choosing a link to a piece on this page opens it, without jumping the page
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link) return;
    var found = pieceFor(link.getAttribute("href").slice(1));
    if (!found) return;
    event.preventDefault();
    if (!current) { history.pushState({ sheet: true }, "", link.getAttribute("href")); pushed = true; }
    else history.replaceState({ sheet: true }, "", link.getAttribute("href"));
    open(found, link);
  });

  // Opening a piece from elsewhere (Home's toy chest, once its toy has become a card)
  window.homeSheet = {
    open: function (id, from) {
      var found = pieceFor(id);
      if (!found) return false;
      if (!current) { history.pushState({ sheet: true }, "", "#" + id); pushed = true; }
      else history.replaceState({ sheet: true }, "", "#" + id);
      open(found, from);
      return true;
    }
  };

  closer.addEventListener("click", layDown);
  sheet.addEventListener("cancel", function (event) { event.preventDefault(); layDown(); }); // Escape
  // A click on the shaded page around the sheet lays it down too
  sheet.addEventListener("click", function (event) { if (event.target === sheet) layDown(); });

  // Back and Forward
  window.addEventListener("popstate", function () {
    var found = pieceFor(location.hash.slice(1));
    if (found) { pushed = false; open(found); }
    else { pushed = false; close(); }
  });

  // Arriving with an address that names a piece: open it once the page is ready
  var arriving = pieceFor(location.hash.slice(1));
  if (arriving) window.addEventListener("load", function () { open(arriving); });
})();

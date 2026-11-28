/* ==========================================================================
   Nora Ramli — the music (every page)
   Erik Satie, Gymnopédie No. 1, performed by Kevin MacLeod (Creative Commons
   Attribution 3.0; credited at the foot of every page). Nothing is fetched or
   played until a visitor chooses music. It loops quietly, fading in and out.
   Moving to another page, it picks up where it left off; where a browser will
   not allow that, the phonograph waits for one press. Only the browser tab
   remembers this (sessionStorage), and only until it is closed: no cookies.
   ========================================================================== */

(function () {
  var probe = document.createElement("audio");
  if (!probe.canPlayType || !probe.canPlayType('audio/mp4; codecs="mp4a.40.2"')) return; // the phonograph stays hidden

  // The music sits beside this script, wherever the page itself is
  var here = document.currentScript && document.currentScript.src;
  var source = here ? new URL("audio/gymnopedie-no-1.m4a", here).href : "assets/audio/gymnopedie-no-1.m4a";
  var quiet = 0.35; // its full volume: kept low, as music in another room
  var record = null;
  var playing = false;
  var waiting = false; // chosen on an earlier page, waiting for a press here
  var fading = null;

  function remember(key, value) { try { sessionStorage.setItem(key, value); } catch (e) {} }
  function recall(key) { try { return sessionStorage.getItem(key); } catch (e) { return null; } }

  function load() {
    if (record) return;
    record = new Audio(source);
    record.loop = true;
    record.preload = "auto";
  }

  // Phones may not allow the volume to be changed; there the music simply starts and stops
  function fade(to, seconds, then) {
    clearInterval(fading);
    var from = record.volume;
    var steps = Math.max(1, Math.round(seconds * 20));
    var step = 0;
    fading = setInterval(function () {
      step += 1;
      try { record.volume = Math.max(0, Math.min(1, from + (to - from) * (step / steps))); } catch (e) {}
      if (step >= steps) {
        clearInterval(fading);
        if (then) then();
      }
    }, 50);
  }

  function begin(fadeIn) {
    load();
    playing = true;
    waiting = false;
    remember("music", "on");
    try { record.volume = 0; } catch (e) {}
    var started = record.play();
    if (started && started.catch) started.catch(function () {
      // The browser wants a press first: wait for one on the phonograph
      playing = false;
      waiting = true;
      show();
    });
    fade(quiet, fadeIn);
    show();
  }

  window.homeMusic = {
    isPlaying: function () { return playing; },
    start: function () { if (!playing) begin(2.5); },
    stop: function () {
      if (!playing && !waiting) return;
      playing = false;
      waiting = false;
      remember("music", "off");
      if (record) fade(0, 1.2, function () { if (!playing) record.pause(); });
      show();
    }
  };

  // Where the music has reached, kept for the next page
  function keepPlace() { if (record && playing) remember("music-at", String(record.currentTime)); }
  setInterval(keepPlace, 2000);
  window.addEventListener("pagehide", keepPlace);

  // Rests while the visitor is looking at another tab
  document.addEventListener("visibilitychange", function () {
    if (!record || !playing) return;
    if (document.hidden) { keepPlace(); record.pause(); }
    else record.play();
  });

  /* ---------- The phonograph button ---------- */
  var button = null;
  function show() {
    if (!button) return;
    button.classList.toggle("is-playing", playing);
    button.classList.toggle("is-waiting", waiting);
    var label = button.querySelector(".sound-label");
    if (label) label.textContent = playing ? "Music on" : waiting ? "Music paused: press to play on" : "Music off";
  }

  function ready() {
    button = document.querySelector(".sound");
    if (!button) return;
    button.hidden = false;
    button.addEventListener("click", function () {
      if (playing) window.homeMusic.stop(); else begin(2.5);
    });
    show();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();

  // Chosen on an earlier page: carry on from the same place
  if (recall("music") === "on") {
    load();
    var at = parseFloat(recall("music-at")) || 0;
    record.addEventListener("loadedmetadata", function () {
      try { record.currentTime = at % (record.duration || Infinity); } catch (e) {}
    }, { once: true });
    begin(0.6); // a short fade only: it is carrying on, not starting
  }
})();

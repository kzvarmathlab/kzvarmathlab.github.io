/* Play wrapper: loads one game from the manifest into a full-viewport iframe. */
(function () {
  "use strict";
  var A = window.Arcade;
  var $ = function (s) { return document.getElementById(s); };
  var id = new URLSearchParams(location.search).get("game") || "";
  var stage = $("stage"), frame = $("frame"), loading = $("loading");

  function message(title, body) {
    loading.innerHTML = '<div><h2>' + A.esc(title) + '</h2><p>' + A.esc(body) + '</p><p><a class="btn btn-gold" href="index.html#arcade">Back to the Arcade</a></p></div>';
    $("gs").textContent = "";
  }

  if (!A.ID_RE.test(id)) { document.title = "Game not found - Kingdom of Cilician Armenia"; message("That game is not in the arcade", "Choose a game from the arcade to play it."); return; }

  A.loadGames().then(function (games) {
    var g = games.filter(function (x) { return x.id === id; })[0];
    if (!g) { document.title = "Game not found - Kingdom of Cilician Armenia"; message("That game is not in the arcade", "It may have moved, or the link may be mistyped."); return; }
    document.title = g.title + " - Kingdom of Cilician Armenia";
    $("gt").textContent = g.title;
    $("gs").textContent = g.students ? "By " + g.students + " \u00b7 Grade " + g.grade : "Grade " + g.grade;
    var direct = $("direct"); direct.href = g.path; direct.hidden = false;
    frame.title = g.title;
    frame.addEventListener("load", function () {
      loading.hidden = true; frame.classList.add("ready");
      try { frame.focus(); } catch (e) {}
    });
    frame.hidden = false; frame.src = g.path;
  }).catch(function () {
    message("The arcade scroll cannot be read", "Open this page from the arcade's web address or from a simple local server, then try again.");
  });

  /* Fullscreen: the stage element, so the game fills the whole screen. */
  var fs = $("fs");
  var req = stage.requestFullscreen || stage.webkitRequestFullscreen;
  if (req) {
    fs.hidden = false;
    fs.addEventListener("click", function () {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else { req.call(stage); }
    });
    var sync = function () {
      var on = !!(document.fullscreenElement || document.webkitFullscreenElement);
      fs.querySelector(".lbl").textContent = on ? "Exit Fullscreen" : "Fullscreen";
      fs.setAttribute("aria-label", on ? "Exit fullscreen" : "Fullscreen");
    };
    document.addEventListener("fullscreenchange", sync); document.addEventListener("webkitfullscreenchange", sync);
  }
})();

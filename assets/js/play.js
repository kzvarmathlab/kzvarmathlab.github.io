/* Play wrapper: loads one game from the manifest into a full-viewport iframe. */
(function () {
  "use strict";
  var A = window.Arcade;
  var $ = function (s) { return document.getElementById(s); };
  var T = A.T, HY = A.HY;
  var id = new URLSearchParams(location.search).get("game") || "";
  var stage = $("stage"), frame = $("frame"), loading = $("loading");

  // Armenian interface: the back link returns to the Armenian home page, and the labels are translated.
  if (HY) {
    $("back").href = "hy/index.html#arcade"; $("back").setAttribute("aria-label", T.back);
    $("back").querySelector(".lbl").textContent = T.back;
    $("direct").textContent = T.direct; $("fs").querySelector(".lbl").textContent = T.fullscreen; $("fs").setAttribute("aria-label", T.fullscreen);
    $("gt").textContent = "Կիլիկիոյ Հայկական Թագաւորութիւն"; $("gs").textContent = T.loadingTitle;
    loading.querySelector("p").textContent = T.loading;
    document.title = T.playTitle + " - Կիլիկիոյ Հայկական Թագաւորութիւն";
  }
  var SITE = HY ? "Կիլիկիոյ Հայկական Թագաւորութիւն" : "Kingdom of Cilician Armenia";

  function message(title, body) {
    loading.innerHTML = '<div><h2>' + A.esc(title) + '</h2><p>' + A.esc(body) + '</p><p><a class="btn btn-gold" href="' + (HY ? "hy/index.html" : "index.html") + '#arcade">' + A.esc(T.back) + '</a></p></div>';
    $("gs").textContent = "";
  }

  if (!A.ID_RE.test(id)) { document.title = T.nfTitle + " - " + SITE; message(T.nfTitle, T.nfPick); return; }

  A.loadGames().then(function (games) {
    var g = games.filter(function (x) { return x.id === id; })[0];
    if (!g) { document.title = T.nfTitle + " - " + SITE; message(T.nfTitle, T.nfBody); return; }
    var title = A.gTitle(g);
    document.title = title + " - " + SITE;
    $("gt").textContent = title;
    var credits = T.credits(g.students, g.grade);
    $("gs").textContent = credits; $("gs").hidden = !credits;
    var path = A.gPath(g);
    var direct = $("direct"); direct.href = path; direct.hidden = false;
    // Games that exist in both languages get a small switch in the header.
    if (g.pathHy) {
      var sw = $("gamelang"); sw.hidden = false;
      sw.textContent = HY ? "English" : "\u0540\u0561\u0575\u0565\u0580\u0567\u0576";
      sw.lang = HY ? "en" : "hy";
      sw.href = "play.html?game=" + encodeURIComponent(g.id) + (HY ? "" : "&lang=hy");
      sw.setAttribute("aria-label", HY ? "Play the English version" : "Play the Armenian version");
    }
    frame.title = title;
    frame.addEventListener("load", function () {
      loading.hidden = true; frame.classList.add("ready");
      try { frame.focus(); } catch (e) {}
    });
    frame.hidden = false; frame.src = path;
  }).catch(function () {
    message(T.errTitle, T.errBody);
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
      fs.querySelector(".lbl").textContent = on ? T.exitFs : T.fullscreen;
      fs.setAttribute("aria-label", on ? T.exitFsLabel : T.fullscreen);
    };
    document.addEventListener("fullscreenchange", sync); document.addEventListener("webkitfullscreenchange", sync);
  }
})();

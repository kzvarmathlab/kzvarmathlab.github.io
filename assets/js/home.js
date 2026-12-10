/* Home page: card grid, filters, search, hero effects. */
(function () {
  "use strict";
  var A = window.Arcade;
  var $ = function (s) { return document.querySelector(s); };
  var grid = $("#grid"), status = $("#status"), toolbar = $("#toolbar"), gates = $("#gates"), loaderr = $("#loaderr"), none = $("#noresults");
  var games = [], filter = "all", query = "";

  var T = A.T;
  // Language badge: on the English pages a link to the Armenian version when one exists;
  // on the Armenian pages a small "English" tag when the game only exists in English.
  function langBadge(g) {
    if (!A.HY && g.pathHy) {
      return '<a class="card-lang" href="' + A.esc(A.ROOT + "play.html?game=" + encodeURIComponent(g.id) + "&lang=hy") + '" aria-label="' + A.esc(T.alsoHy + " (" + T.otherLang + "): " + A.gTitle(g)) + '">' +
        '<span>' + A.esc(T.alsoHy) + '</span> <b lang="hy">' + A.esc(T.otherLang) + '</b></a>';
    }
    if (A.HY && !g.pathHy) return '<span class="card-lang card-tag" lang="en">' + A.esc(T.enTag) + '</span>';
    return "";
  }

  function cardHTML(g) {
    var title = A.gTitle(g), desc = A.gDesc(g);
    var art = g.thumb
      ? '<img src="' + A.esc(A.ROOT + g.thumb) + '" alt="' + A.esc(T.shot(title)) + '" loading="lazy" decoding="async">'
      : A.crest(g);
    var by = g.students ? A.esc(T.by(g.students)) : "";
    var href = A.ROOT + "play.html?game=" + encodeURIComponent(g.id) + (A.HY ? "&lang=hy" : "");
    return '<li class="card" data-id="' + A.esc(g.id) + '"><a class="card-link" href="' + href + '">' +
      '<div class="card-art">' + art + (g.grade ? '<span class="grade-seal">' + A.esc(T.grade(g.grade)) + '</span>' : "") + '</div>' +
      '<div class="card-body"><h3>' + A.esc(title) + '</h3>' + (by ? '<p class="by">' + by + '</p>' : "") +
      (desc ? '<p class="desc">' + A.esc(desc) + '</p>' : "") + '</div>' +
      '<span class="play-tag"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1l11 6-11 6z" fill="currentColor"/></svg>' + A.esc(T.play) + '</span>' +
      '</a>' + langBadge(g) + '</li>';
  }

  function matches(g) {
    if (filter !== "all" && String(g.grade) !== filter) return false;
    if (!query) return true;
    return (g.title + " " + g.titleHy + " " + g.students + " " + g.description + " " + g.descriptionHy).toLowerCase().indexOf(query) !== -1;
  }

  function render() {
    var list = games.filter(matches);
    grid.innerHTML = list.map(cardHTML).join("");
    // a thumbnail that fails to load falls back to the heraldic crest
    Array.prototype.forEach.call(grid.querySelectorAll(".card-art img"), function (img) {
      img.addEventListener("error", function () {
        var card = img.closest(".card"), g = games.filter(function (x) { return x.id === card.dataset.id; })[0];
        var seal = img.parentNode.querySelector(".grade-seal");
        img.insertAdjacentHTML("beforebegin", A.crest(g)); img.remove();
        if (seal) seal.parentNode.appendChild(seal);
      }, { once: true });
    });
    none.hidden = list.length > 0;
    status.textContent = list.length === games.length ? T.games(games.length) : T.showing(list.length, games.length);
  }

  function setupFilters() {
    var has = { 7: false, 8: false };
    games.forEach(function (g) { if (g.grade) has[g.grade] = true; });
    var any = has[7] || has[8];
    $(".filters").hidden = !any;
    toolbar.classList.toggle("no-filters", !any);
    Array.prototype.forEach.call(document.querySelectorAll(".chip[data-filter='7'],.chip[data-filter='8']"), function (c) { c.hidden = !has[c.dataset.filter]; });
  }

  function init(list) {
    games = list;
    var count = $("#plaque-count");
    if (!games.length) {
      gates.hidden = false; toolbar.hidden = true; status.hidden = true;
      return;
    }
    count.textContent = T.plaque(games.length);
    toolbar.hidden = false; gates.hidden = true; setupFilters();
    render();
  }

  Array.prototype.forEach.call(document.querySelectorAll(".chip"), function (b) {
    b.addEventListener("click", function () {
      filter = b.dataset.filter;
      Array.prototype.forEach.call(document.querySelectorAll(".chip"), function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
      render();
    });
  });
  $("#q").addEventListener("input", function (e) { query = e.target.value.trim().toLowerCase(); render(); });

  A.loadGames().then(function (list) { init(list); }, function () { loaderr.hidden = false; status.hidden = true; });

  /* ---- hero: embers + parallax ---- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hero = $(".hero");
  if (!reduce && hero) {
    for (var i = 0; i < 26; i++) {
      var e = document.createElement("i"); e.className = "ember"; e.setAttribute("aria-hidden", "true");
      e.style.left = (Math.random() * 100) + "%";
      e.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      var s = 2 + Math.random() * 4; e.style.width = e.style.height = s + "px";
      e.style.animationDuration = (7 + Math.random() * 9) + "s";
      e.style.animationDelay = (-Math.random() * 14) + "s";
      hero.appendChild(e);
    }
    var layers = Array.prototype.slice.call(document.querySelectorAll(".hero-art .px"));
    var tx = 0, ty = 0;
    function apply() {
      var sy = Math.min(window.scrollY, 700) / 700;
      layers.forEach(function (l) {
        var d = parseFloat(l.dataset.depth) || 0;
        l.style.transform = "translate(" + (tx * d).toFixed(1) + "px," + (ty * d + sy * d * 3).toFixed(1) + "px)";
      });
    }
    hero.addEventListener("pointermove", function (ev) {
      var r = hero.getBoundingClientRect();
      tx = (ev.clientX - r.left) / r.width - .5; ty = (ev.clientY - r.top) / r.height - .5; apply();
    });
    hero.addEventListener("pointerleave", function () { tx = ty = 0; apply(); });
    window.addEventListener("scroll", apply, { passive: true });
  }
})();

/* Home page: card grid, filters, search, hero effects. */
(function () {
  "use strict";
  var A = window.Arcade;
  var $ = function (s) { return document.querySelector(s); };
  var grid = $("#grid"), status = $("#status"), toolbar = $("#toolbar"), gates = $("#gates"), loaderr = $("#loaderr"), none = $("#noresults");
  var games = [], filter = "all", query = "";

  function cardHTML(g) {
    var art = g.thumb
      ? '<img src="' + A.esc(g.thumb) + '" alt="Screenshot of ' + A.esc(g.title) + '" loading="lazy" decoding="async">'
      : A.crest(g);
    var by = g.students ? "By " + A.esc(g.students) : "";
    return '<li class="card" data-id="' + A.esc(g.id) + '"><a class="card-link" href="play.html?game=' + encodeURIComponent(g.id) + '">' +
      '<div class="card-art">' + art + '<span class="grade-seal">Grade ' + g.grade + '</span></div>' +
      '<div class="card-body"><h3>' + A.esc(g.title) + '</h3>' + (by ? '<p class="by">' + by + '</p>' : "") +
      (g.description ? '<p class="desc">' + A.esc(g.description) + '</p>' : "") + '</div>' +
      '<span class="play-tag"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1l11 6-11 6z" fill="currentColor"/></svg>Play</span>' +
      '</a></li>';
  }

  function matches(g) {
    if (filter !== "all" && String(g.grade) !== filter) return false;
    if (!query) return true;
    return (g.title + " " + g.students + " " + g.description).toLowerCase().indexOf(query) !== -1;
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
    status.textContent = list.length === games.length
      ? games.length + (games.length === 1 ? " game in the arcade" : " games in the arcade")
      : "Showing " + list.length + " of " + games.length;
  }

  function init(list) {
    games = list;
    var count = $("#plaque-count");
    if (!games.length) {
      gates.hidden = false; toolbar.hidden = true; status.hidden = true;
      return;
    }
    count.textContent = games.length + (games.length === 1 ? " Game" : " Games");
    toolbar.hidden = false; gates.hidden = true;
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

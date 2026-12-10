/* Shared helpers: manifest loading, validation and the heraldic crest generator. */
(function (global) {
  "use strict";
  var MANIFEST = "games/games.json";
  var ROOT = document.documentElement.getAttribute("data-root") || "";   // "" on the English pages, "../" under /hy/
  var HY = /^hy/i.test(document.documentElement.lang);

  // Interface strings for the pages that are built in JavaScript.
  var STR = {
    en: {
      by: function (s) { return "By " + s; },
      alsoHy: "Also in Armenian", enTag: "English", otherLang: "\u0540\u0561\u0575\u0565\u0580\u0567\u0576",
      grade: function (n) { return "Grade " + n; },
      play: "Play",
      games: function (n) { return n + (n === 1 ? " game in the arcade" : " games in the arcade"); },
      showing: function (a, b) { return "Showing " + a + " of " + b; },
      plaque: function (n) { return n + (n === 1 ? " Game" : " Games"); },
      shot: function (t) { return "Screenshot of " + t; },
      crest: function (t) { return "Heraldic crest for " + t; },
      back: "Back to the Arcade", fullscreen: "Fullscreen", exitFs: "Exit Fullscreen", exitFsLabel: "Exit fullscreen", direct: "Open game directly",
      loading: "Opening the gates\u2026", loadingTitle: "Loading the game\u2026", playTitle: "Play",
      nfTitle: "That game is not in the arcade", nfBody: "It may have moved, or the link may be mistyped.", nfPick: "Choose a game from the arcade to play it.",
      errTitle: "The arcade scroll cannot be read", errBody: "Open this page from the arcade's web address or from a simple local server, then try again.",
      credits: function (by, g) { return [by ? "By " + by : "", g ? "Grade " + g : ""].filter(Boolean).join(" \u00b7 "); }
    },
    hy: {
      by: function (s) { return (/[,&]|\band\b/i.test(s) ? "Հեղինակներ՝ " : "Հեղինակ՝ ") + s; },
      alsoHy: "Հայերէն", enTag: "English", otherLang: "English",
      grade: function (n) { return n + "-րդ դասարան"; },
      play: "Խաղալ",
      games: function (n) { return "Խաղասրահին մէջ " + n + " խաղ կայ"; },
      showing: function (a, b) { return b + " խաղէն " + a + "-ը"; },
      plaque: function (n) { return n + " խաղ"; },
      shot: function (t) { return t + " խաղին պատկերը"; },
      crest: function (t) { return "Զինանշան՝ " + t; },
      back: "Վերադարձ խաղասրահ", fullscreen: "Ամբողջ պաստառ", exitFs: "Դուրս ելլել", exitFsLabel: "Դուրս ելլել ամբողջ պաստառէն", direct: "Բանալ խաղը ուղղակիօրէն",
      loading: "Դռները կը բացուին\u2026", loadingTitle: "Խաղը կը բեռնուի\u2026", playTitle: "Խաղալ",
      nfTitle: "Այս խաղը խաղասրահին մէջ չկայ", nfBody: "Կրնայ ըլլալ որ տեղափոխուած է, կամ հղումը սխալ գրուած է։", nfPick: "Խաղասրահէն ընտրեցէք խաղ մը՝ զայն խաղալու համար։",
      errTitle: "Խաղասրահին մագաղաթը կարդալի չէ", errBody: "Այս էջը բացէք խաղասրահին համացանցի հասցէէն կամ պարզ տեղական սերվերէ մը, ապա կրկին փորձեցէք։",
      credits: function (by, g) { return [by ? STR.hy.by(by) : "", g ? g + "-րդ դասարան" : ""].filter(Boolean).join(" \u00b7 "); }
    }
  };
  var T = HY ? STR.hy : STR.en;
  var ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Only allow plain relative paths inside the games folder.
  function safePath(p) {
    return typeof p === "string" && /^games\/[^:?#\\]+$/.test(p) && p.indexOf("..") === -1;
  }

  function normalize(raw) {
    var list = Array.isArray(raw) ? raw : raw && Array.isArray(raw.games) ? raw.games : [];
    var seen = {};
    return list.map(function (g) {
      if (!g || typeof g.id !== "string" || !ID_RE.test(g.id) || seen[g.id]) {
        if (global.console) console.warn("Skipping a games.json entry with a missing, invalid or duplicate id:", g);
        return null;
      }
      seen[g.id] = true;
      var path = safePath(g.path) ? g.path : "games/" + g.id + "/index.html";
      return {
        id: g.id,
        title: String(g.title || g.id),
        students: String(g.students || ""),
        grade: Number(g.grade) === 8 ? 8 : Number(g.grade) === 7 ? 7 : 0,   // 0 = no grade given
        description: String(g.description || ""),
        titleHy: String(g.title_hy || ""),
        descriptionHy: String(g.description_hy || ""),
        path: path,
        pathHy: safePath(g.path_hy) ? g.path_hy : "",
        thumb: safePath(g.thumb) ? g.thumb : ""
      };
    }).filter(Boolean);
  }

  function loadGames() {
    return fetch(ROOT + MANIFEST, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("games.json: HTTP " + r.status);
      return r.json();
    }).then(normalize);
  }

  // Title and description in the page's language; the Armenian fields are optional and fall back to English.
  function gTitle(g) { return HY && g.titleHy ? g.titleHy : g.title; }
  function gPath(g) { return HY && g.pathHy ? g.pathHy : g.path; }
  function gDesc(g) { return HY && g.descriptionHy ? g.descriptionHy : g.description; }

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }

  var SMALL = { of: 1, the: 1, and: 1, a: 1, an: 1, to: 1, in: 1, on: 1, vs: 1, for: 1 };
  function initials(title) {
    var words = title.split(/[\s\-_:]+/).filter(Boolean);
    var big = words.filter(function (w) { return !SMALL[w.toLowerCase()]; });
    if (!big.length) big = words;
    var out = big.slice(0, 3).map(function (w) { return Array.from(w)[0].toUpperCase(); }).join("");
    return out || "A";
  }

  // Heraldic tinctures: [field, deeper field]
  var FIELDS = [["#9b1534", "#4a0a1c"], ["#4b2a8c", "#1f0f40"], ["#0f4f7a", "#08233a"], ["#1f6b44", "#0b2e1c"], ["#7a2a8c", "#34103f"], ["#a3430f", "#4a1c06"]];

  function crest(game) {
    var h = hash(game.id), f = FIELDS[h % FIELDS.length], pat = (h >>> 5) % 6;
    var ini = esc(initials(game.title)), n = ini.length;
    var fs = n === 1 ? 64 : n === 2 ? 52 : 40;
    var uid = "c" + h.toString(36);
    var gold = "#e8c670", dark = "rgba(21,10,40,.55)";
    var charge = [
      '<path d="M18 74L100 30L182 74V108L100 64L18 108Z" fill="' + gold + '" opacity=".9"/>',                    // chevron
      '<path d="M10 20L40 20L190 170L190 205L160 205L10 55Z" fill="' + gold + '" opacity=".9"/>',               // bend
      '<path d="M86 14H114V230H86Z M14 96H186V124H14Z" fill="' + gold + '" opacity=".9"/>',                    // cross
      '<path d="M22 14L42 14L186 190L166 190ZM178 14L158 14L14 190L34 190Z" fill="' + gold + '" opacity=".9"/>', // saltire
      '<path d="M70 14H130V230H70Z" fill="' + gold + '" opacity=".9"/>',                                        // pale
      '<path d="M14 98H186V134H14Z" fill="' + gold + '" opacity=".9"/>'                                         // fess
    ][pat];
    var stars = '<g fill="' + gold + '"><circle cx="40" cy="190" r="4"/><circle cx="160" cy="190" r="4"/><circle cx="100" cy="212" r="4"/></g>';
    return '<svg class="crest" viewBox="0 0 320 220" role="img" aria-label="' + esc(T.crest(gTitle(game))) + '" style="--c1:' + f[0] + ';--c2:' + f[1] + '" preserveAspectRatio="xMidYMid slice">' +
      '<defs><linearGradient id="' + uid + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#e8c670"/><stop offset="1" stop-color="#9a6a12"/></linearGradient>' +
      '<clipPath id="' + uid + 's"><path d="M20 12H180V120C180 180 134 214 100 228C66 214 20 180 20 120Z"/></clipPath></defs>' +
      '<g opacity=".16" stroke="' + gold + '" fill="none" stroke-width="1.2">' +
      '<path d="M0 30L320 30M0 70L320 70M0 110L320 110M0 150L320 150M0 190L320 190"/></g>' +
      '<g transform="translate(74 20) scale(.86)">' +
      '<g clip-path="url(#' + uid + 's)"><rect width="200" height="240" fill="' + f[0] + '"/><rect x="100" width="100" height="240" fill="' + f[1] + '" opacity=".55"/>' +
      '<g fill="url(#' + uid + 'g)">' + charge.replace(/fill="#e8c670"/g, 'fill="url(#' + uid + 'g)"') + '</g>' + stars + '</g>' +
      '<path d="M20 12H180V120C180 180 134 214 100 228C66 214 20 180 20 120Z" fill="none" stroke="url(#' + uid + 'g)" stroke-width="7" stroke-linejoin="round"/>' +
      '<path d="M20 12H180V120C180 180 134 214 100 228C66 214 20 180 20 120Z" fill="none" stroke="#2a0610" stroke-width="1.5" transform="translate(0 0)" opacity=".7"/>' +
      '<circle cx="100" cy="112" r="46" fill="' + dark + '" stroke="url(#' + uid + 'g)" stroke-width="4"/>' +
      '<text x="100" y="' + (112 + fs * 0.34) + '" text-anchor="middle" font-family="Cinzel Decorative, Cinzel, Noto Serif Armenian, Georgia, serif" font-weight="700" font-size="' + fs + '" fill="url(#' + uid + 'g)" stroke="#2a0610" stroke-width="1.2" paint-order="stroke">' + ini + '</text>' +
      '<path d="M70 12L76 -2L88 8L100 -6L112 8L124 -2L130 12Z" transform="translate(0 4)" fill="url(#' + uid + 'g)" stroke="#2a0610" stroke-width="1.5" stroke-linejoin="round"/>' +
      '</g></svg>';
  }

  global.Arcade = { T: T, HY: HY, ROOT: ROOT, gTitle: gTitle, gPath: gPath, gDesc: gDesc, esc: esc, loadGames: loadGames, crest: crest, initials: initials, ID_RE: ID_RE };
})(window);

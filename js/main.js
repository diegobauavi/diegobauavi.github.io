(function () {
  "use strict";

  var root = document.documentElement;

  /* ---------- Old single-page links (index.html#books etc.) ---------- */
  var LEGACY = {
    academic: "research.html", about: "research.html", preprints: "research.html#publications",
    conferences: "research.html#conferences",
    education: "cv.html#education", experience: "cv.html#experience",
    skills: "cv.html#skills", awards: "cv.html#awards",
    personal: "beyond.html", "personal-about": "beyond.html", writing: "beyond.html#writing",
    projects: "beyond.html#studies", places: "beyond.html#places", books: "beyond.html#books"
  };
  if (document.body.hasAttribute("data-home")) {
    var legacy = LEGACY[(window.location.hash || "").slice(1)];
    if (legacy) {
      window.location.replace(legacy);
      return;
    }
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Theme toggle (dark is the default) ---------- */
  var themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ---------- Language toggle (button label swaps via CSS) ---------- */
  var langToggle = document.getElementById("lang-toggle");
  if (langToggle) {
    langToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-lang") === "es" ? "en" : "es";
      root.setAttribute("data-lang", next);
      root.setAttribute("lang", next);
      try { localStorage.setItem("lang", next); } catch (e) {}
    });
  }

  /* ---------- Hero lattice ----------
     A patch of lattice sites framing the portrait. The bulk stays dark and
     slightly disordered; a single soft wave packet circulates one way around
     the boundary, a quiet nod to chiral edge states. */
  var canvas = document.querySelector(".lattice");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var SPACING = 22;
    var PERIOD = 26000; // ms per lap
    var sites = [];
    var perimeter = 1;
    var color = "122, 184, 255";
    var w = 0, h = 0, raf = 0, visible = true;

    var readColor = function () {
      var c = getComputedStyle(root).getPropertyValue("--blue").trim();
      var m = /^#([0-9a-f]{6})$/i.exec(c);
      if (m) {
        var n = parseInt(m[1], 16);
        color = (n >> 16) + ", " + ((n >> 8) & 255) + ", " + (n & 255);
      }
    };

    var layout = function () {
      var rect = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var cols = Math.max(2, Math.floor(w / SPACING));
      var rows = Math.max(2, Math.floor(h / SPACING));
      var ox = (w - (cols - 1) * SPACING) / 2;
      var oy = (h - (rows - 1) * SPACING) / 2;
      perimeter = 2 * (cols - 1) + 2 * (rows - 1);
      sites = [];
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var ring = Math.min(r, c, rows - 1 - r, cols - 1 - c);
          // Position along a clockwise loop, projected from the outer boundary.
          var p;
          if (r === ring && c >= ring && c <= cols - 1 - ring) p = c;
          else if (c === cols - 1 - ring) p = (cols - 1) + r;
          else if (r === rows - 1 - ring) p = (cols - 1) + (rows - 1) + (cols - 1 - c);
          else p = 2 * (cols - 1) + (rows - 1) + (rows - 1 - r);
          sites.push({
            x: ox + c * SPACING,
            y: oy + r * SPACING,
            ring: ring,
            p: p,
            base: 0.1 + Math.random() * 0.16
          });
        }
      }
    };

    var draw = function (t) {
      ctx.clearRect(0, 0, w, h);
      var head = ((t % PERIOD) / PERIOD) * perimeter;
      for (var i = 0; i < sites.length; i++) {
        var s = sites[i];
        var glow = 0;
        if (s.ring < 3) {
          // Distance behind the head of the packet, wrapping around the loop.
          var d = (head - s.p + perimeter) % perimeter;
          var ahead = perimeter - d;
          var env = d < ahead ? Math.exp(-d / 7) : Math.exp(-(ahead * ahead) / 3);
          glow = env * Math.exp(-s.ring * 1.1);
        }
        var a = Math.min(1, s.base + glow * 0.9);
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.1 + glow * 1.5, 0, 6.2832);
        ctx.fillStyle = "rgba(" + color + ", " + a.toFixed(3) + ")";
        ctx.fill();
        if (glow > 0.25) {
          ctx.beginPath();
          ctx.arc(s.x, s.y, 5 + glow * 5, 0, 6.2832);
          ctx.fillStyle = "rgba(" + color + ", " + (glow * 0.1).toFixed(3) + ")";
          ctx.fill();
        }
      }
    };

    var tick = function (t) {
      draw(t);
      raf = visible && !document.hidden ? requestAnimationFrame(tick) : 0;
    };
    var start = function () {
      if (reduce) { draw(PERIOD * 0.18); return; }
      if (!raf) raf = requestAnimationFrame(tick);
    };

    readColor();
    layout();
    start();

    window.addEventListener("resize", function () { layout(); if (reduce) start(); });
    document.addEventListener("visibilitychange", start);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start();
      }).observe(canvas);
    }
    if ("MutationObserver" in window) {
      new MutationObserver(function () { readColor(); if (reduce) start(); })
        .observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    }
  }
})();

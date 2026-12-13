/* Portfolio de Clément Casse — script unique, sans dépendance.
   Chargé dans <head> (sans defer) pour signaler tout de suite que JavaScript est actif :
   le menu peut alors être replié sur mobile sans « clignotement ».
   Sans JavaScript, le menu reste simplement affiché en entier. */
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {
  // Grand titre de chaque page « tapé au clavier » : les lettres apparaissent une à une
  document.querySelectorAll("main h1").forEach(function (h) {
    if (h.closest(".hero")) return;              // pas d'effet sur « Clément Casse » (accueil)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var text = h.textContent;
    h.setAttribute("aria-label", text);          // les lecteurs d'écran lisent le titre complet
    h.style.minHeight = h.offsetHeight + "px";  // évite que la page saute pendant la frappe
    var out = document.createElement("span");
    out.setAttribute("aria-hidden", "true");
    h.textContent = "";
    h.appendChild(out);
    h.classList.add("is-typing");
    var i = 0;
    (function type() {
      out.textContent = text.slice(0, ++i);
      if (i < text.length) {
        var c = text.charAt(i - 1);
        setTimeout(type, c === " " ? 110 : 55 + Math.random() * 45);
      } else {
        setTimeout(function () { h.classList.remove("is-typing"); h.classList.add("typed"); }, 1800);
      }
    })();
  });

  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("menu");
  if (!toggle || !nav) return;

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "Fermer" : "Menu";
    nav.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", function () {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  // Échap referme le menu et rend le focus au bouton
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  // Revenir à un écran large referme le menu mobile
  var wide = window.matchMedia("(min-width: 68.01rem)");
  var onChange = function () { if (wide.matches) setOpen(false); };
  if (wide.addEventListener) wide.addEventListener("change", onChange);

  // Apparition des blocs au fur et à mesure du défilement (toutes les pages)
  (function () {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var sel = [
      ".page-head > *", ".hero > *", ".section .wrap > *", ".grid-2 > *",
      ".fiche-section > *", ".project-list > li", ".strengths > li",
      ".timeline:not(.anim) > li", ".article", ".pager > a", ".doc-list > li"
    ].join(",");
    var all = Array.prototype.slice.call(document.querySelectorAll("main " + sel.split(",").join(", main ")));
    // garder les blocs les plus fins : on n'anime pas un conteneur dont un enfant est déjà animé
    var items = all.filter(function (el) {
      return !all.some(function (o) { return o !== el && el.contains(o); });
    });
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.transitionDelay = Math.min(n++, 4) * 70 + "ms";
        e.target.classList.add("shown");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) return; // déjà visible au chargement : rien à faire
      el.classList.add("reveal");
      io.observe(el);
    });
  })();

  // Frise animée : remplissage lié au défilement (page Profil)
  var lines = document.querySelectorAll(".timeline.anim");
  if (!lines.length) return;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ticking = false;

  function update() {
    ticking = false;
    lines.forEach(function (ol) {
      var r = ol.getBoundingClientRect();
      var items = ol.querySelectorAll(":scope > li");
      var last = items[items.length - 1];
      // la ligne s'arrête au carré de la dernière étape (juin 2027)
      var dot = last.offsetTop + 12;
      var top = 6;
      var len = Math.max(1, dot - top);
      ol.style.setProperty("--end", len + "px");
      var p = still ? 1 : (window.innerHeight * 0.65 - r.top - top) / len;
      p = Math.max(0, Math.min(1, p));
      ol.style.setProperty("--p", p.toFixed(3));
      var reach = top + p * len;
      items.forEach(function (li) {
        li.classList.toggle("lit", li.offsetTop + 12 <= reach + 1);
      });
    });
  }
  function request() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
});

// Accueil : les 16 ports sont cliquables. Un clic sur un port branché retire son câble, un nouveau clic le rebranche.
// Les ports vides reçoivent un câble, débranché au départ, qu'un clic vient brancher.
// La prise et le câble glissent hors du port, les voyants s'éteignent et les paquets s'arrêtent.
document.addEventListener("DOMContentLoaded", function () {
  var svg = document.querySelector(".netlive svg");
  if (!svg) return;
  var NS = "http://www.w3.org/2000/svg";
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ports = {};
  function key(x, top) { return Math.round(x) + (top ? "t" : "b"); }
  function start(el) {
    var m = /^M\s*([\d.]+)[\s,]+([\d.]+)/.exec(el.getAttribute("d") || "");
    return m ? { x: +m[1], y: +m[2] } : null;
  }
  function wrap(g) {
    var w = document.createElementNS(NS, "g");
    while (g.firstChild) w.appendChild(g.firstChild);
    g.appendChild(w);
    if (!still) w.style.transition = "transform .45s cubic-bezier(.4,0,.2,1), opacity .45s ease";
    return w;
  }
  // Ports vides : copie du câble branché le plus proche de la même rangée, décalée et recolorée.
  var COLORS = {
    blue: ["#143681", "#2563eb", "#9cb8f6", "#bdd0f9", "#6691f1"],
    orange: ["#883f0c", "#f97316", "#fcc096", "#fdd5b9", "#fa9d5b"],
    yellow: ["#806204", "#eab308", "#f5dc8f", "#f8e8b4", "#f0c952"],
    grey: ["#555960", "#9ca3af", "#d2d5db", "#e1e3e7", "#b9bec7"],
    violet: ["#4c3287", "#8b5cf6", "#cab5fa", "#dccefc", "#ad8cf8"],
    green: ["#0c5928", "#16a34a", "#96d5ad", "#b9e3c8", "#5bbe80"],
    red: ["#832525", "#ef4444", "#f7aaaa", "#fac6c6", "#f37c7c"]
  };
  function colorOf(stroke) { for (var c in COLORS) if (COLORS[c][1] === stroke) return c; return null; }
  function nodes(el) { return [el].concat(Array.prototype.slice.call(el.querySelectorAll("*"))); }
  function shift(el, dx) {
    nodes(el).forEach(function (n) {
      ["x", "x1", "x2", "cx"].forEach(function (a) { if (n.hasAttribute(a)) n.setAttribute(a, +n.getAttribute(a) + dx); });
      if (n.hasAttribute("d")) n.setAttribute("d", n.getAttribute("d").replace(/(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)/g, function (m, a, b) { return (+a + dx) + " " + b; }));
    });
  }
  function recolor(el, from, to) {
    var f = COLORS[from], t = COLORS[to];
    nodes(el).forEach(function (n) {
      var i = f.indexOf(n.getAttribute("stroke"));
      if (i >= 0) n.setAttribute("stroke", t[i]);
      if (n.getAttribute("fill") === "url(#nl-boot-" + from + ")") n.setAttribute("fill", "url(#nl-boot-" + to + ")");
    });
  }
  var have = {}, made = {};
  svg.querySelectorAll(".cables .cable").forEach(function (g) {
    var p = g.querySelectorAll("path"), s = start(p[0]); if (!s) return;
    have[key(s.x, s.y < 240)] = { x: s.x, top: s.y < 240, cable: g, color: p[2] ? colorOf(p[2].getAttribute("stroke")) : null };
  });
  svg.querySelectorAll(".packets path").forEach(function (p) {
    var s = start(p); if (!s) return; var h = have[key(s.x, s.y < 240)]; if (h) h.packet = p;
  });
  svg.querySelectorAll(".plugs .plug").forEach(function (g) {
    var s = start(g.querySelector("path")); if (!s) return; var h = have[key(s.x + 13, s.y < 240)]; if (h) h.plug = g;
  });
  var XS = [186, 238, 290, 342, 394, 446, 498, 550], pick = ["green", "violet", "red", "orange", "grey", "blue", "yellow"], n = 0;
  [true, false].forEach(function (top) {
    XS.forEach(function (x) {
      if (have[key(x, top)]) return;
      var tpl = null;
      Object.keys(have).forEach(function (k) {
        var h = have[k];
        if (h.top === top && h.plug && (!tpl || Math.abs(h.x - x) < Math.abs(tpl.x - x))) tpl = h;
      });
      if (!tpl) return;
      var c = pick[n++ % pick.length]; if (c === tpl.color) c = pick[n++ % pick.length];
      [tpl.cable, tpl.plug, tpl.packet].forEach(function (el) {
        if (!el) return;
        var cl = el.cloneNode(true);
        shift(cl, x - tpl.x);
        if (tpl.color) recolor(cl, tpl.color, c);
        el.parentNode.insertBefore(cl, el.nextSibling);
      });
      made[key(x, top)] = true;
    });
  });

  svg.querySelectorAll(".cables .cable").forEach(function (g) {
    var s = start(g.querySelector("path")); if (!s) return;
    var top = s.y < 240, k = key(s.x, top);
    ports[k] = { x: s.x, top: top, moves: [wrap(g)], hide: [], leds: [], out: false };
  });
  svg.querySelectorAll(".packets path").forEach(function (p) {
    var s = start(p); if (!s) return;
    var port = ports[key(s.x, s.y < 240)]; if (port) port.hide.push(p);
  });
  svg.querySelectorAll(".plugs .plug").forEach(function (g) {
    var s = start(g.querySelector("path")); if (!s) return;
    var port = ports[key(s.x + 13, s.y < 240)]; if (port) port.moves.push(wrap(g));
  });
  svg.querySelectorAll(".leds rect").forEach(function (r) {
    var cls = r.getAttribute("class") || "", amber = /\bamber\b/.test(cls);
    var x = parseFloat(r.getAttribute("x")) + (amber ? -7 : 14);
    var lk = key(x, parseFloat(r.getAttribute("y")) < 238), port = ports[lk];
    if (port) port.leds.push({ el: r, on: made[lk] ? (amber ? "led act a3 amber" : "led on") : cls, off: amber ? "led amber" : "led" });
  });

  Object.keys(ports).forEach(function (k) {
    var port = ports[k];
    var hit = document.createElementNS(NS, "rect");
    hit.setAttribute("x", port.x - 20); hit.setAttribute("y", port.top ? 180 : 246);
    hit.setAttribute("width", 40); hit.setAttribute("height", 54);
    hit.setAttribute("fill", "transparent");
    hit.style.cursor = "pointer"; hit.style.pointerEvents = "all";
    var tip = document.createElementNS(NS, "title");
    tip.textContent = "Débrancher le câble";
    hit.appendChild(tip);
    svg.appendChild(hit);
    var timer = null;
    function links(on) {
      port.hide.forEach(function (p) { p.style.visibility = on ? "" : "hidden"; });
      port.leds.forEach(function (l) { l.el.setAttribute("class", on ? l.on : l.off); });
    }
    function apply() {
      tip.textContent = port.out ? "Brancher le câble" : "Débrancher le câble";
      port.moves.forEach(function (w) {
        w.style.transform = port.out ? "translateY(" + (port.top ? -38 : 38) + "px)" : "";
        w.style.opacity = port.out ? "0" : "";
      });
    }
    if (made[k]) { port.out = true; apply(); links(false); }
    hit.addEventListener("click", function () {
      port.out = !port.out;
      clearTimeout(timer);
      apply();
      if (port.out) links(false);
      else timer = setTimeout(function () { links(true); }, still ? 0 : 420);
    });
  });
});

// Accueil : le commutateur et ses câbles s'inclinent légèrement selon la souris (effet de relief).
document.addEventListener("DOMContentLoaded", function () {
  var art = document.querySelector(".netlive");
  var zone = document.querySelector(".hero");
  if (!art || !zone) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  zone.addEventListener("pointermove", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    var r = zone.getBoundingClientRect();
    art.style.setProperty("--px", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
    art.style.setProperty("--py", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
  });
  zone.addEventListener("pointerleave", function () {
    art.style.setProperty("--px", "0");
    art.style.setProperty("--py", "0");
  });
});

// Accueil : bouton d'alimentation du commutateur. Un clic l'éteint (voyants éteints, plus aucun paquet),
// un nouveau clic le rallume avec une courte phase de démarrage.
document.addEventListener("DOMContentLoaded", function () {
  var art = document.querySelector(".netlive");
  var svg = art && art.querySelector("svg");
  if (!svg) return;
  var NS = "http://www.w3.org/2000/svg";
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var g = document.createElementNS(NS, "g");
  g.setAttribute("class", "pwr-btn");
  g.innerHTML =
    '<circle cx="150" cy="258" r="8.5" fill="#0b0d10" stroke="#555d67" stroke-width="1"/>' +
    '<circle class="cap" cx="150" cy="258" r="6.6" fill="url(#nl-ear)"/>' +
    '<path class="ico" d="M147.17 255.37 A4 4 0 1 0 152.83 255.37 M150 252.8 V258" fill="none" stroke-width="1.3" stroke-linecap="round"/>' +
    '<rect x="138" y="244" width="25" height="28" fill="transparent"/>';
  var hit = g.querySelector("rect");
  hit.style.pointerEvents = "all";
  g.style.cursor = "pointer";
  var tip = document.createElementNS(NS, "title");
  tip.textContent = art.classList.contains("is-off") ? "Allumer le commutateur" : "Éteindre le commutateur";
  g.appendChild(tip);
  svg.appendChild(g);
  var timer = null;
  g.addEventListener("click", function () {
    var off = !art.classList.contains("is-off");
    clearTimeout(timer);
    art.classList.toggle("is-off", off);
    art.classList.remove("is-booting");
    if (!off && !still) {
      art.classList.add("is-booting");
      timer = setTimeout(function () { art.classList.remove("is-booting"); }, 1200);
    }
    tip.textContent = off ? "Allumer le commutateur" : "Éteindre le commutateur";
  });
});



// Page Outils : filtrer les cartes par domaine.
document.addEventListener("DOMContentLoaded", function () {
  var bar = document.querySelector(".tool-filters");
  var cards = document.querySelectorAll(".tool-grid .tool");
  var count = document.querySelector(".tool-count");
  if (!bar || !cards.length) return;
  bar.hidden = false;
  var chips = bar.querySelectorAll(".chip");
  function apply(f) {
    var n = 0;
    cards.forEach(function (c) {
      var show = f === "all" || c.getAttribute("data-dom") === f;
      c.classList.toggle("is-hidden", !show);
      c.classList.remove("just-shown");
      if (show) { n++; void c.offsetWidth; c.classList.add("just-shown"); }
    });
    chips.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-filter") === f ? "true" : "false"); });
    if (count) count.textContent = n + (n > 1 ? " outils affichés" : " outil affiché");
  }
  chips.forEach(function (b) { b.addEventListener("click", function () { apply(b.getAttribute("data-filter")); }); });
  apply("all");
});

// Page Expériences : la frise se trace quand elle arrive à l'écran.
document.addEventListener("DOMContentLoaded", function () {
  var line = document.querySelector(".xp-line");
  if (!line) return;
  if (!("IntersectionObserver" in window)) { line.classList.add("is-in"); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { line.classList.add("is-in"); io.disconnect(); } });
  }, { threshold: 0.25 });
  io.observe(line);
});

// Accueil : trois scènes animées (Linux, serveurs, fibre optique) qui défilent toutes les 5 secondes.
// Les traits sous l'illustration permettent de choisir une scène.
document.addEventListener("DOMContentLoaded", function () {
  var box = document.querySelector(".scenes");
  if (!box) return;
  var scenes = box.querySelectorAll(".scene");
  var dots = box.querySelectorAll(".scene-dots button");
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var i = 0, timer = null;
  function show(n) {
    i = (n + scenes.length) % scenes.length;
    for (var k = 0; k < scenes.length; k++) {
      scenes[k].classList.toggle("is-active", k === i);
      if (dots[k]) dots[k].setAttribute("aria-current", k === i ? "true" : "false");
    }
  }
  function loop() { clearInterval(timer); if (!still) timer = setInterval(function () { show(i + 1); }, 7000); }
  for (var k = 0; k < dots.length; k++) {
    (function (n) { dots[n].addEventListener("click", function () { show(n); loop(); }); })(k);
  }
  show(0); loop();
});

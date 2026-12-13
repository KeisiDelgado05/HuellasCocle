/* HuellasCoclé - Utilidades de interfaz: formato, modal, galería, avisos y favoritos */
(function () {
  "use strict";
  var HC = (window.HC = window.HC || {});
  HC.root = document.body.getAttribute("data-root") || "";
  HC.url = function (p) { return HC.root + p; };
  HC.PAGES = {
    adopciones: "pages/adopciones.html",
    // Rutas de las páginas según el tipo de contenido
    productos: "pages/productos.html",
    reportes: "pages/perdidos-encontrados.html",
    jornadas: "pages/jornadas.html",
    publicaciones: "pages/noticias.html",
    organizaciones: "pages/organizaciones.html"
  };

  var UI = (HC.UI = {});

  UI.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  UI.paragraphs = function (text) {
    return String(text || "").split(/\n{1,}/).filter(Boolean).map(function (p) { return "<p>" + UI.esc(p) + "</p>"; }).join("");
  };
  UI.icon = function (name, cls) { return '<svg class="icon ' + (cls || "") + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; };
  UI.img = function (src) { return /^(data:|https?:|\/)/.test(src) ? src : HC.url(src); };
  UI.norm = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };

  /* ---- Fechas ---- */
  // Convierte el texto de una fecha en un objeto Date
  function parse(iso) { return iso ? new Date(iso + "T00:00:00") : null; }
  UI.fecha = function (iso) {
    var d = parse(iso); if (!d || isNaN(d)) return "";
    return d.toLocaleDateString("es-PA", { day: "numeric", month: "long", year: "numeric" });
  };
  UI.fechaCorta = function (iso) {
    var d = parse(iso); if (!d || isNaN(d)) return "";
    return d.toLocaleDateString("es-PA", { day: "numeric", month: "short", year: "numeric" }).replace(/\./g, "");
  };
  UI.diaMes = function (iso) {
    var d = parse(iso); if (!d || isNaN(d)) return { dia: "", mes: "" };
    return { dia: d.getDate(), mes: d.toLocaleDateString("es-PA", { month: "short" }).replace(/\./g, "") };
  };
  UI.hora = function (h) {
    if (!h) return "";
    var p = h.split(":"); var H = +p[0], M = p[1] || "00";
    return (H % 12 || 12) + ":" + M + " " + (H >= 12 ? "p. m." : "a. m.");
  };
  // Calcula si una actividad es próxima o pasada
  UI.estadoActividad = function (j) {
    var e = j.estadoActividad || "Programada";
    if (e === "Cancelada" || e === "En curso") return e;
    if (j.fecha && j.fecha < HC.today()) return "Finalizada";
    if (j.fecha === HC.today()) return "Hoy";
    return e;
  };

  /* ---- Avisos ---- */
  UI.toast = function (msg, type) {
    // Avisos breves en pantalla
    var wrap = document.querySelector(".toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; wrap.setAttribute("aria-live", "polite"); document.body.appendChild(wrap); }
    var t = document.createElement("div");
    t.className = "toast" + (type === "error" ? " toast--error" : "");
    t.textContent = msg; wrap.appendChild(t);
    setTimeout(function () { t.style.transition = "opacity .3s"; t.style.opacity = "0"; setTimeout(function () { t.remove(); }, 320); }, 3200);
  };

  /* ---- Modal ---- */
  var modalEl, lastFocus;
  // Crea la ventana emergente solo cuando hace falta
  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement("div");
    modalEl.className = "modal"; modalEl.setAttribute("role", "dialog"); modalEl.setAttribute("aria-modal", "true");
    modalEl.innerHTML = '<div class="modal__panel" tabindex="-1"><button class="modal__close" type="button" aria-label="Cerrar">' + UI.icon("close") + '</button><div class="modal__content"></div></div>';
    document.body.appendChild(modalEl);
    modalEl.addEventListener("mousedown", function (e) { if (e.target === modalEl) UI.closeModal(); });
    modalEl.querySelector(".modal__close").addEventListener("click", UI.closeModal);
    document.addEventListener("keydown", function (e) {
      if (!modalEl.classList.contains("is-open")) return;
      if (e.key === "Escape" && !document.querySelector(".lightbox.is-open")) UI.closeModal();
      if (e.key === "Tab") {
        var f = modalEl.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    return modalEl;
  }
  UI.openModal = function (html, opts) {
    opts = opts || {};
    var m = ensureModal();
    lastFocus = document.activeElement;
    m.querySelector(".modal__panel").className = "modal__panel" + (opts.small ? " modal__panel--sm" : "");
    m.setAttribute("aria-label", opts.label || "Ventana");
    // Coloca el contenido dentro de la ventana
    m.querySelector(".modal__content").innerHTML = html;
    m.classList.add("is-open"); document.body.classList.add("modal-open");
    m.querySelector(".modal__panel").scrollTop = 0;
    setTimeout(function () { m.querySelector(".modal__panel").focus(); }, 30);
    HC.UI.onModalClose = opts.onClose || null;
    return m.querySelector(".modal__content");
  };
  UI.closeModal = function () {
    if (!modalEl || !modalEl.classList.contains("is-open")) return;
    // Cierra la ventana emergente
    modalEl.classList.remove("is-open"); document.body.classList.remove("modal-open");
    if (typeof HC.UI.onModalClose === "function") { HC.UI.onModalClose(); HC.UI.onModalClose = null; }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  /* ---- Galería y visor ---- */
  var lb;
  UI.openLightbox = function (list, idx) {
    if (!lb) {
      lb = document.createElement("div"); lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-label", "Galería de imágenes");
      lb.innerHTML = '<button class="lb-close" type="button" aria-label="Cerrar visor">' + UI.icon("close") + '</button><button class="lb-prev" type="button" aria-label="Imagen anterior">' + UI.icon("chevron-left") + '</button><img alt=""><button class="lb-next" type="button" aria-label="Imagen siguiente">' + UI.icon("chevron-right") + "</button>";
      document.body.appendChild(lb);
      lb.addEventListener("click", function (e) { if (e.target === lb) lb.classList.remove("is-open"); });
      lb.querySelector(".lb-close").addEventListener("click", function () { lb.classList.remove("is-open"); });
      document.addEventListener("keydown", function (e) {
        if (!lb.classList.contains("is-open")) return;
        if (e.key === "Escape") lb.classList.remove("is-open");
        if (e.key === "ArrowLeft") lb._go(-1);
        if (e.key === "ArrowRight") lb._go(1);
      });
      lb.querySelector(".lb-prev").addEventListener("click", function () { lb._go(-1); });
      lb.querySelector(".lb-next").addEventListener("click", function () { lb._go(1); });
    }
    // Galería ampliada de imágenes
    lb._list = list; lb._i = idx || 0;
    lb._go = function (d) { lb._i = (lb._i + d + lb._list.length) % lb._list.length; lb.querySelector("img").src = UI.img(lb._list[lb._i]); };
    lb.querySelector("img").src = UI.img(list[lb._i]);
    var multi = list.length > 1;
    lb.querySelector(".lb-prev").style.display = multi ? "" : "none";
    lb.querySelector(".lb-next").style.display = multi ? "" : "none";
    lb.classList.add("is-open");
  };
  UI.bindGallery = function (root, images, alt) {
    var main = root.querySelector(".detail__main"); if (!main || !images.length) return;
    var img = main.querySelector("img"), current = 0;
    main.addEventListener("click", function () { UI.openLightbox(images, current); });
    root.querySelectorAll(".detail__thumbs button").forEach(function (b, i) {
      b.addEventListener("click", function () {
        current = i; img.src = UI.img(images[i]); img.alt = alt || "";
        root.querySelectorAll(".detail__thumbs button").forEach(function (x) { x.removeAttribute("aria-current"); });
        b.setAttribute("aria-current", "true");
      });
    });
  };

  /* ---- Apertura de detalle por delegación ---- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open]");
    if (!t || e.target.closest("[data-fav]")) return;
    e.preventDefault();
    var p = t.getAttribute("data-open").split(":");
    if (HC.Render && HC.Render.openDetail) HC.Render.openDetail(p[0], p[1]);
  });
  UI.autoOpenFromQuery = function () {
    var v = new URLSearchParams(location.search).get("ver");
    if (v && HC.Render) { var p = v.split(":"); setTimeout(function () { HC.Render.openDetail(p[0], p[1]); }, 250); }
  };

  // Anima los elementos al aparecer en pantalla
  /* ---- Revelado al desplazarse (solo imágenes y bloques marcados) ---- */
  var AUTO = ".section-head, .statement, .topics div, .access, .event, .report, .org, .commit-list div, .plain-list li, .mv > div, .member, .peek__panel, .promo, .cart-line, .page-head .lead";
  UI.observeReveal = function (scope) {
    (scope || document).querySelectorAll(AUTO).forEach(function (el) {
      if (el.classList.contains("reveal") || el.closest(".modal")) return;
      el.classList.add("reveal");
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = Math.min(i, 5) * 70 + "ms";
    });
    var els = (scope || document).querySelectorAll(".reveal:not(.is-visible)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
  };
})();

/* Ejecuta una función cuando el DOM está listo (después de los componentes compartidos) */
window.HC.ready = function (fn) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn();
};

/* ---- Buscador y filtros por categorías (reutilizable) ---- */
(function () {
  // Buscador y filtros que reutilizan varias páginas
  var HC = window.HC, UI = HC.UI;
  HC.Filters = {
    /* root: contenedor con [data-search] y botones [data-filter][data-value]. Devuelve el estado. */
    init: function (root, onChange, initial) {
      var state = { q: "" };
      root.querySelectorAll("[data-filter]").forEach(function (b) {
        var k = b.getAttribute("data-filter");
        if (!(k in state)) state[k] = "";
      });
      Object.keys(initial || {}).forEach(function (k) { if (initial[k] != null) state[k] = initial[k]; });
      function paint() {
        root.querySelectorAll("[data-filter]").forEach(function (b) {
          b.setAttribute("aria-pressed", String(state[b.getAttribute("data-filter")] === b.getAttribute("data-value")));
        });
      }
      root.addEventListener("click", function (e) {
        var b = e.target.closest("[data-filter]"); if (!b) return;
        state[b.getAttribute("data-filter")] = b.getAttribute("data-value");
        paint(); onChange(state);
      });
      var inp = root.querySelector("[data-search]");
      if (inp) { inp.addEventListener("input", function () { state.q = inp.value; onChange(state); }); }
      var reset = root.querySelector("[data-reset]");
      if (reset) reset.addEventListener("click", function () {
        Object.keys(state).forEach(function (k) { state[k] = ""; if (inp) inp.value = ""; });
        paint(); onChange(state);
      });
      paint();
      return state;
    },
    match: function (item, q, fields) {
      q = UI.norm(q).trim(); if (!q) return true;
      return fields.some(function (f) { return UI.norm(item[f]).indexOf(q) !== -1; });
    }
  };
})();

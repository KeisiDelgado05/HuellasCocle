/* HuellasCoclé - Componentes compartidos: iconos, encabezado, pie de página, búsqueda y menú móvil */
(function () {
  "use strict";
  var HC = window.HC, UI = HC.UI, esc = UI.esc;
  var L = (HC.Layout = {});

  var SPRITE = '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true"><defs>' +
    '<symbol id="i-paw" viewBox="0 0 64 64"><ellipse cx="14" cy="28" rx="6" ry="8" transform="rotate(-20 14 28)"/><ellipse cx="26" cy="15" rx="6.5" ry="9" transform="rotate(-8 26 15)"/><ellipse cx="40" cy="15" rx="6.5" ry="9" transform="rotate(8 40 15)"/><ellipse cx="52" cy="28" rx="6" ry="8" transform="rotate(20 52 28)"/><path d="M32 30c-9 0-17 9-17 17 0 6 5 9 10 9 3 0 5-1 7-1s4 1 7 1c5 0 10-3 10-9 0-8-8-17-17-17z"/></symbol>' +
    // Iconos SVG que reutiliza todo el sitio
    '<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></symbol>' +
    '<symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20.5C5 16 2.5 12.2 2.5 9a5 5 0 0 1 9.5-2.2A5 5 0 0 1 21.5 9c0 3.2-2.5 7-9.5 11.5z"/></symbol>' +
    '<symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></symbol>' +
    '<symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol>' +
    '<symbol id="i-chevron-left" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></symbol>' +
    '<symbol id="i-chevron-right" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></symbol>' +
    '<symbol id="i-calendar" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></symbol>' +
    '<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></symbol>' +
    '<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></symbol>' +
    '<symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/></symbol>' +
    '<symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></symbol>' +
    '<symbol id="i-send" viewBox="0 0 24 24"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z"/></symbol>' +
    '<symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></symbol>' +
    '<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>' +
    '<symbol id="i-edit" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></symbol>' +
    '<symbol id="i-trash" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></symbol>' +
    // Icono para ver detalles
    '<symbol id="i-eye" viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></symbol>' +
    '<symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>' +
    '<symbol id="i-logout" viewBox="0 0 24 24"><path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M16 8l4 4-4 4M20 12H9"/></symbol>' +
    '<symbol id="i-grid" viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></symbol>' +
    '<symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4V5z"/></symbol>' +
    '<symbol id="i-upload" viewBox="0 0 24 24"><path d="M12 16V5m0 0l-4 4m4-4l4 4M5 19h14"/></symbol>' +
    '<symbol id="i-settings" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></symbol>' +
    '<symbol id="i-cart" viewBox="0 0 24 24"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2.5l2.2 11h10.3l2-8H6.5"/></symbol>' +
    '<symbol id="i-bell" viewBox="0 0 24 24"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15L6 16z"/><path d="M10 21h4"/></symbol>' +
    '<symbol id="i-box" viewBox="0 0 24 24"><path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5v-9z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/></symbol>' +
    '<symbol id="i-clipboard" viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/></symbol>' +
    '<symbol id="i-building" viewBox="0 0 24 24"><path d="M4 21V5l8-2v18M12 8h8v13M4 21h16M7 9h2M7 13h2M7 17h2M15 12h2M15 16h2"/></symbol>' +
    '<symbol id="i-cross" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></symbol>' +
    '<symbol id="i-news" viewBox="0 0 24 24"><path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4z"/><path d="M18 8h2v10a2 2 0 0 1-2 2M8 8h7M8 12h7M8 16h4"/></symbol>' +
    '<symbol id="i-chevron-down" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></symbol>' +
    '<symbol id="i-minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>' +
    // Icono de alerta
    '<symbol id="i-alert" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></symbol>' +
    '<symbol id="i-check-circle" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/></symbol>' +
    '<symbol id="i-tag" viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.2"/></symbol>' +
    '<symbol id="i-download" viewBox="0 0 24 24"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/></symbol>' +
    '<symbol id="i-home" viewBox="0 0 24 24"><path d="M4 11l8-7 8 7M6 10v10h12V10"/></symbol>' +
    '<symbol id="i-users" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.8 3-6 6.500-6s6.500 2.200 6.500 6M16 5a3.500 3.500 0 0 1 0 7M18 14c2 .8 3.500 2.600 3.500 6"/></symbol>' +
    '</defs></svg>';

  // Enlaces del menú principal
  var NAV = [
    ["Inicio", "index.html"],
    ["Adopciones", "pages/adopciones.html"],
    ["Perdidos y encontrados", "pages/perdidos-encontrados.html"],
    ["Jornadas", "pages/jornadas.html"],
    ["Organizaciones", "pages/organizaciones.html"],
    ["Noticias", "pages/noticias.html"],
    ["Productos", "pages/productos.html"],
    ["Sobre nosotros", "pages/sobre-nosotros.html"],
    ["Contacto", "pages/contacto.html"]
  ];
  L.NAV = NAV;

  function currentFile() { var p = location.pathname.split("/").pop(); return p || "index.html"; }

  function header() {
    var cur = currentFile();
    var tipo = new URLSearchParams(location.search).get("tipo"), crumb = "";
    // Crea un enlace y marca la página actual
    function link(label, path, group) {
      var parts = path.split("?"), on = parts[0].split("/").pop() === cur && (!parts[1] || parts[1] === "tipo=" + tipo) && !crumb;
      if (on) crumb = (group ? group + " / " : "") + label;
      return '<a href="' + HC.url(path) + '"' + (on ? ' aria-current="page"' : "") + ">" + label + "</a>";
    }
    var P = "pages/", links = link("Inicio", "index.html") + [
      ["Comunidad", [["Adopciones", "adopciones.html"], ["Mascotas perdidas", "perdidos-encontrados.html?tipo=perdida"], ["Mascotas encontradas", "perdidos-encontrados.html?tipo=encontrada"]]],
      ["Bienestar", [["Jornadas y eventos", "jornadas.html"], ["Organizaciones", "organizaciones.html"], ["Servicios veterinarios", "organizaciones.html?tipo=veterinaria"]]],
      ["Tienda", [["Productos", "productos.html"], ["Favoritos", "favoritos.html"], ["Carrito", "carrito.html"]]],
      ["Información", [["Noticias y publicaciones", "noticias.html"], ["Sobre nosotros", "sobre-nosotros.html"], ["Contacto", "contacto.html"]]]
    ].map(function (g) {
      var inner = g[1].map(function (n) { return link(n[0], P + n[1], g[0]); }).join("");
      return '<details><summary' + (crumb.indexOf(g[0] + " /") === 0 ? ' class="on"' : "") + ">" + g[0] + "</summary>" + inner + "</details>";
    }).join("");
    L.crumb = crumb;
    return '<a class="skip-link" href="#contenido">Saltar al contenido</a>' +
      '<header class="site-header" id="top"><div class="container site-header__inner">' +
      '<a class="brand" href="' + HC.url("index.html") + '" aria-label="HuellasCoclé, inicio"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="#i-paw"/></svg>HuellasCoclé</a>' +
      '<nav class="nav" id="nav" aria-label="Navegación principal">' + links + "</nav>" +
      '<div class="header-tools">' +
      '<button type="button" class="icon-btn" data-search-open aria-label="Buscar en el sitio">' + UI.icon("search") + "</button>" +
      '<a class="icon-btn" href="' + HC.url("pages/favoritos.html") + '" aria-label="Mis favoritos" title="Mis favoritos">' + UI.icon("heart") + '<span class="count fav-count" hidden>0</span></a>' +
      '<a class="icon-btn" href="' + HC.url("pages/carrito.html") + '" aria-label="Mi carrito" title="Mi carrito">' + UI.icon("cart") + '<span class="count cart-count" hidden>0</span></a>' +
      '<div class="profile"><button type="button" class="icon-btn" id="profileBtn" aria-haspopup="true" aria-expanded="false" aria-label="Perfil y accesos" title="Perfil">' + UI.icon("user") + '</button>' +
      '<div class="profile__menu" id="profileMenu" role="menu"><a role="menuitem" href="' + HC.url("pages/favoritos.html") + '">' + UI.icon("heart") + 'Mis favoritos</a><a role="menuitem" href="' + HC.url("pages/carrito.html") + '">' + UI.icon("cart") + 'Mi carrito</a><a role="menuitem" href="' + HC.url("pages/contacto.html") + '">' + UI.icon("mail") + 'Contacto</a><a role="menuitem" href="' + HC.url("admin/login.html") + '">' + UI.icon("settings") + 'Acceso administrador</a></div></div>' +
      '<button type="button" class="nalai-link" data-nalai-open aria-label="Abrir el chat con NalAI"><img src="' + HC.avatar() + '" alt=""><span>NalAI</span></button>' +
      '<button type="button" class="icon-btn menu-toggle" aria-expanded="false" aria-controls="nav" aria-label="Abrir menú">' + UI.icon("menu") + "</button>" +
      "</div></div></header>";
  }

  // Arma el pie de página
  function footer() {
    var cfg = HC.Store.config();
    var nav = NAV.map(function (n) { return '<li><a href="' + HC.url(n[1]) + '">' + n[0] + "</a></li>"; }).join("");
    var contacto = "<li>" + esc(cfg.ubicacion || "Provincia de Coclé, Panamá") + "</li>";
    if (cfg.correo) contacto += '<li><a href="mailto:' + esc(cfg.correo) + '">' + esc(cfg.correo) + "</a></li>";
    if (cfg.telefono) contacto += "<li>" + esc(cfg.telefono) + "</li>";
    contacto += '<li><a href="' + HC.url("pages/contacto.html") + '">Escríbenos desde el formulario</a></li>';
    return '<footer class="site-footer"><div class="container"><div class="footer-grid">' +
      '<div class="footer-brand"><a class="brand" href="' + HC.url("index.html") + '"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="#i-paw"/></svg>HuellasCoclé</a>' +
      "<p>Plataforma comunitaria de información sobre adopción, mascotas perdidas y encontradas, jornadas y bienestar animal en la provincia de Coclé.</p></div>" +
      "<div><h3>Navegación</h3><ul>" + nav + "</ul></div>" +
      '<div><h3>Más en el sitio</h3><ul><li><a href="' + HC.url("pages/juego.html") + '">Sopa de letras</a></li><li><a href="' + HC.url("pages/favoritos.html") + '">Mis favoritos</a></li><li><a href="' + HC.url("pages/carrito.html") + '">Mi carrito</a></li><li><button type="button" class="foot-link" data-nalai-open>Hablar con NalAI</button></li><li><a href="' + HC.url("admin/login.html") + '">Acceso administrador</a></li></ul></div>' +
      "<div><h3>Contacto</h3><ul>" + contacto + "</ul></div></div>" +
      '<div class="footer-bottom"><span>Proyecto semestral de Desarrollo de Software V, Universidad Tecnológica de Panamá.</span><span>Compras simuladas: no se realizan pagos reales.</span></div></div></footer>';
  }

  function searchPanel() {
    return '<div class="search-panel" id="searchPanel" role="dialog" aria-modal="true" aria-label="Buscador general"><div class="search-box">' +
      '<div class="search-box__bar">' + UI.icon("search") + '<input type="search" id="searchInput" placeholder="Buscar animales, reportes, jornadas, noticias" autocomplete="off" aria-label="Buscar">' +
      '<button type="button" class="icon-btn" data-search-close aria-label="Cerrar búsqueda">' + UI.icon("close") + "</button></div>" +
      '<div class="search-results" id="searchResults"><p class="search-hint">Escribe al menos dos letras para buscar en todo el sitio.</p></div></div></div>';
  }

  function bindSearch() {
    var panel = document.getElementById("searchPanel"), input = document.getElementById("searchInput"), out = document.getElementById("searchResults"), t;
    function open() { panel.classList.add("is-open"); setTimeout(function () { input.focus(); }, 30); }
    function close() { panel.classList.remove("is-open"); }
    // Atiende los clics generales de los componentes
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-search-open]")) open();
      if (e.target.closest("[data-search-close]") || e.target === panel) close();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    input.addEventListener("input", function () {
      clearTimeout(t);
      t = setTimeout(function () {
        var groups = HC.Render.searchAll(input.value);
        if (input.value.trim().length < 2) { out.innerHTML = '<p class="search-hint">Escribe al menos dos letras para buscar en todo el sitio.</p>'; return; }
        if (!groups.length) { out.innerHTML = '<p class="search-hint">No encontramos resultados para “' + esc(input.value.trim()) + "”. Prueba con otra palabra.</p>"; return; }
        out.innerHTML = groups.map(function (g) {
          return "<h3>" + g.label + "</h3>" + g.items.map(function (i) {
            return '<a href="' + HC.url(HC.PAGES[g.col]) + "?ver=" + g.col + ":" + i.id + '"><strong>' + esc(i.title) + "</strong><span>" + esc(i.sub) + "</span></a>";
          }).join("");
        }).join("");
      }, 180);
    });
  }

  L.fitText = function () {};

  // Mensaje de bienvenida
  function welcome() {
    if (document.body.getAttribute("data-page") !== "inicio") return;
    try { if (sessionStorage.getItem("hc_welcome")) return; sessionStorage.setItem("hc_welcome", "1"); } catch (e) {}
    setTimeout(function () {
      UI.openModal('<div style="padding:clamp(1.75rem,4vw,3rem)"><h2 style="font-size:clamp(2rem,4vw,2.8rem);margin-bottom:1rem">Bienvenido a HuellasCoclé</h2>' +
        '<p class="lead" style="margin-bottom:1.5rem">Aquí encuentras en un solo lugar animales en adopción, reportes de mascotas perdidas y encontradas, jornadas de esterilización y organizaciones de Coclé.</p>' +
        '<div class="btn-row"><a class="btn btn--primary" href="' + HC.url("pages/adopciones.html") + '">Ver adopciones</a><a class="btn btn--outline" href="' + HC.url("pages/perdidos-encontrados.html") + '">Perdidos y encontrados</a><button type="button" class="btn btn--outline" data-welcome-close>Explorar el sitio</button></div></div>',
        { small: true, label: "Bienvenida" });
      var c = document.querySelector("[data-welcome-close]"); if (c) c.addEventListener("click", UI.closeModal);
    }, 700);
  }

  function init() {
    if (document.body.hasAttribute("data-admin")) { document.body.insertAdjacentHTML("afterbegin", SPRITE); return; }
    // Inserta el encabezado y demás partes comunes
    document.body.insertAdjacentHTML("afterbegin", SPRITE + header());
    document.body.insertAdjacentHTML("beforeend", footer() + searchPanel());

    var hdr = document.querySelector(".site-header"), nav = document.getElementById("nav"), tg = document.querySelector(".menu-toggle");
    function onScroll() { hdr.classList.toggle("is-scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    function setMenu(open) {
      nav.classList.toggle("is-open", open);
      tg.setAttribute("aria-expanded", open ? "true" : "false");
      tg.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      tg.innerHTML = UI.icon(open ? "close" : "menu");
      document.body.style.overflow = open && window.innerWidth <= 1180 ? "hidden" : "";
    }
    if (L.crumb && currentFile() !== "index.html") document.getElementById("contenido").insertAdjacentHTML("afterbegin", '<nav class="container crumbs" aria-label="Ruta de navegación"><a href="' + HC.url("index.html") + '">Inicio</a> / ' + L.crumb + "</nav>");
    tg.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1180) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

    var pb = document.getElementById("profileBtn"), pm = document.getElementById("profileMenu");
    function setProfile(open) { pm.classList.toggle("is-open", open); pb.setAttribute("aria-expanded", open ? "true" : "false"); }
    pb.addEventListener("click", function (e) { e.stopPropagation(); setProfile(!pm.classList.contains("is-open")); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".profile")) setProfile(false); });
    // Permite cerrar con el teclado
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setProfile(false); });
    var mainEl = document.getElementById("contenido"), rt;
    if (mainEl && "MutationObserver" in window) new MutationObserver(function () { clearTimeout(rt); rt = setTimeout(function () { UI.observeReveal(); }, 40); }).observe(mainEl, { childList: true, subtree: true });

    document.addEventListener("click", function (e) { var d = e.target.closest(".nav details"); document.querySelectorAll(".nav details").forEach(function (x) { if (x !== d) x.open = false; }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") document.querySelectorAll(".nav details").forEach(function (x) { x.open = false; }); });
    bindSearch();
    HC.Fav.sync(); HC.Cart.sync();
    L.fitText();
    window.addEventListener("resize", function () { clearTimeout(L._t); L._t = setTimeout(L.fitText, 80); });
    window.addEventListener("load", L.fitText);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(L.fitText);
    UI.observeReveal();
    welcome();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

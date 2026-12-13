/* HuellasCoclé - Página de inicio */
HC.ready(function () {
  var S = HC.Store, R = HC.Render, UI = HC.UI;
  var $ = function (id) { return document.getElementById(id); };

  // Actualiza los contadores de los accesos
  /* Contadores de los accesos */
  var ad = S.published("adopciones").length, rep = S.published("reportes"), jor = R.proximas().length;
  var set = function (k, txt) { var e = document.querySelector('[data-count="' + k + '"]'); if (e) e.textContent = txt; };
  set("adopciones", ad + (ad === 1 ? " animal publicado" : " animales publicados"));
  var np = rep.filter(function (r) { return r.tipo === "perdida"; }).length, ne = rep.filter(function (r) { return r.tipo === "encontrada"; }).length;
  set("perdida", np + (np === 1 ? " reporte publicado" : " reportes publicados"));
  set("encontrada", ne + (ne === 1 ? " reporte publicado" : " reportes publicados"));
  set("jornadas", jor + (jor === 1 ? " próxima actividad" : " próximas actividades"));

  /* Animales */
  // Animales en adopción más recientes
  var pets = S.published("adopciones").sort(function (a, b) { return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0); }).slice(0, 3);
  $("homePets").innerHTML = pets.length ? pets.map(R.adopcion).join("") : R.emptyBox("Aún no hay animales publicados", "Cuando el administrador publique animales en adopción aparecerán aquí.");
  if (!pets.length) $("homePets").style.display = "block";

  /* Reportes */
  function lista(tipo, id, vacio) {
    // Filtra reportes según su tipo
    var l = rep.filter(function (r) { return r.tipo === tipo; }).sort(R.byDateDesc("fechaSuceso")).slice(0, 3);
    $(id).innerHTML = l.length ? l.map(R.reporte).join("") : '<p class="muted">' + vacio + "</p>";
  }
  lista("perdida", "homeLost", "No hay reportes de mascotas perdidas publicados.");
  lista("encontrada", "homeFound", "No hay reportes de mascotas encontradas publicados.");

  /* Jornadas */
  var js = R.proximas().slice(0, 3);
  $("homeEvents").innerHTML = js.length ? js.map(R.jornada).join("") : R.emptyBox("No hay jornadas próximas registradas", "Las jornadas y actividades las publica el equipo administrador. Vuelve pronto.");

  /* Organizaciones */
  // Muestra algunas organizaciones
  var os = S.published("organizaciones").slice(0, 5);
  $("homeOrgs").innerHTML = os.length ? os.map(function (o) { return '<li><button type="button" data-open="organizaciones:' + o.id + '">' + UI.esc(o.nombre) + "<small>" + UI.esc(o.tipo) + "</small></button></li>"; }).join("") : '<li style="padding:1rem 0">Aún no hay organizaciones registradas.</li>';

  /* Noticias */
  var ns = R.publicadas().slice(0, 3);
  // Sección de noticias
  $("homeNews").innerHTML = ns.length
    ? R.noticia(ns[0], "feature") + '<div class="news-side">' + ns.slice(1).map(function (n) { return R.noticia(n); }).join("") + "</div>"
    : R.emptyBox("No hay publicaciones todavía", "Las noticias se publican desde el panel administrativo.");

  /* Promociones vigentes (publicaciones de tipo promoción) */
  var promos = R.publicadas().filter(function (n) { return n.tipo === "promocion"; }).slice(0, 3);
  // Sección de promociones
  if (promos.length) {
    $("promoSection").hidden = false;
    $("homePromos").innerHTML = promos.map(function (n) {
      var prod = HC.productosPublicos().find(function (p) { return UI.norm(p.nombre) === UI.norm(n.asociado || ""); });
      var img = (n.imagenes && n.imagenes[0]) || (prod && prod.imagenes && prod.imagenes[0]);
      var price = n.precioPromo ? '<span class="promo__price"><strong>' + HC.money(n.precioPromo) + "</strong>" + (n.precioRegular ? " <s>" + HC.money(n.precioRegular) + "</s>" : "") + "</span>" : "";
      return '<article class="promo"><span class="photo promo__photo">' + (img ? '<img src="' + UI.esc(UI.img(img)) + '" alt="" loading="lazy">' : '<span class="photo-placeholder"><svg aria-hidden="true"><use href="#i-paw"/></svg></span>') + '</span>' +
        '<div class="promo__body"><h3>' + UI.esc(n.titulo) + "</h3><p>" + UI.esc(R.trunc(n.descripcion, 150)) + "</p>" + (n.vigencia ? '<p class="promo__until">' + UI.icon("calendar") + "Vigente hasta el " + UI.fecha(n.vigencia) + "</p>" : "") + "</div>" +
        '<div class="promo__side">' + price + '<button type="button" class="btn btn--primary" data-open="' + (prod ? "productos:" + prod.id : "publicaciones:" + n.id) + '">' + UI.icon("tag") + (prod ? "Ver producto" : "Ver promoción") + "</button></div></article>";
    }).join("");
  }

  /* Productos destacados */
  var prods = HC.productosPublicos().sort(function (a, b) { return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || String(b.creado).localeCompare(String(a.creado)); }).slice(0, 4);
  $("homeProds").innerHTML = prods.length ? prods.map(R.producto).join("") : R.emptyBox("Aún no hay productos publicados", "El catálogo se actualiza desde el panel administrativo.");
  if (!prods.length) $("homeProds").style.display = "block";

  /* Slider automático */
  var slides = [];
  var a = pets[0]; if (a) slides.push({ col: "adopciones", it: a, title: a.nombre, kicker: "En adopción", text: a.descripcion });
  var r0 = rep.slice().sort(R.byDateDesc("fechaSuceso"))[0]; if (r0) slides.push({ col: "reportes", it: r0, title: r0.nombre, kicker: r0.tipo === "perdida" ? "Mascota perdida" : "Mascota encontrada", text: r0.descripcion });
  // Reúne el contenido del carrusel
  if (js[0]) slides.push({ col: "jornadas", it: js[0], title: js[0].nombre, kicker: UI.fecha(js[0].fecha), text: js[0].descripcion });
  if (ns[0]) slides.push({ col: "publicaciones", it: ns[0], title: ns[0].titulo, kicker: "Noticia", text: ns[0].descripcion });
  var sl = $("slider");
  if (!slides.length) { sl.innerHTML = R.emptyBox("Sin contenidos destacados", "Publica contenidos desde el panel para verlos aquí."); }
  else {
    // Construye las diapositivas
    sl.innerHTML = '<div class="slider__viewport">' + slides.map(function (s, i) {
      var img = s.it.imagenes && s.it.imagenes[0];
      return '<div class="slide' + (i === 0 ? " is-active" : "") + '" role="group" aria-roledescription="diapositiva" aria-label="' + (i + 1) + " de " + slides.length + '"><div class="slide__media">' +
        (img ? '<img src="' + UI.esc(UI.img(img)) + '" alt="" style="' + (s.it.fondo === "peach" ? "object-position:30% 45%;background:var(--tint-peach)" : "") + '">' : '<span class="photo-placeholder"><svg aria-hidden="true"><use href="#i-paw"/></svg><span>Sin fotografía</span></span>') +
        '</div><div class="slide__text"><span class="status status--peach">' + UI.esc(s.kicker) + "</span><h3>" + UI.esc(s.title) + "</h3><p>" + UI.esc(R.trunc(s.text, 150)) + '</p><button type="button" class="btn btn--primary" data-open="' + s.col + ":" + s.it.id + '">Ver detalles</button></div></div>';
    }).join("") + '</div><div class="slider__controls"><div class="slider__dots">' + slides.map(function (s, i) { return '<button type="button" aria-label="Ir a la diapositiva ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : "") + "></button>"; }).join("") +
      '</div><div class="slider__arrows"><button type="button" data-dir="-1" aria-label="Diapositiva anterior">' + UI.icon("chevron-left") + '</button><button type="button" data-dir="1" aria-label="Diapositiva siguiente">' + UI.icon("chevron-right") + "</button></div></div>";
    var els = sl.querySelectorAll(".slide"), dots = sl.querySelectorAll(".slider__dots button"), cur = 0, timer;
    function go(i) {
      cur = (i + els.length) % els.length;
      els.forEach(function (e, k) { e.classList.toggle("is-active", k === cur); });
      dots.forEach(function (d, k) { if (k === cur) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
    }
    function play() { stop(); if (els.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(function () { go(cur + 1); }, 6000); }
    function stop() { clearInterval(timer); }
    dots.forEach(function (d, k) { d.addEventListener("click", function () { go(k); play(); }); });
    sl.querySelectorAll("[data-dir]").forEach(function (b) { b.addEventListener("click", function () { go(cur + +b.getAttribute("data-dir")); play(); }); });
    // Pausa el carrusel al pasar el mouse
    sl.addEventListener("mouseenter", stop); sl.addEventListener("mouseleave", play);
    sl.addEventListener("focusin", stop); sl.addEventListener("focusout", play);
    play();
  }

  // Efecto suave en la imagen del encabezado
  /* Paralaje suave del perro del encabezado */
  var dog = document.querySelector("[data-parallax]");
  if (dog && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var tick = false;
    window.addEventListener("scroll", function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () { dog.style.transform = "translateY(" + Math.min(window.scrollY * 0.08, 60) + "px)"; tick = false; });
    }, { passive: true });
    dog.addEventListener("animationend", function () { dog.style.animation = "none"; });
  }

  HC.Fav.sync(); UI.observeReveal(); UI.autoOpenFromQuery();
});

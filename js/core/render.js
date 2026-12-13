/* HuellasCoclé - Plantillas de tarjetas, filas, vistas de detalle y formularios públicos */
(function () {
  "use strict";
  var HC = window.HC, UI = HC.UI, esc = UI.esc;
  var R = (HC.Render = {});

  R.LABELS = { adopciones: "Adopciones", reportes: "Perdidos y encontrados", jornadas: "Jornadas", publicaciones: "Noticias y promociones", organizaciones: "Organizaciones y servicios", productos: "Productos" };
  R.TIPO_PUB = { noticia: "Noticia", promocion: "Promoción", anuncio: "Anuncio" };

  HC.contactUrl = function (asunto, mensaje) {
    // Enlace a contacto con el asunto ya escrito
    return HC.url("pages/contacto.html") + "?asunto=" + encodeURIComponent(asunto || "") + "&mensaje=" + encodeURIComponent(mensaje || "");
  };
  R.trunc = function (t, n) { t = String(t || ""); return t.length > n ? t.slice(0, n - 1).trim() + "…" : t; };

  R.photo = function (it, opts) {
    opts = opts || {};
    var src = it.imagenes && it.imagenes[0];
    var cls = "photo" + (opts.cls ? " " + opts.cls : "") + (it.fondo === "peach" ? " photo--peach" : "");
    var inner = src
      ? '<img src="' + esc(UI.img(src)) + '" alt="' + esc(opts.alt || "") + '" loading="lazy"' + (it.fondo === "peach" ? ' style="object-position:42% 40%"' : "") + ">"
      : '<span class="photo-placeholder"><svg aria-hidden="true"><use href="#i-paw"/></svg><span>Sin fotografía</span></span>';
    // Devuelve la imagen o su reemplazo
    return '<span class="' + cls + '">' + inner + "</span>";
  };

  /* ---- Adopciones ---- */
  R.estadoAdop = function (a) { return a.estadoAdopcion || "Disponible"; };
  R.adopcion = function (a) {
    var meta = [a.edad, a.sexo, a.tamano].filter(Boolean).join(", ");
    return '<article class="pet reveal">' +
      '<button type="button" class="pet__hit" data-open="adopciones:' + a.id + '" aria-label="Ver detalles de ' + esc(a.nombre) + '">' + R.photo(a, { cls: "pet__photo", alt: "Retrato de " + a.nombre }) + "</button>" +
      '<div class="pet__info"><div class="pet__top"><h3>' + esc(a.nombre) + '</h3><span class="status">' + esc(a.especie) + "</span></div>" +
      '<p class="pet__state ' + (R.estadoAdop(a) === "Disponible" ? "is-ok" : "is-busy") + '">' + esc(R.estadoAdop(a)) + "</p>" +
      '<p class="pet__meta">' + esc(meta) + "</p>" +
      '<p class="pet__desc">' + esc(R.trunc(a.descripcion, 110)) + "</p>" +
      '<div class="pet__foot"><button type="button" class="btn btn--soft btn--sm" data-open="adopciones:' + a.id + '">' + UI.icon("eye") + 'Consultar detalles</button></div></div></article>';
  };

  // Tarjetas de mascotas perdidas y encontradas
  /* ---- Perdidos y encontrados ---- */
  R.reporte = function (r) {
    var perdida = r.tipo === "perdida";
    return '<article class="report">' +
      '<button type="button" class="report__hit" data-open="reportes:' + r.id + '" aria-label="Ver reporte de ' + esc(r.nombre) + '">' + R.photo(r, { cls: "report__photo", alt: "" }) + "</button>" +
      '<div class="report__body"><div class="report__top"><h3>' + esc(r.nombre) + '</h3><span class="status ' + (perdida ? "status--peach" : "") + '">' + (perdida ? "Perdida" : "Encontrada") + "</span></div>" +
      "<p>" + esc(R.trunc(r.descripcion, 120)) + "</p>" +
      '<p class="report__meta">' + UI.icon("pin") + esc(r.lugar || "Lugar no indicado") + "<br>" + UI.icon("calendar") + UI.fechaCorta(r.fechaSuceso) + "</p>" +
      '<div class="report__foot"><button type="button" class="btn btn--soft btn--sm" data-open="reportes:' + r.id + '">' + UI.icon("eye") + 'Ver detalles</button></div></div></article>';
  };

  /* ---- Jornadas ---- */
  R.jornada = function (j) {
    var dm = UI.diaMes(j.fecha), est = UI.estadoActividad(j);
    // Elige el color según el estado de la actividad
    var cls = est === "Finalizada" ? "status--off" : est === "Cancelada" ? "status--danger" : est === "Hoy" || est === "En curso" ? "status--solid" : "status--ok";
    return '<article class="event' + (est === "Finalizada" || est === "Cancelada" ? " is-past" : "") + '">' +
      '<div class="event__date" aria-label="' + esc(UI.fecha(j.fecha)) + '"><strong>' + dm.dia + "</strong><span>" + dm.mes + "</span></div>" +
      '<div class="event__body"><h3><button type="button" class="text-btn" data-open="jornadas:' + j.id + '">' + esc(j.nombre) + "</button></h3>" +
      "<p>" + esc(R.trunc(j.descripcion, 150)) + "</p>" +
      '<p class="event__meta">' + (j.hora ? UI.icon("clock") + UI.hora(j.hora) + "&nbsp;&nbsp;" : "") + UI.icon("pin") + esc(j.lugar || "Lugar por confirmar") + "</p></div>" +
      '<div class="event__side"><span class="status ' + cls + '">' + est + "</span>" +
      '<button type="button" class="btn btn--soft btn--sm" data-open="jornadas:' + j.id + '">' + UI.icon("eye") + 'Ver detalles</button></div></article>';
  };

  /* ---- Publicaciones ---- */
  R.noticia = function (n, variant) {
    var tipo = R.TIPO_PUB[n.tipo] || "Noticia";
    return '<article class="news' + (variant === "feature" ? " news--feature" : "") + ' reveal">' +
      '<button type="button" class="news__hit" data-open="publicaciones:' + n.id + '" aria-label="Leer ' + esc(n.titulo) + '">' + R.photo(n, { cls: "news__photo", alt: "" }) + "</button>" +
      '<div class="news__body"><h3><button type="button" class="text-btn" data-open="publicaciones:' + n.id + '">' + esc(n.titulo) + "</button></h3>" +
      '<p class="news__meta">' + esc(tipo) + ", " + esc(n.categoria || "") + ", " + UI.fechaCorta(n.fecha) + "</p>" +
      "<p>" + esc(R.trunc(n.descripcion, variant === "feature" ? 200 : 120)) + "</p></div></article>";
  };

  // Tarjetas de organizaciones
  /* ---- Organizaciones ---- */
  R.org = function (o) {
    var datos = [];
    if (o.ubicacion) datos.push("<dt>Ubicación</dt><dd>" + esc(o.ubicacion) + "</dd>");
    if (o.horario) datos.push("<dt>Horario</dt><dd>" + esc(o.horario) + "</dd>");
    if (o.telefono) datos.push("<dt>Teléfono</dt><dd>" + esc(o.telefono) + "</dd>");
    return '<article class="org">' +
      '<div class="org__head"><h3><button type="button" class="text-btn" data-open="organizaciones:' + o.id + '">' + esc(o.nombre) + '</button></h3><span class="status">' + esc(o.tipo) + "</span></div>" +
      "<p>" + esc(R.trunc(o.descripcion, 170)) + "</p>" +
      (datos.length ? '<dl class="facts">' + datos.join("") + "</dl>" : "") +
      (o.porCompletar ? '<p class="muted org__pending">Datos de contacto pendientes de verificación.</p>' : "") +
      '<div class="org__foot"><button type="button" class="btn btn--soft btn--sm" data-open="organizaciones:' + o.id + '">' + UI.icon("eye") + 'Ver detalles</button></div></article>';
  };

  // Tarjetas de productos
  /* ---- Productos ---- */
  R.price = function (p) {
    return HC.enOferta(p) ? '<strong>' + HC.money(HC.precio(p)) + "</strong> <s>" + HC.money(HC.precioBase(p)) + "</s>" : "<strong>" + HC.money(HC.precio(p)) + "</strong>";
  };
  R.producto = function (p) {
    var disp = HC.disponibilidad(p), agotado = HC.stock(p) === 0;
    return '<article class="prod reveal">' +
      '<div class="prod__media"><button type="button" class="prod__hit" data-open="productos:' + p.id + '" aria-label="Ver ' + esc(p.nombre) + '">' + R.photo(p, { cls: "prod__photo", alt: p.nombre }) + "</button>" + HC.Fav.button("productos", p.id) +
      (HC.enOferta(p) ? '<span class="prod__flag">Oferta</span>' : "") + "</div>" +
      '<div class="prod__info"><h3><button type="button" class="text-btn" data-open="productos:' + p.id + '">' + esc(p.nombre) + "</button></h3>" +
      '<p class="prod__meta">' + esc(p.categoria) + ", " + esc(p.especie || "") + "</p>" +
      '<p class="prod__stock' + (agotado ? " is-out" : HC.stock(p) <= HC.LOW_STOCK ? " is-low" : "") + '">' + disp + (agotado ? "" : HC.stock(p) <= HC.LOW_STOCK ? ", quedan " + HC.stock(p) : "") + "</p>" +
      '<div class="prod__buy"><span class="prod__price">' + R.price(p) + '</span><button type="button" class="btn btn--primary btn--sm" data-add="' + p.id + '"' + (agotado ? " disabled" : "") + ">" + (agotado ? "Agotado" : "Agregar") + "</button></div></div></article>";
  };

  // Ventana con el detalle de un registro
  /* ---- Detalle (modal) ---- */
  function facts(rows) {
    var h = rows.filter(function (r) { return r[1]; }).map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
    return h ? '<dl class="facts">' + h + "</dl>" : "";
  }
  function gallery(it, alt) {
    var imgs = it.imagenes || [];
    if (!imgs.length) return '<div class="detail__media"><div class="detail__main" style="cursor:default"><span class="photo-placeholder" style="position:absolute;inset:0"><svg aria-hidden="true"><use href="#i-paw"/></svg><span>Sin fotografía</span></span></div></div>';
    var thumbs = imgs.length > 1 ? '<div class="detail__thumbs">' + imgs.map(function (s, i) { return '<button type="button" aria-label="Ver imagen ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : "") + '><img src="' + esc(UI.img(s)) + '" alt=""></button>'; }).join("") + "</div>" : "";
    var peach = it.fondo === "peach" ? ' style="background:var(--tint-peach)"' : "";
    return '<div class="detail__media"' + peach + '><div class="detail__main" title="Ampliar imagen"' + peach + '><img src="' + esc(UI.img(imgs[0])) + '" alt="' + esc(alt) + '"' + (it.fondo === "peach" ? ' style="object-position:35% 45%"' : "") + "></div>" + thumbs + "</div>";
  }
  function favBtn(id) { return '<button type="button" class="btn btn--outline btn--sm" data-fav="productos:' + id + '" style="gap:.4rem">' + UI.icon("heart") + " Favorito</button>"; }

  R.detail = function (col, it) {
    if (col === "adopciones") {
      return '<div class="detail">' + gallery(it, "Retrato de " + it.nombre) + '<div class="detail__body"><div><span class="status">' + esc(it.especie) + "</span></div><h2>" + esc(it.nombre) + "</h2>" +
        facts([["Estado de adopción", R.estadoAdop(it)], ["Edad", it.edad], ["Sexo", it.sexo], ["Tamaño", it.tamano], ["Esterilizado", it.esterilizado]]) +
        "<div>" + UI.paragraphs(it.descripcion) + UI.paragraphs(it.info) + "</div>" +
        '<div class="detail__actions"><button type="button" class="btn btn--primary btn--sm" data-adopt="' + it.id + '"' + (R.estadoAdop(it) === "Disponible" ? "" : " disabled") + '>' + UI.icon("clipboard") + (R.estadoAdop(it) === "Disponible" ? "Solicitar adopción" : "No disponible por ahora") + '</button><a class="btn btn--outline btn--sm" href="' + HC.contactUrl("Consulta sobre " + it.nombre, "Hola, quisiera más información sobre " + it.nombre + ".") + '">Hacer una consulta</a></div></div></div>';
    }
    if (col === "reportes") {
      var perdida = it.tipo === "perdida";
      return '<div class="detail">' + gallery(it, "Retrato del reporte") + '<div class="detail__body"><div><span class="status ' + (perdida ? "status--peach" : "") + '">' + (perdida ? "Mascota perdida" : "Mascota encontrada") + "</span></div><h2>" + esc(it.nombre) + "</h2>" +
        facts([["Especie", it.especie], ["Lugar de referencia", it.lugar], [perdida ? "Perdida el" : "Encontrada el", UI.fecha(it.fechaSuceso)], ["Contacto autorizado", it.contacto]]) +
        "<div>" + UI.paragraphs(it.descripcion) + "</div>" +
        '<div class="detail__actions"><a class="btn btn--primary btn--sm" href="' + HC.contactUrl("Información sobre reporte: " + it.nombre, "Tengo información sobre el reporte de " + it.nombre + ".") + '">Tengo información</a></div></div></div>';
    }
    if (col === "jornadas") {
      return '<div class="detail">' + gallery(it, it.nombre) + '<div class="detail__body"><div><span class="status">' + esc(it.tipo || "Actividad") + "</span></div><h2>" + esc(it.nombre) + "</h2>" +
        facts([["Fecha", UI.fecha(it.fecha)], ["Hora", UI.hora(it.hora)], ["Lugar", it.lugar], ["Estado", UI.estadoActividad(it)]]) +
        "<div>" + UI.paragraphs(it.descripcion) + "</div>" +
        '<div class="detail__actions"><a class="btn btn--primary btn--sm" href="' + HC.contactUrl("Consulta sobre: " + it.nombre, "Quisiera más información sobre " + it.nombre + ".") + '">Consultar</a></div></div></div>';
    }
    if (col === "publicaciones") {
      var promo = it.tipo === "promocion";
      var precios = promo ? facts([["Precio regular", it.precioRegular ? HC.money(it.precioRegular) : ""], ["Precio promocional", it.precioPromo ? HC.money(it.precioPromo) : ""], ["Vigencia hasta", UI.fecha(it.vigencia)], ["Asociada a", it.asociado]]) : "";
      return '<div class="detail">' + gallery(it, it.titulo) + '<div class="detail__body"><div><span class="status ' + (promo ? "status--peach" : "") + '">' + esc(R.TIPO_PUB[it.tipo] || "Noticia") + "</span> <span class=\"muted\" style=\"font-size:.92rem\">" + esc(it.categoria || "") + ", " + UI.fecha(it.fecha) + "</span></div><h2>" + esc(it.titulo) + "</h2>" + precios +
        "<div>" + UI.paragraphs(it.contenido || it.descripcion) + "</div>" +
        (promo ? '<div class="detail__actions"><a class="btn btn--primary btn--sm" href="' + HC.url("pages/productos.html") + '">Ver productos</a></div>' : "") + "</div></div>";
    }
    if (col === "organizaciones") {
      return '<div class="detail">' + gallery(it, it.nombre) + '<div class="detail__body"><div><span class="status">' + esc(it.tipo) + "</span></div><h2>" + esc(it.nombre) + "</h2>" +
        facts([["Servicios", it.servicios], ["Ubicación", it.ubicacion], ["Horario", it.horario], ["Teléfono", it.telefono], ["Redes o sitio web", it.web]]) +
        "<div>" + UI.paragraphs(it.descripcion) + "</div>" +
        (it.porCompletar ? '<p class="notice">Los datos de contacto, horarios y servicios aún no han sido verificados. HuellasCoclé no tiene alianzas con esta organización.</p>' : "") + "</div></div>";
    }
    if (col === "productos") {
      var agotado = HC.stock(it) === 0;
      return '<div class="detail">' + gallery(it, it.nombre) + '<div class="detail__body"><div><span class="status">' + esc(it.categoria) + "</span></div><h2>" + esc(it.nombre) + "</h2>" +
        '<p class="prod__price prod__price--lg">' + R.price(it) + "</p>" +
        facts([["Para", it.especie], ["Disponibilidad", HC.disponibilidad(it) + (agotado ? "" : " (" + HC.stock(it) + " en existencia)")]]) +
        "<div>" + UI.paragraphs(it.descripcion) + "</div>" +
        '<div class="detail__actions"><button type="button" class="btn btn--primary btn--sm" data-add="' + it.id + '"' + (agotado ? " disabled" : "") + ">" + (agotado ? "Agotado" : "Agregar al carrito") + "</button>" + favBtn(it.id) + '<a class="btn btn--outline btn--sm" href="' + HC.url("pages/carrito.html") + '">Ver carrito</a></div></div></div>';
    }
    return "";
  };

  R.openDetail = function (col, id) {
    var it = HC.Store.get(col, id);
    if (!it) { UI.toast("No se encontró la publicación.", "error"); return; }
    var box = UI.openModal(R.detail(col, it), { label: "Detalle" });
    UI.bindGallery(box, it.imagenes || [], "");
    // Actualiza las marcas de favoritos
    HC.Fav.sync();
  };

  /* ---- Solicitud de adopción ---- */
  var V = {
    nombre: function (v) { if (!v) return "Escribe tu nombre completo."; if (v.length < 3) return "El nombre es demasiado corto."; return ""; },
    correo: function (v) { if (!v) return "Escribe tu correo electrónico."; return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Ingresa un correo válido."; },
    telefono: function (v) { if (!v) return ""; var d = v.replace(/\D/g, ""); return /^[0-9+()\-\s]+$/.test(v) && d.length >= 7 && d.length <= 15 ? "" : "Ingresa un teléfono válido de 7 a 15 dígitos."; },
    mensaje: function (v) { if (!v) return "Cuéntanos por qué quieres adoptar."; return v.length < 15 ? "Escribe al menos 15 caracteres." : ""; }
  };
  HC.Validate = V;
  R.solicitudForm = function (animal) {
    var box = UI.openModal('<form class="detail__body" id="adoptForm" novalidate style="padding:clamp(1.5rem,4vw,2.5rem)"><h2 style="font-size:2rem">Solicitud para adoptar a ' + esc(animal.nombre) + '</h2><p class="muted">El equipo administrador revisará tu solicitud y se pondrá en contacto contigo.</p><div id="adoptMsg" role="status"></div>' +
      '<div class="field"><label for="a_nombre">Nombre completo <span class="req">*</span></label><input class="input" id="a_nombre" name="nombre" autocomplete="name"><span class="field-error" id="ea_nombre"></span></div>' +
      '<div class="form-grid"><div class="field"><label for="a_correo">Correo electrónico <span class="req">*</span></label><input class="input" id="a_correo" name="correo" type="email" autocomplete="email"><span class="field-error" id="ea_correo"></span></div>' +
      '<div class="field"><label for="a_tel">Teléfono</label><input class="input" id="a_tel" name="telefono" type="tel" autocomplete="tel"><span class="field-error" id="ea_telefono"></span></div></div>' +
      '<div class="field"><label for="a_msg">¿Por qué quieres adoptarlo? <span class="req">*</span></label><textarea class="textarea" id="a_msg" name="mensaje"></textarea><span class="field-error" id="ea_mensaje"></span></div>' +
      '<div class="btn-row"><button class="btn btn--primary" type="submit">Enviar solicitud</button><button class="btn btn--outline" type="button" data-cancel>Cancelar</button></div></form>', { small: true, label: "Solicitud de adopción" });
    var f = box.querySelector("form");
    f.querySelector("[data-cancel]").addEventListener("click", UI.closeModal);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      ["nombre", "correo", "telefono", "mensaje"].forEach(function (k) {
        var m = V[k](f.elements[k].value.trim()); f.querySelector("#ea_" + k).textContent = m;
        f.elements[k].closest(".field").classList.toggle("has-error", !!m); if (m) ok = false;
      });
      if (!ok) return;
      var saved = HC.Store.save("solicitudes", { animalId: animal.id, animalNombre: animal.nombre, nombre: f.nombre.value.trim(), correo: f.correo.value.trim(), telefono: f.telefono.value.trim(), mensaje: f.mensaje.value.trim(), estado: "pendiente", notas: "" }, { log: "Nueva solicitud de adopción para «" + animal.nombre + "»" });
      if (!saved) { f.querySelector("#adoptMsg").innerHTML = '<p class="notice notice--error">No se pudo guardar la solicitud.</p>'; return; }
      f.innerHTML = '<h2 style="font-size:2rem">¡Solicitud enviada!</h2><p class="lead">Gracias, ' + esc(saved.nombre.split(" ")[0]) + ". Registramos tu interés en adoptar a " + esc(animal.nombre) + ". El equipo revisará tu solicitud.</p><button type=\"button\" class=\"btn btn--primary\" data-close>Cerrar</button>";
      f.querySelector("[data-close]").addEventListener("click", UI.closeModal);
    });
  };
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-adopt]"); if (!b) return;
    var a = HC.Store.get("adopciones", b.getAttribute("data-adopt")); if (a) R.solicitudForm(a);
  });

  /* ---- Búsqueda general ---- */
  R.searchAll = function (q) {
    q = UI.norm(q.trim());
    // El buscador necesita al menos dos letras
    if (q.length < 2) return [];
    var spec = {
      adopciones: { t: function (x) { return x.nombre; }, s: function (x) { return [x.especie, x.edad, x.sexo].filter(Boolean).join(", "); }, f: ["nombre", "especie", "descripcion", "info", "sexo", "tamano", "edad"] },
      reportes: { t: function (x) { return x.nombre; }, s: function (x) { return (x.tipo === "perdida" ? "Perdida" : "Encontrada") + ", " + (x.lugar || ""); }, f: ["nombre", "especie", "descripcion", "lugar"] },
      jornadas: { t: function (x) { return x.nombre; }, s: function (x) { return UI.fechaCorta(x.fecha) + ", " + (x.lugar || ""); }, f: ["nombre", "descripcion", "lugar", "tipo"] },
      publicaciones: { t: function (x) { return x.titulo; }, s: function (x) { return (R.TIPO_PUB[x.tipo] || "") + ", " + (x.categoria || ""); }, f: ["titulo", "descripcion", "contenido", "categoria"] },
      organizaciones: { t: function (x) { return x.nombre; }, s: function (x) { return x.tipo; }, f: ["nombre", "descripcion", "servicios", "ubicacion", "tipo"] },
      productos: { t: function (x) { return x.nombre; }, s: function (x) { return x.categoria + ", " + HC.money(HC.precio(x)); }, f: ["nombre", "descripcion", "categoria", "especie"] }
    };
    var out = [];
    Object.keys(spec).forEach(function (col) {
      var sp = spec[col];
      var found = HC.Store.published(col).filter(function (it) { return sp.f.some(function (k) { return UI.norm(it[k]).indexOf(q) !== -1; }); })
        .slice(0, 6).map(function (it) { return { id: it.id, title: sp.t(it), sub: sp.s(it) }; });
      if (found.length) out.push({ col: col, label: R.LABELS[col], items: found });
    });
    return out;
  };

  // Utilidades para las listas públicas
  /* ---- Utilidades de listas públicas ---- */
  R.pubVisible = function (n) {
    if (n.estado !== "publicado") return false;
    return n.tipo !== "promocion" || !n.vigencia || n.vigencia >= HC.today();
  };
  R.byDateDesc = function (key) {
    return function (a, b) { return String(b[key] || "").localeCompare(String(a[key] || "")) || String(b.creado || "").localeCompare(String(a.creado || "")); };
  };
  R.publicadas = function () { return HC.Store.published("publicaciones").filter(R.pubVisible).sort(R.byDateDesc("fecha")); };
  R.proximas = function () {
    var hoy = HC.today();
    return HC.Store.published("jornadas").filter(function (j) { return j.fecha >= hoy && j.estadoActividad !== "Cancelada"; }).sort(function (a, b) { return a.fecha.localeCompare(b.fecha); });
  };
  R.emptyBox = function (titulo, texto, link) {
    return '<div class="empty"><h3>' + esc(titulo) + "</h3><p>" + esc(texto) + "</p>" + (link || "") + "</div>";
  };
})();

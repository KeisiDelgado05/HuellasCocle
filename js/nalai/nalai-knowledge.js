/* NalAI - Base de conocimiento: palabras clave y respuestas basadas en la información de la plataforma */
(function () {
  "use strict";
  var HC = window.HC, UI = HC.UI, esc = UI.esc, S = HC.Store;
  // Aquí se guarda lo que NalAI sabe responder
  var K = (HC.NalaiKB = {});

  function a(href, text) { return '<a href="' + HC.url(href) + '">' + esc(text) + "</a>"; }
  function list(items) { return "<p>" + items.join("<br>") + "</p>"; }

  K.FAQ = [
    // Preguntas sugeridas para empezar
    { label: "¿Cómo adopto?", q: "como adopto un animal" },
    { label: "Perdí mi mascota", q: "perdi mi mascota" },
    { label: "Encontré una mascota", q: "encontre una mascota" },
    { label: "Próximas jornadas", q: "proximas jornadas" },
    { label: "Organizaciones", q: "organizaciones y veterinarias" },
    { label: "Contacto", q: "como los contacto" },
    { label: "Productos", q: "que productos tienen" },
    { label: "Mi carrito", q: "como funciona el carrito" },
    { label: "Sopa de letras", q: "quiero jugar" }
  ];

  K.saludo = function () {
    return "<p>¡Hola! Soy <strong>NalAI</strong>, la asistente virtual de HuellasCoclé. Puedo orientarte sobre adopciones, mascotas perdidas y encontradas, jornadas, organizaciones y contacto. ¿En qué te ayudo?</p>";
  };

  K.intents = [
    { id: "saludo", kw: ["hola", "buenas", "buenos dias", "buenas tardes", "buenas noches", "hey", "saludos"], answer: function () { return K.saludo(); } },
    { id: "quien", kw: ["quien eres", "que eres", "nalai", "tu nombre", "como te llamas", "que haces", "ayuda", "ayudame", "que puedes"], answer: function () {
      return "<p>Soy NalAI, la asistente virtual de HuellasCoclé. Respondo con la información que está publicada en esta plataforma. Pregúntame por:</p>" + list(["Adopciones", "Mascotas perdidas y encontradas", "Jornadas", "Organizaciones y veterinarias", "Noticias, contacto, favoritos o la sopa de letras"]);
    } },
    // Ayuda para usar la plataforma
    { id: "usar", kw: ["como uso", "como funciona", "como navego", "guia", "tutorial", "usar la plataforma", "para que sirve", "que puedo hacer", "que ofrece"], answer: function () {
      return "<p>HuellasCoclé tiene estas secciones:</p>" + list([a("pages/adopciones.html", "Adopciones") + ": conoce animales y envía una solicitud", a("pages/perdidos-encontrados.html", "Perdidos y encontrados") + ": consulta reportes", a("pages/jornadas.html", "Jornadas") + ": fechas y lugares", a("pages/organizaciones.html", "Organizaciones") + ": directorio informativo", a("pages/productos.html", "Productos") + ": catálogo con favoritos y carrito", a("pages/juego.html", "Sopa de letras") + ": juego educativo"]) + "<p>Usa la lupa del menú para buscar en todo el sitio.</p>";
    } },
    { id: "adopcion", kw: ["adopt", "adopcion", "adoptar", "adopto", "quiero un perro", "quiero un gato", "cachorro", "gatito", "familia", "hogar"], answer: function () {
      var n = S.published("adopciones").length;
      return "<p>" + (n ? "Hay <strong>" + n + (n === 1 ? " animal publicado" : " animales publicados") + "</strong> en adopción." : "Por ahora no hay animales publicados en adopción.") + "</p><p>Entra a " + a("pages/adopciones.html", "Adopciones") + ", usa el buscador y los filtros, abre la ficha de un animal y pulsa “Quiero adoptar” para escribirnos. Ahí también encontrarás la guía de adopción responsable.</p>";
    } },
    // Respuesta sobre mascotas perdidas
    { id: "perdida", kw: ["perdi", "perdida", "perdido", "extravi", "se escapo", "se perdio", "desaparec", "busco a mi", "busco mi"], answer: function () {
      var n = S.published("reportes").filter(function (r) { return r.tipo === "perdida"; }).length;
      return "<p>Lamento que tu mascota se haya perdido. Revisa los " + a("pages/perdidos-encontrados.html?tipo=perdida", "reportes de mascotas perdidas") + " (hay " + n + " publicados) por si alguien la reportó como encontrada.</p><p>Para publicar un reporte, escríbenos desde " + a("pages/contacto.html?asunto=Reporte%20de%20mascota%20perdida", "Contacto") + " con una descripción, el lugar y la fecha. El administrador lo revisa y lo publica.</p>";
    } },
    { id: "encontrada", kw: ["encontre", "encontrada", "encontrado", "halle", "vi un perro", "vi un gato", "callejero", "sin dueno", "recogi"], answer: function () {
      var n = S.published("reportes").filter(function (r) { return r.tipo === "encontrada"; }).length;
      return "<p>Gracias por ayudar. Mira los " + a("pages/perdidos-encontrados.html?tipo=encontrada", "reportes de mascotas encontradas") + " (hay " + n + " publicados) y los de " + a("pages/perdidos-encontrados.html?tipo=perdida", "mascotas perdidas") + " por si alguien la busca.</p><p>Si quieres reportarla, envía los datos desde " + a("pages/contacto.html?asunto=Reporte%20de%20mascota%20encontrada", "Contacto") + ".</p>";
    } },
    // Cómo publicar un reporte
    { id: "reportar", kw: ["reportar", "reporte", "publicar un", "denunciar", "avisar"], answer: function () {
      return "<p>Los reportes los publica el administrador. Envíanos la información desde " + a("pages/contacto.html?asunto=Reporte%20de%20mascota", "el formulario de contacto") + ": nombre o identificación, especie, descripción, lugar de referencia y fecha.</p>";
    } },
    { id: "jornadas", kw: ["jornada", "esteriliz", "castra", "capar", "evento", "campana", "actividad", "proxima", "cuando es", "calendario", "vacunacion"], answer: function () {
      var prox = HC.Render.proximas().slice(0, 3);
      if (!prox.length) return "<p>Por ahora no hay jornadas próximas registradas. Las publica el administrador; consulta " + a("pages/jornadas.html", "Jornadas") + " más adelante.</p>";
      return "<p>Estas son las próximas actividades registradas:</p>" + list(prox.map(function (j) {
        return "<strong>" + esc(j.nombre) + "</strong>, " + UI.fecha(j.fecha) + (j.hora ? ", " + UI.hora(j.hora) : "") + (j.lugar ? ", " + esc(j.lugar) : "");
      })) + "<p>Todos los detalles están en " + a("pages/jornadas.html", "Jornadas") + ".</p>";
    } },
    // Información de organizaciones y veterinarias
    { id: "organizaciones", kw: ["organizacion", "fundacion", "veterinari", "veterinario", "clinica", "servicio", "colitas", "huellitas", "spay", "ong", "rescate"], answer: function () {
      var o = S.published("organizaciones");
      var nombres = o.slice(0, 5).map(function (x) { return "• " + esc(x.nombre); });
      return "<p>El " + a("pages/organizaciones.html", "directorio de organizaciones y servicios") + " reúne " + (o.length ? o.length + " registros" : "los registros") + " del administrador." + "</p>" + (nombres.length ? list(nombres) : "") +
        "<p>Importante: HuellasCoclé no tiene alianzas con estas organizaciones y no inventa datos; si una ficha no tiene teléfono u horario es porque aún no está verificado.</p>";
    } },
    { id: "noticias", kw: ["noticia", "promocion", "oferta", "anuncio", "recomendacion", "consejo", "blog", "articulo"], answer: function () {
      var n = HC.Render.publicadas();
      return "<p>En " + a("pages/noticias.html", "Noticias") + " hay " + n.length + " publicaciones entre noticias, recomendaciones, promociones y anuncios." + (n[0] ? " La más reciente: <strong>" + esc(n[0].titulo) + "</strong>." : "") + "</p>";
    } },
    // Datos para contactar
    { id: "contacto", kw: ["contacto", "contactar", "contactarlos", "correo", "email", "telefono", "llamar", "escribir", "mensaje", "whatsapp", "direccion", "donde estan", "ubicacion"], answer: function () {
      var c = S.config(), l = [];
      l.push("Ubicación: " + esc(c.ubicacion || "Provincia de Coclé, Panamá"));
      if (c.correo) l.push("Correo: " + esc(c.correo));
      if (c.telefono) l.push("Teléfono: " + esc(c.telefono));
      return "<p>Puedes escribirnos desde " + a("pages/contacto.html", "el formulario de contacto") + ".</p>" + list(l) + (!c.correo && !c.telefono ? "<p>Por ahora el formulario es el medio disponible; el correo y el teléfono se publican cuando el administrador los registra.</p>" : "");
    } },
    { id: "favoritos", kw: ["favorito", "guardar", "guardados", "corazon"], answer: function () {
      return "<p>En el catálogo puedes tocar el corazón de un producto para guardarlo. Tus " + a("pages/favoritos.html", "productos favoritos") + " se conservan en este navegador (ahora tienes " + HC.Fav.productos().length + ").</p>";
    } },
    // Información de productos
    { id: "productos", kw: ["producto", "tienda", "catalogo", "juguete", "correa", "collar", "cama", "comedero", "bolsa", "cepillo", "comprar", "precio", "articulo", "rascador"], answer: function () {
      var p = HC.productosPublicos(), cats = {};
      p.forEach(function (x) { cats[x.categoria] = 1; });
      return "<p>El " + a("pages/productos.html", "catálogo") + " tiene " + p.length + " productos publicados" + (p.length ? " en categorías como: " + Object.keys(cats).map(esc).join(", ") : "") + ". Puedes buscarlos, guardarlos en favoritos o agregarlos al carrito.</p>";
    } },
    { id: "carrito", kw: ["carrito", "pedido", "pagar", "pago", "finalizar compra", "mi compra"], answer: function () {
      return "<p>En " + a("pages/carrito.html", "Mi carrito") + " puedes cambiar cantidades, eliminar productos y ver el total. Al finalizar se registra el pedido con una confirmación simulada: no se realiza ningún pago real. Ahora tienes " + HC.Cart.count() + " unidades en el carrito.</p>";
    } },
    { id: "solicitud", kw: ["solicitud", "solicitar", "requisitos"], answer: function () {
      return "<p>Para adoptar, abre la ficha de un animal en " + a("pages/adopciones.html", "Adopciones") + " y pulsa “Solicitar adopción”. El equipo revisa cada solicitud.</p>";
    } },
    { id: "juego", kw: ["juego", "jugar", "sopa", "letras", "palabras", "divertir", "entretener"], answer: function () {
      return "<p>Prueba la " + a("pages/juego.html", "sopa de letras") + ": elige entre tres dificultades, encuentra las palabras sobre bienestar animal y mira tu puntaje, tu tiempo y tu mejor resultado.</p>";
    } },
    { id: "nosotros", kw: ["mision", "vision", "objetivo", "quienes son", "proyecto", "universidad", "equipo", "sobre ustedes", "integrantes"], answer: function () {
      return "<p>HuellasCoclé es un proyecto de investigación y extensión de la Universidad Tecnológica de Panamá sobre bienestar animal en Coclé. Conoce la misión y la visión en " + a("pages/sobre-nosotros.html", "Sobre nosotros") + ".</p>";
    } },
    { id: "admin", kw: ["administrador", "admin", "panel", "login", "iniciar sesion", "cms"], answer: function () {
      return "<p>El " + a("admin/login.html", "acceso del administrador") + " está en el pie de página. Desde allí se gestionan animales, reportes, jornadas, noticias, organizaciones y servicios.</p>";
    } },
    { id: "gracias", kw: ["gracias", "muchas gracias", "te agradezco", "genial", "perfecto"], answer: function () { return "<p>¡Con gusto! Si necesitas algo más, aquí estaré.</p>"; } },
    // Despedida
    { id: "adios", kw: ["adios", "chao", "hasta luego", "nos vemos"], answer: function () { return "<p>¡Hasta pronto! Cuida mucho a tus peluditos.</p>"; } }
  ];

  K.fallback = function () {
    return "<p>No encontré una respuesta sobre eso en la plataforma. Funciono con palabras clave, así que prueba con términos como adopción, perdida, jornada, productos o contacto. También puedes revisar la sección que corresponda:</p>" +
      list([a("pages/adopciones.html", "Adopciones"), a("pages/perdidos-encontrados.html", "Perdidos y encontrados"), a("pages/jornadas.html", "Jornadas"), a("pages/organizaciones.html", "Organizaciones"), a("pages/contacto.html", "Contacto")]);
  };

  K.reply = function (text) {
    var t = " " + UI.norm(text).replace(/[^a-z0-9ñ ]/g, " ").replace(/\s+/g, " ").trim() + " ";
    var best = null, score = 0;
    // Prepara las palabras clave para compararlas
    K.intents.forEach(function (it) {
      var s = 0;
      it.kw.forEach(function (k) {
        var kk = UI.norm(k);
        if (t.indexOf(kk) !== -1) s += kk.length > 4 ? 2 : 1;
      });
      if (s > score) { score = s; best = it; }
    });
    return best ? best.answer() : K.fallback();
  };
})();

/* HuellasCoclé - Capa de datos (LocalStorage), registro de actividad y datos iniciales */
(function () {
  "use strict";
  var HC = (window.HC = window.HC || {});
  var PREFIX = "hc_";
  var SEED_FLAG = "seeded_v2";

  // Tipos de registros que maneja la plataforma
  HC.COLECCIONES = ["adopciones", "reportes", "solicitudes", "jornadas", "publicaciones", "organizaciones", "productos", "pedidos"];
  var TITLE = { adopciones: "nombre", reportes: "nombre", solicitudes: "animalNombre", jornadas: "nombre", publicaciones: "titulo", organizaciones: "nombre", productos: "nombre", pedidos: "codigo" };
  var NOUN = { adopciones: "el animal", reportes: "el reporte", solicitudes: "la solicitud de adopción de", jornadas: "la jornada", publicaciones: "la publicación", organizaciones: "el registro", productos: "el producto", pedidos: "el pedido" };
  var MODULO = { adopciones: "Adopciones", reportes: "Reportes", solicitudes: "Solicitudes", jornadas: "Jornadas", publicaciones: "Publicaciones", organizaciones: "Organizaciones", productos: "Productos", pedidos: "Pedidos" };

  function read(key, fallback) {
    try { var raw = localStorage.getItem(PREFIX + key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  }
  // Guarda datos en el navegador y avisa si falla
  function write(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; } catch (e) { HC.lastStorageError = e; return false; }
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* ---- Fechas ---- */
  HC.pad = function (n) { return String(n).padStart(2, "0"); };
  HC.isoDate = function (d) { return d.getFullYear() + "-" + HC.pad(d.getMonth() + 1) + "-" + HC.pad(d.getDate()); };
  // Funciones para trabajar con fechas
  HC.today = function () { return HC.isoDate(new Date()); };
  HC.addDays = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return HC.isoDate(d); };
  function hoursAgo(h) { return new Date(Date.now() - h * 3600000).toISOString(); }

  HC.LOW_STOCK = 5;

  /* ---- Almacén ---- */
  var Store = (HC.Store = {
    // Almacén: consultar, guardar y eliminar registros
    all: function (col) { return read(col, []); },
    published: function (col) { return read(col, []).filter(function (r) { return r.estado === "publicado"; }); },
    get: function (col, id) { return read(col, []).find(function (r) { return r.id === id; }) || null; },
    save: function (col, item, opts) {
      opts = opts || {};
      var list = read(col, []), now = new Date().toISOString(), isNew = !item.id;
      if (isNew) { item.id = uid(); item.creado = now; list.unshift(item); }
      else {
        var i = list.findIndex(function (r) { return r.id === item.id; });
        if (i >= 0) { item.creado = item.creado || list[i].creado; list[i] = item; } else { list.unshift(item); }
      }
      item.actualizado = now;
      if (!write(col, list)) return null;
      if (!opts.silent) Store.log(isNew ? "crear" : "editar", opts.log || ((isNew ? "Se registró " : "Se actualizó ") + NOUN[col] + " «" + (item[TITLE[col]] || "") + "»"), MODULO[col]);
      return item;
    },
    remove: function (col, id, opts) {
      var it = Store.get(col, id);
      var ok = write(col, read(col, []).filter(function (r) { return r.id !== id; }));
      if (ok && it && !(opts && opts.silent)) Store.log("eliminar", "Se eliminó " + NOUN[col] + " «" + (it[TITLE[col]] || "") + "»", MODULO[col]);
      return ok;
    },
    count: function (col) { return read(col, []).length; },

    /* Actividad */
    log: function (tipo, texto, modulo, fecha) {
      var l = read("actividad", []);
      l.unshift({ id: uid(), tipo: tipo, texto: texto, modulo: modulo || "", fecha: fecha || new Date().toISOString() });
      write("actividad", l.slice(0, 300));
    },
    actividad: function () { return read("actividad", []); },

    /* Configuración */
    config: function () {
      return Object.assign({ correo: "", telefono: "", ubicacion: "Provincia de Coclé, Panamá", facebook: "", instagram: "", equipo: [{ nombre: "", rol: "" }, { nombre: "", rol: "" }] }, read("config", {}));
    },
    saveConfig: function (cfg) { return write("config", cfg); },

    /* Mensajes de contacto */
    mensajes: function () { return read("mensajes", []); },
    addMensaje: function (m) {
      var list = read("mensajes", []);
      m.id = uid(); m.fecha = new Date().toISOString(); m.leido = false;
      list.unshift(m);
      var ok = write("mensajes", list);
      if (ok) Store.log("mensaje", "Nuevo mensaje de contacto: «" + m.asunto + "»", "Mensajes");
      return ok;
    },
    // Guarda los mensajes de contacto
    saveMensajes: function (list) { return write("mensajes", list); },

    reset: function () {
      HC.COLECCIONES.concat(["mensajes", "actividad", "carrito", "fav_prod"]).forEach(function (c) { localStorage.removeItem(PREFIX + c); });
      localStorage.removeItem(PREFIX + SEED_FLAG);
      HC.seed(true);
    },
    uid: uid, read: read, write: write
  });

  /* ---- Datos iniciales ---- */
  function S(id, o, hrs) {
    o.id = id; o.estado = o.estado || "publicado";
    o.creado = o.actualizado = hoursAgo(hrs || 0);
    return o;
  }
  var CAT_NOMBRE = { productos: "producto", adopciones: "animal" };

  function buildSeed() {
    var D = HC.addDays;
    // Datos de ejemplo para la primera visita
    var seed = {};

    seed.adopciones = [
      S("ad-luna", { nombre: "Luna", estadoAdopcion: "Disponible", especie: "Perro", edad: "2 años", sexo: "Hembra", tamano: "Mediano", esterilizado: "Sí", destacado: true, fecha: D(-2), fondo: "peach",
        descripcion: "Perrita blanca de pelo suave, juguetona y muy sociable. Se lleva bien con niños y con otros perros.",
        info: "Vacunas al día y desparasitada. Se entrega con orientación de cuidados y seguimiento posterior a la adopción.", imagenes: ["img/animales/luna.jpg"] }, 20),
      S("ad-rocky", { nombre: "Rocky", estadoAdopcion: "Disponible", especie: "Perro", edad: "4 años", sexo: "Macho", tamano: "Grande", esterilizado: "Sí", destacado: true, fecha: D(-4),
        descripcion: "Perro tranquilo y leal, acostumbrado a caminar con correa. Ideal para una familia con patio o espacio para pasear.",
        info: "Esterilizado y vacunado. Necesita paseos diarios y una familia con experiencia con perros grandes.", imagenes: ["img/animales/rocky.jpg"] }, 52),
      S("ad-canela", { nombre: "Canela", estadoAdopcion: "Disponible", especie: "Gato", edad: "8 meses", sexo: "Hembra", tamano: "Pequeño", esterilizado: "No", destacado: true, fecha: D(-3),
        descripcion: "Gatita blanca de ojos claros, curiosa y cariñosa. Disfruta de los juegos con cuerda y de dormir en lugares altos.",
        info: "Primera vacuna aplicada. Se recomienda esterilizarla cuando el veterinario lo indique.", imagenes: ["img/animales/canela.jpg"] }, 40),
      S("ad-mora", { nombre: "Mora", estadoAdopcion: "Disponible", especie: "Gato", edad: "1 año", sexo: "Hembra", tamano: "Pequeño", esterilizado: "Sí", fecha: D(-6),
        descripcion: "Gata naranja de pelo largo, independiente y tranquila. Prefiere hogares sin demasiado ruido.",
        info: "Esterilizada, desparasitada y vacunada.", imagenes: ["img/animales/mora.jpg"] }, 96),
      S("ad-toby", { nombre: "Toby", estadoAdopcion: "Disponible", especie: "Perro", edad: "6 meses", sexo: "Macho", tamano: "Pequeño", esterilizado: "No", fecha: D(-1),
        descripcion: "Cachorro de pelo rizado color caramelo, activo y amistoso. Está aprendiendo a salir a pasear y a esperar su turno para comer.",
        info: "Esquema de vacunación en curso. Necesita constancia en su educación básica.", imagenes: ["img/animales/toby.jpg"] }, 8),
      S("ad-nina", { nombre: "Nina", estadoAdopcion: "En proceso", especie: "Perro", edad: "3 años", sexo: "Hembra", tamano: "Mediano", esterilizado: "Sí", fecha: D(-8),
        descripcion: "Perra de pelo rizado color canela y collar rosado. Atenta, obediente y muy apegada a las personas.",
        info: "Esterilizada y vacunada. Se adapta bien a vivir en apartamento si sale a pasear con regularidad.", imagenes: ["img/animales/nina.jpg"] }, 150),
      S("ad-simon", { nombre: "Simón", estadoAdopcion: "Disponible", especie: "Gato", edad: "2 años", sexo: "Macho", tamano: "Mediano", esterilizado: "Sí", fecha: D(-10),
        descripcion: "Gato atigrado de pelaje gris y marrón y ojos ámbar. Sociable, le gusta acompañar a su familia y recibir caricias.",
        info: "Esterilizado y vacunado. Convive bien con otros gatos.", imagenes: ["img/animales/simon.jpg"] }, 200),
      S("ad-pelusa", { nombre: "Pelusa", estadoAdopcion: "Disponible", especie: "Gato", edad: "4 meses", sexo: "Hembra", tamano: "Pequeño", esterilizado: "No", fecha: D(0), estado: "borrador",
        descripcion: "Gatita de pelaje gris y ojos amarillos, en proceso de evaluación veterinaria antes de su publicación.",
        info: "Pendiente de completar la información de salud.", imagenes: ["img/animales/pelusa.jpg"] }, 3)
    ];

    seed.reportes = [
      S("rp-max", { tipo: "perdida", nombre: "Max", especie: "Perro", descripcion: "Perro pastor de pelaje café y negro, atento y de orejas erguidas. Lleva collar azul sin placa.", lugar: "Penonomé, cerca del parque central", fechaSuceso: D(-3), contacto: "A través del formulario de contacto de HuellasCoclé", imagenes: ["img/animales/max.jpg"], fecha: D(-2) }, 30),
      S("rp-mini", { tipo: "perdida", nombre: "Mini", especie: "Gato", descripcion: "Gata gris de ojos verdes, pequeña y de carácter tímido. Se escapó por una ventana abierta.", lugar: "Aguadulce, sector del mercado", fechaSuceso: D(-6), contacto: "A través del formulario de contacto de HuellasCoclé", imagenes: ["img/animales/mini.jpg"], fecha: D(-5) }, 120),
      S("rp-bruno", { tipo: "perdida", nombre: "Bruno", especie: "Perro", descripcion: "Cachorro de pelaje negro, blanco y café, de orejas caídas. Responde a su nombre y es amistoso con las personas.", lugar: "Natá, a la salida hacia la carretera", fechaSuceso: D(-1), contacto: "A través del formulario de contacto de HuellasCoclé", imagenes: ["img/animales/bruno.jpg"], fecha: D(-1), estado: "borrador" }, 6),
      S("rp-dorado", { tipo: "encontrada", nombre: "Perro dorado", especie: "Perro", descripcion: "Perro de pelaje dorado y orejas caídas, dócil y bien cuidado. Fue encontrado caminando solo, sin collar.", lugar: "Antón, cerca de la plaza", fechaSuceso: D(-2), contacto: "A través del formulario de contacto de HuellasCoclé", imagenes: ["img/animales/dorado.jpg"], fecha: D(-2) }, 44),
      S("rp-atigrado", { tipo: "encontrada", nombre: "Gato atigrado", especie: "Gato", descripcion: "Gato adulto de rayas marrones y ojos ámbar, tranquilo y con collar azul oscuro. Está siendo cuidado temporalmente.", lugar: "Penonomé, sector de la avenida principal", fechaSuceso: D(-4), contacto: "A través del formulario de contacto de HuellasCoclé", imagenes: ["img/animales/atigrado.jpg"], fecha: D(-4) }, 90),
      S("rp-blanca", { tipo: "encontrada", nombre: "Gata blanca", especie: "Gato", descripcion: "Gata blanca de ojos azules, de pelo largo. Parece acostumbrada a vivir en casa.", lugar: "Olá, cerca de la escuela", fechaSuceso: D(0), contacto: "A través del formulario de contacto de HuellasCoclé", imagenes: ["img/animales/blanca.jpg"], fecha: D(0) }, 2)
    ];

    seed.jornadas = [
      S("jn-esteril", { nombre: "Jornada comunitaria de esterilización", tipo: "Esterilización", fecha: D(9), hora: "08:00", lugar: "Penonomé, Coclé (sede por confirmar)", estadoActividad: "Programada",
        descripcion: "Jornada para orientar a las familias sobre la esterilización de perros y gatos y recibir inscripciones. Los cupos y requisitos se anunciarán en esta sección.", imagenes: ["img/jornadas/esterilizacion.jpg"] }, 60),
      S("jn-adopcion", { nombre: "Campaña de adopción responsable", tipo: "Campaña", fecha: D(21), hora: "09:30", lugar: "Penonomé, Coclé (lugar por confirmar)", estadoActividad: "Programada",
        descripcion: "Encuentro para conocer a los animales disponibles, resolver dudas sobre el proceso de adopción y recibir orientación sobre tenencia responsable.", imagenes: ["img/jornadas/adopcion.jpg"] }, 48),
      S("jn-charla", { nombre: "Charla sobre tenencia responsable", tipo: "Actividad comunitaria", fecha: D(35), hora: "15:00", lugar: "Aguadulce, Coclé (sede por confirmar)", estadoActividad: "Programada",
        descripcion: "Charla abierta sobre alimentación, vacunación, identificación y buen trato a las mascotas, dirigida a familias y estudiantes.", imagenes: ["img/jornadas/charla.jpg"] }, 30),
      S("jn-vacunas", { nombre: "Jornada de vacunación y desparasitación", tipo: "Evento", fecha: D(-12), hora: "08:30", lugar: "Antón, Coclé", estadoActividad: "Finalizada",
        descripcion: "Jornada realizada para orientar a las familias sobre el calendario de vacunación y la desparasitación de perros y gatos.", imagenes: ["img/jornadas/vacunacion.jpg"] }, 400)
    ];

    // Publicaciones de ejemplo
    seed.publicaciones = [
      S("pb-calor", { tipo: "noticia", categoria: "Bienestar animal", titulo: "Calor y mascotas: cómo cuidarlas en la estación seca", fecha: D(-1), imagenes: ["img/publicaciones/calor.jpg"],
        descripcion: "Recomendaciones generales para proteger a perros y gatos de las altas temperaturas.",
        contenido: "Agua fresca y limpia siempre disponible, sombra y un lugar ventilado son lo básico. Evita los paseos en las horas más calurosas y recuerda que el pavimento caliente puede lastimar las almohadillas.\nNunca dejes a un animal dentro de un vehículo cerrado, ni siquiera por pocos minutos. Si notas jadeo excesivo, babeo, debilidad o desorientación, busca atención veterinaria de inmediato." }, 22),
      S("pb-esteril", { tipo: "noticia", categoria: "Recomendaciones", titulo: "Esterilizar: qué conviene saber antes de la jornada", fecha: D(-3), imagenes: ["img/publicaciones/esterilizar.jpg"],
        descripcion: "Preguntas que conviene resolver con un médico veterinario antes de esterilizar a tu mascota.",
        contenido: "La esterilización ayuda a prevenir camadas no deseadas y es una de las herramientas más usadas para reducir el abandono.\nAntes de la cirugía, consulta con un médico veterinario la edad adecuada, el ayuno previo y los cuidados posteriores. Esta nota es informativa y no sustituye la valoración profesional." }, 70),
      S("pb-adoptar", { tipo: "noticia", categoria: "Adopción responsable", titulo: "Antes de adoptar: preguntas que debes hacerte", fecha: D(-5), imagenes: ["img/publicaciones/adoptar.jpg"],
        descripcion: "Adoptar es un compromiso que puede durar más de diez años.",
        contenido: "¿Tengo tiempo y recursos para alimentarlo, vacunarlo y llevarlo al veterinario? ¿Todas las personas de la casa están de acuerdo? ¿Qué pasará cuando viaje?\nUn animal adoptado necesita paciencia durante las primeras semanas y una identificación (placa o microchip) desde el primer día." }, 110),
      S("pb-promo", { tipo: "promocion", categoria: "Campañas", titulo: "Collar con placa de identificación a precio especial", fecha: D(-2), vigencia: D(25), precioRegular: "8.50", precioPromo: "6.90", asociado: "Collar con placa de identificación", imagenes: ["img/publicaciones/placas.jpg"],
        descripcion: "Identificar a tu mascota ayuda a que vuelva a casa si se pierde. Precio promocional por tiempo limitado.",
        contenido: "Durante el período de vigencia, el collar con placa de identificación tiene un precio promocional en el catálogo de productos.\nRecuerda grabar en la placa el nombre de tu mascota y un número de contacto." }, 50),
      S("pb-anuncio", { tipo: "anuncio", categoria: "Actividades comunitarias", titulo: "Inscripciones abiertas para la próxima jornada de esterilización", fecha: D(-1), imagenes: ["img/publicaciones/anuncio-jornada.jpg"],
        descripcion: "Consulta la sección Jornadas para conocer la fecha, la hora y el lugar.",
        contenido: "Las inscripciones y los requisitos se publicarán en la sección Jornadas. Escríbenos desde el formulario de contacto si tienes dudas." }, 18),
      S("pb-agua", { tipo: "noticia", categoria: "Protección animal", titulo: "Cómo actuar si encuentras un animal en la calle", fecha: D(-7), imagenes: ["img/publicaciones/abandono.jpg"], estado: "borrador",
        descripcion: "Pasos básicos para ayudar de forma segura y difundir el reporte.",
        contenido: "Acércate con calma, observa si tiene collar o placa y, si es posible, tómale una fotografía. Publica el reporte con el lugar y la fecha del hallazgo para que su familia pueda encontrarlo." }, 12)
    ];

    seed.organizaciones = [
      S("or-colitas", { nombre: "Colitas Coclé", tipo: "Organización", descripcion: "Organización relacionada con la protección animal en la provincia de Coclé. Su información de contacto se publicará cuando esté verificada.", servicios: "", ubicacion: "Coclé", telefono: "", horario: "", web: "", porCompletar: true, imagenes: ["img/organizaciones/colitas.jpg"] }, 300),
      S("or-huellitas", { nombre: "Huellitas Desamparadas Penonomé", tipo: "Organización", descripcion: "Organización relacionada con el rescate y el cuidado de animales en Penonomé. Su información de contacto se publicará cuando esté verificada.", servicios: "", ubicacion: "Penonomé", telefono: "", horario: "", web: "", porCompletar: true, imagenes: ["img/organizaciones/huellitas.jpg"] }, 290),
      S("or-spay", { nombre: "SpayPanamá-Coclé", tipo: "Organización", descripcion: "Iniciativa vinculada a la esterilización de animales en la provincia. Su información de contacto se publicará cuando esté verificada.", servicios: "", ubicacion: "Coclé", telefono: "", horario: "", web: "", porCompletar: true, imagenes: ["img/organizaciones/spay.jpg"] }, 280)
    ];

    seed.productos = [
      S("pr-hueso", { nombre: "Hueso de goma resistente", categoria: "Juguetes", especie: "Perro", precio: "6.50", stock: "24", destacado: true, imagenes: ["img/productos/hueso.jpg"],
        descripcion: "Juguete de goma resistente para morder y entretener. Su forma ayuda a mantener a los perros activos y distraídos." }, 130),
      S("pr-pelota", { nombre: "Pelota de caucho", categoria: "Juguetes", especie: "Perro", precio: "4.25", stock: "40", imagenes: ["img/productos/pelota.jpg"],
        descripcion: "Pelota de caucho con buen rebote, ideal para juegos de buscar y devolver." }, 128),
      S("pr-cuerda", { nombre: "Juguete de cuerda con nudos", categoria: "Juguetes", especie: "Perro", precio: "5.75", stock: "18", imagenes: ["img/productos/cuerda.jpg"],
        descripcion: "Cuerda trenzada con nudos para jugar a tirar y morder. Se recomienda usarlo con supervisión." }, 126),
      S("pr-correa", { nombre: "Correa ajustable de nailon", categoria: "Correas y collares", especie: "Perro", precio: "11.90", stock: "15", destacado: true, imagenes: ["img/productos/correa.jpg"],
        descripcion: "Correa de nailon resistente con asa cómoda y largo ajustable para paseos diarios." }, 124),
      S("pr-collar", { nombre: "Collar con placa de identificación", categoria: "Correas y collares", especie: "Perro y gato", precio: "8.50", precioPromo: "6.90", stock: "4", destacado: true, imagenes: ["img/productos/collar.jpg"],
        descripcion: "Collar ajustable con placa para grabar el nombre de tu mascota y un número de contacto." }, 122),
      S("pr-cama", { nombre: "Cama circular acolchada", categoria: "Camas", especie: "Perro y gato", precio: "29.90", stock: "7", imagenes: ["img/productos/cama.jpg"],
        descripcion: "Cama redonda con bordes elevados y relleno suave, para que tu mascota descanse con comodidad." }, 120),
      S("pr-comedero", { nombre: "Comedero de cerámica", categoria: "Comederos", especie: "Perro y gato", precio: "12.50", stock: "12", imagenes: ["img/productos/comedero.jpg"],
        descripcion: "Comedero pesado de cerámica con base estable. Fácil de lavar y difícil de voltear." }, 118),
      S("pr-bolsas", { nombre: "Bolsas higiénicas biodegradables", categoria: "Higiene", especie: "Perro", precio: "3.75", stock: "60", imagenes: ["img/productos/bolsas.jpg"],
        descripcion: "Rollo de bolsas biodegradables para recoger los desechos de tu perro durante los paseos." }, 116),
      S("pr-cepillo", { nombre: "Cepillo de cuidado del pelaje", categoria: "Cuidado", especie: "Perro y gato", precio: "7.80", stock: "3", imagenes: ["img/productos/cepillo.jpg"],
        descripcion: "Cepillo con cerdas suaves para retirar el pelo suelto y mantener el pelaje limpio." }, 114),
      S("pr-rascador", { nombre: "Rascador compacto para gatos", categoria: "Cuidado", especie: "Gato", precio: "24.90", stock: "0", imagenes: ["img/productos/rascador.jpg"],
        descripcion: "Poste rascador de sisal con base estable, para que tu gato cuide sus uñas sin dañar los muebles." }, 112)
    ];

    // Solicitudes de adopción de ejemplo
    seed.solicitudes = [
      S("sl-1", { animalId: "ad-luna", animalNombre: "Luna", nombre: "Daniela M.", correo: "", telefono: "", mensaje: "Vivimos en una casa con patio y tenemos experiencia con perros. Nos gustaría conocer a Luna.", estado: "pendiente", notas: "" }, 6),
      S("sl-2", { animalId: "ad-canela", animalNombre: "Canela", nombre: "Carlos R.", correo: "", telefono: "", mensaje: "Quisiera saber qué requisitos hay para adoptar a Canela y si se puede visitar antes de decidir.", estado: "pendiente", notas: "" }, 14),
      S("sl-3", { animalId: "ad-rocky", animalNombre: "Rocky", nombre: "Familia Castillo", correo: "", telefono: "", mensaje: "Estamos interesados en adoptar a Rocky. Tenemos espacio y tiempo para sus paseos.", estado: "en revisión", notas: "Se programó una visita de conocimiento." }, 60),
      S("sl-4", { animalId: "ad-nina", animalNombre: "Nina", nombre: "Marisol P.", correo: "", telefono: "", mensaje: "Me interesa adoptar a Nina, vivo en un apartamento y paseo a diario.", estado: "aprobada", notas: "Adopción coordinada con el equipo." }, 140),
      S("sl-5", { animalId: "ad-mora", animalNombre: "Mora", nombre: "Esteban V.", correo: "", telefono: "", mensaje: "Consulta sobre la adopción de Mora.", estado: "rechazada", notas: "El hogar no cumple los requisitos de seguridad para gatos." }, 200)
    ];

    var P = function (id, q) { return { id: id, q: q }; };
    seed.pedidos = [
      S("pd-1", { codigo: "PED-0001", cliente: "Ana L.", correo: "", telefono: "", items: [{ id: "pr-hueso", nombre: "Hueso de goma resistente", precio: 6.5, q: 2 }, { id: "pr-bolsas", nombre: "Bolsas higiénicas biodegradables", precio: 3.75, q: 1 }], total: 16.75, estado: "entregado" }, 160),
      S("pd-2", { codigo: "PED-0002", cliente: "Jorge T.", correo: "", telefono: "", items: [{ id: "pr-cama", nombre: "Cama circular acolchada", precio: 29.9, q: 1 }], total: 29.9, estado: "confirmado" }, 50),
      S("pd-3", { codigo: "PED-0003", cliente: "Lucía F.", correo: "", telefono: "", items: [{ id: "pr-correa", nombre: "Correa ajustable de nailon", precio: 11.9, q: 1 }, { id: "pr-collar", nombre: "Collar con placa de identificación", precio: 6.9, q: 1 }], total: 18.8, estado: "nuevo" }, 5)
    ];

    seed.mensajes = [
      { id: "ms-1", nombre: "Patricia G.", correo: "", telefono: "", asunto: "Consulta sobre la jornada de esterilización", mensaje: "Buenas tardes, quisiera saber si ya hay fecha confirmada para la próxima jornada y cómo se inscriben las mascotas.", fecha: hoursAgo(4), leido: false },
      { id: "ms-2", nombre: "Roberto S.", correo: "", telefono: "", asunto: "Reporte de mascota", mensaje: "Vi un perro café con collar azul cerca del mercado de Aguadulce. Pueden publicarlo si alguien lo busca.", fecha: hoursAgo(27), leido: false },
      { id: "ms-3", nombre: "Elena V.", correo: "", telefono: "", asunto: "Gracias por la información", mensaje: "Gracias por las recomendaciones sobre el calor. Muy útiles para nuestra familia.", fecha: hoursAgo(90), leido: true }
    ];
    return seed;
  }

  HC.seed = function (force) {
    if (!force && read(SEED_FLAG, false)) return;
    var hadV1 = !!localStorage.getItem(PREFIX + "seeded_v1");
    var seed = buildSeed();
    var existing = {};
    // Carga los ejemplos sin borrar lo que ya existe
    HC.COLECCIONES.forEach(function (c) { existing[c] = read(c, null); });

    HC.COLECCIONES.forEach(function (c) {
      var cur = existing[c];
      /* Conserva siempre lo que creó o modificó el administrador; descarta solo los antiguos marcados como demostrativos */
      var mine = Array.isArray(cur) ? cur.filter(function (r) { return !r.demo; }) : null;
      if (mine && mine.length) { write(c, mine); return; }
      if (Array.isArray(cur) && !hadV1 && !force) return; /* lista vacía por decisión del administrador */
      write(c, seed[c] || []);
      (seed[c] || []).forEach(function (r) {
        var t = r[TITLE[c]]; if (!t) return;
        if (c === "pedidos") Store.log("pedido", "Nuevo pedido " + r.codigo + " por B/. " + r.total.toFixed(2), "Pedidos", r.creado);
        else if (c === "solicitudes") Store.log("solicitud", "Nueva solicitud de adopción para «" + r.animalNombre + "»", "Solicitudes", r.creado);
        else Store.log("crear", "Se registró " + NOUN[c] + " «" + t + "»", MODULO[c], r.creado);
      });
    });

    if (!Array.isArray(read("mensajes", null)) || force || hadV1) {
      var cur = read("mensajes", []).filter(function (m) { return !(m.demo); });
      if (!cur.length) { write("mensajes", seed.mensajes); seed.mensajes.forEach(function (m) { Store.log("mensaje", "Nuevo mensaje de contacto: «" + m.asunto + "»", "Mensajes", m.fecha); }); }
    }
    /* Ordena la actividad por fecha (más reciente primero) */
    write("actividad", read("actividad", []).sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)); }));
    localStorage.removeItem(PREFIX + "favoritos");
    write(SEED_FLAG, true);
  };


  /* Migración de imágenes: cambia los retratos gráficos antiguos por las fotografías reales.
     Solo toca registros que aún tienen la imagen original; lo que el administrador subió o cambió no se modifica. */
  var FOTO_ANTIGUA = { "img/dog-hero.png": "img/animales/luna.jpg" };
  var FOTO_NUEVA_POR_ID = {
    // Relaciona los registros iniciales con sus fotografías
    "pb-calor": "img/publicaciones/calor.jpg", "pb-esteril": "img/publicaciones/esterilizar.jpg", "pb-adoptar": "img/publicaciones/adoptar.jpg",
    "pb-anuncio": "img/publicaciones/anuncio-jornada.jpg", "pb-agua": "img/publicaciones/abandono.jpg", "pb-promo": "img/publicaciones/placas.jpg",
    "jn-esteril": "img/jornadas/esterilizacion.jpg", "jn-adopcion": "img/jornadas/adopcion.jpg", "jn-charla": "img/jornadas/charla.jpg", "jn-vacunas": "img/jornadas/vacunacion.jpg",
    "or-colitas": "img/organizaciones/colitas.jpg", "or-huellitas": "img/organizaciones/huellitas.jpg", "or-spay": "img/organizaciones/spay.jpg"
  };
  function migrarImagenes() {
    if (read("imgs_reales_v1", false)) return;
    HC.COLECCIONES.forEach(function (c) {
      var list = read(c, null); if (!Array.isArray(list)) return;
      var cambio = false;
      list.forEach(function (r) {
        var im = r.imagenes;
        if (Array.isArray(im) && im.length) {
          im.forEach(function (src, i) {
            var nuevo = FOTO_ANTIGUA[src] || (/^img\/(animales|productos)\/\w+\.svg$/.test(src) ? src.replace(/\.svg$/, ".jpg") : null);
            if (nuevo && nuevo !== src) { im[i] = nuevo; cambio = true; }
          });
        } else if (Array.isArray(im) && !im.length && FOTO_NUEVA_POR_ID[r.id]) { r.imagenes = [FOTO_NUEVA_POR_ID[r.id]]; cambio = true; }
      });
      if (cambio) write(c, list);
    });
    write("imgs_reales_v1", true);
  }
  HC.seed(false);
  migrarImagenes();
})();

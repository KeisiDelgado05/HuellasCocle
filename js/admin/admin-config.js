/* HuellasCoclé - Definición de módulos del panel (CRUD, CMS y catálogo) */
(function () {
  var HC = window.HC;
  // Listas de opciones que se repiten en varios formularios
  var ESTADOS = [["publicado", "Publicado"], ["borrador", "Borrador"], ["inactivo", "Inactivo"]];
  var ESPECIES = [["Perro", "Perro"], ["Gato", "Gato"], ["Otro", "Otro"]];
  var estado = { k: "estado", l: "Estado de publicación", t: "select", opts: ESTADOS, def: "publicado", req: true };
  // Campo común para subir fotografías
  var imgs = function (hint) { return { k: "imagenes", l: "Fotografías", t: "images", hint: hint || "Puedes subir varias imágenes; se optimizan y se guardan en este navegador.", full: true }; };
  // Crea campos numéricos con sus límites
  var num = function (label, min) {
    return function (v) {
      if (v === "" || v == null) return "";
      var n = Number(v); if (isNaN(n)) return label + " debe ser un número."; if (n < (min || 0)) return label + " no puede ser negativo."; return "";
    };
  };

  var ESTADO_CLS = { publicado: "ok", borrador: "peach", inactivo: "off", pendiente: "peach", "en revisión": "info", aprobada: "ok", rechazada: "danger", nuevo: "peach", confirmado: "info", entregado: "ok", cancelado: "danger" };
  // Nombres y colores para mostrar cada estado
  var ESTADO_LBL = { publicado: "Publicado", borrador: "Borrador", inactivo: "Inactivo", pendiente: "Pendiente", "en revisión": "En revisión", aprobada: "Aprobada", rechazada: "Rechazada", nuevo: "Nuevo", confirmado: "Confirmado", entregado: "Entregado", cancelado: "Cancelado" };

  // Campos compartidos por organizaciones y servicios
  var orgFields = function (tipos) {
    return [
      { k: "nombre", l: "Nombre", t: "text", req: true, full: true },
      { k: "tipo", l: "Tipo", t: "select", opts: tipos, req: true },
      { k: "ubicacion", l: "Ubicación", t: "text" },
      { k: "descripcion", l: "Descripción", t: "textarea", req: true, full: true },
      { k: "servicios", l: "Servicios que ofrece", t: "textarea", full: true },
      { k: "telefono", l: "Teléfono", t: "text" }, { k: "horario", l: "Horario", t: "text" },
      { k: "web", l: "Redes sociales o sitio web", t: "text", full: true },
      imgs("Logo o fotografía."), estado,
      { k: "porCompletar", l: "Marcar los datos de contacto como pendientes de verificación", t: "check", full: true }
    ];
  };

  HC.ADMIN = {
    // Se publican los estados para que otros archivos los usen
    ESTADO_CLS: ESTADO_CLS, ESTADO_LBL: ESTADO_LBL,
    // Orden y grupos del menú lateral
    /* Orden y agrupación de la barra lateral */
    NAV: [
      ["resumen", "Resumen", "grid"],
      ["adopciones", null, null], ["perdidas", null, null], ["encontradas", null, null], ["solicitudes", null, null],
      ["jornadas", null, null], ["organizaciones", null, null], ["servicios", null, null], ["publicaciones", null, null],
      ["productos", null, null], ["pedidos", null, null], ["mensajes", "Mensajes", "mail"], ["ajustes", "Configuración", "settings"]
    ],
    // Cada módulo define sus columnas, filtros y formulario
    ENTITIES: {
      adopciones: {
        label: "Animales en adopción", single: "animal", col: "adopciones", title: "nombre", icon: "paw", thumb: true, pendingBadge: "borrador",
        cols: [["especie", "Especie"], ["edad", "Edad"], ["sexo", "Sexo"], ["estadoAdopcion", "Adopción"]], filter2: { k: "especie", l: "Especie" },
        fields: [
          { k: "nombre", l: "Nombre", t: "text", req: true },
          { k: "especie", l: "Especie", t: "select", opts: ESPECIES, req: true },
          { k: "edad", l: "Edad", t: "text", hint: "Ejemplo: 2 años, 8 meses" },
          { k: "sexo", l: "Sexo", t: "select", opts: [["", "Sin dato"], ["Hembra", "Hembra"], ["Macho", "Macho"]] },
          { k: "tamano", l: "Tamaño", t: "select", opts: [["", "Sin dato"], ["Pequeño", "Pequeño"], ["Mediano", "Mediano"], ["Grande", "Grande"]] },
          { k: "esterilizado", l: "Esterilizado", t: "select", opts: [["Sin dato", "Sin dato"], ["Sí", "Sí"], ["No", "No"]] },
          { k: "estadoAdopcion", l: "Estado de adopción", t: "select", opts: [["Disponible", "Disponible"], ["En proceso", "En proceso"], ["Adoptado", "Adoptado"]], def: "Disponible" },
          { k: "descripcion", l: "Descripción", t: "textarea", req: true, full: true },
          { k: "info", l: "Información adicional", t: "textarea", full: true, hint: "Vacunas, carácter, requisitos de adopción…" },
          imgs(), { k: "fecha", l: "Fecha de publicación", t: "date", def: "hoy", req: true }, estado,
          { k: "destacado", l: "Destacar en la página principal", t: "check", full: true }
        ]
      },
      perdidas: {
        // Módulo de reportes de mascotas perdidas
        label: "Mascotas perdidas", single: "reporte de mascota perdida", col: "reportes", preset: { tipo: "perdida" }, title: "nombre", icon: "alert", thumb: true, pendingBadge: "borrador",
        cols: [["especie", "Especie"], ["lugar", "Lugar"], ["fechaSuceso", "Fecha", "fecha"]], filter2: { k: "especie", l: "Especie" },
        fields: [
          { k: "nombre", l: "Nombre o identificación", t: "text", req: true },
          { k: "especie", l: "Especie", t: "select", opts: ESPECIES, req: true },
          { k: "descripcion", l: "Descripción y señas particulares", t: "textarea", req: true, full: true },
          { k: "lugar", l: "Lugar de referencia", t: "text", req: true },
          { k: "fechaSuceso", l: "Fecha en que se perdió", t: "date", def: "hoy", req: true },
          { k: "contacto", l: "Información de contacto autorizada", t: "text", full: true, hint: "Publica solo datos que la persona haya autorizado." },
          imgs(), { k: "fecha", l: "Fecha de publicación", t: "date", def: "hoy" }, estado
        ]
      },
      encontradas: {
        // Módulo de reportes de mascotas encontradas
        label: "Mascotas encontradas", single: "reporte de mascota encontrada", col: "reportes", preset: { tipo: "encontrada" }, title: "nombre", icon: "check-circle", thumb: true, pendingBadge: "borrador",
        cols: [["especie", "Especie"], ["lugar", "Lugar"], ["fechaSuceso", "Fecha", "fecha"]], filter2: { k: "especie", l: "Especie" },
        fields: [
          { k: "nombre", l: "Nombre o identificación", t: "text", req: true },
          { k: "especie", l: "Especie", t: "select", opts: ESPECIES, req: true },
          { k: "descripcion", l: "Descripción y señas particulares", t: "textarea", req: true, full: true },
          { k: "lugar", l: "Lugar donde fue encontrada", t: "text", req: true },
          { k: "fechaSuceso", l: "Fecha en que se encontró", t: "date", def: "hoy", req: true },
          { k: "contacto", l: "Información de contacto autorizada", t: "text", full: true, hint: "Publica solo datos que la persona haya autorizado." },
          imgs(), { k: "fecha", l: "Fecha de publicación", t: "date", def: "hoy" }, estado
        ]
      },
      solicitudes: {
        label: "Solicitudes de adopción", single: "solicitud", col: "solicitudes", title: "animalNombre", icon: "clipboard", thumb: true, noCreate: true, statusKey: "estado", pendingBadge: "pendiente",
        statusOpts: [["pendiente", "Pendiente"], ["en revisión", "En revisión"], ["aprobada", "Aprobada"], ["rechazada", "Rechazada"]],
        cols: [["nombre", "Solicitante"], ["correo", "Correo"], ["creado", "Recibida", "fechaHora"]], titleLabel: "Animal",
        fields: [
          { k: "animalNombre", l: "Animal", t: "text", ro: true }, { k: "nombre", l: "Solicitante", t: "text", ro: true },
          { k: "correo", l: "Correo", t: "text", ro: true }, { k: "telefono", l: "Teléfono", t: "text", ro: true },
          { k: "mensaje", l: "Mensaje del solicitante", t: "textarea", ro: true, full: true },
          { k: "estado", l: "Estado de la solicitud", t: "select", opts: [["pendiente", "Pendiente"], ["en revisión", "En revisión"], ["aprobada", "Aprobada"], ["rechazada", "Rechazada"]], req: true },
          { k: "notas", l: "Notas internas", t: "textarea", full: true }
        ]
      },
      jornadas: {
        label: "Jornadas y eventos", single: "jornada o evento", col: "jornadas", title: "nombre", icon: "calendar", thumb: true, pendingBadge: "borrador",
        cols: [["tipo", "Tipo"], ["fecha", "Fecha", "fecha"], ["lugar", "Lugar"]], filter2: { k: "tipo", l: "Tipo" },
        fields: [
          { k: "nombre", l: "Nombre de la actividad", t: "text", req: true, full: true },
          { k: "tipo", l: "Tipo", t: "select", opts: [["Esterilización", "Jornada de esterilización"], ["Campaña", "Campaña de protección animal"], ["Actividad comunitaria", "Actividad comunitaria"], ["Evento", "Evento"]], req: true },
          { k: "estadoActividad", l: "Estado de la actividad", t: "select", opts: [["Programada", "Programada"], ["En curso", "En curso"], ["Finalizada", "Finalizada"], ["Cancelada", "Cancelada"]], def: "Programada" },
          { k: "descripcion", l: "Descripción", t: "textarea", req: true, full: true },
          { k: "fecha", l: "Fecha", t: "date", req: true, def: "hoy" }, { k: "hora", l: "Hora", t: "time" },
          { k: "lugar", l: "Lugar", t: "text", req: true, full: true },
          imgs("Fotografía de la actividad."), estado
        ]
      },
      organizaciones: {
        label: "Organizaciones", single: "organización", col: "organizaciones", title: "nombre", icon: "building", thumb: true, pendingBadge: "borrador",
        filter: function (r) { return r.tipo === "Organización" || r.tipo === "Fundación"; },
        cols: [["tipo", "Tipo"], ["ubicacion", "Ubicación"]], fields: orgFields([["Organización", "Organización"], ["Fundación", "Fundación"]])
      },
      servicios: {
        label: "Servicios veterinarios", single: "servicio", col: "organizaciones", title: "nombre", icon: "cross", thumb: true, pendingBadge: "borrador",
        filter: function (r) { return r.tipo === "Veterinaria" || r.tipo === "Servicio"; },
        cols: [["tipo", "Tipo"], ["ubicacion", "Ubicación"], ["horario", "Horario"]], fields: orgFields([["Veterinaria", "Veterinaria"], ["Servicio", "Otro servicio"]])
      },
      publicaciones: {
        label: "Noticias y publicaciones", single: "publicación", col: "publicaciones", title: "titulo", icon: "news", thumb: true, pendingBadge: "borrador",
        cols: [["tipo", "Tipo", "tipoPub"], ["categoria", "Categoría"], ["fecha", "Fecha", "fecha"]], filter2: { k: "tipo", l: "Tipo", fmt: "tipoPub" },
        fields: [
          { k: "titulo", l: "Título", t: "text", req: true, full: true },
          { k: "tipo", l: "Tipo", t: "select", opts: [["noticia", "Noticia"], ["promocion", "Promoción"], ["anuncio", "Anuncio"]], req: true, def: "noticia" },
          { k: "categoria", l: "Categoría", t: "select", opts: [["Protección animal", "Protección animal"], ["Bienestar animal", "Bienestar animal"], ["Adopción responsable", "Adopción responsable"], ["Jornadas", "Jornadas"], ["Campañas", "Campañas"], ["Actividades comunitarias", "Actividades comunitarias"], ["Recomendaciones", "Recomendaciones"]], req: true },
          { k: "descripcion", l: "Resumen", t: "textarea", req: true, full: true, hint: "Se muestra en las tarjetas y listados." },
          { k: "contenido", l: "Contenido completo", t: "textarea", full: true, rows: 7 },
          imgs("Imagen principal y, si quieres, imágenes adicionales."),
          { k: "fecha", l: "Fecha de publicación", t: "date", def: "hoy", req: true },
          { k: "vigencia", l: "Vigente hasta", t: "date", hint: "Después de esta fecha la promoción deja de mostrarse.", showIf: function (d) { return d.tipo === "promocion"; } },
          { k: "precioRegular", l: "Precio regular (B/.)", t: "text", v: num("El precio"), showIf: function (d) { return d.tipo === "promocion"; } },
          { k: "precioPromo", l: "Precio promocional (B/.)", t: "text", v: num("El precio"), showIf: function (d) { return d.tipo === "promocion"; } },
          { k: "asociado", l: "Producto o servicio asociado", t: "text", full: true, showIf: function (d) { return d.tipo === "promocion"; } },
          estado
        ]
      },
      productos: {
        label: "Productos", single: "producto", col: "productos", title: "nombre", icon: "box", thumb: true, pendingBadge: "stock",
        cols: [["categoria", "Categoría"], ["precio", "Precio", "dinero"], ["stock", "Existencias", "stock"]], filter2: { k: "categoria", l: "Categoría" },
        fields: [
          { k: "nombre", l: "Nombre del producto", t: "text", req: true, full: true },
          { k: "categoria", l: "Categoría", t: "select", opts: [["Juguetes", "Juguetes"], ["Correas y collares", "Correas y collares"], ["Camas", "Camas"], ["Comederos", "Comederos"], ["Higiene", "Higiene"], ["Cuidado", "Cuidado"], ["Otros", "Otros"]], req: true },
          { k: "especie", l: "Para", t: "select", opts: [["Perro", "Perro"], ["Gato", "Gato"], ["Perro y gato", "Perro y gato"]], req: true },
          { k: "precio", l: "Precio (B/.)", t: "text", req: true, v: function (v) { var n = Number(v); return isNaN(n) || n <= 0 ? "Ingresa un precio mayor que cero." : ""; } },
          { k: "precioPromo", l: "Precio promocional (B/.)", t: "text", hint: "Opcional. Debe ser menor que el precio regular.", v: function (v, d) { if (v === "") return ""; var n = Number(v); if (isNaN(n) || n <= 0) return "Ingresa un precio válido."; return n >= Number(d.precio) ? "Debe ser menor que el precio regular." : ""; } },
          { k: "stock", l: "Existencias", t: "text", req: true, v: function (v) { return /^\d+$/.test(v) ? "" : "Ingresa un número entero igual o mayor que cero."; } },
          { k: "descripcion", l: "Descripción", t: "textarea", req: true, full: true },
          imgs("Fotografía del producto."), estado,
          { k: "destacado", l: "Destacar en la página principal", t: "check", full: true }
        ]
      },
      pedidos: {
        label: "Pedidos y carrito", single: "pedido", col: "pedidos", title: "codigo", icon: "cart", thumb: true, noCreate: true, statusKey: "estado", pendingBadge: "nuevo", titleLabel: "Pedido",
        statusOpts: [["nuevo", "Nuevo"], ["confirmado", "Confirmado"], ["entregado", "Entregado"], ["cancelado", "Cancelado"]],
        cols: [["cliente", "Cliente"], ["total", "Total", "dinero"], ["creado", "Fecha", "fechaHora"]],
        fields: [
          { k: "codigo", l: "Pedido", t: "text", ro: true }, { k: "cliente", l: "Cliente", t: "text", ro: true },
          { k: "correo", l: "Correo", t: "text", ro: true }, { k: "telefono", l: "Teléfono", t: "text", ro: true },
          { k: "estado", l: "Estado del pedido", t: "select", opts: [["nuevo", "Nuevo"], ["confirmado", "Confirmado"], ["entregado", "Entregado"], ["cancelado", "Cancelado"]], req: true }
        ]
      }
    }
  };
})();

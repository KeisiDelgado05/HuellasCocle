/* HuellasCoclé - Resumen del panel: indicadores y bloques calculados con los registros almacenados */
(function () {
  var HC = window.HC, UI = HC.UI, esc = UI.esc, S = HC.Store, A = function () { return HC.ADMIN; };
  // Objeto que agrupa el resumen del panel
  var D = (HC.Dash = {});

  D.ago = function (iso) {
    var m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    // Muestra hace cuánto ocurrió algo
    if (m < 1) return "ahora"; if (m < 60) return "hace " + m + " min";
    var h = Math.round(m / 60); if (h < 24) return "hace " + h + " h";
    var d = Math.round(h / 24); return "hace " + d + (d === 1 ? " día" : " días");
  };
  D.pill = function (estado) { var a = A(); return '<span class="pill pill--' + (a.ESTADO_CLS[estado] || "") + '">' + esc(a.ESTADO_LBL[estado] || estado) + "</span>"; };
  D.thumb = function (img) { return '<span class="thumb">' + (img ? '<img src="' + esc(UI.img(img)) + '" alt="">' : '<svg aria-hidden="true"><use href="#i-paw"/></svg>') + "</span>"; };

  // Calcula las cifras con los datos guardados
  /* Cifras reales a partir de LocalStorage */
  D.stats = function () {
    var ad = S.all("adopciones"), rep = S.all("reportes"), sol = S.all("solicitudes"), jor = S.all("jornadas"), pro = S.all("productos"), msg = S.mensajes(), ped = S.all("pedidos");
    // Se queda solo con los registros publicados
    var pub = function (l) { return l.filter(function (r) { return r.estado === "publicado"; }); };
    var disp = pub(pro).filter(function (p) { return HC.stock(p) > 0; });
    return {
      ad: ad, rep: rep, sol: sol, jor: jor, pro: pro, msg: msg, ped: ped,
      adPub: pub(ad).length, perdidas: pub(rep).filter(function (r) { return r.tipo === "perdida"; }).length, encontradas: pub(rep).filter(function (r) { return r.tipo === "encontrada"; }).length,
      perdidasTot: rep.filter(function (r) { return r.tipo === "perdida"; }).length, encontradasTot: rep.filter(function (r) { return r.tipo === "encontrada"; }).length,
      solPend: sol.filter(function (s) { return s.estado === "pendiente"; }).length,
      jorPub: pub(jor).length, jorProx: pub(jor).filter(function (j) { return j.fecha >= HC.today() && j.estadoActividad !== "Cancelada"; }).length,
      proDisp: disp.length, proBajo: pub(pro).filter(function (p) { return HC.stock(p) > 0 && HC.stock(p) <= HC.LOW_STOCK; }), proAgot: pub(pro).filter(function (p) { return HC.stock(p) === 0; }).length,
      noticiasPub: pub(S.all("publicaciones")).filter(function (n) { return n.tipo === "noticia"; }).length, promosAct: pub(S.all("publicaciones")).filter(function (n) { return n.tipo === "promocion" && (!n.vigencia || n.vigencia >= HC.today()); }).length,
      msgPend: msg.filter(function (m) { return !m.leido; }).length, pedNuevos: ped.filter(function (p) { return p.estado === "nuevo"; }).length
    };
  };

  function card(title, link, body, cls) {
    return '<section class="card ' + (cls || "") + '"><div class="card-h"><h3>' + title + "</h3>" + (link || "") + "</div>" + body + "</section>";
  }
  var go = function (k, txt) { return '<button type="button" data-goto="' + k + '">' + txt + "</button>"; };
  var ICON = { crear: "plus", editar: "edit", eliminar: "trash", solicitud: "clipboard", pedido: "cart", mensaje: "mail" };

  // Construye la pantalla de resumen
  D.render = function () {
    var st = D.stats(), html = "";
    var act = S.actividad().slice(0, 5);
    // Ordena para mostrar lo más reciente
    var ult = st.ad.slice().sort(function (a, b) { return String(b.creado).localeCompare(String(a.creado)); }).slice(0, 4);
    var rps = st.rep.slice().sort(function (a, b) { return String(b.creado).localeCompare(String(a.creado)); }).slice(0, 3);
    var pd = st.ped.slice().sort(function (a, b) { return String(b.creado).localeCompare(String(a.creado)); }).slice(0, 3);
    var ms = st.msg.slice().sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)); }).slice(0, 3);
    var ventas = st.ped.filter(function (p) { return p.estado !== "cancelado"; }).reduce(function (t, p) { return t + (Number(p.total) || 0); }, 0);
    var pub = S.all("publicaciones").filter(function (n) { return n.estado === "publicado"; }).length;
    // Plantilla de cada fila de las listas
    var fmtItem = function (title, meta, end, goto, thumb) {
      return '<button type="button" class="adm-editorial-item" data-goto="' + goto + '">' + (thumb || '') + '<span class="adm-editorial-copy"><b>' + esc(title) + '</b><small>' + esc(meta || '') + '</small></span></button>';
    };
    var metric = function (label, value, note, key, index) {
      return '<button type="button" class="adm-metric" data-goto="' + key + '"><span class="adm-metric-index">0' + index + '</span><span class="adm-metric-label">' + label + '</span><strong>' + value + '</strong><small>' + note + '</small></button>';
    };

    var heroPhoto = "";
    try { heroPhoto = localStorage.getItem("hc_hero_photo") || ""; } catch (e) {}
    html += '<section class="adm-hero3d"><div class="adm-hero-copy"><h2>El cuidado también<br><em>se organiza.</em></h2><p class="adm-hero-desc">Desde aquí se mueve la comunidad HuellasCoclé: adopciones, bienestar, encuentros y pequeños gestos que cambian vidas.</p><label class="adm-photo-control" for="adminHeroPhoto">Cambiar fotografía de portada<input id="adminHeroPhoto" type="file" accept="image/png,image/jpeg,image/webp"></label><small class="adm-photo-help">La imagen elegida también se mostrará en la portada pública.</small></div><div class="adm-hero-art" aria-label="Fotografía principal de HuellasCoclé"><div class="adm-orbit adm-orbit--one"></div><div class="adm-orbit adm-orbit--two"></div><img class="adm-hero-dog" id="adminHeroPreview" src="' + (heroPhoto || '../img/dog-hero.png') + '" alt="Fotografía principal de HuellasCoclé"></div></section>';

    // Tarjetas con los indicadores principales
    html += '<section class="adm-metrics" aria-label="Indicadores principales">' +
      metric('En adopción', st.adPub, st.ad.length + ' registrados', 'adopciones', 1) +
      metric('Solicitudes', st.sol.length, st.solPend + ' por revisar', 'solicitudes', 2) +
      metric('Reportes activos', st.perdidas + st.encontradas, st.perdidas + ' perdidas · ' + st.encontradas + ' encontradas', 'perdidas', 3) +
      metric('Productos', st.proDisp, st.proBajo.length + ' con stock bajo', 'productos', 4) +
      metric('Pedidos', st.ped.length, st.pedNuevos + ' nuevos', 'pedidos', 5) + '</section>';

    html += '<section class="adm-editorial-section"><div class="adm-section-heading"><div><span class="adm-eyebrow">GESTIÓN DE LA COMUNIDAD</span><h2>Todo en su lugar<span>.</span></h2></div><p>Accesos directos a las áreas que mantienen activa la plataforma.</p></div><div class="adm-quick-links">' +
      '<button type="button" data-goto="adopciones"><small>01</small><span><b>Adopciones</b><em>' + st.adPub + ' animales publicados</em></span></button>' +
      '<button type="button" data-goto="perdidas"><small>02</small><span><b>Reencuentros</b><em>' + (st.perdidas + st.encontradas) + ' reportes activos</em></span></button>' +
      '<button type="button" data-goto="jornadas"><small>03</small><span><b>Bienestar</b><em>' + st.jorProx + ' próximas jornadas</em></span></button>' +
      '<button type="button" data-goto="productos"><small>04</small><span><b>Tienda</b><em>' + st.proDisp + ' productos disponibles</em></span></button>' +
      '<button type="button" data-goto="publicaciones"><small>05</small><span><b>Historias</b><em>' + pub + ' publicaciones visibles</em></span></button>' +
      '</div></section>';

    html += '<section class="adm-focus-grid"><article class="adm-focus adm-focus--activity"><div class="adm-focus-head"><div><span class="adm-eyebrow">EN TIEMPO REAL</span><h2>Lo que está pasando</h2></div><button type="button" data-goto="__actividad">Toda la actividad</button></div>';
    // Línea de tiempo de la actividad reciente
    html += act.length ? '<div class="adm-timeline">' + act.map(function (a, i) { return '<div class="adm-timeline-row"><span class="adm-timeline-dot">0' + (i + 1) + '</span><span class="adm-timeline-type">' + esc(a.modulo) + '</span><b>' + esc(a.texto) + '</b><time>' + D.ago(a.fecha) + '</time></div>'; }).join('') + '</div>' : '<p class="empty-note">Todavía no hay movimientos registrados.</p>';
    html += '</article><article class="adm-focus adm-focus--animals"><div class="adm-focus-head"><div><span class="adm-eyebrow">NUEVAS HISTORIAS</span><h2>Últimas huellas</h2></div><button type="button" data-goto="adopciones">Ver animales</button></div>';
    html += ult.length ? '<div class="adm-animal-list">' + ult.map(function (a, i) { return '<button type="button" class="adm-animal-row" data-goto="adopciones">' + D.thumb(a.imagenes && a.imagenes[0]) + '<span><b>' + esc(a.nombre) + '</b><small>' + esc([a.edad, a.especie].filter(Boolean).join(' · ')) + '</small></span><i>' + (a.estado === 'publicado' ? 'Publicado' : esc(a.estado || 'En revisión')) + '</i></button>'; }).join('') + '</div>' : '<p class="empty-note">Aún no hay animales registrados.</p>';
    html += '</article></section>';

    html += '<section class="adm-lower-editorial"><div class="adm-lower-col"><span class="adm-eyebrow">REPORTES RECIENTES</span><h3>Buscando un reencuentro</h3>' + (rps.length ? rps.map(function (r) { return fmtItem(r.nombre, (r.tipo === 'perdida' ? 'Perdida' : 'Encontrada') + ' · ' + (r.lugar || 'Ubicación no indicada'), UI.fechaCorta(r.fechaSuceso), 'perdidas', D.thumb(r.imagenes && r.imagenes[0])); }).join('') : '<p class="empty-note">Sin reportes recientes.</p>') + '</div>';
    html += '<div class="adm-lower-col"><span class="adm-eyebrow">TIENDA / PEDIDOS</span><h3>Movimiento comercial</h3><div class="adm-sales-total"><b>' + HC.money(ventas) + '</b><small>ventas registradas · ' + st.ped.length + ' pedidos</small></div>' + (pd.length ? pd.map(function (p) { return fmtItem(p.codigo, p.cliente, HC.money(p.total), 'pedidos'); }).join('') : '<p class="empty-note">Todavía no hay pedidos.</p>') + '</div>';
    // Columna inferior con información adicional
    html += '<div class="adm-lower-col"><span class="adm-eyebrow">MENSAJES</span><h3>Voces de la comunidad</h3>' + (ms.length ? ms.map(function (m) { return fmtItem(m.asunto, m.nombre, m.leido ? 'Leído' : 'Nuevo', 'mensajes'); }).join('') : '<p class="empty-note">No hay mensajes nuevos.</p>') + '</div></section>';

    return html;
  };
})();

/* HuellasCoclé - Panel administrativo: navegación, tablas, formularios, mensajes y configuración */
HC.ready(function () {
  // Sin una sesión iniciada no se puede usar el panel
  if (!HC.Auth.guard()) return;
  var ME = HC.Auth.user(), CAN = HC.Auth.can, ES_ADMIN = HC.Auth.isAdmin();
  (function () {
    var b = document.getElementById("userBtn"); if (!b || ES_ADMIN) return;
    b.setAttribute("aria-label", "Menú de " + ME.nombre);
    b.querySelector(".avatar").textContent = ME.nombre.charAt(0).toUpperCase();
    b.querySelector("b").textContent = ME.nombre; b.querySelector("small").textContent = "Colaborador · acceso limitado";
  })();
  function aviso(txt) { UI.toast(txt || "Tu acceso no permite hacer este cambio. Pídeselo al administrador.", "error"); }
  var S = HC.Store, UI = HC.UI, esc = UI.esc, A = HC.ADMIN, E = A.ENTITIES, D = HC.Dash;
  // Atajo para buscar elementos por su id
  var $ = function (id) { return document.getElementById(id); };
  var view = $("view"), bar = $("pageBar"), side = $("side"), PAGE = 8;

  /* ---------- Utilidades ---------- */
  function itemsOf(key) {
    var e = E[key];
    return S.all(e.col).filter(function (r) { if (e.preset && e.preset.tipo) return r.tipo === e.preset.tipo; return e.filter ? e.filter(r) : true; });
  }
  function pendingOf(key) {
    var e = E[key], l = itemsOf(key);
    if (e.pendingBadge === "stock") return l.filter(function (p) { return p.estado === "publicado" && HC.stock(p) <= HC.LOW_STOCK; }).length;
    return l.filter(function (r) { return r.estado === e.pendingBadge; }).length;
  }
  function statusOf(e, r) { return r[e.statusKey || "estado"]; }
  // Da formato a cada dato antes de ponerlo en las tablas
  function fmt(kind, v, r) {
    if (kind === "fecha") return UI.fechaCorta(v);
    if (kind === "fechaHora") return v ? new Date(v).toLocaleString("es-PA", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).replace(/\./g, "") : "";
    if (kind === "dinero") return HC.money(v || 0);
    if (kind === "tipoPub") return HC.Render.TIPO_PUB[v] || v;
    if (kind === "stock") { var s = HC.stock(r); return '<span class="' + (s === 0 ? "stock-out" : s <= HC.LOW_STOCK ? "stock-low" : "") + '">' + s + "</span>"; }
    return esc(v || "—");
  }
  function thumbOf(key, r) {
    var img = r.imagenes && r.imagenes[0];
    if (!img && key === "solicitudes") { var a = S.get("adopciones", r.animalId); img = a && a.imagenes && a.imagenes[0]; }
    if (!img && key === "pedidos" && r.items && r.items[0]) { var p = S.get("productos", r.items[0].id); img = p && p.imagenes && p.imagenes[0]; }
    return D.thumb(img);
  }
  function confirmBox(titulo, texto, onOk) {
    var box = UI.openModal('<div class="adm-form"><h2>' + esc(titulo) + "</h2><p>" + esc(texto) + '</p><div class="actions"><button type="button" class="abtn" id="cNo">Cancelar</button><button type="button" class="abtn abtn--danger" id="cYes">Confirmar</button></div></div>', { small: true, label: "Confirmación" });
    box.querySelector("#cNo").addEventListener("click", UI.closeModal);
    box.querySelector("#cYes").addEventListener("click", function () { UI.closeModal(); onOk(); });
  }

  /* ---------- Barra lateral ---------- */
  function buildNav(active) {
    var groups = [
      { title: "General", keys: ["resumen"] },
      { title: "Animales y comunidad", keys: ["adopciones", "solicitudes", "perdidas", "encontradas"] },
      { title: "Bienestar", keys: ["jornadas", "organizaciones", "servicios"] },
      { title: "Contenido", keys: ["publicaciones"] },
      { title: "Tienda", keys: ["productos", "pedidos"] },
      { title: "Comunicación", keys: ["mensajes"] },
      { title: "Sistema", keys: ["ajustes"] }
    ];
    var h = "";
    groups.forEach(function (group) {
      var hasActive = group.keys.indexOf(active) !== -1;
      h += '<details class="adm-nav-group"' + (hasActive || group.title === "General" ? " open" : "") + '><summary>' + group.title + '</summary><div class="adm-nav-group__items">';
      group.keys.forEach(function (key) {
        var n = A.NAV.find(function (item) { return item[0] === key; }) || [key, key, "grid"];
        var label = n[1], icon = n[2], badge = 0;
        if (E[key]) { label = E[key].label; icon = E[key].icon; badge = pendingOf(key); }
        if (key === "mensajes") badge = S.mensajes().filter(function (m) { return !m.leido; }).length;
        h += '<button type="button" data-v="' + key + '"' + (active === key ? ' aria-current="page"' : "") + ">" +
          (icon === "paw" ? '<svg class="icon icon--fill" aria-hidden="true"><use href="#i-paw"/></svg>' : UI.icon(icon)) +
          "<span>" + esc(label) + "</span>" + (badge ? '<span class="badge" title="Pendientes">' + badge + "</span>" : "") + "</button>";
      });
      h += "</div></details>";
    });
    // Dibuja el menú lateral
    $("admNav").innerHTML = h;
  }
  $("admNav").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) { location.hash = b.getAttribute("data-v"); side.classList.remove("is-open"); } });
  $("menuBtn").addEventListener("click", function () { side.classList.toggle("is-open"); });
  $("logout").addEventListener("click", function () { HC.Auth.logout(); location.replace("login.html"); });
  window.addEventListener("hashchange", route);

  /* ---------- Encabezado: notificaciones, perfil y buscador ---------- */
  function closePops() { document.querySelectorAll(".pop.is-open").forEach(function (p) { p.classList.remove("is-open"); }); }
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".pop-wrap") && !e.target.closest(".adm-search")) closePops();
    var g = e.target.closest("[data-goto]");
    if (g) { var k = g.getAttribute("data-goto"); closePops(); if (k === "__actividad") actividadModal(); else location.hash = k; }
  });
  function notifications() {
    var st = D.stats(), rows = [];
    if (st.msgPend) rows.push(["mensajes", "mail", st.msgPend + (st.msgPend === 1 ? " mensaje sin leer" : " mensajes sin leer"), "Mensajes de contacto"]);
    if (st.solPend) rows.push(["solicitudes", "clipboard", st.solPend + (st.solPend === 1 ? " solicitud de adopción pendiente" : " solicitudes de adopción pendientes"), "Requieren revisión"]);
    if (st.pedNuevos) rows.push(["pedidos", "cart", st.pedNuevos + (st.pedNuevos === 1 ? " pedido nuevo" : " pedidos nuevos"), "Por confirmar"]);
    if (st.proBajo.length || st.proAgot) rows.push(["productos", "box", st.proBajo.length + " con existencias bajas, " + st.proAgot + " agotados", "Catálogo"]);
    var bor = ["adopciones", "perdidas", "encontradas", "publicaciones", "jornadas"].reduce(function (n, k) { return n + pendingOf(k); }, 0);
    if (bor) rows.push(["publicaciones", "edit", bor + (bor === 1 ? " registro en borrador" : " registros en borrador"), "Pendientes de publicar"]);
    $("bellDot").hidden = !rows.length;
    $("bellPop").innerHTML = "<h4>Notificaciones</h4>" + (rows.length ? rows.map(function (r) { return '<button type="button" class="pop-item" data-goto="' + r[0] + '"><span class="ic-tile">' + UI.icon(r[1]) + "</span><span>" + esc(r[2]) + "<small>" + r[3] + "</small></span></button>"; }).join("") : '<p class="empty-note">No hay pendientes por atender.</p>');
  }
  $("bellBtn").addEventListener("click", function () { var p = $("bellPop"), o = p.classList.contains("is-open"); closePops(); notifications(); if (!o) p.classList.add("is-open"); });
  // Abre y cierra el menú de la cuenta
  $("userBtn").addEventListener("click", function () { var p = $("userPop"), o = p.classList.contains("is-open"); closePops(); if (!o) p.classList.add("is-open"); });

  var gs = $("gSearch");
  gs.addEventListener("input", function () {
    var q = UI.norm(gs.value.trim()), pop = $("searchPop");
    if (q.length < 2) { pop.classList.remove("is-open"); return; }
    var out = [];
    Object.keys(E).forEach(function (k) {
      itemsOf(k).forEach(function (r) {
        var hay = UI.norm([r[E[k].title], r.descripcion, r.categoria, r.nombre, r.cliente, r.lugar].join(" "));
        if (hay.indexOf(q) !== -1 && out.length < 9) out.push({ k: k, r: r });
      });
    });
    pop.innerHTML = out.length ? "<h4>Resultados</h4>" + out.map(function (o) { return '<button type="button" class="pop-item" data-open-admin="' + o.k + ":" + o.r.id + '">' + thumbOf(o.k, o.r) + "<span>" + esc(o.r[E[o.k].title]) + "<small>" + esc(E[o.k].label) + "</small></span></button>"; }).join("") : '<p class="empty-note">Sin resultados para “' + esc(gs.value.trim()) + "”.</p>";
    pop.classList.add("is-open");
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-open-admin]"); if (!b) return;
    var p = b.getAttribute("data-open-admin").split(":"); closePops(); gs.value = "";
    location.hash = p[0]; setTimeout(function () { openView(p[0], S.get(E[p[0]].col, p[1])); }, 80);
  });

  function actividadModal() {
    var l = S.actividad().slice(0, 40);
    UI.openModal('<div class="adm-form"><h2>Actividad reciente</h2><div class="list">' + l.map(function (a) {
      return '<div class="li"><span class="ic-tile ic-tile--' + a.tipo + '">' + UI.icon({ crear: "plus", editar: "edit", eliminar: "trash", solicitud: "clipboard", pedido: "cart", mensaje: "mail" }[a.tipo] || "edit") + '</span><div class="li__body"><b style="white-space:normal">' + esc(a.texto) + "</b><span>" + esc(a.modulo) + '</span></div><div class="li__end">' + D.ago(a.fecha) + "</div></div>";
    }).join("") + "</div></div>", { label: "Actividad reciente" });
  }

  /* ---------- Enrutador ---------- */
  var state = {};
  function route() {
    var v = (location.hash || "#resumen").slice(1);
    buildNav(v); notifications(); bar.hidden = true; bar.innerHTML = ""; view.onclick = null;
    // Cambia el título según la vista y la persona
    var sub = $("viewSub"), t = $("viewTitle");
    if (E[v]) { t.textContent = E[v].label; sub.textContent = ""; return entityView(v); }
    if (v === "mensajes") { t.textContent = "Mensajes"; sub.textContent = "Consultas recibidas desde el formulario de contacto."; return mensajesView(); }
    if (v === "ajustes") { t.textContent = "Configuración"; sub.textContent = "Apariencia, datos del sitio, acceso y respaldo de la información."; return ajustesView(); }
    t.textContent = ES_ADMIN ? "¡Bienvenida a KeisiAdmin!" : "¡Bienvenido, " + ME.nombre + "!";
    sub.textContent = new Date().toLocaleDateString("es-PA", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(/^./, function (c) { return c.toUpperCase(); }) + ". Este es el pulso de HuellasCoclé hoy.";
    view.innerHTML = D.render();
    var heroInput = $("adminHeroPhoto");
    if (heroInput && !CAN("portada")) { var lb = heroInput.closest("label"), hp = view.querySelector(".adm-photo-help"); if (lb) lb.remove(); if (hp) hp.textContent = "El cambio de la fotografía de portada lo realiza el administrador."; heroInput = null; }
    if (heroInput) heroInput.addEventListener("change", function () {
      var file = heroInput.files && heroInput.files[0];
      if (!file) return;
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { alert("Selecciona una imagen PNG, JPG o WEBP."); return; }
      if (file.size > 2500000) { alert("La imagen debe pesar menos de 2.5 MB para guardarse en este navegador."); return; }
      var reader = new FileReader();
      reader.onload = function () {
        try {
          localStorage.setItem("hc_hero_photo", reader.result);
          var preview = $("adminHeroPreview"); if (preview) preview.src = reader.result;
          UI.toast("Fotografía de portada actualizada.");
        } catch (e) { alert("No se pudo guardar la imagen. Prueba con un archivo más pequeño."); }
      };
      reader.readAsDataURL(file);
    });
  }

  function toggleLabel(r) {
    var promo = r.tipo === "promocion";
    return r.estado === "publicado" ? (promo ? "Desactivar promoción" : "Despublicar") : (promo ? "Activar promoción" : "Publicar");
  }

  /* ---------- Tabla de módulo ---------- */
  function entityView(key) {
    var e = E[key]; state[key] = state[key] || { q: "", st: "", f2: "", page: 1 };
    var s = state[key], stOpts = e.statusOpts || [["publicado", "Publicado"], ["borrador", "Borrador"], ["inactivo", "Inactivo"]];
    bar.hidden = false;
    bar.style.justifyContent = "flex-end"; var puedeCrear = !e.noCreate && CAN("crear", key), soloLeer = !CAN("editar", key);
    bar.hidden = !(puedeCrear || soloLeer); bar.innerHTML = (soloLeer ? '<p class="muted" style="margin:0;font-size:.85rem">Solo lectura: con tu acceso puedes consultar este módulo, pero no modificarlo.</p>' : "") + (!puedeCrear ? "" : '<button type="button" class="abtn abtn--primary" id="newBtn">' + UI.icon("plus") + "Nuevo: " + esc(e.single) + "</button>");
    if (puedeCrear) $("newBtn").addEventListener("click", function () { openForm(key); });
    var f2opts = "";
    // Prepara los filtros de la tabla actual
    if (e.filter2) { var seen = {}; itemsOf(key).forEach(function (r) { if (r[e.filter2.k]) seen[r[e.filter2.k]] = 1; }); f2opts = '<option value="">' + e.filter2.l + ": todas</option>" + Object.keys(seen).sort().map(function (v) { return '<option value="' + esc(v) + '"' + (s.f2 === v ? " selected" : "") + ">" + esc(e.filter2.fmt ? fmt(e.filter2.fmt, v) : v) + "</option>"; }).join(""); }
    view.innerHTML = '<div class="tbl-tools"><div class="field-s"><svg class="icon" aria-hidden="true"><use href="#i-search"/></svg><label class="visually-hidden" for="tq">Buscar</label><input id="tq" type="search" placeholder="Buscar en este módulo" value="' + esc(s.q) + '"></div>' +
      '<label class="visually-hidden" for="ts">Estado</label><select id="ts"><option value="">Todos los estados</option>' + stOpts.map(function (o) { return '<option value="' + o[0] + '"' + (s.st === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>" +
      (e.filter2 ? '<label class="visually-hidden" for="tf">' + e.filter2.l + '</label><select id="tf">' + f2opts + "</select>" : "") + '<span class="count" id="tcount"></span></div><div class="tbl-card" id="tbl"></div>';
    var draw = function () {
      var q = UI.norm(s.q);
      var rows = itemsOf(key).filter(function (r) {
        return (!s.st || statusOf(e, r) === s.st) && (!s.f2 || r[e.filter2.k] === s.f2) &&
          (!q || UI.norm(JSON.stringify([r[e.title], r.descripcion, r.lugar, r.especie, r.categoria, r.cliente, r.nombre, r.codigo, r.mensaje])).indexOf(q) !== -1);
      }).sort(function (a, b) { return String(b.creado || "").localeCompare(String(a.creado || "")); });
      var pages = Math.max(1, Math.ceil(rows.length / PAGE)); if (s.page > pages) s.page = pages;
      var slice = rows.slice((s.page - 1) * PAGE, s.page * PAGE);
      $("tcount").textContent = rows.length + (rows.length === 1 ? " registro" : " registros");
      if (!rows.length) { $("tbl").innerHTML = '<div class="empty" style="border:0;margin:1rem"><h3>No hay registros</h3><p>' + (e.noCreate ? "Aparecerán aquí cuando se reciban desde el sitio público." : "Crea el primero con el botón “Nuevo”.") + "</p></div>"; return; }
      var h = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + esc(e.titleLabel || "Nombre") + "</th>" + e.cols.map(function (c) { return "<th>" + c[1] + "</th>"; }).join("") + '<th>Estado</th><th><span class="visually-hidden">Acciones</span></th></tr></thead><tbody>';
      slice.forEach(function (r) {
        var sub = key === "productos" ? r.especie : key === "publicaciones" ? "" : "";
        h += '<tr><td><div class="nm">' + (e.thumb ? thumbOf(key, r) : "") + "<div><b>" + esc(r[e.title]) + "</b>" + (sub ? "<span>" + esc(sub) + "</span>" : "") + "</div></div></td>" +
          e.cols.map(function (c) { return "<td>" + fmt(c[2], r[c[0]], r) + "</td>"; }).join("") +
          "<td>" + D.pill(statusOf(e, r)) + '</td><td><div class="row-actions">' +
          '<button type="button" class="ib" data-a="view" data-id="' + r.id + '" title="Consultar" aria-label="Consultar">' + UI.icon("eye") + "</button>" +
          (CAN("editar", key) ? '<button type="button" class="ib" data-a="edit" data-id="' + r.id + '" title="Editar" aria-label="Editar">' + UI.icon("edit") + "</button>" : "") +
          (e.statusKey || !CAN("editar", key) ? "" : '<button type="button" class="ib" data-a="toggle" data-id="' + r.id + '" title="' + toggleLabel(r) + '" aria-label="' + toggleLabel(r) + '">' + UI.icon(r.estado === "publicado" ? "download" : "upload") + "</button>") +
          (CAN("eliminar") ? '<button type="button" class="ib del" data-a="del" data-id="' + r.id + '" title="Eliminar" aria-label="Eliminar">' + UI.icon("trash") + "</button>" : "") + "</div></td></tr>";
      });
      h += "</tbody></table></div>";
      if (pages > 1) {
        h += '<div class="pager"><span>Mostrando ' + ((s.page - 1) * PAGE + 1) + " a " + Math.min(s.page * PAGE, rows.length) + " de " + rows.length + "</span><div>" +
          '<button type="button" data-p="' + (s.page - 1) + '"' + (s.page === 1 ? " disabled" : "") + ">Anterior</button>" +
          Array.apply(null, Array(pages)).map(function (_, i) { return '<button type="button" data-p="' + (i + 1) + '"' + (i + 1 === s.page ? ' aria-current="true"' : "") + ">" + (i + 1) + "</button>"; }).join("") +
          '<button type="button" data-p="' + (s.page + 1) + '"' + (s.page === pages ? " disabled" : "") + ">Siguiente</button></div></div>";
      }
      $("tbl").innerHTML = h;
    };
    draw();
    $("tq").addEventListener("input", function (ev) { s.q = ev.target.value; s.page = 1; draw(); });
    $("ts").addEventListener("change", function (ev) { s.st = ev.target.value; s.page = 1; draw(); });
    if (e.filter2) $("tf").addEventListener("change", function (ev) { s.f2 = ev.target.value; s.page = 1; draw(); });
    $("tbl").addEventListener("click", function (ev) {
      var pb = ev.target.closest("[data-p]"); if (pb && !pb.disabled) { s.page = +pb.getAttribute("data-p"); draw(); return; }
      var b = ev.target.closest("[data-a]"); if (!b) return;
      var id = b.getAttribute("data-id"), it = S.get(e.col, id), a = b.getAttribute("data-a");
      if (a === "view") openView(key, it);
      if (a === "edit") openForm(key, it);
      if (a === "toggle" && !CAN("editar", key)) return aviso();
      if (a === "toggle") {
        var pub = it.estado !== "publicado", promo = it.tipo === "promocion"; it.estado = pub ? "publicado" : (promo ? "inactivo" : "borrador");
        var verbo = promo ? (pub ? "Se activó la promoción " : "Se desactivó la promoción ") : (pub ? "Se publicó " : "Se despublicó ");
        if (S.save(e.col, it, { log: verbo + "«" + it[e.title] + "»" })) { UI.toast(promo ? (pub ? "Promoción activada" : "Promoción desactivada") : (pub ? "Publicado en el sitio" : "Despublicado: ahora es borrador")); buildNav(key); notifications(); draw(); }
      }
      if (a === "del" && !CAN("eliminar")) return aviso("Solo el administrador puede eliminar registros.");
      if (a === "del") confirmBox("¿Eliminar “" + (it[e.title] || "registro") + "”?", "Esta acción no se puede deshacer y el registro dejará de verse en el sitio.", function () { S.remove(e.col, id); UI.toast("Registro eliminado"); buildNav(key); notifications(); draw(); });
    });
  }

  /* ---------- Consultar ---------- */
  function openView(key, it) {
    if (!it) return;
    var e = E[key], imgs = it.imagenes || [], rows = "";
    e.fields.forEach(function (f) {
      if (f.t === "images" || f.t === "check") return;
      var v = it[f.k]; if (v === "" || v == null) return;
      if (f.k === "fecha" || f.k === "fechaSuceso" || f.k === "vigencia") v = UI.fecha(v);
      else if (f.k === "precio" || f.k === "precioPromo") v = HC.money(v);
      else if (f.k === "tipo" && key === "publicaciones") v = HC.Render.TIPO_PUB[v] || v;
      else if (f.k === "estado") v = A.ESTADO_LBL[v] || v;
      if (f.k === "descripcion" || f.k === "mensaje" || f.k === "info" || f.k === "contenido") return;
      rows += "<dt>" + esc(f.l) + "</dt><dd>" + esc(v) + "</dd>";
    });
    var text = ["descripcion", "mensaje", "info", "contenido", "notas"].map(function (k) { return it[k] ? UI.paragraphs(it[k]) : ""; }).join("");
    var items = "";
    if (key === "pedidos") items = '<table class="items-tbl"><thead><tr><th>Producto</th><th>Cant.</th><th>Subtotal</th></tr></thead><tbody>' + (it.items || []).map(function (i) { return "<tr><td>" + esc(i.nombre) + "</td><td>" + i.q + "</td><td>" + HC.money(i.precio * i.q) + "</td></tr>"; }).join("") + '</tbody><tfoot><tr><th colspan="2">Total</th><th>' + HC.money(it.total) + "</th></tr></tfoot></table>";
    var media = imgs.length ? '<div class="main"><img src="' + esc(UI.img(imgs[0])) + '" alt=""></div>' : '<div class="main"><svg aria-hidden="true"><use href="#i-paw"/></svg></div>';
    var box = UI.openModal('<div class="view"><div class="view__media">' + media + '</div><div class="view-body"><div style="margin-bottom:.4rem">' + D.pill(statusOf(e, it)) + "</div><h2>" + esc(it[e.title]) + '</h2><dl class="facts">' + rows + "</dl>" + text + items +
      '<div class="abtn-row" style="margin-top:1rem">' + (CAN("editar", key) ? '<button type="button" class="abtn abtn--primary" data-edit>' + UI.icon("edit") + 'Editar</button>' : "") + '<button type="button" class="abtn" data-close>Cerrar</button></div></div></div>', { label: "Consulta" });
    box.querySelector("[data-close]").addEventListener("click", UI.closeModal);
    var be = box.querySelector("[data-edit]"); if (be) be.addEventListener("click", function () { openForm(key, it); });
  }

  /* ---------- Formulario ---------- */
  // Reduce las imágenes para que ocupen menos espacio
  function resizeImage(file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement("canvas");
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        var ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(im, 0, 0, c.width, c.height);
        cb(c.toDataURL("image/jpeg", 0.78));
      };
      im.onerror = function () { UI.toast("No se pudo leer la imagen", "error"); };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function fieldHTML(f, v) {
    var id = "f_" + f.k, req = f.req ? ' <span class="req" aria-hidden="true">*</span>' : "", hint = f.hint ? '<span class="field-hint">' + esc(f.hint) + "</span>" : "";
    var cls = "field" + (f.full ? " full" : ""), ctl = "", dis = f.ro ? " disabled" : "";
    if (f.t === "textarea") ctl = '<textarea class="textarea" id="' + id + '" name="' + f.k + '" rows="' + (f.rows || 4) + '"' + dis + ">" + esc(v) + "</textarea>";
    else if (f.t === "select") ctl = '<select class="select" id="' + id + '" name="' + f.k + '"' + dis + ">" + f.opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(v) === String(o[0]) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>";
    else if (f.t === "check") return '<div class="field full" data-f="' + f.k + '"><label class="check"><input type="checkbox" name="' + f.k + '"' + (v ? " checked" : "") + "> " + esc(f.l) + "</label></div>";
    else if (f.t === "images") return '<div class="' + cls + '" data-f="' + f.k + '"><span class="label">' + esc(f.l) + '</span><div class="img-drop"><input type="file" id="fileIn" accept="image/*" multiple><div class="img-previews" id="previews"></div></div>' + hint + "</div>";
    else ctl = '<input class="input" id="' + id + '" name="' + f.k + '" type="' + (f.t === "date" ? "date" : f.t === "time" ? "time" : "text") + '" value="' + esc(v) + '"' + dis + ">";
    return '<div class="' + cls + '" data-f="' + f.k + '"><label for="' + id + '">' + esc(f.l) + req + "</label>" + ctl + hint + '<span class="field-error" id="e_' + f.k + '"></span></div>';
  }
  function openForm(key, item) {
    if (!CAN(item ? "editar" : "crear", key)) return aviso();
    var e = E[key], editing = !!item, data = item ? JSON.parse(JSON.stringify(item)) : {}, pics = (data.imagenes || []).slice();
    var h = '<form class="adm-form" novalidate><h2>' + (editing ? "Editar" : "Nuevo") + ": " + esc(e.single) + '</h2><div class="form-grid">';
    e.fields.forEach(function (f) { var v = data[f.k]; if (v == null) v = f.def === "hoy" ? HC.today() : f.def != null ? f.def : ""; h += fieldHTML(f, v); });
    h += '</div><div class="actions"><button type="button" class="abtn" data-cancel>Cancelar</button><button type="submit" class="abtn abtn--primary">' + (editing ? "Guardar cambios" : "Guardar") + "</button></div></form>";
    var box = UI.openModal(h, { label: "Formulario" }), form = box.querySelector("form");
    var vals = function () { var d = {}; e.fields.forEach(function (f) { if (f.t === "images") return; var el = form.elements[f.k]; d[f.k] = f.t === "check" ? el.checked : el.value; }); return d; };
    var conditional = function () { var d = vals(); e.fields.forEach(function (f) { if (f.showIf) form.querySelector('[data-f="' + f.k + '"]').style.display = f.showIf(d) ? "" : "none"; }); };
    // Muestra u oculta campos según lo que se elija
    form.addEventListener("input", conditional); form.addEventListener("change", conditional); conditional();
    var drawPics = function () { var p = form.querySelector("#previews"); if (!p) return; p.innerHTML = pics.map(function (s, i) { return '<figure><img src="' + esc(UI.img(s)) + '" alt="Vista previa ' + (i + 1) + '"><button type="button" data-rm="' + i + '" aria-label="Quitar imagen">' + UI.icon("close") + "</button></figure>"; }).join(""); };
    drawPics();
    var fi = form.querySelector("#fileIn");
    if (fi) fi.addEventListener("change", function () { Array.prototype.forEach.call(fi.files, function (f) { resizeImage(f, function (url) { pics.push(url); drawPics(); }); }); fi.value = ""; });
    form.addEventListener("click", function (ev) { var rm = ev.target.closest("[data-rm]"); if (rm) { pics.splice(+rm.getAttribute("data-rm"), 1); drawPics(); } if (ev.target.closest("[data-cancel]")) UI.closeModal(); });
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var d = vals(), ok = true, first = null;
      e.fields.forEach(function (f) {
        if (f.t === "images" || f.ro) return;
        var hidden = f.showIf && !f.showIf(d), err = form.querySelector("#e_" + f.k); if (!err) return;
        var msg = "";
        if (!hidden) { if (f.req && !String(d[f.k]).trim()) msg = "Este campo es obligatorio."; else if (f.v) msg = f.v(String(d[f.k]).trim(), d); }
        err.textContent = msg; form.querySelector('[data-f="' + f.k + '"]').classList.toggle("has-error", !!msg);
        if (msg) { ok = false; first = first || form.elements[f.k]; }
      });
      if (!ok) { first.focus(); UI.toast("Revisa los campos marcados", "error"); return; }
      var rec = Object.assign({}, data, d, e.preset || {}); rec.imagenes = pics;
      Object.keys(rec).forEach(function (k) { if (typeof rec[k] === "string") rec[k] = rec[k].trim(); });
      var opts = {};
      if (editing && e.statusKey && data.estado !== rec.estado) opts.log = (key === "pedidos" ? "Pedido " + rec.codigo : "Solicitud de adopción de «" + rec.animalNombre + "»") + " marcado como " + (A.ESTADO_LBL[rec.estado] || rec.estado).toLowerCase();
      var aprobada = key === "solicitudes" && editing && data.estado !== "aprobada" && rec.estado === "aprobada";
      if (!S.save(e.col, rec, opts)) { UI.toast("No se pudo guardar: el almacenamiento del navegador está lleno. Usa imágenes más pequeñas o elimina registros.", "error"); return; }
      if (aprobada) { var an = S.get("adopciones", rec.animalId); if (an && (an.estadoAdopcion || "Disponible") === "Disponible") { an.estadoAdopcion = "En proceso"; S.save("adopciones", an, { log: "«" + an.nombre + "» pasó a «En proceso» por una solicitud aprobada" }); } }
      UI.closeModal(); UI.toast(editing ? "Cambios guardados" : "Registro creado"); route();
    });
  }

  /* ---------- Mensajes ---------- */
  function mensajesView() {
    var filtro = state.msgFiltro || "";
    function draw() {
      var all = S.mensajes(), list = all.filter(function (m) { return !filtro || !m.leido; }).sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)); });
      view.innerHTML = '<div class="tbl-tools"><select id="mf" aria-label="Filtrar mensajes"><option value="">Todos los mensajes</option><option value="u"' + (filtro ? " selected" : "") + '>Solo sin leer</option></select><span class="count">' + all.filter(function (m) { return !m.leido; }).length + " sin leer de " + all.length + "</span></div>" +
        '<div class="tbl-card">' + (list.length ? list.map(function (m) {
          return '<button type="button" class="msg-row' + (m.leido ? " is-read" : "") + '" data-m="' + m.id + '"><span class="unread' + (m.leido ? " is-off" : "") + '"></span><span class="avatar avatar--soft">' + esc((m.nombre || "?").charAt(0).toUpperCase()) + '</span><span class="li__body"><b>' + esc(m.asunto) + "</b><span>" + esc(m.nombre) + ": " + esc(m.mensaje) + '</span></span><span class="li__end">' + D.ago(m.fecha) + "</span></button>";
        }).join("") : '<div class="empty" style="border:0;margin:1rem"><h3>No hay mensajes</h3><p>Los mensajes del formulario de contacto aparecerán aquí.</p></div>') + "</div>";
      $("mf").addEventListener("change", function (ev) { state.msgFiltro = ev.target.value; filtro = state.msgFiltro; draw(); });
    }
    draw();
    view.onclick = function (ev) {
      var row = ev.target.closest("[data-m]"); if (!row) return;
      var all = S.mensajes(), i = all.findIndex(function (x) { return x.id === row.getAttribute("data-m"); }); if (i < 0) return;
      var m = all[i]; if (!m.leido) { m.leido = true; S.saveMensajes(all); buildNav("mensajes"); notifications(); }
      var box = UI.openModal('<div class="adm-form"><h2>' + esc(m.asunto) + '</h2><dl class="facts" style="margin-bottom:1rem"><dt>De</dt><dd>' + esc(m.nombre) + "</dd><dt>Correo</dt><dd>" + esc(m.correo || "—") + "</dd><dt>Teléfono</dt><dd>" + esc(m.telefono || "—") + "</dd><dt>Recibido</dt><dd>" + new Date(m.fecha).toLocaleString("es-PA") + "</dd></dl>" + UI.paragraphs(m.mensaje) +
        '<div class="actions">' + (CAN("eliminar") ? '<button type="button" class="abtn abtn--danger" data-del>' + UI.icon("trash") + 'Eliminar</button>' : "") + '<button type="button" class="abtn" data-unread>Marcar sin leer</button><button type="button" class="abtn abtn--primary" data-close>Cerrar</button></div></div>', { label: "Mensaje", onClose: function () { draw(); } });
      box.querySelector("[data-close]").addEventListener("click", UI.closeModal);
      box.querySelector("[data-unread]").addEventListener("click", function () { var a2 = S.mensajes(), j = a2.findIndex(function (x) { return x.id === m.id; }); a2[j].leido = false; S.saveMensajes(a2); buildNav("mensajes"); notifications(); UI.closeModal(); });
      var bd = box.querySelector("[data-del]"); if (bd) bd.addEventListener("click", function () { if (!CAN("eliminar")) return aviso(); S.saveMensajes(S.mensajes().filter(function (x) { return x.id !== m.id; })); S.log("eliminar", "Se eliminó un mensaje de contacto", "Mensajes"); buildNav("mensajes"); notifications(); UI.closeModal(); UI.toast("Mensaje eliminado"); });
    };
  }

  /* ---------- Configuración ---------- */
  function ajustesView() {
    var c = S.config(), cred = HC.Auth.creds();
    var modo = HC.Theme.get();
    var opt = function (k, titulo, desc, sw) { return '<button type="button" class="theme-opt" role="radio" aria-checked="' + (modo === k) + '" data-mode="' + k + '"><span class="swatch ' + sw + '" aria-hidden="true"><i></i><span class="bars"><u></u><u></u><u></u></span></span><span><b>' + titulo + '</b><span class="d">' + desc + "</span></span></button>"; };
    view.innerHTML = '<section class="card" style="margin-bottom:.9rem" aria-labelledby="apTitle"><div class="card-h" style="margin-bottom:0"><h3 id="apTitle">Apariencia</h3></div><p class="muted" style="margin:.2rem 0 0;font-size:.88rem">Elige cómo se ve el panel administrativo. La preferencia se guarda en este navegador.</p><div class="theme-picker" role="radiogroup" aria-label="Apariencia del panel">' +
      opt("claro", "Modo claro", "Fondo suave y superficies blancas.", "swatch--light") + opt("oscuro", "Modo oscuro", "Superficies grafito y bordes discretos.", "swatch--dark") + opt("auto", "Automático", "Sigue la preferencia del dispositivo.", "swatch--auto") + '</div></section>' +
      '<div class="settings"><form class="card" id="cfgForm" novalidate><h3>Datos del sitio</h3><p class="muted" style="font-size:.88rem">Se muestran en el pie de página, en Contacto y en NalAI.</p><div class="form-grid adm-form" style="padding:0">' +
      '<div class="field full"><label for="c_ub">Ubicación</label><input class="input" id="c_ub" value="' + esc(c.ubicacion) + '"></div>' +
      '<div class="field"><label for="c_co">Correo de contacto</label><input class="input" id="c_co" type="email" value="' + esc(c.correo) + '"></div><div class="field"><label for="c_te">Teléfono</label><input class="input" id="c_te" value="' + esc(c.telefono) + '"></div>' +
      '</div><button class="abtn abtn--primary" type="submit">Guardar configuración</button></form>' +
      '<div style="display:grid;gap:.9rem;align-content:start"><form class="card" id="pwForm" novalidate><h3>Acceso del administrador</h3><div class="adm-form" style="padding:0"><div class="field"><label for="p_u">Usuario</label><input class="input" id="p_u" value="' + esc(cred.user) + '" autocomplete="username"></div><div class="field"><label for="p_p">Nueva contraseña</label><input class="input" id="p_p" type="password" autocomplete="new-password"><span class="field-hint">Mínimo 6 caracteres.</span></div></div><button class="abtn abtn--dark" type="submit">Actualizar acceso</button></form>' +
      '<div class="card"><h3>Datos de la plataforma</h3><p class="muted" style="font-size:.88rem">Descarga un respaldo de todos los registros o restablece los datos iniciales del sitio.</p><div class="abtn-row"><button type="button" class="abtn" id="exportBtn">' + UI.icon("download") + 'Exportar respaldo (JSON)</button><button type="button" class="abtn abtn--danger" id="resetBtn">Restablecer datos iniciales</button></div></div></div></div>';
    view.querySelectorAll("[data-mode]").forEach(function (b) {
      b.addEventListener("click", function () {
        var m = b.getAttribute("data-mode"); HC.Theme.set(m);
        view.querySelectorAll("[data-mode]").forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); });
        UI.toast("Apariencia: " + { claro: "modo claro", oscuro: "modo oscuro", auto: "automático" }[m]);
      });
    });
    // Las opciones sensibles quedan solo para el administrador
    if (!CAN("ajustes")) {
      view.querySelector(".settings").outerHTML = '<section class="card" style="margin-bottom:.9rem"><h3>Opciones reservadas al administrador</h3><p class="muted" style="font-size:.9rem;margin:.3rem 0 0">Los datos del sitio, el acceso, el respaldo, el restablecimiento de datos y las imágenes de portada y de NalAI solo las puede cambiar el administrador. Aquí puedes elegir la apariencia del panel.</p></section>';
      return;
    }
    $("cfgForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var cfg = { ubicacion: $("c_ub").value.trim(), correo: $("c_co").value.trim(), telefono: $("c_te").value.trim(), equipo: c.equipo };
      if (cfg.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cfg.correo)) { UI.toast("El correo no es válido", "error"); return; }
      S.saveConfig(cfg); UI.toast("Configuración guardada");
    });
    $("pwForm").addEventListener("submit", function (ev) {
      ev.preventDefault(); var u = $("p_u").value.trim(), p = $("p_p").value;
      if (!u || p.length < 6) { UI.toast("Indica un usuario y una contraseña de al menos 6 caracteres", "error"); return; }
      HC.Auth.setPassword(u, p); $("p_p").value = ""; UI.toast("Acceso actualizado");
    });
    $("exportBtn").addEventListener("click", function () {
      var out = {}; HC.COLECCIONES.forEach(function (k) { out[k] = S.all(k); }); out.mensajes = S.mensajes(); out.config = S.config();
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" })); a.download = "huellascocle-respaldo.json"; document.body.appendChild(a); a.click(); a.remove();
      UI.toast("Respaldo descargado");
    });
    HC.Identidad.mount(view);
    $("resetBtn").addEventListener("click", function () { confirmBox("¿Restablecer los datos iniciales?", "Se borrarán todos los registros actuales, incluidos los que hayas creado, y se cargarán de nuevo los datos iniciales del sitio.", function () { S.reset(); UI.toast("Datos iniciales restablecidos"); route(); }); });
  }

  route();
});

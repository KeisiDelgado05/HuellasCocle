/* HuellasCoclé - Catálogo: favoritos (solo productos) y carrito de compras */
(function () {
  "use strict";
  // Accesos a la interfaz y al almacén
  var HC = window.HC, UI = HC.UI, S = HC.Store;

  HC.stock = function (p) { return Math.max(0, parseInt(p.stock, 10) || 0); };
  HC.precioBase = function (p) { return parseFloat(p.precio) || 0; };
  // Calcula el precio, con promoción si la hay
  HC.precio = function (p) { var o = parseFloat(p.precioPromo) || 0, b = HC.precioBase(p); return o > 0 && o < b ? o : b; };
  HC.enOferta = function (p) { return HC.precio(p) < HC.precioBase(p); };
  HC.money = function (n) { return "B/. " + Number(n).toFixed(2); };
  HC.disponibilidad = function (p) { var s = HC.stock(p); return s === 0 ? "Agotado" : s <= HC.LOW_STOCK ? "Pocas unidades" : "Disponible"; };
  // Solo se muestran los productos publicados
  HC.productosPublicos = function () { return S.published("productos"); };

  /* ---------- Favoritos (solo productos) ---------- */
  var FKEY = "fav_prod";
  // Manejo de favoritos
  var Fav = (HC.Fav = {
    ids: function () { return S.read(FKEY, []); },
    list: function () { return Fav.ids().map(function (id) { return { c: "productos", id: id }; }); },
    has: function (col, id) { return Fav.ids().indexOf(id) !== -1; },
    toggle: function (col, id) {
      var l = Fav.ids(), i = l.indexOf(id);
      if (i >= 0) l.splice(i, 1); else l.unshift(id);
      S.write(FKEY, l); Fav.sync();
      document.dispatchEvent(new CustomEvent("hc:favchange", { detail: { id: id, on: i < 0 } }));
      return i < 0;
    },
    /* Productos favoritos que siguen publicados */
    // Lista los productos marcados como favoritos
    productos: function () {
      return Fav.ids().map(function (id) { return S.get("productos", id); }).filter(function (p) { return p && p.estado === "publicado"; });
    },
    sync: function () {
      document.querySelectorAll("[data-fav]").forEach(function (b) {
        var id = b.getAttribute("data-fav").split(":")[1], on = Fav.has("productos", id);
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.setAttribute("aria-label", on ? "Quitar de favoritos" : "Guardar en favoritos");
      });
      var n = Fav.productos().length;
      document.querySelectorAll(".fav-count").forEach(function (c) { c.textContent = n; c.hidden = n === 0; });
    },
    button: function (col, id) {
      return '<button type="button" class="fav-btn" data-fav="productos:' + id + '" aria-pressed="false" aria-label="Guardar en favoritos">' + UI.icon("heart") + "</button>";
    }
  });

  // Carrito de compras
  /* ---------- Carrito ---------- */
  var CKEY = "carrito";
  var Cart = (HC.Cart = {
    raw: function () { return S.read(CKEY, []); },
    // Descarta líneas sin existencias o no publicadas
    /* Líneas válidas: producto publicado, con existencias y cantidad ajustada al stock */
    lines: function () {
      var changed = false, out = [];
      var kept = Cart.raw().filter(function (l) {
        var p = S.get("productos", l.id);
        if (!p || p.estado !== "publicado" || HC.stock(p) === 0) { changed = true; return false; }
        var q = Math.min(Math.max(1, l.q | 0), HC.stock(p));
        if (q !== l.q) { l.q = q; changed = true; }
        out.push({ p: p, q: q, price: HC.precio(p), sub: HC.precio(p) * q });
        return true;
      });
      if (changed) S.write(CKEY, kept);
      return out;
    },
    // Cuenta las unidades del carrito
    count: function () { return Cart.lines().reduce(function (n, l) { return n + l.q; }, 0); },
    totals: function () {
      var ls = Cart.lines(), sub = ls.reduce(function (n, l) { return n + l.sub; }, 0);
      return { lineas: ls.length, unidades: ls.reduce(function (n, l) { return n + l.q; }, 0), subtotal: sub, total: sub };
    },
    add: function (id, q) {
      var p = S.get("productos", id);
      if (!p || p.estado !== "publicado") { UI.toast("Este producto ya no está disponible", "error"); return false; }
      var st = HC.stock(p); if (st === 0) { UI.toast("Producto agotado", "error"); return false; }
      var l = Cart.raw(), x = l.find(function (i) { return i.id === id; }), cur = x ? x.q : 0, nq = cur + (q || 1);
      if (nq > st) { nq = st; UI.toast("Solo hay " + st + " unidades disponibles de este producto", "error"); }
      else UI.toast("«" + p.nombre + "» agregado al carrito");
      if (x) x.q = nq; else l.push({ id: id, q: nq });
      S.write(CKEY, l); Cart.sync(); return true;
    },
    setQty: function (id, q) {
      var l = Cart.raw(), p = S.get("productos", id);
      var i = l.findIndex(function (x) { return x.id === id; }); if (i < 0) return;
      if (q <= 0) l.splice(i, 1);
      else { var st = p ? HC.stock(p) : q; if (q > st) { UI.toast("Solo hay " + st + " unidades disponibles", "error"); q = st; } l[i].q = q; }
      S.write(CKEY, l); Cart.sync();
    },
    remove: function (id) { S.write(CKEY, Cart.raw().filter(function (x) { return x.id !== id; })); Cart.sync(); },
    clear: function () { S.write(CKEY, []); Cart.sync(); },
    sync: function () {
      var n = Cart.count();
      document.querySelectorAll(".cart-count").forEach(function (c) { c.textContent = n; c.hidden = n === 0; });
      document.dispatchEvent(new CustomEvent("hc:cartchange"));
    },
    // Registra el pedido simulado y descuenta inventario
    /* Confirmación simulada: registra el pedido y descuenta existencias. No hay pagos reales. */
    checkout: function (cliente) {
      var ls = Cart.lines();
      if (!ls.length) return { error: "El carrito está vacío." };
      for (var i = 0; i < ls.length; i++) {
        var fresh = S.get("productos", ls[i].p.id);
        if (!fresh || HC.stock(fresh) < ls[i].q) return { error: "«" + ls[i].p.nombre + "» ya no tiene suficientes existencias." };
      }
      var max = S.all("pedidos").reduce(function (m, p) { var n = parseInt(String(p.codigo).replace(/\D/g, ""), 10) || 0; return Math.max(m, n); }, 0);
      var codigo = "PED-" + String(max + 1).padStart(4, "0");
      var total = ls.reduce(function (n, l) { return n + l.sub; }, 0);
      var pedido = { codigo: codigo, cliente: cliente.nombre, correo: cliente.correo, telefono: cliente.telefono, estado: "nuevo", total: total,
        items: ls.map(function (l) { return { id: l.p.id, nombre: l.p.nombre, precio: l.price, q: l.q }; }) };
      var saved = S.save("pedidos", pedido, { log: "Nuevo pedido " + codigo + " por " + HC.money(total) });
      if (!saved) return { error: "No se pudo registrar el pedido en este navegador." };
      ls.forEach(function (l) { var p = S.get("productos", l.p.id); p.stock = String(HC.stock(p) - l.q); S.save("productos", p, { silent: true }); });
      Cart.clear();
      return { pedido: saved };
    }
  });

  /* ---------- Delegación de eventos ---------- */
  document.addEventListener("click", function (e) {
    var f = e.target.closest("[data-fav]");
    if (f) {
      e.preventDefault(); e.stopPropagation();
      var on = Fav.toggle("productos", f.getAttribute("data-fav").split(":")[1]);
      UI.toast(on ? "Guardado en favoritos" : "Quitado de favoritos");
      return;
    }
    var a = e.target.closest("[data-add]");
    // Agrega al carrito al pulsar el botón
    if (a) { e.preventDefault(); e.stopPropagation(); Cart.add(a.getAttribute("data-add"), 1); }
  });
  window.addEventListener("storage", function () { Fav.sync(); Cart.sync(); });
})();

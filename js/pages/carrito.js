/* HuellasCoclé - Carrito de compras con confirmación simulada */
// Se inicia cuando la página está lista
HC.ready(function () {
  var R = HC.Render, UI = HC.UI, esc = UI.esc, root = document.getElementById("cartRoot");

  // Dibuja el contenido del carrito
  function render() {
    var ls = HC.Cart.lines(), t = HC.Cart.totals();
    // Caso de carrito vacío
    if (!ls.length) {
      root.style.display = "block";
      root.innerHTML = R.emptyBox("Tu carrito está vacío", "Agrega productos desde el catálogo o desde tus favoritos.", '<div class="btn-row" style="justify-content:center"><a class="btn btn--primary" href="productos.html">Ver productos</a><a class="btn btn--outline" href="favoritos.html">Ir a favoritos</a></div>');
      HC.Cart.sync(); return;
    }
    // Vuelve a la vista normal con productos
    root.style.display = "";
    root.innerHTML = '<div class="cart-lines">' + ls.map(function (l) {
      var p = l.p, max = HC.stock(p);
      return '<article class="cart-line" data-id="' + p.id + '">' + R.photo(p, { alt: p.nombre }) +
        '<div><h3><button type="button" class="text-btn" data-open="productos:' + p.id + '">' + esc(p.nombre) + "</button></h3><p>" + esc(p.categoria) + ", " + HC.money(l.price) + " c/u</p>" +
        '<button type="button" class="btn btn--sm btn--danger" data-remove="' + p.id + '">' + UI.icon("trash") + 'Eliminar</button></div>' +
        '<div class="qty" role="group" aria-label="Cantidad de ' + esc(p.nombre) + '"><button type="button" data-dec="' + p.id + '" aria-label="Quitar una unidad"' + (l.q <= 1 ? " disabled" : "") + ">" + UI.icon("minus") + "</button><output>" + l.q + '</output><button type="button" data-inc="' + p.id + '" aria-label="Agregar una unidad"' + (l.q >= max ? " disabled" : "") + ">" + UI.icon("plus") + "</button></div>" +
        '<div class="cart-line__sub">' + HC.money(l.sub) + "</div></article>";
    }).join("") + "</div>" +
      '<aside class="cart-summary" aria-label="Resumen de compra"><h2>Resumen de compra</h2><dl class="sum-lines">' +
      ls.map(function (l) { return "<div><dt>" + l.q + " × " + esc(l.p.nombre) + "</dt><dd>" + HC.money(l.sub) + "</dd></div>"; }).join("") + "</dl>" +
      '<div class="sum-row"><span>Unidades</span><strong>' + t.unidades + "</strong></div>" +
      '<div class="sum-row"><span>Subtotal</span><strong>' + HC.money(t.subtotal) + "</strong></div>" +
      '<div class="sum-row sum-row--total"><span>Total</span><strong>' + HC.money(t.total) + "</strong></div>" +
      '<button type="button" class="btn btn--primary" id="checkoutBtn">Finalizar compra</button>' +
      '<button type="button" class="btn btn--outline" id="emptyBtn" style="margin-top:.6rem">Vaciar carrito</button>' +
      '<p class="note">Confirmación simulada: no se realizan pagos reales.</p></aside>';
    HC.Cart.sync();
  }

  root.addEventListener("click", function (e) {
    var b;
    if ((b = e.target.closest("[data-inc]"))) { var id = b.getAttribute("data-inc"); HC.Cart.setQty(id, (HC.Cart.raw().find(function (x) { return x.id === id; }) || { q: 0 }).q + 1); render(); }
    // Botón para restar unidades
    else if ((b = e.target.closest("[data-dec]"))) { var id2 = b.getAttribute("data-dec"); HC.Cart.setQty(id2, (HC.Cart.raw().find(function (x) { return x.id === id2; }) || { q: 1 }).q - 1); render(); }
    else if ((b = e.target.closest("[data-remove]"))) { HC.Cart.remove(b.getAttribute("data-remove")); UI.toast("Producto eliminado del carrito"); render(); }
    // Botón para vaciar el carrito
    else if (e.target.closest("#emptyBtn")) { HC.Cart.clear(); render(); }
    else if (e.target.closest("#checkoutBtn")) checkout();
  });
  document.addEventListener("hc:cartchange", function () { /* contadores del encabezado */ });

  // Paso de confirmación de la compra
  function checkout() {
    var ls = HC.Cart.lines(), t = HC.Cart.totals(); if (!ls.length) return;
    // Formulario en ventana emergente
    var box = UI.openModal('<form class="checkout" id="coForm" novalidate><h2>Finalizar compra</h2><p class="muted">Revisa tu pedido y completa tus datos. Esta confirmación es simulada y no genera ningún cobro.</p><div id="coMsg" role="alert"></div>' +
      '<dl class="sum-lines">' + ls.map(function (l) { return "<div><dt>" + l.q + " × " + esc(l.p.nombre) + "</dt><dd>" + HC.money(l.sub) + "</dd></div>"; }).join("") + '</dl><div class="sum-row sum-row--total"><span>Total</span><strong>' + HC.money(t.total) + "</strong></div>" +
      '<div class="field" style="margin-top:1.25rem"><label for="c_n">Nombre completo <span class="req">*</span></label><input class="input" id="c_n" name="nombre" autocomplete="name"><span class="field-error" id="ec_nombre"></span></div>' +
      '<div class="form-grid"><div class="field"><label for="c_c">Correo electrónico <span class="req">*</span></label><input class="input" id="c_c" name="correo" type="email" autocomplete="email"><span class="field-error" id="ec_correo"></span></div>' +
      '<div class="field"><label for="c_t">Teléfono</label><input class="input" id="c_t" name="telefono" type="tel" autocomplete="tel"><span class="field-error" id="ec_telefono"></span></div></div>' +
      '<div class="btn-row"><button class="btn btn--primary" type="submit">Confirmar pedido</button><button class="btn btn--outline" type="button" data-cancel>Cancelar</button></div></form>', { small: true, label: "Finalizar compra" });
    var f = box.querySelector("form");
    // Permite cancelar
    f.querySelector("[data-cancel]").addEventListener("click", UI.closeModal);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      ["nombre", "correo", "telefono"].forEach(function (k) {
        var m = HC.Validate[k](f.elements[k].value.trim()); f.querySelector("#ec_" + k).textContent = m;
        f.elements[k].closest(".field").classList.toggle("has-error", !!m); if (m) ok = false;
      });
      if (!ok) return;
      var btn = f.querySelector('button[type="submit"]'); btn.classList.add("is-loading"); btn.textContent = "Procesando";
      setTimeout(function () { finish(f, box); }, 700);
    });
    function finish(f, box) {
      var r = HC.Cart.checkout({ nombre: f.nombre.value.trim(), correo: f.correo.value.trim(), telefono: f.telefono.value.trim() });
      var b2 = f.querySelector('button[type="submit"]'); if (b2) { b2.classList.remove("is-loading"); b2.textContent = "Confirmar pedido"; }
      if (r.error) { f.querySelector("#coMsg").innerHTML = '<p class="notice notice--error">' + esc(r.error) + "</p>"; render(); return; }
      var p = r.pedido;
      box.innerHTML = '<div class="order-ok"><h2 style="font-size:2rem">¡Pedido confirmado!</h2><div class="code">' + esc(p.codigo) + "</div>" +
        '<p class="lead" style="margin:0 auto 1rem">Gracias, ' + esc(p.cliente.split(" ")[0]) + ". Registramos tu pedido por " + HC.money(p.total) + ". Es una confirmación simulada: no se realizó ningún pago.</p>" +
        '<dl class="sum-lines" style="text-align:left">' + p.items.map(function (i) { return "<div><dt>" + i.q + " × " + esc(i.nombre) + "</dt><dd>" + HC.money(i.precio * i.q) + "</dd></div>"; }).join("") + '</dl><div class="btn-row" style="justify-content:center"><a class="btn btn--primary" href="productos.html">Seguir comprando</a><button type="button" class="btn btn--outline" data-close>Cerrar</button></div></div>';
      box.querySelector("[data-close]").addEventListener("click", UI.closeModal);
      render();
    }
  }
  // Muestra el carrito al entrar
  render(); UI.autoOpenFromQuery();
});

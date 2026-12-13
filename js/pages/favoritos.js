/* HuellasCoclé - Mis favoritos: solo productos, conectados con el catálogo */
// Se inicia cuando la página está lista
HC.ready(function () {
  // Herramientas y contenedor de la lista
  var R = HC.Render, UI = HC.UI, list = document.getElementById("favs"), bar = document.getElementById("favBar");
  // Dibuja los favoritos
  function render() {
    // Obtiene los productos guardados
    var items = HC.Fav.productos();
    // Caso sin favoritos
    if (!items.length) {
      bar.innerHTML = ""; list.style.display = "block";
      list.innerHTML = R.emptyBox("Todavía no tienes productos favoritos", "Toca el corazón en cualquier producto del catálogo para guardarlo aquí.", '<a class="btn btn--primary" href="productos.html">Ver productos</a>');
      HC.Fav.sync(); return;
    }
    list.style.display = "";
    // Cuenta los que tienen existencias
    var disp = items.filter(function (p) { return HC.stock(p) > 0; });
    bar.innerHTML = "<p class=\"results-line\" style=\"margin:0\">" + items.length + (items.length === 1 ? " producto guardado" : " productos guardados") + '</p><div class="btn-row"><button type="button" class="btn btn--primary btn--sm" id="addAll"' + (disp.length ? "" : " disabled") + '>Agregar disponibles al carrito</button><button type="button" class="btn btn--outline btn--sm" id="clearFav">Quitar todos</button></div>';
    // Muestra las tarjetas
    list.innerHTML = items.map(R.producto).join("");
    list.querySelectorAll(".reveal").forEach(function (e) { e.classList.add("is-visible"); });
    HC.Fav.sync();
    // Botones para agregar o quitar todos
    document.getElementById("addAll").addEventListener("click", function () { disp.forEach(function (p) { HC.Cart.add(p.id, 1); }); });
    document.getElementById("clearFav").addEventListener("click", function () { HC.Store.write("fav_prod", []); HC.Fav.sync(); render(); UI.toast("Favoritos vaciados"); });
  }
  // Se actualiza cuando cambia un favorito
  document.addEventListener("hc:favchange", function () { setTimeout(render, 30); });
  // Primera carga de la página
  render(); UI.autoOpenFromQuery();
});

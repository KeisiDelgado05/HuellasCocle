/* HuellasCoclé - Catálogo de productos con buscador y filtros */
// Se inicia cuando la página está lista
HC.ready(function () {
  // Herramientas compartidas
  var R = HC.Render, UI = HC.UI, F = HC.Filters;
  // Lugares donde se muestran los resultados
  var list = document.getElementById("list"), res = document.getElementById("results");
  // Dibuja el catálogo
  function render(s) {
    // Productos publicados y ordenados
    var data = HC.productosPublicos().sort(function (a, b) { return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || String(b.creado).localeCompare(String(a.creado)); });
    // Aplica categoría y búsqueda
    var out = data.filter(function (p) {
      if (s.categoria && p.categoria !== s.categoria) return false;
      if (s.especie && String(p.especie).indexOf(s.especie) === -1) return false;
      if (s.disp === "si" && HC.stock(p) === 0) return false;
      if (s.disp === "oferta" && !HC.enOferta(p)) return false;
      return F.match(p, s.q, ["nombre", "descripcion", "categoria", "especie"]);
    });
    // Indica cuántos productos hay
    res.textContent = out.length + (out.length === 1 ? " producto encontrado" : " productos encontrados");
    list.style.display = out.length ? "" : "block";
    // Muestra las tarjetas o un aviso
    list.innerHTML = out.length ? out.map(R.producto).join("") : R.emptyBox("No encontramos productos con esos filtros", "Prueba con otra categoría o palabra clave.");
    HC.Fav.sync(); UI.observeReveal(list);
  }
  // Conecta los filtros
  var s = F.init(document.getElementById("toolbar"), render);
  render(s);
  // Escucha cambios en el carrito
  document.addEventListener("hc:cartchange", function () { /* las existencias pueden cambiar tras comprar */ });
  UI.autoOpenFromQuery();
});

/* HuellasCoclé - Catálogo de productos con buscador y filtros */
HC.ready(function () {
  var R = HC.Render, UI = HC.UI, F = HC.Filters;
  var list = document.getElementById("list"), res = document.getElementById("results");
  function render(s) {
    var data = HC.productosPublicos().sort(function (a, b) { return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || String(b.creado).localeCompare(String(a.creado)); });
    var out = data.filter(function (p) {
      if (s.categoria && p.categoria !== s.categoria) return false;
      if (s.especie && String(p.especie).indexOf(s.especie) === -1) return false;
      if (s.disp === "si" && HC.stock(p) === 0) return false;
      if (s.disp === "oferta" && !HC.enOferta(p)) return false;
      return F.match(p, s.q, ["nombre", "descripcion", "categoria", "especie"]);
    });
    res.textContent = out.length + (out.length === 1 ? " producto encontrado" : " productos encontrados");
    list.style.display = out.length ? "" : "block";
    list.innerHTML = out.length ? out.map(R.producto).join("") : R.emptyBox("No encontramos productos con esos filtros", "Prueba con otra categoría o palabra clave.");
    HC.Fav.sync(); UI.observeReveal(list);
  }
  var s = F.init(document.getElementById("toolbar"), render);
  render(s);
  document.addEventListener("hc:cartchange", function () { /* las existencias pueden cambiar tras comprar */ });
  UI.autoOpenFromQuery();
});

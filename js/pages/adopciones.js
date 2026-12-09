/* HuellasCoclé - Adopciones: buscador, filtros y listado */
HC.ready(function () {
  var R = HC.Render, UI = HC.UI, F = HC.Filters;
  var list = document.getElementById("list"), res = document.getElementById("results");
  var data = HC.Store.published("adopciones").sort(function (a, b) { return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || String(b.creado).localeCompare(String(a.creado)); });
  function render(s) {
    var out = data.filter(function (a) {
      return (!s.especie || a.especie === s.especie) && (!s.sexo || a.sexo === s.sexo) && (!s.tamano || a.tamano === s.tamano) &&
        (!s.esterilizado || a.esterilizado === s.esterilizado) && (!s.estadoAdop || R.estadoAdop(a) === s.estadoAdop) && F.match(a, s.q, ["nombre", "especie", "descripcion", "info", "edad", "sexo", "tamano"]);
    });
    res.textContent = out.length + (out.length === 1 ? " animal encontrado" : " animales encontrados");
    list.style.display = out.length ? "" : "block";
    list.innerHTML = out.length ? out.map(R.adopcion).join("") : R.emptyBox("No encontramos animales con esos filtros", "Prueba quitando algún filtro o buscando con otra palabra.");
    HC.Fav.sync(); UI.observeReveal(list);
  }
  var s = F.init(document.getElementById("toolbar"), render);
  render(s); UI.autoOpenFromQuery();
});

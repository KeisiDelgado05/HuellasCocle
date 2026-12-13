/* HuellasCoclé - Adopciones: buscador, filtros y listado */
// Espera a que la página esté lista
HC.ready(function () {
  // Herramientas compartidas
  var R = HC.Render, UI = HC.UI, F = HC.Filters;
  // Lugares donde se muestran los resultados
  var list = document.getElementById("list"), res = document.getElementById("results");
  // Animales publicados, ordenados
  var data = HC.Store.published("adopciones").sort(function (a, b) { return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || String(b.creado).localeCompare(String(a.creado)); });
  // Dibuja la lista según los filtros
  function render(s) {
    // Se queda con los que cumplen las condiciones
    var out = data.filter(function (a) {
      return (!s.especie || a.especie === s.especie) && (!s.sexo || a.sexo === s.sexo) && (!s.tamano || a.tamano === s.tamano) &&
        (!s.esterilizado || a.esterilizado === s.esterilizado) && (!s.estadoAdop || R.estadoAdop(a) === s.estadoAdop) && F.match(a, s.q, ["nombre", "especie", "descripcion", "info", "edad", "sexo", "tamano"]);
    });
    // Indica cuántos animales hay
    res.textContent = out.length + (out.length === 1 ? " animal encontrado" : " animales encontrados");
    list.style.display = out.length ? "" : "block";
    // Muestra las tarjetas o un aviso si no hay
    list.innerHTML = out.length ? out.map(R.adopcion).join("") : R.emptyBox("No encontramos animales con esos filtros", "Prueba quitando algún filtro o buscando con otra palabra.");
    HC.Fav.sync(); UI.observeReveal(list);
  }
  // Conecta el buscador y los filtros
  var s = F.init(document.getElementById("toolbar"), render);
  // Primera carga y apertura desde un enlace
  render(s); UI.autoOpenFromQuery();
});

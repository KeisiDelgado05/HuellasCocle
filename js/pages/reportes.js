/* HuellasCoclé - Perdidos y encontrados */
// Se inicia cuando la página está lista
HC.ready(function () {
  // Herramientas compartidas
  var R = HC.Render, UI = HC.UI, F = HC.Filters;
  var list = document.getElementById("list"), res = document.getElementById("results");
  // Reportes publicados, del más nuevo al más viejo
  var data = HC.Store.published("reportes").sort(R.byDateDesc("fechaSuceso"));
  // Dibuja la lista según los filtros
  function render(s) {
    // Filtra los reportes
    var out = data.filter(function (r) {
      return (!s.tipo || r.tipo === s.tipo) && (!s.especie || r.especie === s.especie) && F.match(r, s.q, ["nombre", "especie", "descripcion", "lugar"]);
    });
    // Indica cuántos hay
    res.textContent = out.length + (out.length === 1 ? " reporte encontrado" : " reportes encontrados");
    list.style.display = out.length ? "" : "block";
    // Muestra las tarjetas o un aviso
    list.innerHTML = out.length ? out.map(R.reporte).join("") : R.emptyBox("No hay reportes con esos filtros", "Prueba con otra búsqueda o consulta todos los reportes.");
    HC.Fav.sync();
  }
  // Revisa si el enlace pide un tipo
  var t = new URLSearchParams(location.search).get("tipo");
  // Conecta los filtros
  var s = F.init(document.getElementById("toolbar"), render, { tipo: t === "perdida" || t === "encontrada" ? t : null });
  // Marca el botón del filtro activo
  document.querySelectorAll('[data-filter="tipo"]').forEach(function (b) { b.setAttribute("aria-pressed", String(s.tipo === b.getAttribute("data-value"))); });
  render(s); UI.autoOpenFromQuery();
});

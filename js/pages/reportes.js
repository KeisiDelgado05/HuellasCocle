/* HuellasCoclé - Perdidos y encontrados */
HC.ready(function () {
  var R = HC.Render, UI = HC.UI, F = HC.Filters;
  var list = document.getElementById("list"), res = document.getElementById("results");
  var data = HC.Store.published("reportes").sort(R.byDateDesc("fechaSuceso"));
  function render(s) {
    var out = data.filter(function (r) {
      return (!s.tipo || r.tipo === s.tipo) && (!s.especie || r.especie === s.especie) && F.match(r, s.q, ["nombre", "especie", "descripcion", "lugar"]);
    });
    res.textContent = out.length + (out.length === 1 ? " reporte encontrado" : " reportes encontrados");
    list.style.display = out.length ? "" : "block";
    list.innerHTML = out.length ? out.map(R.reporte).join("") : R.emptyBox("No hay reportes con esos filtros", "Prueba con otra búsqueda o consulta todos los reportes.");
    HC.Fav.sync();
  }
  var t = new URLSearchParams(location.search).get("tipo");
  var s = F.init(document.getElementById("toolbar"), render, { tipo: t === "perdida" || t === "encontrada" ? t : null });
  document.querySelectorAll('[data-filter="tipo"]').forEach(function (b) { b.setAttribute("aria-pressed", String(s.tipo === b.getAttribute("data-value"))); });
  render(s); UI.autoOpenFromQuery();
});

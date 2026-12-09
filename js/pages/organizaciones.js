/* HuellasCoclé - Directorio de organizaciones y servicios */
HC.ready(function () {
  var R = HC.Render, UI = HC.UI, F = HC.Filters;
  var list = document.getElementById("list"), res = document.getElementById("results");
  var data = HC.Store.published("organizaciones");
  var GRUPOS = [["Organización", "Organizaciones"], ["Fundación", "Fundaciones"], ["Veterinaria", "Veterinarias"], ["Servicio", "Servicios relacionados"]];
  function render(s) {
    var out = data.filter(function (o) { return (!s.tipo || o.tipo === s.tipo) && F.match(o, s.q, ["nombre", "descripcion", "servicios", "ubicacion", "tipo"]); });
    res.textContent = out.length + (out.length === 1 ? " registro encontrado" : " registros encontrados");
    var html = "";
    GRUPOS.forEach(function (g) {
      var items = out.filter(function (o) { return o.tipo === g[0]; });
      if (items.length) html += '<h2 class="group-title">' + g[1] + '</h2><div class="org-grid">' + items.map(R.org).join("") + "</div>";
    });
    if (!html) html = R.emptyBox("No hay registros para mostrar", "El directorio se completa desde el panel administrativo. Aún no hay veterinarias ni servicios registrados, o ninguno coincide con tu búsqueda.");
    list.innerHTML = html; HC.Fav.sync();
  }
  var v = new URLSearchParams(location.search).get("tipo") === "veterinaria" ? "Veterinaria" : null;
  var s = F.init(document.getElementById("toolbar"), render, { tipo: v });
  if (v) document.querySelectorAll('[data-filter="tipo"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-value") === v)); });
  render(s); UI.autoOpenFromQuery();
});

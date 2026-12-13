/* HuellasCoclé - Directorio de organizaciones y servicios */
// Se inicia cuando la página está lista
HC.ready(function () {
  // Herramientas compartidas
  var R = HC.Render, UI = HC.UI, F = HC.Filters;
  var list = document.getElementById("list"), res = document.getElementById("results");
  // Registros publicados
  var data = HC.Store.published("organizaciones");
  // Grupos en los que se separa el directorio
  var GRUPOS = [["Organización", "Organizaciones"], ["Fundación", "Fundaciones"], ["Veterinaria", "Veterinarias"], ["Servicio", "Servicios relacionados"]];
  function render(s) {
    // Aplica los filtros
    var out = data.filter(function (o) { return (!s.tipo || o.tipo === s.tipo) && F.match(o, s.q, ["nombre", "descripcion", "servicios", "ubicacion", "tipo"]); });
    // Indica cuántos hay
    res.textContent = out.length + (out.length === 1 ? " registro encontrado" : " registros encontrados");
    var html = "";
    // Arma cada grupo
    GRUPOS.forEach(function (g) {
      var items = out.filter(function (o) { return o.tipo === g[0]; });
      if (items.length) html += '<h2 class="group-title">' + g[1] + '</h2><div class="org-grid">' + items.map(R.org).join("") + "</div>";
    });
    // Aviso si no hay resultados
    if (!html) html = R.emptyBox("No hay registros para mostrar", "El directorio se completa desde el panel administrativo. Aún no hay veterinarias ni servicios registrados, o ninguno coincide con tu búsqueda.");
    list.innerHTML = html; HC.Fav.sync();
  }
  // Lee el tipo pedido en el enlace
  var v = new URLSearchParams(location.search).get("tipo") === "veterinaria" ? "Veterinaria" : null;
  // Conecta los filtros
  var s = F.init(document.getElementById("toolbar"), render, { tipo: v });
  if (v) document.querySelectorAll('[data-filter="tipo"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-value") === v)); });
  render(s); UI.autoOpenFromQuery();
});

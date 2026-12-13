/* HuellasCoclé - Jornadas y actividades */
// Se inicia cuando la página está lista
HC.ready(function () {
  // Herramientas y fecha de hoy
  var R = HC.Render, UI = HC.UI, F = HC.Filters, hoy = HC.today();
  var list = document.getElementById("list"), res = document.getElementById("results");
  // Actividades publicadas
  var data = HC.Store.published("jornadas");
  // Dibuja la lista según los filtros
  function render(s) {
    var out = data.filter(function (j) {
      // Determina si la actividad ya pasó
      var pasada = j.fecha < hoy || j.estadoActividad === "Finalizada" || j.estadoActividad === "Cancelada";
      // Filtro de próximas
      if (s.cuando === "proximas" && pasada) return false;
      if (s.cuando === "pasadas" && !pasada) return false;
      // Filtro por tipo y búsqueda
      return (!s.tipo || j.tipo === s.tipo) && F.match(j, s.q, ["nombre", "descripcion", "lugar", "tipo"]);
    }).sort(function (a, b) { return s.cuando === "pasadas" ? b.fecha.localeCompare(a.fecha) : a.fecha.localeCompare(b.fecha); });
    // Indica cuántas hay
    res.textContent = out.length + (out.length === 1 ? " actividad encontrada" : " actividades encontradas");
    // Muestra las actividades o un aviso
    list.innerHTML = out.length ? out.map(R.jornada).join("") : R.emptyBox("No hay actividades para mostrar", "Las jornadas las registra el administrador. Cambia el filtro o vuelve más tarde.");
  }
  // Conecta los controles de filtrado
  var s = F.init(document.getElementById("toolbar"), render, { cuando: "proximas" });
  render(s); UI.autoOpenFromQuery();
});

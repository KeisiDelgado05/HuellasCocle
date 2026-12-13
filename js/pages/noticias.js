/* HuellasCoclé - Noticias, promociones y anuncios */
// Se inicia cuando la página está lista
HC.ready(function () {
  // Herramientas compartidas
  var R = HC.Render, UI = HC.UI, F = HC.Filters;
  // Lugares donde se muestran los resultados
  var list = document.getElementById("list"), res = document.getElementById("results");
  // Publicaciones visibles
  var data = R.publicadas();
  // Dibuja la lista según los filtros
  function render(s) {
    // Filtra por tipo y búsqueda
    var out = data.filter(function (n) { return (!s.tipo || n.tipo === s.tipo) && (!s.categoria || n.categoria === s.categoria) && F.match(n, s.q, ["titulo", "descripcion", "contenido", "categoria"]); });
    // Indica cuántas hay
    res.textContent = out.length + (out.length === 1 ? " publicación encontrada" : " publicaciones encontradas");
    list.style.display = out.length ? "" : "block";
    // Muestra las publicaciones o un aviso
    list.innerHTML = out.length ? out.map(function (n, i) { return R.noticia(n, i === 0 && out.length > 2 ? "feature" : ""); }).join("") : R.emptyBox("No hay publicaciones con esos filtros", "Prueba con otra categoría o palabra clave.");
    // Actualiza favoritos y animaciones
    HC.Fav.sync(); UI.observeReveal(list);
  }
  // Conecta los filtros
  var s = F.init(document.getElementById("toolbar"), render);
  render(s); UI.autoOpenFromQuery();
});

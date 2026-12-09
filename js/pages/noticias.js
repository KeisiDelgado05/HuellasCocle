/* HuellasCoclé - Noticias, promociones y anuncios */
HC.ready(function () {
  var R = HC.Render, UI = HC.UI, F = HC.Filters;
  var list = document.getElementById("list"), res = document.getElementById("results");
  var data = R.publicadas();
  function render(s) {
    var out = data.filter(function (n) { return (!s.tipo || n.tipo === s.tipo) && (!s.categoria || n.categoria === s.categoria) && F.match(n, s.q, ["titulo", "descripcion", "contenido", "categoria"]); });
    res.textContent = out.length + (out.length === 1 ? " publicación encontrada" : " publicaciones encontradas");
    list.style.display = out.length ? "" : "block";
    list.innerHTML = out.length ? out.map(function (n, i) { return R.noticia(n, i === 0 && out.length > 2 ? "feature" : ""); }).join("") : R.emptyBox("No hay publicaciones con esos filtros", "Prueba con otra categoría o palabra clave.");
    HC.Fav.sync(); UI.observeReveal(list);
  }
  var s = F.init(document.getElementById("toolbar"), render);
  render(s); UI.autoOpenFromQuery();
});

/* Barrio 3D: una casa por animal. Altura = días desde su publicación; luces = disponible. */
HC.ready(function () {
  // Si no existe el contenedor, no hace nada
  var box = document.getElementById("luces"); if (!box) return;
  var esc = HC.UI.esc, list = HC.Store.published("adopciones");
  // Se oculta cuando no hay animales
  if (!list.length) { box.hidden = true; return; }
  var cols = Math.ceil(Math.sqrt(list.length)), rows = Math.ceil(list.length / cols), P = 120;
  // Prepara los datos de cada casa
  var data = list.map(function (a) {
    var s = (a.imagenes || [])[0] || "img/favicon.svg";
    // Calcula los días publicados
    var dias = Math.max(0, Math.round((Date.parse(HC.today()) - Date.parse(a.fecha || HC.today())) / 864e5)) || 0;
    return { a: a, dias: dias, libre: a.estadoAdopcion === "Disponible", img: s.indexOf("data:") === 0 ? s : HC.url(s), url: HC.url("pages/adopciones.html") + "?ver=adopciones:" + a.id };
  });
  box.innerHTML = '<div class="container barrio"><div><h2>Cada luz es un animal que espera un hogar</h2><p>' +
    data.filter(function (d) { return d.libre; }).length + " de " + data.length + ' están disponibles. Cada edificio es un animal: mientras más alto, más días lleva publicado. Arrastra para girar el barrio.</p><ul>' +
    // Lista con enlaces a cada animal
    data.map(function (d, i) { return '<li><a data-i="' + i + '" href="' + d.url + '"><b>' + esc(d.a.nombre) + "</b> " + esc(d.a.estadoAdopcion) + ", " + d.dias + (d.dias === 1 ? " día" : " días") + "</a></li>"; }).join("") +
    '</ul></div><div class="escena" aria-hidden="true"><div class="ciudad" style="width:' + cols * P + "px;height:" + rows * P + 'px">' +
    // Construye las casas
    data.map(function (d, i) {
      return '<a tabindex="-1" class="casa' + (d.libre ? " libre" : "") + '" data-i="' + i + '" href="' + d.url + '" style="--h:' + (60 + Math.min(d.dias, 40) * 3.5) + "px;--i:" + i + ";left:" + (i % cols * P + 22) + "px;top:" + (Math.floor(i / cols) * P + 22) + 'px"><i class="n"></i><i class="s"></i><i class="o"></i><i class="e"></i><span><img src="' + d.img + '" alt="" draggable="false"></span></a>';
    }).join("") + "</div></div></div>";

  // Partes de la escena 3D
  var escena = box.querySelector(".escena"), ciudad = box.querySelector(".ciudad"), giro = 0, x = null, movido = 0;
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Actualiza el giro del barrio
  function pintar() {
    var r = box.getBoundingClientRect(), p = quieto ? .5 : Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
    ciudad.style.setProperty("--r", (-75 + p * 70 + giro) + "deg");
  }
  addEventListener("scroll", pintar, { passive: true }); pintar();
  escena.addEventListener("pointerdown", function (e) { x = e.clientX; movido = 0; });
  addEventListener("pointermove", function (e) { if (x === null) return; giro += (e.clientX - x) * .4; movido += Math.abs(e.clientX - x); x = e.clientX; pintar(); });
  addEventListener("pointerup", function () { x = null; });
  addEventListener("pointercancel", function () { x = null; });
  // Clic en una casa
  escena.addEventListener("click", function (e) { if (movido > 6) e.preventDefault(); });
  function marcar(e) {
    var t = e.target.closest("[data-i]");
    box.querySelectorAll(".casa").forEach(function (c) { c.classList.toggle("hot", !!t && c.dataset.i === t.dataset.i); });
  }
  box.addEventListener("pointerover", marcar); box.addEventListener("focusin", marcar);
  // Controla la escena según si está visible
  if (!("IntersectionObserver" in window)) return box.classList.add("on");
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { box.classList.add("on"); o.disconnect(); } }, { threshold: .2 }).observe(box);
});

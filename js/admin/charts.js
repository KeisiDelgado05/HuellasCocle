/* HuellasCoclé - Gráficos SVG ligeros calculados con los datos almacenados */
// Todo queda aislado para no afectar otros archivos
(function () {
  var HC = window.HC;
  // Gráficos dibujados con SVG, sin librerías externas
  HC.Charts = {
    // Gráfico de dona para comparar proporciones
    donut: function (segs, centerValue, centerLabel) {
      var total = segs.reduce(function (n, s) { return n + s.value; }, 0), r = 52, C = 2 * Math.PI * r, off = 0;
      // Cada segmento ocupa un arco según su valor
      var arcs = total ? segs.filter(function (s) { return s.value > 0; }).map(function (s) {
        var len = (s.value / total) * C, el = '<circle cx="70" cy="70" r="' + r + '" fill="none" style="stroke:' + s.color + '" stroke-width="20" stroke-dasharray="' + len.toFixed(2) + " " + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 70 70)"><title>' + s.label + ": " + s.value + "</title></circle>";
        off += len; return el;
      }).join("") : "";
      return '<svg viewBox="0 0 140 140" class="donut" role="img" aria-label="Gráfico de estado de publicaciones"><circle cx="70" cy="70" r="' + r + '" fill="none" style="stroke:var(--tint-teal)" stroke-width="20"/>' + arcs +
        // Texto central de la dona
        '<text x="70" y="68" text-anchor="middle" class="donut__n">' + centerValue + '</text><text x="70" y="86" text-anchor="middle" class="donut__l">' + centerLabel + "</text></svg>";
    },
    // Gráfico de área para ver la evolución
    area: function (pts) {
      // Medidas y márgenes del dibujo
      var W = 360, H = 170, pl = 28, pr = 12, pt = 18, pb = 28, max = Math.max.apply(null, pts.map(function (p) { return p.v; }).concat([4]));
      max = Math.ceil(max / 2) * 2;
      // Convierte cada dato en una posición horizontal
      var x = function (i) { return pl + (i * (W - pl - pr)) / (pts.length - 1); }, y = function (v) { return pt + (1 - v / max) * (H - pt - pb); };
      var line = pts.map(function (p, i) { return x(i).toFixed(1) + "," + y(p.v).toFixed(1); }).join(" ");
      var area = pl + "," + (H - pb) + " " + line + " " + x(pts.length - 1) + "," + (H - pb);
      // Líneas guía de fondo con sus valores
      var grid = [0, 0.5, 1].map(function (f) { var v = Math.round(max * f), yy = y(v); return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" style="stroke:var(--a-line)"/><text x="' + (pl - 6) + '" y="' + (yy + 3) + '" text-anchor="end" class="axis">' + v + "</text>"; }).join("");
      var labels = pts.map(function (p, i) { return '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" class="axis">' + p.l + "</text>"; }).join("");
      // Resalta el último dato con una etiqueta
      var last = pts[pts.length - 1], lx = x(pts.length - 1), ly = y(last.v);
      var dots = pts.map(function (p, i) { return '<circle cx="' + x(i) + '" cy="' + y(p.v) + '" r="' + (i === pts.length - 1 ? 5 : 3) + '" style="fill:' + (i === pts.length - 1 ? "var(--c-acc)" : "var(--c-pri)") + ';stroke:var(--paper)" stroke-width="2"><title>' + p.l + ": " + p.v + "</title></circle>"; }).join("");
      return '<svg viewBox="0 0 ' + W + " " + H + '" class="areachart" role="img" aria-label="Actividad de los últimos 7 días">' + grid + '<polygon points="' + area + '" style="fill:var(--c-pri)" opacity=".1"/><polyline points="' + line + '" fill="none" style="stroke:var(--c-pri)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' + dots + labels +
        '<g transform="translate(' + (lx - 66) + " " + (ly - 34) + ')"><rect width="64" height="22" rx="6" style="fill:var(--solid)"/><text x="32" y="15" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">' + last.v + (last.v === 1 ? " acción" : " acciones") + "</text></g></svg>";
    }
  };
})();

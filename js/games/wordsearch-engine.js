/* HuellasCoclé - Motor de la sopa de letras: generación del tablero y lectura de selecciones (sin DOM) */
(function () {
  "use strict";
  // Comparte el espacio global del proyecto
  var HC = (window.HC = window.HC || {});
  var D8 = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];

  // Motor de la sopa de letras
  var WS = (HC.WordSearch = {
    LEVELS: {
      facil: { label: "Fácil", size: 10, count: 6, minLen: 4, maxLen: 7, dirs: D8.slice(0, 2), par: 180, desc: "Tablero de 10 × 10, 6 palabras cortas en horizontal y vertical." },
      intermedio: { label: "Intermedio", size: 12, count: 8, minLen: 5, maxLen: 10, dirs: D8.slice(0, 4), par: 300, desc: "Tablero de 12 × 12, 8 palabras que también aparecen en diagonal." },
      dificil: { label: "Difícil", size: 14, count: 10, minLen: 6, maxLen: 14, dirs: D8, par: 480, desc: "Tablero de 14 × 14, 10 palabras largas en las 8 direcciones, incluso al revés." }
    },
    // Banco de palabras sobre mascotas
    WORDS: ["PERRO", "GATO", "CACHORRO", "GATITO", "ADOPCION", "ADOPTAR", "HOGAR", "RESCATE", "REFUGIO", "VACUNA", "VETERINARIA", "ALIMENTO", "AGUA", "BIENESTAR",
      "CUIDADO", "PASEO", "COLLAR", "CORREA", "ESTERILIZAR", "ESTERILIZACION", "DESPARASITAR", "MASCOTA", "CARINO", "PROTECCION", "RESPONSABLE", "FAMILIA", "PLACA", "MICROCHIP",
      "HIGIENE", "SALUD", "JUEGO", "COMEDERO", "CONSULTA", "VACUNACION", "ABRIGO", "ENCONTRADO", "PERDIDO", "JORNADA", "COMUNIDAD", "NUTRICION"],
    LETTERS: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",

    // Mezcla una lista al azar
    shuffle: function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; },

    /* Elige palabras compatibles con el nivel y sin que una esté contenida en otra */
    // Elige las palabras según el nivel
    pickWords: function (lv) {
      var pool = WS.shuffle(WS.WORDS.filter(function (w) { return w.length >= lv.minLen && w.length <= lv.maxLen; })), out = [];
      pool.forEach(function (w) {
        if (out.length >= lv.count) return;
        var clash = out.some(function (o) { return o.indexOf(w) !== -1 || w.indexOf(o) !== -1; });
        if (!clash) out.push(w);
      });
      return out;
    },

    // Intenta colocar una palabra en el tablero
    tryPlace: function (grid, size, word, dirs) {
      var ds = WS.shuffle(dirs);
      for (var attempt = 0; attempt < 250; attempt++) {
        var d = ds[attempt % ds.length], r = Math.floor(Math.random() * size), c = Math.floor(Math.random() * size);
        var er = r + d[0] * (word.length - 1), ec = c + d[1] * (word.length - 1);
        if (er < 0 || er >= size || ec < 0 || ec >= size) continue;
        var ok = true, cells = [];
        for (var i = 0; i < word.length; i++) {
          var rr = r + d[0] * i, cc = c + d[1] * i, cur = grid[rr][cc];
          if (cur !== "" && cur !== word[i]) { ok = false; break; }
          cells.push([rr, cc]);
        }
        if (ok) { cells.forEach(function (p, i) { grid[p[0]][p[1]] = word[i]; }); return cells; }
      }
      return null;
    },

    /* Genera un tablero completo y comprueba que todas las palabras estén presentes */
    // Genera un tablero nuevo
    generate: function (levelKey) {
      var lv = WS.LEVELS[levelKey] || WS.LEVELS.facil;
      for (var tries = 0; tries < 80; tries++) {
        var words = WS.pickWords(lv); if (words.length < lv.count) continue;
        words.sort(function (a, b) { return b.length - a.length; });
        var grid = Array.apply(null, Array(lv.size)).map(function () { return Array(lv.size).fill(""); });
        var placed = [], ok = true;
        for (var i = 0; i < words.length; i++) {
          var cells = WS.tryPlace(grid, lv.size, words[i], lv.dirs);
          if (!cells) { ok = false; break; }
          placed.push({ text: words[i], cells: cells });
        }
        if (!ok) continue;
        for (var r = 0; r < lv.size; r++) for (var c = 0; c < lv.size; c++) if (grid[r][c] === "") grid[r][c] = WS.LETTERS.charAt(Math.floor(Math.random() * WS.LETTERS.length));
        var puzzle = { level: levelKey, size: lv.size, grid: grid, words: WS.shuffle(placed).sort(function (a, b) { return a.text.localeCompare(b.text); }) };
        if (WS.verify(puzzle)) return puzzle;
      }
      return null;
    },

    // Comprueba que las palabras sí se puedan leer
    /* Comprueba que cada palabra se lea realmente en el tablero a lo largo de sus celdas */
    verify: function (p) {
      return p.words.every(function (w) { return w.cells.map(function (c) { return p.grid[c[0]][c[1]]; }).join("") === w.text; });
    },

    // Obtiene las casillas en línea recta
    /* Celdas de una línea recta desde a hasta b ajustada a la dirección más cercana (múltiplos de 45°) */
    line: function (size, a, b) {
      var dr = b[0] - a[0], dc = b[1] - a[1];
      if (dr === 0 && dc === 0) return [a];
      var ang = Math.round(Math.atan2(dr, dc) / (Math.PI / 4)), dir = [Math.round(Math.sin(ang * Math.PI / 4)), Math.round(Math.cos(ang * Math.PI / 4))];
      var len = Math.max(Math.abs(dr), Math.abs(dc)), cells = [];
      for (var i = 0; i <= len; i++) {
        var r = a[0] + dir[0] * i, c = a[1] + dir[1] * i;
        if (r < 0 || r >= size || c < 0 || c >= size) break;
        cells.push([r, c]);
      }
      return cells;
    },
    textOf: function (grid, cells) { return cells.map(function (c) { return grid[c[0]][c[1]]; }).join(""); },
    // Revisa si lo marcado es una palabra buscada
    match: function (text, words) {
      var rev = text.split("").reverse().join("");
      for (var i = 0; i < words.length; i++) if (words[i] === text || words[i] === rev) return words[i];
      return null;
    }
  });
})();

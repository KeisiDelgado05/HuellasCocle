/* HuellasCoclé - Sopa de letras: interfaz del juego (presentación, tablero, marcador y resultados) */
HC.ready(function () {
  var UI = HC.UI, esc = UI.esc, WS = HC.WordSearch, root = document.getElementById("sopa");
  var KEY = "juego_sopa", PTS = 10, MAX_HINTS = 3;
  var level = "facil", game = null;

  // Lee los mejores puntajes
  function best() { return HC.Store.read(KEY, {}); }
  function fmt(s) { return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function stopTimer() { if (game && game.timer) { clearInterval(game.timer); game.timer = null; } }

  /* ---------- Presentación ---------- */
  function intro() {
    stopTimer(); game = null;
    var b = best();
    root.innerHTML = '<div class="sopa__intro"><div><h2>Antes de empezar</h2>' +
      '<ol class="sopa__steps"><li><strong>Elige la dificultad.</strong> Cambia el tamaño del tablero y la cantidad de palabras.</li><li><strong>Arrastra sobre las letras</strong> para marcar una palabra, o toca la primera y la última letra. También puedes usar el teclado: flechas para moverte y Enter para marcar.</li><li><strong>Gana puntos</strong> por cada palabra y por terminar rápido. Puedes usar hasta ' + MAX_HINTS + ' pistas, que restan puntos.</li></ol></div>' +
      '<div><h2>Dificultad</h2><div class="sopa__levels" role="radiogroup" aria-label="Dificultad">' + Object.keys(WS.LEVELS).map(function (k) {
        var l = WS.LEVELS[k], r = b[k];
        return '<button type="button" class="lvl" role="radio" aria-checked="' + (k === level) + '" data-level="' + k + '"><span class="lvl__top"><strong>' + l.label + '</strong><span class="lvl__size">' + l.size + " × " + l.size + "</span></span><span class=\"lvl__desc\">" + l.desc + '</span><span class="lvl__best">' + (r ? "Mejor puntaje: " + r.puntos + " en " + fmt(r.tiempo) : "Sin récord todavía") + "</span></button>";
      }).join("") + '</div><button type="button" class="btn btn--primary sopa__start" id="startBtn">' + UI.icon("check") + 'Comenzar a jugar</button></div></div>';
    root.querySelectorAll(".lvl").forEach(function (b2) { b2.addEventListener("click", function () { level = b2.getAttribute("data-level"); root.querySelectorAll(".lvl").forEach(function (x) { x.setAttribute("aria-checked", String(x === b2)); }); }); });
    document.getElementById("startBtn").addEventListener("click", function () { start(level); });
  }

  /* ---------- Partida ---------- */
  // Comienza una partida en el nivel elegido
  function start(lv) {
    var puzzle = WS.generate(lv);
    if (!puzzle) { UI.toast("No se pudo generar el tablero. Inténtalo de nuevo.", "error"); return; }
    stopTimer();
    game = { level: lv, p: puzzle, found: {}, score: 0, hints: 0, seconds: 0, sel: [], pending: null, dragging: false, focus: [0, 0], timer: null, over: false };
    drawBoard();
    var panel = document.getElementById("sopa"); if (panel) panel.scrollIntoView({ behavior: "auto", block: "start" });
    game.timer = setInterval(function () { game.seconds++; var t = document.getElementById("gTime"); if (t) t.textContent = fmt(game.seconds); }, 1000);
  }

  function drawBoard() {
    var p = game.p, lv = WS.LEVELS[game.level], n = p.size, cells = "";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) cells += '<button type="button" class="cell" data-r="' + r + '" data-c="' + c + '" tabindex="' + (r === 0 && c === 0 ? 0 : -1) + '" aria-label="Letra ' + p.grid[r][c] + ", fila " + (r + 1) + ", columna " + (c + 1) + '">' + p.grid[r][c] + "</button>";
    // Dibuja el tablero y el panel
    root.innerHTML = '<div class="sopa__play"><div class="sopa__boardwrap"><div class="board" id="board" role="grid" aria-label="Tablero de sopa de letras" style="--n:' + n + '">' + cells + "</div>" +
      '<p class="sopa__msg" id="gMsg" role="status">Marca una palabra arrastrando sobre las letras.</p></div>' +
      '<div class="sopa__top" role="group" aria-label="Marcador"><div class="stats"><div><span>Tiempo</span><strong id="gTime">0:00</strong></div><div><span>Puntaje</span><strong id="gScore">0</strong></div><div><span>Nivel</span><strong>' + lv.label + "</strong></div></div>" +
      '<div class="prog"><div class="prog__top"><span>Progreso</span><strong id="gCount">0 de ' + p.words.length + '</strong></div><div class="prog__bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + p.words.length + '" aria-valuenow="0" id="gBar"><i style="width:0"></i></div></div></div>' +
      '<div class="sopa__bottom"><ul class="wordlist" id="wordlist" aria-label="Palabras por encontrar">' + p.words.map(function (w) { return '<li data-w="' + w.text + '"><span class="wordlist__tick" aria-hidden="true"></span>' + w.text + "</li>"; }).join("") + "</ul>" +
      '<div class="sopa__actions"><button type="button" class="btn btn--soft btn--sm" id="hintBtn">' + UI.icon("search") + 'Pista (−15)</button><button type="button" class="btn btn--soft btn--sm" id="restartBtn">Reiniciar</button><button type="button" class="btn btn--outline btn--sm" id="exitBtn">Cambiar nivel</button></div></div></div>';
    bindBoard();
    document.getElementById("restartBtn").addEventListener("click", function () { start(game.level); });
    document.getElementById("exitBtn").addEventListener("click", intro);
    document.getElementById("hintBtn").addEventListener("click", hint);
  }

  var $cell = function (r, c) { return document.querySelector('.cell[data-r="' + r + '"][data-c="' + c + '"]'); };
  function msg(text, kind) { var m = document.getElementById("gMsg"); if (!m) return; m.textContent = text; m.className = "sopa__msg" + (kind ? " is-" + kind : ""); }
  function clearSel() { document.querySelectorAll(".cell.is-sel,.cell.is-start").forEach(function (e) { e.classList.remove("is-sel", "is-start"); }); }
  function paintSel(cells) { clearSel(); cells.forEach(function (p) { var e = $cell(p[0], p[1]); if (e) e.classList.add("is-sel"); }); }
  function cellFromEvent(e) {
    // Detecta la casilla bajo el dedo o el puntero
    var el = document.elementFromPoint(e.clientX, e.clientY); el = el && el.closest && el.closest(".cell");
    return el ? [+el.getAttribute("data-r"), +el.getAttribute("data-c")] : null;
  }

  function bindBoard() {
    var board = document.getElementById("board"), start = null;
    board.addEventListener("pointerdown", function (e) {
      var c = cellFromEvent(e); if (!c || game.over) return;
      e.preventDefault();
      if (game.pending && (game.pending[0] !== c[0] || game.pending[1] !== c[1])) { var cells = WS.line(game.p.size, game.pending, c); game.pending = null; evaluate(cells); return; }
      start = c; game.dragging = true; game.moved = false; paintSel([c]);
      try { board.setPointerCapture(e.pointerId); } catch (x) {}
    });
    board.addEventListener("pointermove", function (e) {
      if (!game.dragging || !start) return;
      var c = cellFromEvent(e); if (!c) return;
      if (c[0] !== start[0] || c[1] !== start[1]) game.moved = true;
      game.sel = WS.line(game.p.size, start, c); paintSel(game.sel);
    });
    function end() {
      if (!game.dragging) return; game.dragging = false;
      if (game.moved && game.sel.length > 1) { var cells = game.sel; start = null; game.sel = []; evaluate(cells); }
      else { game.pending = start; clearSel(); if (start) { var e0 = $cell(start[0], start[1]); e0.classList.add("is-start"); msg("Ahora toca la última letra de la palabra."); } start = null; }
    }
    board.addEventListener("pointerup", end); board.addEventListener("pointercancel", function () { game.dragging = false; clearSel(); start = null; });
    // Control con teclado
    /* Teclado: flechas para moverse, Enter o espacio para marcar inicio y fin */
    board.addEventListener("keydown", function (e) {
      var d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key], n = game.p.size;
      if (d) {
        e.preventDefault();
        var r = Math.max(0, Math.min(n - 1, game.focus[0] + d[0])), c = Math.max(0, Math.min(n - 1, game.focus[1] + d[1]));
        $cell(game.focus[0], game.focus[1]).tabIndex = -1; game.focus = [r, c]; var el = $cell(r, c); el.tabIndex = 0; el.focus();
        if (game.pending) paintSel(WS.line(n, game.pending, [r, c]));
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault(); var cur = game.focus;
        if (!game.pending) { game.pending = cur; paintSel([cur]); $cell(cur[0], cur[1]).classList.add("is-start"); msg("Mueve el foco con las flechas hasta la última letra y pulsa Enter."); }
        else { var cells = WS.line(n, game.pending, cur); game.pending = null; evaluate(cells); }
      } else if (e.key === "Escape") { game.pending = null; clearSel(); }
    });
    board.addEventListener("focusin", function (e) { var c = e.target.closest && e.target.closest(".cell"); if (c) game.focus = [+c.getAttribute("data-r"), +c.getAttribute("data-c")]; });
  }

  function evaluate(cells) {
    // Limpia la selección
    clearSel(); game.pending = null;
    if (cells.length < 2) return;
    var text = WS.textOf(game.p.grid, cells), word = WS.match(text, game.p.words.map(function (w) { return w.text; }));
    if (!word) {
      cells.forEach(function (p) { var e = $cell(p[0], p[1]); e.classList.add("is-wrong"); setTimeout(function () { e.classList.remove("is-wrong"); }, 450); });
      msg("“" + text + "” no está en la lista. Inténtalo de nuevo.", "bad"); return;
    }
    if (Object.prototype.hasOwnProperty.call(game.found, word)) { msg("Ya encontraste " + word + ". Busca otra palabra.", "warn"); return; }
    // Cuenta las palabras encontradas
    var idx = Object.keys(game.found).length;
    game.found[word] = idx;
    cells.forEach(function (p) { var e = $cell(p[0], p[1]); e.classList.add("is-found", "f" + (idx % 6)); });
    var gain = word.length * PTS; game.score += gain;
    var li = document.querySelector('.wordlist li[data-w="' + word + '"]'); li.classList.add("is-found", "f" + (idx % 6));
    document.getElementById("gScore").textContent = game.score;
    var total = game.p.words.length, n = idx + 1;
    document.getElementById("gCount").textContent = n + " de " + total;
    var bar = document.getElementById("gBar"); bar.setAttribute("aria-valuenow", n); bar.firstChild.style.width = Math.round((n / total) * 100) + "%";
    msg("¡Encontraste " + word + "! +" + gain + " puntos", "ok");
    if (n === total) setTimeout(finish, 650);
  }

  function hint() {
    if (game.over) return;
    if (game.hints >= MAX_HINTS) { msg("Ya usaste las " + MAX_HINTS + " pistas disponibles.", "warn"); return; }
    var left = game.p.words.filter(function (w) { return !Object.prototype.hasOwnProperty.call(game.found, w.text); }); if (!left.length) return;
    var w = left[Math.floor(Math.random() * left.length)], e = $cell(w.cells[0][0], w.cells[0][1]);
    // Las pistas restan puntos
    game.hints++; game.score = Math.max(0, game.score - 15); document.getElementById("gScore").textContent = game.score;
    e.classList.add("is-hint"); setTimeout(function () { e.classList.remove("is-hint"); }, 2600);
    msg("Pista: una palabra empieza en la letra resaltada (" + (MAX_HINTS - game.hints) + " restantes).", "warn");
    document.getElementById("hintBtn").lastChild.textContent = "Pista (" + (MAX_HINTS - game.hints) + ")";
  }

  /* ---------- Resultados ---------- */
  // Cierra la partida
  function finish() {
    stopTimer(); game.over = true;
    var lv = WS.LEVELS[game.level], bonus = Math.max(0, lv.par - game.seconds), total = game.score + bonus;
    var b = best(), prev = b[game.level], nuevo = !prev || total > prev.puntos;
    if (nuevo) { b[game.level] = { puntos: total, tiempo: game.seconds }; HC.Store.write(KEY, b); }
    var found = Object.keys(game.found).length, msgTxt = game.hints === 0 && game.seconds < lv.par / 2 ? "¡Extraordinario! Encontraste todo sin pistas y en muy poco tiempo." : "¡Felicidades! Encontraste todas las palabras del tablero.";
    // Muestra el resultado final
    root.innerHTML = '<div class="sopa__result"><h2>¡Tablero completado!</h2><p class="lead">' + msgTxt + '</p><div class="result__score"><strong>' + total + '</strong><span>puntos</span></div>' +
      '<dl class="result__stats"><div><dt>Palabras encontradas</dt><dd>' + found + " de " + game.p.words.length + "</dd></div><div><dt>Tiempo utilizado</dt><dd>" + fmt(game.seconds) + "</dd></div><div><dt>Puntos por palabras</dt><dd>" + (game.score + game.hints * 15) + "</dd></div><div><dt>Bono por rapidez</dt><dd>+" + bonus + "</dd></div><div><dt>Pistas usadas</dt><dd>" + game.hints + "</dd></div><div><dt>Dificultad</dt><dd>" + lv.label + "</dd></div></dl>" +
      (nuevo ? '<p class="notice notice--ok">¡Nuevo mejor resultado en nivel ' + lv.label.toLowerCase() + "!</p>" : '<p class="muted">Tu mejor resultado en este nivel: ' + prev.puntos + " puntos en " + fmt(prev.tiempo) + ".</p>") +
      '<div class="btn-row" style="justify-content:center;margin-top:1.5rem"><button type="button" class="btn btn--primary" id="againBtn">' + UI.icon("check") + 'Jugar de nuevo</button><button type="button" class="btn btn--outline" id="lvlBtn">Cambiar dificultad</button></div></div>';
    document.getElementById("againBtn").addEventListener("click", function () { start(game.level); });
    document.getElementById("lvlBtn").addEventListener("click", intro);
  }

  intro();
});

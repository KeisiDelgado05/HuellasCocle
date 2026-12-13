/* NalAI - Ventana de chat flotante disponible en todas las páginas */
(function () {
  "use strict";
  var HC = window.HC, UI = HC.UI, KB = HC.NalaiKB;
  // Clave para recordar la conversación
  var SKEY = "hc_nalai";

  function init() {
    // Foto del asistente
    var avatar = HC.avatar();
    var fab = document.createElement("button");
    // Botón flotante que abre el chat
    fab.type = "button"; fab.className = "nalai-fab"; fab.setAttribute("aria-label", "Abrir el chat con NalAI"); fab.innerHTML = '<img src="' + avatar + '" alt="">';
    var win = document.createElement("section");
    // Ventana de la conversación
    win.className = "nalai-window"; win.setAttribute("aria-label", "Chat con NalAI, asistente virtual de HuellasCoclé"); win.setAttribute("role", "dialog");
    win.innerHTML =
      '<header class="nalai-head"><img src="' + avatar + '" alt=""><div><strong>NalAI</strong><span>Asistente virtual de HuellasCoclé</span></div><button type="button" aria-label="Cerrar el chat" data-nalai-close>' + UI.icon("close") + "</button></header>" +
      '<div class="nalai-body" aria-live="polite"></div>' +
      '<div class="nalai-chips">' + KB.FAQ.map(function (f) { return '<button type="button" data-q="' + UI.esc(f.q) + '" data-l="' + UI.esc(f.label) + '">' + UI.esc(f.label) + "</button>"; }).join("") + "</div>" +
      '<form class="nalai-form" autocomplete="off"><label class="visually-hidden" for="nalaiInput">Escribe tu pregunta</label><input id="nalaiInput" type="text" placeholder="Escribe tu pregunta" maxlength="200"><button type="submit" aria-label="Enviar">' + UI.icon("send") + "</button></form>";
    // Se añaden el botón y la ventana a la página
    document.body.appendChild(fab); document.body.appendChild(win);

    var body = win.querySelector(".nalai-body"), input = win.querySelector("input"), saved = [];
    // Recupera los mensajes anteriores
    try { saved = JSON.parse(sessionStorage.getItem(SKEY) || "[]"); } catch (e) {}

    function persist() { try { sessionStorage.setItem(SKEY, JSON.stringify(saved.slice(-30))); } catch (e) {} }
    // Muestra un mensaje nuevo en el chat
    function add(role, html, silent) {
      var m = document.createElement("div"); m.className = "nalai-msg nalai-msg--" + role; m.innerHTML = html; body.appendChild(m);
      body.scrollTop = body.scrollHeight;
      if (!silent) { saved.push({ r: role, h: html }); persist(); }
    }
    function ask(text) {
      add("user", UI.esc(text));
      var typing = document.createElement("div"); typing.className = "nalai-typing"; typing.innerHTML = "<i></i><i></i><i></i>"; body.appendChild(typing); body.scrollTop = body.scrollHeight;
      setTimeout(function () { typing.remove(); add("bot", KB.reply(text)); }, 520);
    }
    function open() {
      win.classList.add("is-open"); fab.classList.add("is-hidden");
      if (!body.children.length) {
        if (saved.length) saved.forEach(function (m) { add(m.r, m.h, true); });
        else add("bot", KB.saludo());
      }
      try { sessionStorage.setItem(SKEY + "_open", "1"); } catch (e) {}
      setTimeout(function () { input.focus(); }, 280);
    }
    function close() {
      win.classList.remove("is-open"); fab.classList.remove("is-hidden");
      try { sessionStorage.removeItem(SKEY + "_open"); } catch (e) {}
      fab.focus();
    }
    fab.addEventListener("click", open);
    // Botón para cerrar
    win.querySelector("[data-nalai-close]").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && win.classList.contains("is-open") && !document.querySelector(".modal.is-open,.search-panel.is-open")) close(); });
    // Permite abrir el chat desde otros elementos
    document.addEventListener("click", function (e) { if (e.target.closest("[data-nalai-open]")) open(); });
    win.querySelector(".nalai-chips").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (b) ask(b.getAttribute("data-l"));
    // Fin de la atención a esos clics
    });
    win.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault(); var v = input.value.trim(); if (!v) return; input.value = ""; ask(v);
    });
    try { if (sessionStorage.getItem(SKEY + "_open")) { win.classList.add("is-open"); fab.classList.add("is-hidden"); saved.forEach(function (m) { add(m.r, m.h, true); }); if (!saved.length) add("bot", KB.saludo()); } } catch (e) {}
  }
  HC.ready(init);
})();

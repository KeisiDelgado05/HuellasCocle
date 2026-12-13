/* HuellasCoclé - Apariencia del panel: modo claro, oscuro o automático (se guarda en LocalStorage) */
// Se ejecuta al cargar, para evitar un parpadeo de colores
(function () {
  "use strict";
  // Dónde se guarda la preferencia y acceso al espacio global
  var KEY = "hc_apariencia", HC = (window.HC = window.HC || {});
  // Detecta si el dispositivo usa modo oscuro
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  // Objeto con las funciones de apariencia
  var Theme = (HC.Theme = {
    MODES: ["claro", "oscuro", "auto"],
    // Lee el modo elegido
    get: function () { try { var v = JSON.parse(localStorage.getItem(KEY)); return Theme.MODES.indexOf(v) !== -1 ? v : "auto"; } catch (e) { return "auto"; } },
    // Traduce el modo automático a claro u oscuro
    resolved: function (mode) { mode = mode || Theme.get(); return mode === "auto" ? (mq && mq.matches ? "dark" : "light") : mode === "oscuro" ? "dark" : "light"; },
    // Pinta la página con el tema que corresponde
    apply: function (mode) {
      var r = Theme.resolved(mode), el = document.documentElement;
      el.setAttribute("data-adm-theme", r); el.setAttribute("data-adm-mode", mode || Theme.get());
      var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute("content", r === "dark" ? "#111618" : "#0F3D47");
    },
    // Guarda la nueva elección y la aplica
    set: function (mode) {
      if (Theme.MODES.indexOf(mode) === -1) return false;
      try { localStorage.setItem(KEY, JSON.stringify(mode)); } catch (e) { Theme.apply(mode); return false; }
      Theme.apply(mode); return true;
    }
  });
  // Aplica el tema desde el inicio
  Theme.apply();
  // Si cambia el dispositivo, el panel se actualiza
  if (mq && mq.addEventListener) mq.addEventListener("change", function () { if (Theme.get() === "auto") Theme.apply(); });
})();

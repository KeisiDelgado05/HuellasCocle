/* HuellasCoclé - Apariencia del panel: modo claro, oscuro o automático (se guarda en LocalStorage) */
(function () {
  "use strict";
  var KEY = "hc_apariencia", HC = (window.HC = window.HC || {});
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var Theme = (HC.Theme = {
    MODES: ["claro", "oscuro", "auto"],
    get: function () { try { var v = JSON.parse(localStorage.getItem(KEY)); return Theme.MODES.indexOf(v) !== -1 ? v : "auto"; } catch (e) { return "auto"; } },
    resolved: function (mode) { mode = mode || Theme.get(); return mode === "auto" ? (mq && mq.matches ? "dark" : "light") : mode === "oscuro" ? "dark" : "light"; },
    apply: function (mode) {
      var r = Theme.resolved(mode), el = document.documentElement;
      el.setAttribute("data-adm-theme", r); el.setAttribute("data-adm-mode", mode || Theme.get());
      var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute("content", r === "dark" ? "#111618" : "#0F3D47");
    },
    set: function (mode) {
      if (Theme.MODES.indexOf(mode) === -1) return false;
      try { localStorage.setItem(KEY, JSON.stringify(mode)); } catch (e) { Theme.apply(mode); return false; }
      Theme.apply(mode); return true;
    }
  });
  Theme.apply();
  if (mq && mq.addEventListener) mq.addEventListener("change", function () { if (Theme.get() === "auto") Theme.apply(); });
})();

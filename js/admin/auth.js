/* HuellasCoclé - Autenticación y permisos del panel (demostración local)
   Roles:
   - admin: acceso completo.
   - colaborador (Samuel): ve todo el panel, pero no puede eliminar, ni modificar productos, pedidos,
     solicitudes de adopción, ni la configuración del sitio. Para cambiar esto, edita PERMISOS más abajo. */
(function () {
  // Nombre con el que se guarda la sesión activa
  var HC = window.HC, KEY = "hc_admin_session";

  // Cuentas de colaborador, separadas de la del administrador
  var COLABORADORES = [{ user: "samuel", pass: "HuellasCocle", nombre: "Samuel", rol: "colaborador" }];

  // Límites de lo que puede hacer un colaborador
  var PERMISOS = {
    colaborador: {
      soloLectura: ["productos", "pedidos", "solicitudes"], /* módulos que solo puede consultar */
      eliminar: false,       /* no puede eliminar registros ni mensajes */
      ajustes: false,        /* no puede cambiar datos del sitio, acceso, respaldo ni imágenes de portada/NalAI */
      portada: false
    }
  };

  // Lee la sesión guardada; si no es válida, devuelve nada
  function session() {
    var raw = sessionStorage.getItem(KEY); if (!raw) return null;
    if (raw === "1") return { user: "admin", nombre: "KeisiAdmin", rol: "admin" };
    try { var s = JSON.parse(raw); return s && s.rol ? s : null; } catch (e) { return null; }
  }

  // Funciones de autenticación que usa el panel
  HC.Auth = {
    // Obtiene la cuenta admin; la primera vez descarta claves guardadas antes de la corrección
    creds: function () {
      if (!HC.Store.read("admin_cred_fix", false)) { try { localStorage.removeItem("hc_admin_cred"); } catch (e) {} HC.Store.write("admin_cred_fix", true); }
      return HC.Store.read("admin_cred", { user: "admin", pass: "Huellas2026" }); },
    login: function (u, p) {
      var c = HC.Auth.creds(), s = null;
      if (u.toLowerCase() === c.user.toLowerCase() && p === c.pass) s = { user: c.user, nombre: "KeisiAdmin", rol: "admin" };
      else COLABORADORES.forEach(function (x) { if (u.toLowerCase() === x.user && p === x.pass) s = { user: x.user, nombre: x.nombre, rol: x.rol }; });
      if (!s) return false;
      sessionStorage.setItem(KEY, JSON.stringify(s)); return true;
    },
    isLogged: function () { return !!session(); },
    user: function () { return session() || { user: "", nombre: "", rol: "" }; },
    // Indica si la sesión pertenece al administrador
    isAdmin: function () { var s = session(); return !!s && s.rol === "admin"; },
    /* accion: "crear" | "editar" | "eliminar" | "ajustes" | "portada"; modulo: clave del módulo del panel (opcional) */
    // Decide si el rol puede realizar una acción
    can: function (accion, modulo) {
      var s = session(); if (!s) return false;
      if (s.rol === "admin") return true;
      var p = PERMISOS[s.rol]; if (!p) return false;
      if (accion === "eliminar") return !!p.eliminar;
      if (accion === "ajustes") return !!p.ajustes;
      if (accion === "portada") return !!p.portada;
      if (accion === "crear" || accion === "editar") return !(modulo && p.soloLectura.indexOf(modulo) !== -1);
      return false;
    },
    // Cierra la sesión
    logout: function () { sessionStorage.removeItem(KEY); },
    // Si no hay sesión, envía a la pantalla de acceso
    guard: function () { if (!HC.Auth.isLogged()) { location.replace("login.html"); return false; } return true; },
    setPassword: function (user, pass) { if (!HC.Auth.isAdmin()) return false; return HC.Store.write("admin_cred", { user: user, pass: pass }); }
  };
})();

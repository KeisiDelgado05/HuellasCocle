/* HuellasCoclé - Formulario de contacto con validación */
HC.ready(function () {
  // Referencias al formulario
  var UI = HC.UI, form = document.getElementById("contactForm"), status = document.getElementById("formStatus");
  var params = new URLSearchParams(location.search);
  // Completa el asunto si viene en el enlace
  if (params.get("asunto")) form.asunto.value = params.get("asunto");
  if (params.get("mensaje")) form.mensaje.value = params.get("mensaje");

  var cfg = HC.Store.config(), lines = "<p>" + UI.icon("pin") + "<span>" + UI.esc(cfg.ubicacion) + "</span></p>";
  // Muestra el correo configurado
  if (cfg.correo) lines += "<p>" + UI.icon("mail") + '<a href="mailto:' + UI.esc(cfg.correo) + '">' + UI.esc(cfg.correo) + "</a></p>";
  if (cfg.telefono) lines += "<p>" + UI.icon("phone") + "<span>" + UI.esc(cfg.telefono) + "</span></p>";
  // Coloca los datos de contacto
  document.getElementById("infoLines").innerHTML = lines;

  var rules = {
    nombre: function (v) { if (!v) return "Escribe tu nombre completo."; if (v.length < 3) return "El nombre es demasiado corto."; if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ'’.\- ]+$/.test(v)) return "El nombre solo debe contener letras."; return ""; },
    // Reglas para validar cada campo
    correo: function (v) { if (!v) return "Escribe tu correo electrónico."; if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Ingresa un correo válido."; return ""; },
    telefono: function (v) { if (!v) return ""; var d = v.replace(/\D/g, ""); if (!/^[0-9+()\-\s]+$/.test(v) || d.length < 7 || d.length > 15) return "Ingresa un teléfono válido de 7 a 15 dígitos."; return ""; },
    asunto: function (v) { if (!v) return "Indica el asunto del mensaje."; if (v.length < 4) return "El asunto es demasiado corto."; return ""; },
    mensaje: function (v) { if (!v) return "Escribe tu mensaje."; if (v.length < 10) return "El mensaje debe tener al menos 10 caracteres."; return ""; }
  };
  function check(name) {
    var el = form[name], msg = rules[name](el.value.trim()), field = el.closest(".field");
    // Marca el campo que tiene error
    field.classList.toggle("has-error", !!msg);
    document.getElementById("err-" + name).textContent = msg;
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }
  // Revisa los campos mientras se usan
  Object.keys(rules).forEach(function (n) {
    form[n].addEventListener("blur", function () { check(n); });
    form[n].addEventListener("input", function () { if (form[n].closest(".field").classList.contains("has-error")) check(n); });
  });
  // Qué pasa al enviar
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) {
      status.innerHTML = '<p class="notice notice--error">Revisa los campos marcados antes de enviar.</p>';
      var bad = form.querySelector(".has-error .input, .has-error .textarea"); if (bad) bad.focus();
      return;
    }
    // Guarda el mensaje
    var saved = HC.Store.addMensaje({ nombre: form.nombre.value.trim(), correo: form.correo.value.trim(), telefono: form.telefono.value.trim(), asunto: form.asunto.value.trim(), mensaje: form.mensaje.value.trim() });
    if (!saved) { status.innerHTML = '<p class="notice notice--error">No se pudo guardar el mensaje en este navegador.</p>'; return; }
    status.innerHTML = '<p class="notice notice--ok"><strong>¡Mensaje enviado!</strong> Gracias, ' + UI.esc(form.nombre.value.trim().split(" ")[0]) + ". Tu mensaje quedó registrado para el administrador.</p>";
    // Limpia el formulario
    form.reset(); form.querySelectorAll(".has-error").forEach(function (f) { f.classList.remove("has-error"); });
    status.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  UI.observeReveal();
});

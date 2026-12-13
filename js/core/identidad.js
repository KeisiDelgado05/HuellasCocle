/* Identidad visual: portada, NalAI y su editor. Se guarda en LocalStorage (solo este navegador). */
(function () {
  // Clave de guardado e imágenes por defecto
  var HC = window.HC, KEY = "hc_identidad", DEF = ["img/portada/1.jpg", "img/portada/2.jpg", "img/portada/3.jpg"];
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  // Obtiene la ruta correcta de una imagen
  function src(s) { return s.indexOf("data:") === 0 ? s : HC.url(s); }
  function photos(d) { return d.portada && d.portada.length ? d.portada : DEF; }
  // Devuelve la foto de NalAI
  HC.avatar = function () { return load().nalai || HC.url("img/nalai-avatar.jpg"); };

  function carousel(el) {
    // Controla el carrusel de fotos de la portada
    var list = photos(load()), i = 0, timer, many = list.length > 1;
    el.innerHTML = list.map(function (s, n) { return '<img src="' + src(s) + '" alt="Fotografía ' + (n + 1) + ' de la portada"' + (n ? "" : ' class="on"') + ">"; }).join("") +
      (many ? '<div class="car-ui"><button type="button" data-go="-1" aria-label="Foto anterior">‹</button>' +
        list.map(function (s, n) { return '<button type="button" class="dot" data-to="' + n + '" aria-label="Ver foto ' + (n + 1) + '"></button>'; }).join("") +
        '<button type="button" data-go="1" aria-label="Foto siguiente">›</button></div>' : "");
    function show(n) {
      i = (n + list.length) % list.length;
      el.querySelectorAll("img").forEach(function (im, k) { im.classList.toggle("on", k === i); });
      el.querySelectorAll(".dot").forEach(function (b, k) { b.setAttribute("aria-current", k === i); });
    }
    function play() { clearInterval(timer); if (many && !matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(function () { if (!document.hidden) show(i + 1); }, 5500); }
    // Cambia de foto al tocar los controles
    el.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; show(b.dataset.to ? +b.dataset.to : i + +b.dataset.go); play(); });
    show(0); play();
  }

  function shrink(file, max, done) {
    // Prepara la imagen que sube el administrador
    var url = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); done(c.toDataURL("image/webp", .82));
    };
    // Avisa si el archivo no es una imagen
    im.onerror = function () { HC.UI.toast("Ese archivo no es una imagen válida."); };
    im.src = url;
  }

  HC.Identidad = { mount: function (view) {
    // Carga las fotos actuales para editarlas
    var d = load(), list = photos(d).slice(), avatar = d.nalai || "", box = document.createElement("section");
    box.className = "card ident"; view.appendChild(box);
    // Botón para elegir un archivo
    function pick(label, act) { return '<label class="btn btn--outline">' + label + '<input type="file" accept="image/*" data-file="' + act + '" hidden></label>'; }
    function btn(label, act, n) { return '<button type="button" class="btn btn--outline" data-act="' + act + '" data-n="' + n + '">' + label + "</button>"; }
    function draw() {
      box.innerHTML = "<h3>Identidad visual e imágenes</h3><p>Revisa la vista previa y pulsa Guardar. Las imágenes quedan solo en este navegador; no se suben a un servidor.</p><h4>Imágenes de portada</h4><ol>" +
        list.map(function (s, n) { return '<li><img src="' + src(s) + '" alt="Vista previa ' + (n + 1) + '"><div>' + btn("Mover antes", "up", n) + btn("Mover después", "down", n) + pick("Reemplazar", n) + btn("Eliminar", "del", n) + "</div></li>"; }).join("") +
        "</ol>" + pick("Añadir fotografía", "add") + '<h4>Imagen de NalAI</h4><img class="ident-av" src="' + (avatar || HC.url("img/nalai-avatar.jpg")) + '" alt="Vista previa de NalAI"> ' +
        pick("Cambiar imagen", "nalai") + btn("Usar la original", "reset", 0) + "<p>" + btn("Guardar cambios", "save", 0) + "</p>";
    }
    box.addEventListener("change", function (e) {
      var a = e.target.dataset.file, f = e.target.files && e.target.files[0]; if (a == null || !f) return;
      shrink(f, a === "nalai" ? 256 : 1600, function (url) { if (a === "nalai") avatar = url; else if (a === "add") list.push(url); else list[+a] = url; draw(); });
    // Guarda o actualiza los cambios del editor
    });
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b) return;
      var a = b.dataset.act, n = +b.dataset.n, to = a === "up" ? n - 1 : n + 1;
      if ((a === "up" || a === "down") && to >= 0 && to < list.length) list.splice(to, 0, list.splice(n, 1)[0]);
      if (a === "del") list.splice(n, 1);
      if (a === "reset") avatar = "";
      if (a === "save") {
        try { localStorage.setItem(KEY, JSON.stringify({ portada: list, nalai: avatar })); HC.UI.toast("Imágenes guardadas."); if (!list.length) list = DEF.slice(); }
        catch (err) { HC.UI.toast("No hay espacio suficiente. Usa menos fotos o más pequeñas."); }
      }
      draw();
    });
    draw();
  } };
  document.addEventListener("DOMContentLoaded", function () { var el = document.getElementById("carrusel"); if (el) carousel(el); });
})();

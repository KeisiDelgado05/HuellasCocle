/* Movimiento sutil del escenario 3D de la portada. */
(function () {
  // Busca el escenario 3D de la portada
  var scene = document.querySelector('[data-tilt-scene]');
  // No hace nada si no existe o se prefiere menos movimiento
  if (!scene || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Parte que se va a inclinar
  var platform = scene.querySelector('.pet-world__platform');
  if (!platform) return;
  // Reacciona al mover el puntero
  scene.addEventListener('pointermove', function (event) {
    // En pantallas táctiles se desactiva
    if (event.pointerType === 'touch') return;
    // Calcula la posición del puntero dentro del escenario
    var rect = scene.getBoundingClientRect();
    var x = (event.clientX - rect.left) / rect.width - .5;
    var y = (event.clientY - rect.top) / rect.height - .5;
    // Guarda el ángulo de giro
    platform.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
    // Inclina la plataforma
    platform.style.transform = 'rotateX(57deg) rotateZ(-28deg) rotateY(' + (x * 7).toFixed(2) + 'deg) translate3d(' + (x * 5).toFixed(1) + 'px,' + (y * 5).toFixed(1) + 'px,5px)';
  });
  // Al salir el puntero se reinicia
  scene.addEventListener('pointerleave', function () {
    // Vuelve a la posición original
    platform.style.transform = '';
    platform.style.removeProperty('--ry');
  });
})();

/* Movimiento sutil del escenario 3D de la portada. */
(function () {
  var scene = document.querySelector('[data-tilt-scene]');
  if (!scene || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var platform = scene.querySelector('.pet-world__platform');
  if (!platform) return;
  scene.addEventListener('pointermove', function (event) {
    if (event.pointerType === 'touch') return;
    var rect = scene.getBoundingClientRect();
    var x = (event.clientX - rect.left) / rect.width - .5;
    var y = (event.clientY - rect.top) / rect.height - .5;
    platform.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
    platform.style.transform = 'rotateX(57deg) rotateZ(-28deg) rotateY(' + (x * 7).toFixed(2) + 'deg) translate3d(' + (x * 5).toFixed(1) + 'px,' + (y * 5).toFixed(1) + 'px,5px)';
  });
  scene.addEventListener('pointerleave', function () {
    platform.style.transform = '';
    platform.style.removeProperty('--ry');
  });
})();

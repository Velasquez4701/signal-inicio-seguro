/* Signal Inicio Seguro · TB2 · js/pantallas/comun.js
   Pinta los íconos declarados con data-icono="nombre". */
(function () {
  'use strict';
  document.querySelectorAll('[data-icono]').forEach(function (el) {
    var svg = window.UI.iconos[el.dataset.icono];
    if (svg) el.insertAdjacentHTML('afterbegin', svg);
  });
})();

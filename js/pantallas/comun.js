/* Signal Inicio Seguro · TB2 · js/pantallas/comun.js
   Comportamiento común a todas las pantallas:
   - Pinta los íconos declarados con data-icono="nombre".
   - «Volver» (data-volver) regresa a la pantalla de donde vino la
     persona, como la acción «Volver» del prototipo de Figma; si se
     abrió directo, va al enlace de respaldo (href).
   - Marca la pestaña activa de la barra inferior. */
(function () {
  'use strict';

  function pintarIconos(raiz) {
    (raiz || document).querySelectorAll('[data-icono]:not([data-icono-listo])').forEach(function (el) {
      var svg = window.UI.iconos[el.dataset.icono];
      if (svg) el.insertAdjacentHTML('afterbegin', svg);
      el.dataset.iconoListo = '';
    });
  }
  window.UI.pintarIconos = pintarIconos;
  pintarIconos();

  function vieneDeLaApp() {
    try { return document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1; }
    catch (e) { return false; }
  }

  // Pantallas que aún se están programando: avisan en vez de dar error.
  // Se quitan de la lista a medida que se publican.
  var PRONTO = ['privacidad-dato.html', 'editar-perfil.html', 'qr.html', 'chequeo.html', 'mi-seguridad.html',
                'solicitud.html', 'alerta.html', 'bloqueados.html'];

  document.addEventListener('click', function (e) {
    var volver = e.target.closest('[data-volver]');
    if (volver && vieneDeLaApp()) { e.preventDefault(); history.back(); return; }
    var enlace = e.target.closest('a[href]');
    if (enlace && PRONTO.indexOf(enlace.getAttribute('href').split('#')[0]) !== -1) {
      e.preventDefault();
      window.UI.aviso('Esta pantalla llega en el próximo avance del prototipo.');
    }
  });

  var pagina = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.barra-pestanas a').forEach(function (a) {
    if (a.getAttribute('href') === pagina) a.setAttribute('aria-current', 'page');
  });
})();

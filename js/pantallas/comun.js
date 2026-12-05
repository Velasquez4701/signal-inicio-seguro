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
  var PRONTO = [];

  document.addEventListener('click', function (e) {
    var volver = e.target.closest('[data-volver]');
    if (volver && vieneDeLaApp()) { e.preventDefault(); history.back(); return; }
    var enlace = e.target.closest('a[href]');
    if (enlace && PRONTO.indexOf(enlace.getAttribute('href').split('#')[0]) !== -1) {
      e.preventDefault();
      window.UI.aviso('Esta pantalla llega en el próximo avance del prototipo.');
    }
  });

  /* Aviso que se muestra en la pantalla siguiente (por ejemplo, al
     aceptar una solicitud y volver a Chats). Si trae una copia del
     estado, el aviso ofrece Deshacer. */
  window.UI.avisarAlLlegar = function (texto, copia) {
    try { sessionStorage.setItem('sis:aviso', JSON.stringify({ texto: texto, copia: copia || null })); } catch (e) { /* */ }
  };
  try {
    var pendiente = JSON.parse(sessionStorage.getItem('sis:aviso') || 'null');
    sessionStorage.removeItem('sis:aviso');
    if (pendiente) {
      setTimeout(function () {
        window.UI.aviso(pendiente.texto, pendiente.copia ? {
          alDeshacer: function () { window.Estado.restaurar(pendiente.copia); window.UI.aviso('Listo, se deshizo.'); }
        } : {});
      }, 300);
    }
  } catch (e) { /* sin almacenamiento */ }

  /* Casilla de la demo «Simular sin conexión» (solo prototipo). */
  document.querySelectorAll('[data-demo-conexion]').forEach(function (c) {
    c.checked = !window.Gestos.enLinea();
    c.addEventListener('change', function () { window.Gestos.simularSinConexion(c.checked); });
  });

  var pagina = location.pathname.split('/').pop() || 'index.html';

  /* Dentro del celular de la página de presentación (escritorio):
     se ocultan las opciones de la demo (siguen en Ajustes) y se avisa
     a la página qué pantalla está abierta para resaltar su tarjeta. */
  if (window.self !== window.top) {
    document.documentElement.classList.add('en-presentacion');
    try { window.parent.postMessage({ tipo: 'sis:pantalla', pagina: pagina }, '*'); } catch (e) { /* */ }
  }

  document.querySelectorAll('.barra-pestanas a').forEach(function (a) {
    if (a.getAttribute('href') === pagina) a.setAttribute('aria-current', 'page');
  });
})();

/* Signal Inicio Seguro · TB2 · js/presentacion.js
   Página de presentación (pantallas grandes):
   - Escala la app para que se vea como en un celular de 390 px.
   - Las tarjetas de gestos cambian la pantalla del celular con un
     fundido y quedan resaltadas.
   - La app avisa qué pantalla está abierta (comun.js) y aquí se
     resalta la tarjeta que corresponde.
   - Los bloques de «Cómo lo hicimos» aparecen al bajar. */
(function () {
  'use strict';

  var ANCHO_APP = 390;   // ancho lógico de la app, como un iPhone
  var marco = document.getElementById('app-marco');
  var app = document.getElementById('app');
  var tarjetas = Array.prototype.slice.call(document.querySelectorAll('.vidrio'));
  var reducir = window.matchMedia('(prefers-reduced-motion: reduce)');

  function ajustar() {
    var escala = marco.clientWidth / ANCHO_APP;
    app.style.width = ANCHO_APP + 'px';
    app.style.height = (marco.clientHeight / escala) + 'px';
    app.style.transform = 'scale(' + escala + ')';
  }
  ajustar();
  window.addEventListener('resize', ajustar);

  function marcar(tarjeta) {
    tarjetas.forEach(function (t) { t.setAttribute('aria-pressed', String(t === tarjeta)); });
  }

  function irA(pagina, tarjeta) {
    marcar(tarjeta || null);
    if (reducir.matches) { app.src = pagina; return; }
    marco.classList.add('cambiando');
    setTimeout(function () { app.src = pagina; }, 200);
  }

  app.addEventListener('load', function () { marco.classList.remove('cambiando'); });

  document.querySelectorAll('[data-pantalla]').forEach(function (b) {
    b.addEventListener('click', function () {
      irA(b.dataset.pantalla, b.classList.contains('vidrio') ? b : null);
      if (!b.classList.contains('vidrio')) app.focus();
    });
  });

  // Si la persona navega dentro del celular, se resalta la tarjeta de esa pantalla.
  window.addEventListener('message', function (e) {
    if (!e.data || e.data.tipo !== 'sis:pantalla' || e.source !== app.contentWindow) return;
    var activa = tarjetas.filter(function (t) { return t.getAttribute('aria-pressed') === 'true'; })[0];
    if (activa && activa.dataset.pantalla === e.data.pagina) return;
    marcar(tarjetas.filter(function (t) { return t.dataset.pantalla === e.data.pagina; })[0] || null);
  });

  // Código QR hacia la demo publicada
  if (window.qrcode) {
    var q = window.qrcode(0, 'M');
    q.addData('https://velasquez4701.github.io/signal-inicio-seguro/');
    q.make();
    document.getElementById('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }

  // Aparecer al bajar
  var bloques = document.querySelectorAll('.revelar');
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visible'); obs.unobserve(en.target); }
      });
    }, { threshold: .15 });
    bloques.forEach(function (b) { obs.observe(b); });
  } else {
    bloques.forEach(function (b) { b.classList.add('visible'); });
  }
})();

/* =========================================================
   Signal Inicio Seguro · TB2 · js/gestos/nucleo.js
   Utilidades compartidas por los 3 reconocedores de gestos.
   Se usan scripts clásicos (sin módulos) para que el prototipo
   también abra con doble clic, sin servidor.
   ========================================================= */
(function () {
  'use strict';

  var Gestos = window.Gestos = window.Gestos || {};

  /** Distancia (px) que hay que mover antes de decidir el eje del gesto. */
  Gestos.UMBRAL_EJE = 10;

  /** ¿El usuario pidió reducir movimiento? Se consulta en cada uso. */
  Gestos.movimientoReducido = function () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /** Vibración corta como confirmación háptica (solo si el equipo la admite). */
  Gestos.vibrar = function (ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms || 12); } catch (e) { /* sin háptica */ }
  };

  /** Anuncia un texto a lectores de pantalla mediante una región aria-live. */
  Gestos.anunciar = function (texto) {
    var region = document.getElementById('anuncios');
    if (!region) {
      region = document.createElement('div');
      region.id = 'anuncios';
      region.className = 'sr-only';
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }
    region.textContent = '';
    // El pequeño retraso obliga al lector a leer el texto aunque se repita.
    setTimeout(function () { region.textContent = texto; }, 30);
  };

  /**
   * Decide el eje dominante de un movimiento.
   * @returns {'x'|'y'|null} null mientras no se supere UMBRAL_EJE.
   */
  Gestos.decidirEje = function (dx, dy) {
    if (Math.abs(dx) < Gestos.UMBRAL_EJE && Math.abs(dy) < Gestos.UMBRAL_EJE) return null;
    return Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
  };

  /** Resistencia elástica: cuanto más se tira, menos avanza (sensación física). */
  Gestos.resistencia = function (distancia, maximo) {
    if (distancia <= 0) return 0;
    return maximo * (1 - Math.exp(-distancia / maximo));
  };

  /* La simulación «sin conexión» de la demo se mantiene al cambiar de pantalla. */
  try {
    if (sessionStorage.getItem('sis:sinConexion') === '1') document.documentElement.dataset.simularSinConexion = 'true';
  } catch (e) { /* sin almacenamiento */ }
  Gestos.simularSinConexion = function (activo) {
    document.documentElement.dataset.simularSinConexion = String(!!activo);
    try { sessionStorage.setItem('sis:sinConexion', activo ? '1' : '0'); } catch (e) { /* */ }
    window.dispatchEvent(new Event(activo ? 'offline' : 'online'));
  };

  /** Lee si la página está en línea; el prototipo permite simular "sin conexión". */
  Gestos.enLinea = function () {
    if (document.documentElement.dataset.simularSinConexion === 'true') return false;
    return navigator.onLine !== false;
  };
})();

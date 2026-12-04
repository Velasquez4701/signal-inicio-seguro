/* =========================================================
   G2 · Mantener pulsado (long press)
   Uso: «Así te ven» P04 → mantener pulsado un dato del perfil abre
   la hoja "¿Quién ve tu <dato>?" (HU03/HU04) sin salir de la vista previa.

   Comportamiento:
   - Al presionar se marca data-pulsando="true": el CSS dibuja una barra
     que se llena durante 500 ms (el usuario ve que "algo va a pasar").
   - Si el dedo se mueve más de 10 px (está haciendo scroll), se levanta
     antes de tiempo o el sistema cancela el puntero, no pasa nada.
   - Al completarse: vibración corta, data-activado y se llama alActivar.
     El "click" que sigue se anula para no disparar dos acciones.
   - Se bloquea el menú contextual del navegador sobre el elemento.
   - Teclado: la tecla Menú contextual o Mayús+F10 activan lo mismo.
   ========================================================= */
(function () {
  'use strict';

  var Gestos = window.Gestos;

  // Un solo oyente de scroll para todas las filas: si la página se
  // desplaza, se cancela cualquier pulsación en curso.
  var enCurso = new Set();
  window.addEventListener('scroll', function () {
    enCurso.forEach(function (fn) { fn(); });
  }, { passive: true });

  /**
   * @param {HTMLElement} el
   * @param {Object} op
   * @param {number}   [op.duracion=500]   ms que hay que mantener
   * @param {number}   [op.tolerancia=10]  px de movimiento permitidos
   * @param {function} op.alActivar        (el, origen) => void; origen: 'puntero'|'teclado'
   */
  Gestos.mantenerPulsado = function (el, op) {
    op = op || {};
    var duracion = op.duracion || 500;
    var tolerancia = op.tolerancia || 10;
    var temporizador = null, x0 = 0, y0 = 0, id = null, activado = false;

    el.style.setProperty('--duracion-pulsar', duracion + 'ms');

    function limpiar() {
      clearTimeout(temporizador);
      temporizador = null;
      enCurso.delete(limpiar);
      el.dataset.pulsando = 'false';
    }

    function alBajar(e) {
      if (e.button !== undefined && e.button !== 0) return;
      if (e.target.closest('button, a')) return;     // los botones visibles tienen su propio toque
      activado = false; id = e.pointerId;
      x0 = e.clientX; y0 = e.clientY;
      el.dataset.pulsando = 'true';
      enCurso.add(limpiar);
      temporizador = setTimeout(function () {
        activado = true;
        limpiar();
        el.dataset.activado = 'true';
        setTimeout(function () { el.dataset.activado = 'false'; }, 400);
        Gestos.vibrar(18);
        op.alActivar(el, 'puntero');
      }, duracion);
    }

    function alMover(e) {
      if (!temporizador || e.pointerId !== id) return;
      if (Math.hypot(e.clientX - x0, e.clientY - y0) > tolerancia) limpiar();
    }

    function alSoltar() { if (temporizador) limpiar(); }

    function alClick(e) {
      if (activado) { e.preventDefault(); e.stopPropagation(); activado = false; }
    }

    function alTecla(e) {
      if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
        e.preventDefault();
        op.alActivar(el, 'teclado');
      }
    }

    el.addEventListener('pointerdown', alBajar);
    el.addEventListener('pointermove', alMover);
    el.addEventListener('pointerup', alSoltar);
    el.addEventListener('pointerleave', alSoltar);
    el.addEventListener('pointercancel', alSoltar);
    el.addEventListener('click', alClick, true);
    el.addEventListener('keydown', alTecla);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    return { cancelar: limpiar };
  };
})();

/* =========================================================
   G1 · Deslizar horizontal (swipe) sobre una tarjeta
   Uso: Solicitudes N08 → derecha = Aceptar (HU07),
        izquierda = Bloquear y reportar (HU10).

   Estructura HTML que espera:
     <article class="deslizable">
       <div class="deslizable__fondo deslizable__fondo--derecha">…</div>
       <div class="deslizable__fondo deslizable__fondo--izquierda">…</div>
       <div class="deslizable__frente">…contenido de la tarjeta…</div>
     </article>

   Comportamiento:
   - Se decide el eje en los primeros 10 px: si es vertical, el gesto
     se abandona y la página hace scroll (o actúa "tirar para actualizar").
   - Mientras se arrastra, el frente sigue al dedo y aparece el fondo con
     la acción; --progreso (0 a 1) agranda el ícono.
   - Al cruzar el umbral (35 % del ancho) vibra una vez y el fondo se
     intensifica (data-listo). Si se vuelve atrás, se desarma.
   - Al soltar: si está armado o fue un movimiento rápido (> 0,6 px/ms)
     se confirma; si no, la tarjeta vuelve a su sitio (soltar a medias
     nunca ejecuta nada).
   ========================================================= */
(function () {
  'use strict';

  var Gestos = window.Gestos;

  /**
   * @param {HTMLElement} raiz  elemento .deslizable
   * @param {Object} op
   * @param {number}   [op.umbral=0.35]      fracción del ancho para armar la acción
   * @param {number}   [op.velocidad=0.6]    px/ms para aceptar un deslizamiento rápido
   * @param {function} [op.permitido]        (direccion) => boolean
   * @param {function} op.alConfirmar        (direccion, control) => void
   * @returns {{destruir: function, salir: function, volver: function}}
   */
  Gestos.deslizar = function (raiz, op) {
    op = op || {};
    var frente = raiz.querySelector('.deslizable__frente');
    var umbral = op.umbral || 0.35;
    var velocidadMin = op.velocidad || 0.6;

    var activo = false, eje = null, id = null;
    var x0 = 0, y0 = 0, dx = 0, t0 = 0, armado = false, ancho = 1;

    function mover(px, animar) {
      frente.style.transition = animar ? 'transform var(--dur-media) var(--curva)' : 'none';
      frente.style.transform = 'translateX(' + px + 'px)';
      var progreso = Math.min(Math.abs(px) / (ancho * umbral), 1);
      raiz.style.setProperty('--progreso', progreso.toFixed(3));
      raiz.dataset.direccion = px > 0 ? 'derecha' : px < 0 ? 'izquierda' : '';
    }

    function volver() {
      armado = false;
      raiz.dataset.listo = 'false';
      mover(0, true);
    }

    /** Saca la tarjeta de la pantalla hacia la dirección indicada. */
    function salir(direccion, alTerminar) {
      var destino = (direccion === 'derecha' ? 1 : -1) * (ancho + 40);
      mover(destino, true);
      var fin = function () {
        frente.removeEventListener('transitionend', fin);
        if (alTerminar) alTerminar();
      };
      if (Gestos.movimientoReducido()) { fin(); return; }
      frente.addEventListener('transitionend', fin);
    }

    function alBajar(e) {
      if (e.button !== undefined && e.button !== 0) return;      // solo botón principal
      if (e.target.closest('button, a, input')) return;           // los botones siguen siendo botones
      activo = true; eje = null; id = e.pointerId;
      x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = performance.now();
      ancho = raiz.getBoundingClientRect().width || 1;
    }

    function alMover(e) {
      if (!activo || e.pointerId !== id) return;
      var mx = e.clientX - x0, my = e.clientY - y0;
      if (!eje) {
        eje = Gestos.decidirEje(mx, my);
        if (!eje) return;
        if (eje === 'y') { activo = false; return; }               // es scroll: no es nuestro gesto
        raiz.setPointerCapture(id);
        raiz.classList.add('deslizable--arrastrando');
      }
      dx = mx;
      var dir = dx > 0 ? 'derecha' : 'izquierda';
      if (op.permitido && !op.permitido(dir)) dx = Gestos.resistencia(Math.abs(dx), 24) * Math.sign(dx);
      mover(dx, false);

      var cruzado = Math.abs(dx) >= ancho * umbral;
      if (cruzado !== armado) {
        armado = cruzado;
        raiz.dataset.listo = String(armado);
        if (armado) Gestos.vibrar(10);
      }
    }

    function alSoltar(e) {
      if (!activo || e.pointerId !== id) return;
      activo = false;
      raiz.classList.remove('deslizable--arrastrando');
      if (eje !== 'x') return;

      var dt = Math.max(performance.now() - t0, 1);
      var rapido = Math.abs(dx) / dt > velocidadMin && Math.abs(dx) > 40;
      var dir = dx > 0 ? 'derecha' : 'izquierda';
      var valido = !op.permitido || op.permitido(dir);

      if ((armado || rapido) && valido) {
        op.alConfirmar(dir, { salir: salir, volver: volver });
      } else {
        volver();                                                   // soltar a medias: no pasa nada
      }
      // Evita que el "click" que sigue al arrastre abra la tarjeta.
      raiz.addEventListener('click', bloquearClick, { capture: true, once: true });
      setTimeout(function () { raiz.removeEventListener('click', bloquearClick, { capture: true }); }, 0);
    }

    function alCancelar() {
      if (!activo) return;
      activo = false;
      raiz.classList.remove('deslizable--arrastrando');
      volver();
    }

    function bloquearClick(e) { e.stopPropagation(); e.preventDefault(); }

    raiz.addEventListener('pointerdown', alBajar);
    raiz.addEventListener('pointermove', alMover);
    raiz.addEventListener('pointerup', alSoltar);
    raiz.addEventListener('pointercancel', alCancelar);

    return {
      salir: salir,
      volver: volver,
      destruir: function () {
        raiz.removeEventListener('pointerdown', alBajar);
        raiz.removeEventListener('pointermove', alMover);
        raiz.removeEventListener('pointerup', alSoltar);
        raiz.removeEventListener('pointercancel', alCancelar);
      }
    };
  };
})();

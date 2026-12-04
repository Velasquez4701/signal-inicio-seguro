/* =========================================================
   G3 · Tirar para actualizar (pull to refresh)
   Uso: Solicitudes N08 → buscar solicitudes nuevas y mostrar
   "Actualizado hace un momento" (visibilidad del estado del sistema).

   Estados (data-estado en la zona):
     reposo → tirando → listo → actualizando → reposo
   - Solo empieza si la página está arriba del todo (scrollY = 0) y el
     primer movimiento es hacia abajo y vertical; si es horizontal se
     deja pasar para que funcione el deslizar de las tarjetas.
   - El contenido baja con resistencia elástica (máx. 110 px).
   - Pasado el umbral (70 px) cambia el texto a "Suelta para buscar"
     y el ícono gira; vibra una vez.
   - Soltar antes del umbral = no pasa nada, el contenido sube.
   - Al soltar armado: spinner + alActualizar(), que devuelve una
     Promesa. El indicador se queda visible hasta que termina.
   - Táctil: touch events (passive:false para impedir el "recargar
     página" nativo). Ratón: pointer events, para la demo en laptop.
   ========================================================= */
(function () {
  'use strict';

  var Gestos = window.Gestos;

  /**
   * @param {HTMLElement} zona       contenedor donde empieza el gesto
   * @param {Object} op
   * @param {HTMLElement} op.indicador   elemento .refrescar
   * @param {HTMLElement} op.objetivo    lo que se desplaza hacia abajo
   * @param {function}    op.alActualizar () => Promise
   * @param {number} [op.umbral=70]
   * @param {number} [op.maximo=110]
   */
  Gestos.tirarParaActualizar = function (zona, op) {
    var umbral = op.umbral || 70, maximo = op.maximo || 110;
    var textoEl = op.indicador.querySelector('.refrescar__texto');
    var estado = 'reposo', y0 = 0, x0 = 0, eje = null, rastreando = false, distancia = 0;

    function fijarEstado(nuevo, texto) {
      estado = nuevo;
      zona.dataset.estado = nuevo;
      if (texto) textoEl.textContent = texto;
    }

    function desplazar(px, animar) {
      var t = animar ? 'transform var(--dur-media) var(--curva)' : 'none';
      op.objetivo.style.transition = t;
      op.indicador.style.transition = animar ? t + ', opacity var(--dur-media)' : 'none';
      op.objetivo.style.transform = px ? 'translateY(' + px + 'px)' : '';
      op.indicador.style.transform = 'translateY(' + (px - 56) + 'px)';
      op.indicador.style.opacity = Math.min(px / umbral, 1);
      op.indicador.style.setProperty('--giro', Math.min(px / umbral, 1) * 180 + 'deg');
    }

    function empezar(x, y) {
      if (estado === 'actualizando') return;
      if ((window.scrollY || document.documentElement.scrollTop) > 0) return;
      rastreando = true; eje = null; x0 = x; y0 = y; distancia = 0;
    }

    /** @returns {boolean} true si el gesto es nuestro (hay que impedir el scroll nativo) */
    function mover(x, y) {
      if (!rastreando) return false;
      var dx = x - x0, dy = y - y0;
      if (!eje) {
        eje = Gestos.decidirEje(dx, dy);
        if (!eje) return false;
        if (eje === 'x' || dy < 0) { rastreando = false; return false; }
        fijarEstado('tirando', 'Tira para buscar solicitudes');
      }
      distancia = Gestos.resistencia(Math.max(dy, 0), maximo);
      desplazar(distancia, false);
      var listo = distancia >= umbral;
      if (listo && estado !== 'listo') { fijarEstado('listo', 'Suelta para buscar'); Gestos.vibrar(10); }
      else if (!listo && estado === 'listo') fijarEstado('tirando', 'Tira para buscar solicitudes');
      return true;
    }

    function terminar() {
      if (!rastreando) return;
      rastreando = false;
      if (estado === 'listo') ejecutar();
      else { fijarEstado('reposo'); desplazar(0, true); }   // soltar a medias: no pasa nada
    }

    /** También lo usa el botón visible "Actualizar" (alternativa accesible). */
    function ejecutar() {
      if (estado === 'actualizando') return Promise.resolve();
      fijarEstado('actualizando', 'Buscando solicitudes…');
      desplazar(64, true);
      Gestos.anunciar('Buscando solicitudes nuevas');
      return Promise.resolve()
        .then(op.alActualizar)
        .catch(function () { /* el error lo muestra la pantalla */ })
        .then(function () { fijarEstado('reposo'); desplazar(0, true); });
    }

    // --- Táctil ---
    zona.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) empezar(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    zona.addEventListener('touchmove', function (e) {
      if (mover(e.touches[0].clientX, e.touches[0].clientY) && e.cancelable) e.preventDefault();
    }, { passive: false });
    zona.addEventListener('touchend', terminar);
    zona.addEventListener('touchcancel', terminar);

    // --- Ratón (demo en laptop / proyector) ---
    zona.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('button, a')) empezar(e.clientX, e.clientY);
    });
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse' && mover(e.clientX, e.clientY)) e.preventDefault();
    });
    window.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') terminar(); });

    fijarEstado('reposo');
    return { actualizar: ejecutar };
  };
})();

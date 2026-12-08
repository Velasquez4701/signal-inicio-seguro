/* =========================================================
   Signal Inicio Seguro · TB2 · js/ui/componentes.js
   Componentes reutilizables: aviso con "Deshacer" (snackbar) y
   hoja inferior (bottom sheet) accesible.
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI = window.UI || {};

  /* ---------------- Aviso con Deshacer ----------------
     H3 Nielsen (control y libertad del usuario): toda acción
     hecha con un gesto se puede revertir durante 6 segundos.   */
  var avisoActual = null;

  UI.aviso = function (texto, op) {
    op = op || {};
    if (avisoActual) avisoActual.cerrar(true);

    var el = document.createElement('div');
    el.className = 'aviso';
    el.setAttribute('role', 'status');
    el.innerHTML = '<span class="aviso__texto"></span>';
    el.querySelector('.aviso__texto').textContent = texto;

    var temporizador;
    var control = {
      cerrar: function (inmediato) {
        clearTimeout(temporizador);
        el.classList.remove('aviso--visible');
        setTimeout(function () { el.remove(); }, inmediato ? 0 : 250);
        if (avisoActual === control) avisoActual = null;
      }
    };

    if (op.alDeshacer) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'aviso__accion';
      b.textContent = 'Deshacer';
      b.addEventListener('click', function () {
        control.cerrar();
        op.alDeshacer();
      });
      el.appendChild(b);
    }

    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('aviso--visible'); });
    temporizador = setTimeout(control.cerrar, op.duracion || 6000);
    window.Gestos.anunciar(texto + (op.alDeshacer ? '. Puedes deshacer.' : ''));
    avisoActual = control;
    return control;
  };

  /* ---------------- Hoja inferior ----------------
     Se abre como diálogo modal: foco atrapado, Escape cierra,
     tocar el fondo cierra y el foco vuelve a quien la abrió.     */
  UI.hoja = function (op) {
    var anterior = document.activeElement;
    var fondo = document.createElement('div');
    fondo.className = 'hoja-fondo';

    var hoja = document.createElement('section');
    hoja.className = 'hoja';
    hoja.setAttribute('role', 'dialog');
    hoja.setAttribute('aria-modal', 'true');
    hoja.setAttribute('aria-labelledby', 'hoja-titulo');
    hoja.innerHTML =
      '<div class="hoja__asa" aria-hidden="true"></div>' +
      (op.icono ? '<div class="hoja__icono hoja__icono--' + (op.tono || 'neutro') + '" aria-hidden="true">' + op.icono + '</div>' : '') +
      '<h2 id="hoja-titulo" class="hoja__titulo"></h2>' +
      (op.texto ? '<p class="hoja__texto"></p>' : '') +
      '<div class="hoja__cuerpo"></div>';
    hoja.querySelector('.hoja__titulo').textContent = op.titulo;
    if (op.texto) hoja.querySelector('.hoja__texto').textContent = op.texto;
    if (op.cuerpo) hoja.querySelector('.hoja__cuerpo').appendChild(op.cuerpo);

    (op.acciones || []).forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'boton boton--bloque ' + (a.clase || '');
      b.textContent = a.texto;
      b.addEventListener('click', function () { cerrar(a.valor); });
      hoja.querySelector('.hoja__cuerpo').appendChild(b);
    });

    var resolver;
    var promesa = new Promise(function (r) { resolver = r; });

    function enfocables() {
      return hoja.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])');
    }

    function alTecla(e) {
      if (e.key === 'Escape') { e.preventDefault(); cerrar(null); }
      if (e.key === 'Tab') {
        var lista = enfocables(), primero = lista[0], ultimo = lista[lista.length - 1];
        if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
      }
    }

    function cerrar(valor) {
      document.removeEventListener('keydown', alTecla);
      fondo.classList.remove('hoja-fondo--visible');
      hoja.classList.remove('hoja--visible');
      setTimeout(function () { fondo.remove(); hoja.remove(); }, 260);
      if (anterior && anterior.focus) anterior.focus();
      resolver(valor);
    }

    fondo.addEventListener('click', function () { cerrar(null); });

    // Protección contra el "toque fantasma": si la hoja se abrió con un
    // gesto (mantener pulsado, deslizar), el dedo sigue en la pantalla y
    // al levantarlo el navegador generaría un click sobre la opción que
    // quedó debajo. Solo se aceptan clicks cuyo toque empezó con la hoja
    // ya abierta, o los del teclado (detail = 0).
    var tocoDentro = false;
    [fondo, hoja].forEach(function (capa) {
      capa.addEventListener('pointerdown', function () { tocoDentro = true; }, true);
      capa.addEventListener('click', function (e) {
        if (!tocoDentro && e.detail !== 0) { e.stopPropagation(); e.preventDefault(); }
      }, true);
    });
    document.addEventListener('keydown', alTecla);
    document.body.appendChild(fondo);
    document.body.appendChild(hoja);
    requestAnimationFrame(function () {
      fondo.classList.add('hoja-fondo--visible');
      hoja.classList.add('hoja--visible');
      var objetivo = hoja.querySelector('[data-enfocar]') || enfocables()[0];
      if (objetivo) objetivo.focus();
    });

    promesa.cerrar = cerrar;
    return promesa;
  };

  /* ---------------- Pista de gesto (primera vez) ----------------
     Los gestos son invisibles: se enseñan con una tarjeta que muestra
     el movimiento en una animación corta. Mejora PU3 del test: la
     pista se retira sola cuando la persona usa el gesto (UI.pista.usada);
     la X solo la oculta en esta visita, para que vuelva a aparecer
     hasta que el gesto se haya usado al menos una vez.            */
  function leerMarca(almacen, k) { try { return almacen.getItem(k) === '1'; } catch (e) { return false; } }
  function marcar(almacen, k) { try { almacen.setItem(k, '1'); } catch (e) { /* sin almacenamiento */ } }

  UI.pista = function (contenedor, clave, html, opciones) {
    opciones = opciones || {};
    if (leerMarca(localStorage, 'pista:' + clave) || leerMarca(sessionStorage, 'pista-cerrada:' + clave)) return;
    var el = document.createElement('div');
    el.className = 'pista';
    el.dataset.pista = clave;
    var demo = opciones.animacion
      ? '<span class="pista__demo pista__demo--' + opciones.animacion + '" aria-hidden="true">' +
        '<span class="pista__tarjeta"></span><span class="pista__dedo"></span></span>'
      : '';
    el.innerHTML = demo + '<div class="pista__texto">' + html + '</div>' +
      '<button type="button" class="boton-icono boton-icono--fantasma" aria-label="Ocultar la pista por ahora">' + UI.iconos.cerrar + '</button>';
    el.querySelector('button').addEventListener('click', function () {
      marcar(sessionStorage, 'pista-cerrada:' + clave);
      el.remove();
    });
    contenedor.prepend(el);
  };

  // La persona usó el gesto: la pista ya cumplió y no vuelve a mostrarse.
  UI.pista.usada = function (clave) {
    marcar(localStorage, 'pista:' + clave);
    var el = document.querySelector('.pista[data-pista="' + clave + '"]');
    if (el) el.remove();
  };

  /* ---------------- Íconos (SVG en línea, trazo 2 px) ---------------- */
  function svg(d) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  UI.iconos = {
    atras: svg('<path d="M19 12H5M12 19l-7-7 7-7"/>'),
    cerrar: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
    info: svg('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'),
    persona: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
    bloquear: svg('<circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/>'),
    flecha: svg('<path d="M12 5v14M19 12l-7 7-7-7"/>'),
    actualizar: svg('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'),
    candado: svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    ojo: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    mundo: svg('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>'),
    grupo: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .6 3.5 2.4 3.5 5.2"/>'),
    familia: svg('<circle cx="7" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><circle cx="12" cy="13" r="2.5"/><path d="M2 20c0-3 2-5 5-5M22 20c0-3-2-5-5-5M8 21c0-2 2-3.5 4-3.5s4 1.5 4 3.5"/>'),
    nube: svg('<path d="M2 2l20 20"/><path d="M8.5 5.6A6 6 0 0 1 18 10h.5a4 4 0 0 1 2.3 7.3M17 19H7a5 5 0 0 1-1.6-9.7"/>'),
    mensaje: svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
    maletin: svg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>'),
    escanear: svg('<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M7 12h10"/>'),
    lapiz: svg('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="m14 6 4 4"/>'),
    buscar: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'),
    telefono: svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'),
    historias: svg('<rect x="7" y="3" width="13" height="18" rx="2"/><path d="M4 5v14"/>'),
    escudo: svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
    escudoCheck: svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
    qr: svg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>'),
    chevron: svg('<path d="m9 6 6 6-6 6"/>'),
    compartir: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>'),
    copiar: svg('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    alerta: svg('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>'),
    mas: svg('<path d="M12 5v14M5 12h14"/>'),
    llave: svg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14 9l2 2"/>'),
    ajustes: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>')
  };
})();

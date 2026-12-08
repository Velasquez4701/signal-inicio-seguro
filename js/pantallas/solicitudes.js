/* =========================================================
   Pantalla N08 · Solicitudes (HU07, HU08, HU10)
   Gestos: G1 deslizar tarjeta · G3 tirar para actualizar
   Datos de ejemplo ficticios (los mismos del prototipo de Figma).
   ========================================================= */
(function () {
  'use strict';

  var Gestos = window.Gestos, UI = window.UI;

  /* ---------------- Estado ---------------- */
  function datosIniciales() {
    return {
      bandeja: 'quiza',
      ultimaActualizacion: Date.now(),
      solicitudes: [
        { id: 's1', bandeja: 'quiza', nombre: 'Número desconocido', detalle: '+62 8•• •••• 219', hora: 'hoy, 10:24',
          mensaje: 'Hola, vi tu perfil y quería proponerte un trabajo desde casa…',
          senales: ['No está en tus contactos', 'Número de otro país (+62)', 'Sin grupos en común', 'Primer mensaje'] },
        { id: 's2', bandeja: 'quiza', nombre: 'Andrea V.', detalle: '@andrea.v', hora: 'ayer, 18:02',
          mensaje: 'Hola, soy del grupo de estudio UX. ¿Me pasas los apuntes de la clase?',
          senales: ['No está en tus contactos', '1 grupo en común: Grupo de estudio UX'] },
        { id: 's3', bandeja: 'spam', nombre: 'Número desconocido', detalle: '+51 9•• ••• 731', hora: 'hoy, 10:31',
          mensaje: 'Hola, te escribimos de tu banco. Tu cuenta será bloqueada hoy. Transfiere S/ 200 para validarla aquí…',
          senales: ['Pide una transferencia de dinero', 'Incluye un enlace desconocido', 'Dice ser un banco desde un número personal'] }
      ],
      // Lo que "llega" al tirar para actualizar (una por vez)
      porLlegar: [
        { id: 's4', bandeja: 'quiza', nombre: 'Carlos M.', detalle: '@carlos.m', hora: 'ahora',
          mensaje: 'Hola Lucía, soy Carlos de la oficina. Me pasaron tu @usuario para coordinar el informe.',
          senales: ['No está en tus contactos', '2 grupos en común'] },
        { id: 's5', bandeja: 'spam', nombre: 'Número desconocido', detalle: '+1 (5••) •••-0192', hora: 'ahora',
          mensaje: '¡Felicidades! Ganaste un celular. Ingresa tus datos en este enlace para reclamarlo.',
          senales: ['Promete un premio', 'Pide datos personales', 'Incluye un enlace desconocido'] }
      ]
    };
  }
  var estado = datosIniciales();

  /* ---------------- Referencias ---------------- */
  var lista = document.getElementById('lista');
  var zona = document.getElementById('zona');
  var tabs = document.querySelectorAll('[role="tab"]');
  var errorEl = document.getElementById('error-conexion');
  var actualizadoEl = document.getElementById('actualizado');
  var btnActualizar = document.getElementById('btn-actualizar');

  /* ---------------- Utilidades ---------------- */
  function buscar(id) { return estado.solicitudes.filter(function (s) { return s.id === id; })[0]; }
  function quitar(id) {
    var i = estado.solicitudes.findIndex(function (s) { return s.id === id; });
    var s = estado.solicitudes.splice(i, 1)[0];
    return { solicitud: s, indice: i };
  }
  function restaurar(registro) {
    estado.solicitudes.splice(registro.indice, 0, registro.solicitud);
    pintar();
  }
  function quien(s) { return s.nombre === 'Número desconocido' ? s.detalle : s.nombre; }

  function tiempoRelativo(ms) {
    var seg = Math.round((Date.now() - ms) / 1000);
    if (seg < 45) return 'hace un momento';
    var min = Math.round(seg / 60);
    return 'hace ' + min + (min === 1 ? ' minuto' : ' minutos');
  }

  /* ---------------- Pintar ---------------- */
  function pintar() {
    var enBandeja = estado.solicitudes.filter(function (s) { return s.bandeja === estado.bandeja; });
    var conteo = { quiza: 0, spam: 0 };
    estado.solicitudes.forEach(function (s) { conteo[s.bandeja]++; });

    tabs.forEach(function (t) {
      var b = t.dataset.bandeja, sel = b === estado.bandeja;
      t.setAttribute('aria-selected', String(sel));
      t.tabIndex = sel ? 0 : -1;
      t.textContent = (b === 'quiza' ? 'Quizá conozcas' : 'Spam') + ' (' + conteo[b] + ')';
    });
    document.getElementById('panel-bandeja').setAttribute('aria-labelledby', estado.bandeja === 'quiza' ? 'tab-quiza' : 'tab-spam');
    actualizadoEl.textContent = 'Actualizado ' + tiempoRelativo(estado.ultimaActualizacion) + ' · tira hacia abajo para buscar';

    lista.innerHTML = '';
    if (!enBandeja.length) {
      lista.innerHTML =
        '<li class="vacio"><div class="vacio__icono">' + UI.iconos.mensaje + '</div>' +
        '<h2>' + (estado.bandeja === 'quiza' ? 'No tienes solicitudes nuevas' : 'No hay mensajes en Spam') + '</h2>' +
        '<p>Cuando alguien que no está en tus contactos te escriba, aparecerá aquí y podrás decidir antes de responder.</p></li>';
      return;
    }
    enBandeja.forEach(function (s) { lista.appendChild(crearTarjeta(s)); });
  }

  function crearTarjeta(s) {
    var esSpam = s.bandeja === 'spam';
    var textoDerecha = esSpam ? 'No es spam' : 'Aceptar';
    var li = document.createElement('li');
    li.innerHTML =
      '<article class="deslizable solicitud" data-id="' + s.id + '" aria-labelledby="t-' + s.id + '" ' +
      'aria-describedby="d-' + s.id + '" aria-roledescription="solicitud deslizable">' +
        '<div class="deslizable__fondo deslizable__fondo--derecha" aria-hidden="true">' + UI.iconos.check +
          '<span class="previo">' + textoDerecha + '</span><span class="listo">Suelta para ' + textoDerecha.toLowerCase() + '</span></div>' +
        '<div class="deslizable__fondo deslizable__fondo--izquierda" aria-hidden="true">' +
          '<span class="previo">Bloquear y reportar</span><span class="listo">Suelta para bloquear</span>' + UI.iconos.bloquear + '</div>' +
        '<div class="deslizable__frente">' +
          '<div class="solicitud__cabecera"><span class="avatar">' + UI.iconos.persona + '</span>' +
            '<div><h2 class="solicitud__nombre" id="t-' + s.id + '"></h2><p class="solicitud__meta"></p></div></div>' +
          '<p class="solicitud__mensaje"></p>' +
          '<ul class="chips" aria-label="Señales"></ul>' +
          '<p class="sr-only" id="d-' + s.id + '">Desliza a la derecha para ' + textoDerecha.toLowerCase() +
            ' o a la izquierda para bloquear y reportar. También puedes usar los botones.</p>' +
          '<div class="solicitud__acciones">' +
            '<button type="button" class="boton boton--primario" data-accion="revisar">Revisar</button>' +
            '<button type="button" class="boton" data-accion="eliminar">Eliminar</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    var art = li.firstChild;
    art.querySelector('.solicitud__nombre').textContent = s.nombre;
    art.querySelector('.solicitud__meta').textContent = s.detalle + ' · ' + s.hora;
    art.querySelector('.solicitud__mensaje').textContent = '“' + s.mensaje + '”';
    var chips = art.querySelector('.chips');
    if (s.nueva) chips.insertAdjacentHTML('beforeend', '<li class="chip chip--nueva">Nueva</li>');
    s.senales.forEach(function (t) {
      var c = document.createElement('li'); c.className = 'chip'; c.textContent = t; chips.appendChild(c);
    });

    // G1 · Deslizar
    var control = Gestos.deslizar(art, {
      alConfirmar: function (dir, ctl) {
        UI.pista.usada('deslizar');
        if (dir === 'derecha') ctl.salir('derecha', function () { esSpam ? noEsSpam(s.id) : aceptar(s.id); });
        else bloquear(s.id, ctl);
      }
    });

    art.querySelector('[data-accion="revisar"]').addEventListener('click', function () { revisar(s.id, control); });
    art.querySelector('[data-accion="eliminar"]').addEventListener('click', function () {
      control.salir('izquierda', function () { eliminar(s.id); });
    });
    return li;
  }

  /* ---------------- Acciones (cada una con Deshacer) ---------------- */
  function aceptar(id) {
    var r = quitar(id); pintar();
    UI.aviso('Aceptaste a ' + quien(r.solicitud) + '. Ahora verá que leíste su mensaje.', { alDeshacer: function () { restaurar(r); } });
  }
  function noEsSpam(id) {
    var s = buscar(id); s.bandeja = 'quiza'; pintar();
    UI.aviso('Movida a Quizá conozcas.', { alDeshacer: function () { s.bandeja = 'spam'; pintar(); } });
  }
  function eliminar(id) {
    var r = quitar(id); pintar();
    UI.aviso('Solicitud eliminada. No se avisó a la otra persona.', { alDeshacer: function () { restaurar(r); } });
  }

  /** HU10: una sola confirmación antes de bloquear y reportar. */
  function bloquear(id, ctl) {
    var s = buscar(id);
    UI.hoja({
      icono: UI.iconos.bloquear, tono: 'peligro',
      titulo: '¿Bloquear y reportar este número?',
      texto: 'No podrá escribirte ni llamarte. El mensaje se envía como reporte y la persona no verá tus datos.',
      acciones: [
        { texto: 'Sí, bloquear y reportar', valor: 'si', clase: 'boton--peligro' },
        { texto: 'Cancelar', valor: null }
      ]
    }).then(function (v) {
      if (v !== 'si') { ctl.volver(); Gestos.anunciar('Cancelado. La solicitud sigue aquí.'); return; }
      ctl.salir('izquierda', function () {
        var r = quitar(id); pintar();
        var pendiente = !Gestos.enLinea();
        UI.aviso(pendiente
          ? 'Bloqueaste a ' + quien(s) + '. El reporte se enviará al reconectar.'
          : 'Bloqueaste y reportaste a ' + quien(s) + '. Ya no puede escribirte.',
          { alDeshacer: function () { restaurar(r); } });
      });
    });
  }

  /** Alternativa sin gestos (y ruta principal de HU07): las 3 acciones visibles. */
  function revisar(id, ctl) {
    var s = buscar(id), esSpam = s.bandeja === 'spam';
    UI.hoja({
      icono: UI.iconos.persona,
      titulo: s.nombre,
      texto: s.detalle + ' · “' + s.mensaje + '”',
      acciones: [
        { texto: esSpam ? 'No es spam' : 'Aceptar', valor: 'aceptar', clase: 'boton--primario' },
        { texto: 'Eliminar', valor: 'eliminar' },
        { texto: 'Bloquear y reportar', valor: 'bloquear', clase: 'boton--peligro' }
      ]
    }).then(function (v) {
      if (v === 'aceptar') ctl.salir('derecha', function () { esSpam ? noEsSpam(id) : aceptar(id); });
      if (v === 'eliminar') ctl.salir('izquierda', function () { eliminar(id); });
      if (v === 'bloquear') bloquear(id, ctl);
    });
  }

  /* ---------------- G3 · Tirar para actualizar ---------------- */
  function buscarNuevas() {
    errorEl.hidden = true;
    btnActualizar.setAttribute('aria-busy', 'true');
    return new Promise(function (ok, falla) {
      setTimeout(function () {
        btnActualizar.removeAttribute('aria-busy');
        if (!Gestos.enLinea()) {
          errorEl.hidden = false;
          errorEl.innerHTML = '<span>' + UI.iconos.nube + '</span><span>Sin conexión. No se pudieron buscar solicitudes. ' +
            'Lo que ves es de ' + tiempoRelativo(estado.ultimaActualizacion) + '.</span>' +
            '<button type="button" class="boton-texto">Reintentar</button>';
          errorEl.querySelector('button').addEventListener('click', function () { refresco.actualizar(); });
          falla(new Error('sin conexión'));
          return;
        }
        estado.ultimaActualizacion = Date.now();
        estado.solicitudes.forEach(function (s) { s.nueva = false; });
        var nueva = estado.porLlegar.shift();
        if (nueva) {
          nueva.nueva = true;
          estado.solicitudes.unshift(nueva);
          estado.bandeja = nueva.bandeja;
          pintar();
          UI.aviso('1 solicitud nueva en ' + (nueva.bandeja === 'spam' ? 'Spam' : 'Quizá conozcas') + '.');
        } else {
          pintar();
          UI.aviso('No hay solicitudes nuevas.');
        }
        ok();
      }, 1200);
    });
  }

  var refresco = Gestos.tirarParaActualizar(zona, {
    indicador: zona.querySelector('.refrescar'),
    objetivo: document.getElementById('zona-contenido'),
    alActualizar: buscarNuevas
  });
  btnActualizar.addEventListener('click', function () { refresco.actualizar(); });

  /* ---------------- Pestañas (con flechas de teclado) ---------------- */
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { estado.bandeja = t.dataset.bandeja; pintar(); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var otro = tabs[(i + 1) % tabs.length];
      estado.bandeja = otro.dataset.bandeja; pintar(); otro.focus();
    });
  });

  /* ---------------- Demo ---------------- */
  document.getElementById('sin-conexion').addEventListener('change', function (e) {
    Gestos.simularSinConexion(e.target.checked);
    if (!e.target.checked) errorEl.hidden = true;
  });
  document.getElementById('reiniciar').addEventListener('click', function () {
    try {
      localStorage.removeItem('pista:deslizar'); localStorage.removeItem('pista:tirar');
      sessionStorage.removeItem('pista-cerrada:deslizar');
    } catch (e) { /* */ }
    Gestos.simularSinConexion(false);
    location.reload();
  });
  window.addEventListener('online', function () { errorEl.hidden = true; });
  document.getElementById('sin-conexion').checked = !Gestos.enLinea();
  setInterval(function () {
    actualizadoEl.textContent = 'Actualizado ' + tiempoRelativo(estado.ultimaActualizacion) + ' · tira hacia abajo para buscar';
  }, 30000);

  UI.pista(document.getElementById('pistas'), 'deslizar',
    'Desliza una solicitud: <kbd>→ Aceptar</kbd> · <kbd>← Bloquear</kbd>. Tira hacia abajo para buscar nuevas.',
    { animacion: 'deslizar' });

  pintar();
})();

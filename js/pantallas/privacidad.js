/* =========================================================
   Pantalla N07 · Privacidad (HU03, HU04, HU06, HU07)
   Secciones en lenguaje del usuario (Instagram) con el valor
   actual de cada dato (WhatsApp). Los datos llevan a «Privacidad
   de mi perfil» (P03) y los permisos se cambian en una hoja.
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;

  var AJUSTES = {
    mensajesDesconocidos: {
      titulo: '¿Qué pasa con los mensajes de desconocidos?', icono: 'mensaje',
      opciones: [
        { valor: 'solicitudes', texto: 'A Solicitudes', ayuda: 'Llegan aparte y no saben si los viste (recomendado)', icono: 'escudoCheck' },
        { valor: 'chats', texto: 'Directo a Chats', ayuda: 'Llegan junto con tus conversaciones', icono: 'mensaje' }
      ]
    },
    grupos: {
      titulo: '¿Quién puede agregarte a grupos?', icono: 'grupo',
      opciones: [
        { valor: 'todos', texto: 'Todos', ayuda: 'Cualquier persona con tu @usuario', icono: 'mundo' },
        { valor: 'contactos', texto: 'Contactos', ayuda: 'Solo quienes tienes guardados', icono: 'grupo' },
        { valor: 'nadie', texto: 'Nadie', ayuda: 'Te llega una invitación que puedes aceptar', icono: 'candado' }
      ]
    },
    llamadas: {
      titulo: '¿Quién puede llamarte?', icono: 'telefono',
      opciones: [
        { valor: 'todos', texto: 'Todos', ayuda: 'Cualquier persona con tu @usuario', icono: 'mundo' },
        { valor: 'contactos', texto: 'Contactos', ayuda: 'Solo quienes tienes guardados', icono: 'grupo' },
        { valor: 'nadie', texto: 'Nadie', ayuda: 'Nadie puede llamarte', icono: 'candado' }
      ]
    }
  };

  function textoOpcion(clave, valor) {
    return AJUSTES[clave].opciones.filter(function (o) { return o.valor === valor; })[0].texto;
  }

  function pintar() {
    var e = Estado.leer();
    document.getElementById('revision').hidden = e.revisionOculta;

    var ul = document.getElementById('datos');
    ul.innerHTML = '';
    Estado.datosActivos().forEach(function (d) {
      var li = document.createElement('li');
      li.innerHTML = '<a class="fila" href="privacidad-dato.html#' + d.id + '"><span class="fila__texto">Quién ve ' + d.frase + '</span>' +
        '<span class="fila__valor">' + Estado.NIVELES[e.niveles[d.id]].texto + '</span>' +
        '<span class="fila__chevron">' + UI.iconos.chevron + '</span></a>';
      ul.appendChild(li);
    });

    document.querySelectorAll('[data-ajuste]').forEach(function (b) {
      var clave = b.dataset.ajuste, texto = textoOpcion(clave, e[clave]);
      b.querySelector('.fila__valor').textContent = texto;
      b.setAttribute('aria-label', b.querySelector('.fila__texto').textContent + ': ' + texto + '. Cambiar');
    });
    document.getElementById('ayuda-desconocidos').textContent = e.mensajesDesconocidos === 'solicitudes'
      ? 'Los mensajes de desconocidos llegan a Solicitudes y no saben si los viste.'
      : 'Los mensajes de desconocidos llegan directo a Chats. Te recomendamos enviarlos a Solicitudes.';
    document.getElementById('v-pin').innerHTML = e.pin
      ? '<span class="insignia insignia--ok">Creado</span>' : '<span class="insignia insignia--pendiente">Pendiente</span>';
  }
  Estado.alCambiar(pintar);
  pintar();

  document.querySelectorAll('[data-ajuste]').forEach(function (b) {
    b.addEventListener('click', function () {
      var clave = b.dataset.ajuste, a = AJUSTES[clave], actual = Estado.leer()[clave];
      UI.elegirOpcion({ icono: a.icono, titulo: a.titulo, opciones: a.opciones, actual: actual }).then(function (v) {
        if (!v || v === actual) return;
        var deshacer = Estado.cambiar(function (s) { s[clave] = v; });
        UI.aviso(b.querySelector('.fila__texto').textContent + ': ' + textoOpcion(clave, v) + '.', { alDeshacer: deshacer });
      });
    });
  });

  document.getElementById('cerrar-revision').addEventListener('click', function () {
    var deshacer = Estado.cambiar(function (s) { s.revisionOculta = true; });
    UI.aviso('Ocultaste la revisión. Está también en Ajustes › Chequeo de privacidad.', { alDeshacer: deshacer });
  });
})();

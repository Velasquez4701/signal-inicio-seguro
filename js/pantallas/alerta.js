/* =========================================================
   Pantalla P08 · Alerta de posible estafa (HU08)
   Criterios:
   - Una alerta tranquila explica las señales del mensaje.
   - Se puede bloquear y reportar (HU10) u ocultar la alerta
     después de confirmarlo.
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;

  function pintar() {
    var estado = Estado.leer().estafa;
    document.getElementById('alerta').hidden = estado !== 'activa';
    document.getElementById('alerta-oculta').hidden = estado !== 'ignorada';
    document.getElementById('bloqueado').hidden = estado !== 'bloqueada';
    document.getElementById('escribir').hidden = estado === 'bloqueada';
  }
  Estado.alCambiar(pintar);
  pintar();

  document.getElementById('bloquear').addEventListener('click', function () { UI.bloqueo.confirmar('estafa'); });

  // Ocultar la alerta pide confirmación porque deja el mensaje sin aviso.
  document.getElementById('ignorar').addEventListener('click', function () {
    UI.hoja({
      icono: UI.iconos.alerta,
      titulo: '¿Ocultar la alerta?',
      texto: 'El mensaje seguirá en el chat sin el aviso. Aun así, no abras el enlace ni envíes dinero.',
      acciones: [
        { texto: 'Mantener la alerta', valor: null, clase: 'boton--primario' },
        { texto: 'Sí, ocultar', valor: 'si' }
      ]
    }).then(function (v) {
      if (v !== 'si') return;
      var deshacer = Estado.cambiar(function (s) { s.estafa = 'ignorada'; });
      UI.aviso('Ocultaste la alerta de este chat.', { alDeshacer: deshacer });
    });
  });
  document.getElementById('mostrar-alerta').addEventListener('click', function () {
    Estado.cambiar(function (s) { s.estafa = 'activa'; });
  });

  // El prototipo no envía mensajes: solo lo explica.
  document.getElementById('escribir').addEventListener('submit', function (ev) {
    ev.preventDefault();
    UI.aviso('En el prototipo los mensajes no se envían.');
  });
})();

/* =========================================================
   Pantalla P09b · PIN de registro (HU09)
   «¿Qué es esto?» explica el PIN en palabras simples sin salir de
   la pantalla. Si los PIN no coinciden, el error lo dice en línea.
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;
  var pin = document.getElementById('pin'), pin2 = document.getElementById('pin2');

  if (Estado.leer().pin) document.getElementById('titulo').textContent = 'Cambia tu PIN de registro';

  document.getElementById('que-es').addEventListener('click', function () {
    var cuerpo = document.createElement('div');
    cuerpo.className = 'texto-centrado';
    cuerpo.innerHTML = '<p>Es una clave de 4 a 6 números que solo tú conoces.<br><strong>No es la clave para desbloquear tu celular.</strong></p>' +
      '<p>Sirve para que nadie pueda usar tu número en otro teléfono, aunque tenga tu chip. De vez en cuando te la pediremos para que no la olvides.</p>';
    UI.hoja({ icono: UI.iconos.llave, titulo: '¿Qué es el PIN de registro?', cuerpo: cuerpo,
              acciones: [{ texto: 'Entendido', valor: true, clase: 'boton--primario' }] });
  });

  document.getElementById('mostrar').addEventListener('change', function (e) {
    pin.type = pin2.type = e.target.checked ? 'text' : 'password';
  });

  // Solo números
  [pin, pin2].forEach(function (i) {
    i.addEventListener('input', function () { i.value = i.value.replace(/\D/g, ''); });
  });

  function error(el, id, texto) {
    document.getElementById(id).innerHTML = texto ? UI.iconos.alerta + '<span>' + texto + '</span>' : '';
    el.setAttribute('aria-invalid', String(!!texto));
    return !texto;
  }

  var FACILES = /^(\d)\1+$|^(0123|1234|2345|3456|4567|5678|6789|01234|12345|23456|34567|45678|56789|012345|123456|234567|345678|456789|987654|98765|9876|4321|54321|654321)$/;

  document.getElementById('form-pin').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var v = pin.value, v2 = pin2.value;
    var ok1 = error(pin, 'pin-error', v.length < 4 ? 'El PIN debe tener de 4 a 6 números.'
      : FACILES.test(v) ? 'Ese PIN es fácil de adivinar. Prueba con otros números.' : '');
    var ok2 = ok1 ? error(pin2, 'pin2-error', v2 !== v ? 'Los PIN no coinciden. Escríbelo otra vez.' : '') : error(pin2, 'pin2-error', '');
    if (!ok1) { pin.focus(); return; }
    if (!ok2) { pin2.value = ''; pin2.focus(); return; }
    Estado.cambiar(function (s) { s.pin = true; });
    location.href = 'mi-seguridad.html?hecho=pin';
  });
})();

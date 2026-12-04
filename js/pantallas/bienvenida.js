/* =========================================================
   Pantalla P01 · Bienvenida (HU01)
   Criterios: como máximo 3 pasos con barra de progreso; «Omitir»
   lleva a Mi seguridad; «Terminar y continuar» muestra un resumen
   de lo configurado antes de entrar a Chats.
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;
  var TOTAL = 3;
  var paso = 1;

  var botonSiguiente = document.getElementById('siguiente');
  var textoPaso = document.getElementById('paso-texto');
  var barras = document.querySelectorAll('.progreso li');
  var inputUsuario = document.getElementById('usuario');
  var errorUsuario = document.getElementById('usuario-error');
  var ocultarNumero = document.getElementById('ocultar-numero');

  var e = Estado.leer();
  inputUsuario.value = e.perfil.usuario;
  ocultarNumero.checked = e.niveles.telefono === 'nadie';

  function mostrar(n) {
    paso = n;
    document.querySelectorAll('.paso').forEach(function (s) { s.hidden = Number(s.dataset.paso) !== n; });
    barras.forEach(function (b, i) { b.dataset.hecho = String(i < n); });
    textoPaso.textContent = 'Paso ' + n + ' de ' + TOTAL;
    botonSiguiente.textContent = n === TOTAL ? 'Terminar y continuar' : 'Siguiente';
    var titulo = document.querySelector('.paso[data-paso="' + n + '"] h1');
    titulo.tabIndex = -1;
    titulo.focus();
  }

  /* Validación en línea del @usuario (H9: el error dice cómo corregirlo). */
  var PATRON = /^[a-z0-9_][a-z0-9._]{2,23}$/i;
  function validar() {
    var v = inputUsuario.value.trim().replace(/^@/, '');
    var error = '';
    if (v.length < 3) error = 'Escribe al menos 3 caracteres.';
    else if (!PATRON.test(v)) error = 'Usa solo letras, números, punto o guion bajo, sin espacios ni tildes.';
    errorUsuario.textContent = error;
    inputUsuario.setAttribute('aria-invalid', String(!!error));
    return error ? null : v.toLowerCase();
  }
  inputUsuario.addEventListener('blur', validar);
  inputUsuario.addEventListener('input', function () { if (errorUsuario.textContent) validar(); });

  botonSiguiente.addEventListener('click', function () {
    if (paso < TOTAL) { mostrar(paso + 1); return; }
    var usuario = validar();
    if (!usuario) { inputUsuario.focus(); return; }
    Estado.cambiar(function (s) {
      s.perfil.usuario = usuario;
      s.niveles.telefono = ocultarNumero.checked ? 'nadie' : s.niveles.telefono === 'nadie' ? 'contactos' : s.niveles.telefono;
      s.guiaVista = true;
    });
    resumen();
  });
  document.getElementById('form-perfil').addEventListener('submit', function (ev) {
    ev.preventDefault(); botonSiguiente.click();
  });

  /* Resumen antes de entrar a Chats (criterio 3 de HU01). */
  function resumen() {
    var s = Estado.leer();
    var lista = document.createElement('ul');
    lista.className = 'resumen';
    [
      ['persona', 'Te encuentran como <strong>@' + s.perfil.usuario + '</strong>'],
      [s.niveles.telefono === 'nadie' ? 'candado' : 'ojo',
        s.niveles.telefono === 'nadie' ? 'Tu número está <strong>oculto</strong>' : 'Tu número lo ven <strong>tus contactos</strong>'],
      ['mensaje', 'Los desconocidos llegan a <strong>Solicitudes</strong>'],
      ['escudo', 'Nivel de privacidad <strong>' + Estado.CHEQUEO[s.chequeo].texto + '</strong>. Puedes subirlo en el chequeo.']
    ].forEach(function (f) {
      var li = document.createElement('li');
      li.innerHTML = UI.iconos[f[0]] + '<span>' + f[1] + '</span>';
      lista.appendChild(li);
    });
    UI.hoja({
      icono: UI.iconos.escudoCheck,
      titulo: 'Así quedó tu cuenta',
      texto: 'Puedes cambiar todo esto cuando quieras en Ajustes.',
      cuerpo: lista,
      acciones: [{ texto: 'Entrar a Chats', valor: 'chats', clase: 'boton--primario' }]
    }).then(function () { location.href = 'chats.html'; });
  }

  // «Omitir» (criterio 2): marca la guía como vista y va a Mi seguridad.
  document.querySelectorAll('[data-omitir]').forEach(function (a) {
    a.addEventListener('click', function () { Estado.cambiar(function (s) { s.guiaVista = true; }); });
  });
})();

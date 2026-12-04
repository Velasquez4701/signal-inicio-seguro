/* =========================================================
   Pantalla N06 · Chats con tarjetas «Empezar» (HU01, HU06, HU07)
   Misma estructura que el Signal real: el avatar abre Ajustes,
   la solicitud de un desconocido va arriba y separada, y las
   tarjetas se pueden descartar (con Deshacer).
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;

  var TARJETAS = [
    { id: 'chequeo', texto: 'Chequeo de privacidad', icono: 'escudoCheck', href: 'chequeo.html', nueva: true },
    { id: 'usuario', texto: 'Elige tu @usuario', icono: 'persona', href: 'editar-perfil.html#usuario' },
    { id: 'invitar', texto: 'Invita a tu grupo sin tu número', icono: 'qr', href: 'qr.html', tono: 'verde' }
  ];

  function pintar() {
    var e = Estado.leer();
    document.getElementById('avatar').textContent = e.perfil.iniciales;
    document.getElementById('solicitud').hidden = !e.solicitudesNuevas;
    mostrarChat('chat-estafa', e.estafa !== 'bloqueada');
    document.getElementById('estafa-resumen').innerHTML = (e.estafa === 'activa' ? '<span class="texto-alerta">Posible estafa</span> · ' : '') +
      'Hola, te escribimos de tu banco…';
    mostrarChat('chat-aceptado', e.solicitudAceptada && !e.bloqueados.some(function (b) { return b.id === 's1'; }));

    var lista = document.getElementById('tarjetas');
    lista.innerHTML = '';
    var visibles = TARJETAS.filter(function (t) { return e.tarjetasOcultas.indexOf(t.id) === -1; });
    document.getElementById('empezar').hidden = !visibles.length;
    visibles.forEach(function (t) {
      var li = document.createElement('li');
      li.className = 'tarjeta-empezar' + (t.tono ? ' tarjeta-empezar--' + t.tono : '');
      li.innerHTML = '<a href="' + t.href + '">' + (t.nueva ? '<span class="insignia insignia--nueva">Nuevo</span>' : '') +
        UI.iconos[t.icono] + '<span>' + t.texto + '</span></a>' +
        '<button type="button" class="boton-icono boton-icono--fantasma" aria-label="Descartar «' + t.texto + '»">' + UI.iconos.cerrar + '</button>';
      li.querySelector('button').addEventListener('click', function () {
        var deshacer = Estado.cambiar(function (s) { s.tarjetasOcultas.push(t.id); });
        UI.aviso('Se ocultó «' + t.texto + '». Está también en Ajustes.', { alDeshacer: deshacer });
      });
      lista.appendChild(li);
    });
  }
  // Chats que aparecen o no según lo que hizo la persona (bloquear, aceptar).
  function mostrarChat(id, visible) {
    var li = document.getElementById(id);
    li.dataset.oculto = String(!visible);
    li.hidden = !visible;
  }
  Estado.alCambiar(pintar);
  pintar();

  /* Buscador: filtra por nombre o @usuario mientras se escribe. */
  var filas = document.querySelectorAll('#chats > li');
  document.getElementById('buscar').addEventListener('input', function (ev) {
    var q = ev.target.value.trim().toLowerCase().replace(/^@/, '');
    var hay = 0;
    filas.forEach(function (li) {
      var coincide = li.dataset.oculto !== 'true' && li.textContent.toLowerCase().indexOf(q) !== -1;
      li.hidden = !coincide; if (coincide) hay++;
    });
    document.getElementById('sin-resultados').hidden = hay > 0;
  });

  // Los chats y «Nuevo mensaje» no forman parte de las historias del TB2.
  document.querySelectorAll('[data-chat]').forEach(function (a) {
    a.addEventListener('click', function (ev) { ev.preventDefault(); UI.aviso('Los chats no forman parte de este prototipo.'); });
  });
  document.getElementById('nuevo').addEventListener('click', function () {
    UI.aviso('Para escribir a alguien nuevo, búscalo por su @usuario o escanea su código QR.');
  });
})();

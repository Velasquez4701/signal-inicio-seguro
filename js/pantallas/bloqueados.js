/* =========================================================
   Pantalla N10 · Personas bloqueadas (HU10)
   Lista los números bloqueados, con el estado del reporte, y
   permite desbloquear con Deshacer.
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;
  var lista = document.getElementById('lista');

  function pintar() {
    var bloqueados = Estado.leer().bloqueados;
    lista.innerHTML = '';
    lista.hidden = !bloqueados.length;
    document.getElementById('vacio').hidden = !!bloqueados.length;
    bloqueados.forEach(function (b) {
      var li = document.createElement('li');
      li.innerHTML = '<div class="fila"><span class="avatar avatar--chico">' + UI.iconos.persona + '</span>' +
        '<span class="fila__texto"><strong></strong><small></small></span>' +
        '<button type="button" class="boton boton--chico">Desbloquear</button></div>';
      li.querySelector('strong').textContent = b.nombre;
      li.querySelector('small').textContent = 'Bloqueado ' + b.desde +
        (b.reporte === 'pendiente' ? ' · Reporte pendiente' : b.reporte === 'enviado' ? ' · Reportado' : '');
      li.querySelector('button').setAttribute('aria-label', 'Desbloquear ' + b.nombre);
      li.querySelector('button').addEventListener('click', function () { desbloquear(b); });
      lista.appendChild(li);
    });
  }

  // Desbloquear no pide confirmación: se puede deshacer al instante (H3).
  function desbloquear(b) {
    var deshacer = Estado.cambiar(function (s) {
      s.bloqueados = s.bloqueados.filter(function (x) { return x.id !== b.id; });
      if (b.reporte === 'pendiente') s.reportesPendientes = Math.max(0, s.reportesPendientes - 1);
    });
    UI.aviso('Desbloqueaste ' + b.nombre + '. Sus mensajes llegarán a Solicitudes.', { alDeshacer: deshacer });
  }

  Estado.alCambiar(pintar);
  pintar();
  UI.bloqueo.sincronizar();
})();

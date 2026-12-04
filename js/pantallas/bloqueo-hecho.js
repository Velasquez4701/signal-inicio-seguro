/* =========================================================
   Pantalla P10 · Resultado del bloqueo (HU10)
   Criterios:
   - Confirma lo que pasó y permite deshacer el bloqueo.
   - Sin conexión, el reporte queda pendiente y se envía al
     reconectar (estado E08).
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;
  var id = new URLSearchParams(location.search).get('id') || UI.bloqueo.ORIGENES.solicitud.id;

  function pintar() {
    var b = UI.bloqueo.buscar(id);
    if (!b) return;
    var pendiente = b.reporte === 'pendiente';
    document.getElementById('numero').textContent = b.nombre;
    document.getElementById('titulo').textContent = pendiente
      ? 'Bloqueaste este número' : 'Bloqueaste y reportaste este número';
    document.getElementById('reporte-titulo').textContent = pendiente ? 'Reporte pendiente' : 'Reporte enviado';
    document.getElementById('reporte-texto').textContent = pendiente
      ? 'No hay conexión. Se enviará solo cuando vuelvas a conectarte.'
      : 'Lo revisaremos sin mostrarle tus datos.';
    document.getElementById('fila-sin-conexion').hidden = pendiente;   // ya lo dice la fila del reporte
    var icono = document.getElementById('icono-reporte');
    icono.className = 'fila__icono ' + (pendiente ? 'tono-naranja' : 'tono-verde');
    icono.innerHTML = UI.iconos[pendiente ? 'nube' : 'check'];
  }
  Estado.alCambiar(pintar);
  pintar();
  document.getElementById('titulo').focus();

  // Si ya hay conexión al llegar, se envía lo pendiente.
  setTimeout(function () {
    if (UI.bloqueo.sincronizar()) UI.aviso('Se envió tu reporte.');
  }, 1200);

  document.getElementById('deshacer').addEventListener('click', function () {
    var b = UI.bloqueo.deshacer(id);
    if (!b) { location.href = 'chats.html'; return; }
    UI.avisarAlLlegar('Desbloqueaste ' + b.nombre + '. Puede volver a escribirte.');
    location.href = b.origen === 'estafa' ? 'alerta.html' : b.origen === 'solicitud' ? 'solicitud.html' : 'chats.html';
  });
})();

/* =========================================================
   Pantalla P07 · Solicitud de mensaje (HU07)
   Criterios:
   - Muestra el país del número, los grupos en común y si es el
     primer mensaje, antes de responder.
   - Quien escribe no recibe confirmación de lectura.
   - Tres acciones visibles: Aceptar, Eliminar y Bloquear (HU10).
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;
  var o = UI.bloqueo.ORIGENES.solicitud;

  function pintar() {
    var hay = !!Estado.leer().solicitudesNuevas;
    document.getElementById('principal').hidden = !hay;
    document.getElementById('vacio').hidden = hay;
  }
  pintar();

  /* Aceptar y Eliminar vuelven a Chats con un aviso que se puede deshacer. */
  function terminar(texto, cambio) {
    var copia = Estado.instantanea();
    Estado.cambiar(cambio);
    UI.avisarAlLlegar(texto, copia);
    location.href = 'chats.html';
  }

  document.getElementById('aceptar').addEventListener('click', function () {
    terminar('Aceptaste a ' + o.nombre + '. Ahora verá que leíste su mensaje.', function (s) {
      s.solicitudesNuevas = 0; s.solicitudAceptada = true;
    });
  });
  document.getElementById('eliminar').addEventListener('click', function () {
    terminar('Solicitud eliminada. No se avisó a la otra persona.', function (s) { s.solicitudesNuevas = 0; });
  });
  document.getElementById('bloquear').addEventListener('click', function () { UI.bloqueo.confirmar('solicitud'); });
})();

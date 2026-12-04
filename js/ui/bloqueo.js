/* =========================================================
   Signal Inicio Seguro · TB2 · js/ui/bloqueo.js
   Bloquear y reportar (HU10), compartido por Solicitud de
   mensaje, Alerta de estafa, el resultado y Personas bloqueadas:
   - Una sola confirmación antes de bloquear.
   - Sin conexión, el reporte queda pendiente y se envía solo al
     reconectar.
   - El bloqueo se puede deshacer.
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado, Gestos = window.Gestos;

  /* Números de ejemplo (los mismos del prototipo de Figma). */
  var ORIGENES = {
    solicitud: { id: 's1', nombre: '+62 8•• •••• 219' },
    estafa:    { id: 's3', nombre: '+51 9•• ••• 731' }
  };

  function buscar(id) {
    return Estado.leer().bloqueados.filter(function (b) { return b.id === id; })[0];
  }

  /* Hoja de confirmación única. Si la persona confirma, bloquea,
     guarda el reporte (enviado o pendiente) y abre el resultado. */
  function confirmar(origen) {
    var o = ORIGENES[origen];
    return UI.hoja({
      icono: UI.iconos.bloquear, tono: 'peligro',
      titulo: '¿Bloquear y reportar este número?',
      texto: 'No podrá escribirte ni llamarte. Su mensaje se envía como reporte y no verá tus datos.',
      acciones: [
        { texto: 'Sí, bloquear y reportar', valor: 'si', clase: 'boton--peligro' },
        { texto: 'Cancelar', valor: null }
      ]
    }).then(function (v) {
      if (v !== 'si') return false;
      var pendiente = !Gestos.enLinea();
      Estado.cambiar(function (s) {
        s.bloqueados = s.bloqueados.filter(function (b) { return b.id !== o.id; });
        s.bloqueados.unshift({ id: o.id, nombre: o.nombre, desde: 'ahora', origen: origen,
          reporte: pendiente ? 'pendiente' : 'enviado' });
        if (pendiente) s.reportesPendientes++;
        if (origen === 'solicitud') s.solicitudesNuevas = 0;
        if (origen === 'estafa') s.estafa = 'bloqueada';
      });
      location.href = 'bloqueo-hecho.html?id=' + o.id;
      return true;
    });
  }

  /* «Deshacer bloqueo»: vuelve todo como estaba antes de bloquear. */
  function deshacer(id) {
    var b = buscar(id);
    if (!b) return null;
    Estado.cambiar(function (s) {
      s.bloqueados = s.bloqueados.filter(function (x) { return x.id !== id; });
      if (b.reporte === 'pendiente') s.reportesPendientes = Math.max(0, s.reportesPendientes - 1);
      if (b.origen === 'solicitud') s.solicitudesNuevas = 1;
      if (b.origen === 'estafa') s.estafa = 'activa';
    });
    return b;
  }

  /* Envía los reportes pendientes si ya hay conexión. Devuelve cuántos. */
  function sincronizar() {
    if (!Gestos.enLinea()) return 0;
    var n = Estado.leer().bloqueados.filter(function (b) { return b.reporte === 'pendiente'; }).length;
    if (!n) return 0;
    Estado.cambiar(function (s) {
      s.bloqueados.forEach(function (b) { if (b.reporte === 'pendiente') b.reporte = 'enviado'; });
      s.reportesPendientes = 0;
    });
    return n;
  }

  window.addEventListener('online', function () {
    setTimeout(function () {
      var n = sincronizar();
      if (n) UI.aviso(n === 1 ? 'Volvió la conexión. Se envió tu reporte.' : 'Volvió la conexión. Se enviaron tus ' + n + ' reportes.');
    }, 600);
  });

  UI.bloqueo = { ORIGENES: ORIGENES, confirmar: confirmar, deshacer: deshacer, sincronizar: sincronizar, buscar: buscar };
})();

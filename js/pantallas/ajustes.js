/* =========================================================
   Pantalla N01 · Ajustes (centro de control)
   Cada fila muestra su valor actual (patrón de WhatsApp, H1) y
   el buscador encuentra un ajuste con palabras propias (N11).
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;

  function insignia(texto, tipo) { return '<span class="insignia insignia--' + tipo + '">' + texto + '</span>'; }

  function pintar() {
    var e = Estado.leer(), p = Estado.pendientes(), o = Estado.ocultos();
    document.getElementById('iniciales').textContent = e.perfil.iniciales;
    document.getElementById('nombre').textContent = e.perfil.nombre;
    document.getElementById('usuario').textContent = '@' + e.perfil.usuario;
    document.getElementById('v-seguridad').innerHTML = p
      ? insignia(p + (p === 1 ? ' pendiente' : ' pendientes'), 'pendiente') : insignia('Protegida', 'ok');
    document.getElementById('v-privacidad').textContent = o + (o === 1 ? ' oculto' : ' ocultos');
    document.getElementById('v-chequeo').textContent = Estado.CHEQUEO[e.chequeo].texto;
    document.getElementById('v-bloqueados').textContent = e.bloqueados.length || '';
    document.getElementById('v-solicitudes').innerHTML = e.solicitudesNuevas
      ? insignia(e.solicitudesNuevas + (e.solicitudesNuevas === 1 ? ' nueva' : ' nuevas'), 'nueva') : '';
    document.getElementById('v-qr').textContent = '@' + e.perfil.usuario;
  }
  Estado.alCambiar(pintar);
  pintar();

  /* Buscador: oculta las filas y grupos que no coinciden. */
  function normalizar(t) { return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  var items = document.querySelectorAll('[data-buscar]');
  document.getElementById('buscar').addEventListener('input', function (ev) {
    var q = normalizar(ev.target.value.trim());
    var hay = 0;
    items.forEach(function (el) {
      var ok = !q || normalizar(el.dataset.buscar + ' ' + el.textContent).indexOf(q) !== -1;
      (el.closest('li') || el).hidden = !ok;
      if (ok) hay++;
    });
    document.querySelectorAll('.lista-grupo').forEach(function (ul) {
      var vacio = !ul.querySelector('li:not([hidden])');
      ul.hidden = vacio;
      document.getElementById(ul.getAttribute('aria-labelledby')).hidden = vacio;
    });
    document.getElementById('sin-resultados').textContent = q && !hay
      ? 'No encontramos «' + ev.target.value.trim() + '». Prueba con otra palabra, como «número» o «bloquear».' : '';
  });

  document.getElementById('cuenta').addEventListener('click', function () {
    UI.aviso('El modo oscuro y el texto grande siguen la configuración de tu celular.');
  });
  document.getElementById('reiniciar').addEventListener('click', function () {
    UI.hoja({
      icono: UI.iconos.actualizar, titulo: '¿Reiniciar la demo?',
      texto: 'Todo vuelve al estado inicial: nivel Básico, PIN pendiente y 2 de 4 puntos.',
      acciones: [{ texto: 'Reiniciar', valor: 'si', clase: 'boton--primario' }, { texto: 'Cancelar', valor: null }]
    }).then(function (v) {
      if (!v) return;
      Estado.reiniciar();
      try {
        Object.keys(localStorage).forEach(function (k) { if (k.indexOf('pista:') === 0) localStorage.removeItem(k); });
        Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('pista-cerrada:') === 0) sessionStorage.removeItem(k); });
      } catch (e) { /* nada */ }
      UI.aviso('Listo: la demo volvió al estado inicial.');
    });
  });
})();

/* =========================================================
   Pantalla P09 · Mi seguridad (HU09) · estados E05 y E06
   Criterios:
   - Se ve el nivel de privacidad, los datos visibles y el estado
     del PIN con ícono y texto, y cuántos de 4 puntos se cumplen.
   - Un ajuste pendiente lleva directo a la pantalla donde se corrige.
   - «¿Qué es esto?» explica cada punto sin salir de la pantalla.
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;

  var EXPLICACION = {
    nivel: ['¿Qué es el nivel de privacidad?', 'Es un grupo de ajustes listos. Básico deja que tus contactos vean tus datos; Recomendado los oculta a quien no conoces; Máximo oculta todo.'],
    desconocidos: ['¿Qué ve un desconocido?', 'Es lo que ve alguien que no está en tus contactos, por ejemplo quien te escribe por primera vez. Lo ideal es que solo vea tu nombre y tu @usuario.'],
    solicitudes: ['¿Qué son las solicitudes?', 'Los mensajes de personas que no conoces llegan aparte. Puedes leerlos sin que sepan que los viste y decidir si respondes.'],
    pin: ['¿Qué es el PIN de registro?', 'Es una clave de 4 a 6 números que solo tú conoces. No es la clave para desbloquear tu celular. Sirve para que nadie pueda usar tu número en otro teléfono, aunque tenga tu chip.']
  };

  function pintar() {
    var p = Estado.puntos(), ok = p.filter(function (x) { return x.ok; }).length, faltan = p.length - ok;
    document.getElementById('t-resumen').textContent = ok === p.length
      ? '¡Tu cuenta está protegida en 4 de 4 puntos!' : 'Tu cuenta está protegida en ' + ok + ' de ' + p.length + ' puntos';
    document.getElementById('faltan').textContent = faltan
      ? 'Te ' + (faltan === 1 ? 'falta 1 ajuste.' : 'faltan ' + faltan + ' ajustes.') : 'No te falta nada. Revisa de vez en cuando.';
    document.querySelector('.resumen-seguridad').classList.toggle('resumen-seguridad--completo', !faltan);
    document.querySelectorAll('#barras li').forEach(function (li, i) { li.dataset.hecho = String(i < ok); });

    var ul = document.getElementById('puntos');
    ul.innerHTML = '';
    p.forEach(function (x) {
      var li = document.createElement('li');
      li.className = 'punto';
      li.innerHTML =
        '<a class="fila" href="' + x.destino + '">' +
          '<span class="punto__icono punto__icono--' + (x.ok ? 'ok' : 'pendiente') + '">' + (x.ok ? UI.iconos.check : UI.iconos.alerta) + '</span>' +
          '<span class="fila__texto">' + x.titulo + '<small class="punto__estado punto__estado--' + (x.ok ? 'ok' : 'pendiente') + '">' +
            '<span class="sr-only">' + (x.ok ? 'Cumplido: ' : 'Pendiente: ') + '</span>' + x.estado + '</small></span>' +
          '<span class="fila__chevron">' + UI.iconos.chevron + '</span></a>' +
        '<button type="button" class="boton-icono boton-icono--fantasma punto__ayuda" aria-label="¿Qué es esto? ' + x.titulo + '" title="¿Qué es esto?">' + UI.iconos.info + '</button>';
      li.querySelector('button').addEventListener('click', function () {
        UI.hoja({ icono: UI.iconos.info, titulo: EXPLICACION[x.id][0], texto: EXPLICACION[x.id][1],
                  acciones: [{ texto: 'Entendido', valor: true, clase: 'boton--primario' }] });
      });
      ul.appendChild(li);
    });

    // Acción principal: el primer punto pendiente (va directo a corregirlo).
    var a = document.getElementById('accion-principal'), pend = p.filter(function (x) { return !x.ok; })[0];
    a.hidden = !pend;
    if (pend) {
      a.href = pend.destino;
      a.textContent = { nivel: 'Subir mi nivel de privacidad', desconocidos: 'Ver qué ven los desconocidos',
                        solicitudes: 'Activar solicitudes', pin: 'Activar PIN de registro' }[pend.id];
    }
  }

  Estado.alCambiar(pintar);

  // E06: esqueleto breve mientras «carga» el panel.
  setTimeout(function () {
    pintar();
    document.getElementById('esqueleto').remove();
    document.getElementById('panel').hidden = false;
    document.getElementById('principal').setAttribute('aria-busy', 'false');
    document.getElementById('cargando').textContent = document.getElementById('t-resumen').textContent;

    // E05: al volver de crear el PIN, aviso con Deshacer.
    if (/[?&]hecho=pin/.test(location.search)) {
      history.replaceState(null, '', 'mi-seguridad.html');
      UI.aviso('PIN creado.' + (Estado.pendientes() ? '' : ' Tu cuenta está protegida en 4 de 4.'), {
        alDeshacer: function () { Estado.cambiar(function (s) { s.pin = false; }); }
      });
    }
  }, 600);
})();

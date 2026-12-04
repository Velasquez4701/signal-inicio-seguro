/* =========================================================
   Pantalla P06 · Chequeo de privacidad por niveles (HU06)
   Criterios:
   - 3 niveles (Básico, Recomendado, Máximo) con una línea de
     explicación cada uno.
   - Al aplicar, se ve qué ajustes cambian, se puede deshacer y
     después se puede ajustar cada dato por separado.
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;
  var elegido = Estado.leer().chequeo;
  var cont = document.getElementById('niveles');

  /* Lista de cambios entre el estado actual y un nivel. */
  function cambios(clave) {
    var e = Estado.leer(), n = Estado.CHEQUEO[clave], lista = [];
    // Datos que pasan al mismo nivel se agrupan: «Foto, descripción y correo: → Contactos»
    var porDestino = {};
    Estado.datosActivos().forEach(function (d) {
      var nuevo = n.niveles[d.id];
      if (nuevo && nuevo !== e.niveles[d.id]) (porDestino[nuevo] = porDestino[nuevo] || []).push(d.nombre.toLowerCase());
    });
    Object.keys(porDestino).forEach(function (nivel) {
      var nombres = porDestino[nivel];
      var texto = nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' + nombres[nombres.length - 1] : nombres[0];
      lista.push({ cambia: true, texto: texto.charAt(0).toUpperCase() + texto.slice(1) + ': → ' + Estado.NIVELES[nivel].texto });
    });
    var nombresGrupos = { todos: 'Todos', contactos: 'Contactos', nadie: 'Nadie' };
    if (n.grupos !== e.grupos) lista.push({ cambia: true, texto: 'Agregarte a grupos: → ' + nombresGrupos[n.grupos] });
    if (!!n.temporales !== e.mensajesTemporales) lista.push({ cambia: true, texto: 'Mensajes que se borran solos: → ' + (n.temporales ? 'Activados (1 semana)' : 'Desactivados') });
    var cuantos = lista.length;
    lista.push({ cambia: false, texto: 'Solicitudes de desconocidos: Sin cambios' });
    lista.push({ cambia: false, texto: 'PIN de registro: ' + (clave === 'recomendado' && !e.pin ? 'te lo pedimos después' : 'Sin cambios') });
    return { cuantos: cuantos, lista: lista };
  }

  function pintar() {
    cont.innerHTML = '';
    Object.keys(Estado.CHEQUEO).forEach(function (clave) {
      var n = Estado.CHEQUEO[clave], sel = clave === elegido;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'nivel-tarjeta';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(sel));
      b.tabIndex = sel ? 0 : -1;
      b.innerHTML = '<span class="nivel-tarjeta__radio" aria-hidden="true"></span><span><strong>' + n.texto + '</strong>' +
        (n.sugerido ? ' <span class="insignia insignia--nueva">Sugerido</span>' : '') +
        (clave === Estado.leer().chequeo ? ' <span class="insignia insignia--ok">Actual</span>' : '') +
        '<small>' + n.resumen + '</small></span>';
      b.addEventListener('click', function () { elegido = clave; pintar(); b.focus(); });
      cont.appendChild(b);
    });
    var c = cambios(elegido);
    document.getElementById('t-cambios').textContent = 'Qué cambia con «' + Estado.CHEQUEO[elegido].texto + '» (' +
      (c.cuantos === 0 ? 'nada' : c.cuantos === 1 ? '1 ajuste' : c.cuantos + ' ajustes') + ')';
    document.getElementById('cambios').innerHTML = c.lista.map(function (i) {
      return '<li class="' + (i.cambia ? 'cambia' : '') + '">' + (i.cambia ? UI.iconos.check : UI.iconos.info) + '<span>' + i.texto + '</span></li>';
    }).join('');
  }

  // Flechas del teclado entre niveles
  cont.addEventListener('keydown', function (ev) {
    var paso = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
    if (!paso) return;
    ev.preventDefault();
    var claves = Object.keys(Estado.CHEQUEO);
    elegido = claves[(claves.indexOf(elegido) + paso + claves.length) % claves.length];
    pintar();
    cont.querySelector('[aria-checked="true"]').focus();
  });

  document.getElementById('aplicar').addEventListener('click', function () {
    var n = Estado.CHEQUEO[elegido], c = cambios(elegido);
    var deshacer = Estado.cambiar(function (s) {
      Object.keys(n.niveles).forEach(function (id) { s.niveles[id] = n.niveles[id]; });
      s.grupos = n.grupos; s.llamadas = n.llamadas;
      s.mensajesTemporales = !!n.temporales;
      s.chequeo = elegido;
    });
    pintar();
    UI.aviso('Nivel ' + n.texto + ' aplicado' + (c.cuantos ? ' (' + c.cuantos + (c.cuantos === 1 ? ' ajuste)' : ' ajustes)') : '') + '.',
      { alDeshacer: function () { deshacer(); elegido = Estado.leer().chequeo; pintar(); } });
    // Recomendado: «luego te pedimos tu PIN»
    if (elegido !== 'basico' && !Estado.leer().pin) {
      setTimeout(function () {
        UI.hoja({
          icono: UI.iconos.llave, titulo: 'Último paso: crea tu PIN',
          texto: 'El PIN de registro evita que otra persona registre tu número en otro celular.',
          acciones: [{ texto: 'Crear PIN ahora', valor: 'si', clase: 'boton--primario' }, { texto: 'Más tarde', valor: null }]
        }).then(function (v) { if (v) location.href = 'pin.html'; });
      }, 700);
    }
  });

  pintar();
})();

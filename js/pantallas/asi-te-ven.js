/* =========================================================
   Pantalla P04 · Así te ven (HU03, HU04)
   Gesto: G2 mantener pulsado un dato → cambiar quién lo ve
   sin salir de la vista previa. Perfil de ejemplo ficticio.
   ========================================================= */
(function () {
  'use strict';

  var Gestos = window.Gestos, UI = window.UI;

  /* ---------------- Modelo ----------------
     Los niveles viven en Estado (compartidos con Privacidad y
     Editar perfil); aquí solo se decide quién alcanza a ver qué. */
  var Estado = window.Estado;
  var ALCANCE = {
    desconocido: ['todos'],
    contacto:    ['todos', 'contactos'],
    familia:     ['todos', 'contactos', 'familia']
  };
  var NOMBRE_VISTA = { desconocido: 'un desconocido', contacto: 'un contacto', familia: 'alguien de Familia' };

  function datos() {
    var e = Estado.leer();
    return Estado.DATOS.map(function (d) {
      return { id: d.id, nombre: d.nombre, art: d.art, nivel: e.niveles[d.id],
               valor: d.id === 'foto' ? '' : e.perfil[d.id] };
    }).filter(function (d) { return d.id === 'foto' || d.valor; });
  }
  var vista = 'desconocido';

  function ve(dato) { return ALCANCE[vista].indexOf(dato.nivel) !== -1; }

  /* ---------------- Pintar ---------------- */
  var previa = document.getElementById('previa');
  var listaDatos = document.getElementById('datos');
  var tabs = document.querySelectorAll('[role="tab"]');

  function pintarPrevia() {
    var lista = datos(), foto = lista[0], perfil = Estado.leer().perfil;
    var html = '<div class="vista-previa__foto' + (ve(foto) ? ' vista-previa__foto--real' : '') + '" aria-hidden="true">' +
      perfil.iniciales + '</div><h2>' + perfil.nombre + '</h2><p class="vista-previa__usuario">@' + perfil.usuario + '</p>';
    lista.slice(1).forEach(function (d) {
      if (ve(d)) html += '<p class="vista-previa__extra"><strong>' + d.nombre + ':</strong> ' + d.valor + '</p>';
    });
    if (!ve(foto)) html += '<p class="vista-previa__nota">' + UI.iconos.candado + 'No ve tu foto: verá tus iniciales</p>';
    previa.innerHTML = html;
  }

  function pintarDatos(cambiado) {
    document.getElementById('titulo-datos-texto').textContent = 'Lo que ve ' + NOMBRE_VISTA[vista];
    listaDatos.innerHTML = '';
    datos().forEach(function (d) {
      var visible = ve(d), n = Estado.NIVELES[d.nivel];
      var li = document.createElement('li');
      li.className = 'dato mantenible' + (d.id === cambiado ? ' dato--cambiado' : '');
      li.tabIndex = 0;
      li.dataset.visible = String(visible);
      li.setAttribute('aria-label', d.nombre + ', ' + (visible ? d.art + ' ve' : 'no ' + d.art + ' ve') +
        '. Visible para ' + n.texto + '. Mantén pulsado o usa el botón para cambiarlo.');
      li.innerHTML = (visible ? UI.iconos.ojo : UI.iconos.candado) +
        '<span class="dato__nombre">' + d.nombre + ' <small>· ' + (visible ? d.art + ' ve' : 'no ' + d.art + ' ve') + '</small></span>' +
        // Alternativa visible al gesto: el mismo selector con un toque
        '<button type="button" class="nivel" data-nivel="' + d.nivel + '" aria-label="Cambiar quién ve ' + d.nombre + '. Ahora: ' + n.texto + '">' +
        UI.iconos[n.icono] + n.texto + '</button>';
      li.querySelector('.nivel').addEventListener('click', function () { elegirNivel(d.id); });
      Gestos.mantenerPulsado(li, { alActivar: function () { UI.pista.usada('mantener'); elegirNivel(d.id); } });
      listaDatos.appendChild(li);
    });
  }

  function pintar(cambiado) {
    tabs.forEach(function (t) {
      var sel = t.dataset.vista === vista;
      t.setAttribute('aria-selected', String(sel));
      t.tabIndex = sel ? 0 : -1;
    });
    pintarPrevia();
    pintarDatos(cambiado);
  }

  /* ---------------- Hoja "¿Quién ve tu …?" ----------------
     Es la misma hoja de Privacidad (js/ui/visibilidad.js). Al
     cambiar el estado, la vista previa se repinta al instante. */
  var ultimo = null;
  function elegirNivel(id) {
    ultimo = id;
    UI.elegirVisibilidad(id, { texto: 'El cambio se ve al instante en la vista previa.' });
  }
  Estado.alCambiar(function () { pintar(ultimo); });

  /* ---------------- Pestañas ---------------- */
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { vista = t.dataset.vista; pintar(); });
    t.addEventListener('keydown', function (e) {
      var paso = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!paso) return;
      var otro = tabs[(i + paso + tabs.length) % tabs.length];
      vista = otro.dataset.vista; pintar(); otro.focus();
    });
  });

  UI.pista(document.getElementById('pistas'), 'mantener',
    '<kbd>Mantén pulsado</kbd> un dato para cambiar quién lo ve sin salir de la vista previa.',
    { animacion: 'mantener' });

  pintar();
})();

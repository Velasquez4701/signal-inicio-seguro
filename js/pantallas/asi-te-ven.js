/* =========================================================
   Pantalla P04 · Así te ven (HU03, HU04)
   Gesto: G2 mantener pulsado un dato → cambiar quién lo ve
   sin salir de la vista previa. Perfil de ejemplo ficticio.
   ========================================================= */
(function () {
  'use strict';

  var Gestos = window.Gestos, UI = window.UI;

  /* ---------------- Modelo ---------------- */
  var NIVELES = {
    todos:     { texto: 'Todos',     ayuda: 'Cualquier persona con tu @usuario', icono: 'mundo' },
    contactos: { texto: 'Contactos', ayuda: 'Solo quienes tienes guardados',     icono: 'grupo' },
    familia:   { texto: 'Familia',   ayuda: 'Solo tu lista Familia (4 personas)', icono: 'familia' },
    nadie:     { texto: 'Nadie',     ayuda: 'Solo tú',                           icono: 'candado' }
  };
  // Qué niveles alcanza a ver cada tipo de persona
  var ALCANCE = {
    desconocido: ['todos'],
    contacto:    ['todos', 'contactos'],
    familia:     ['todos', 'contactos', 'familia']
  };
  var NOMBRE_VISTA = { desconocido: 'un desconocido', contacto: 'un contacto', familia: 'alguien de Familia' };

  var perfil = { nombre: 'Lucía Ramos', usuario: '@lucia.r27', iniciales: 'LR' };
  var datos = [
    { id: 'foto',        nombre: 'Foto',        art: 'la', nivel: 'familia',   valor: '' },
    { id: 'descripcion', nombre: 'Descripción', art: 'la', nivel: 'contactos', valor: 'Diseñadora en Lima · Fan del café' },
    { id: 'correo',      nombre: 'Correo',      art: 'lo', nivel: 'contactos', valor: 'lucia.ramos@correo.ejemplo' },
    { id: 'linkedin',    nombre: 'LinkedIn',    art: 'lo', nivel: 'nadie',     valor: 'linkedin.com/in/lucia-ramos' },
    // El número no admite listas (decisión de diseño HU03)
    { id: 'telefono',    nombre: 'Teléfono',    art: 'lo', nivel: 'nadie',     valor: '+51 9•• ••• 482', sinLista: true }
  ];
  var vista = 'desconocido';

  function ve(dato) { return ALCANCE[vista].indexOf(dato.nivel) !== -1; }

  /* ---------------- Pintar ---------------- */
  var previa = document.getElementById('previa');
  var listaDatos = document.getElementById('datos');
  var tabs = document.querySelectorAll('[role="tab"]');

  function pintarPrevia() {
    var foto = datos[0];
    var html = '<div class="vista-previa__foto' + (ve(foto) ? ' vista-previa__foto--real' : '') + '" aria-hidden="true">' +
      perfil.iniciales + '</div><h2>' + perfil.nombre + '</h2><p class="vista-previa__usuario">' + perfil.usuario + '</p>';
    datos.slice(1).forEach(function (d) {
      if (ve(d)) html += '<p class="vista-previa__extra"><strong>' + d.nombre + ':</strong> ' + d.valor + '</p>';
    });
    if (!ve(foto)) html += '<p class="vista-previa__nota">' + UI.iconos.candado + 'No ve tu foto: verá tus iniciales</p>';
    previa.innerHTML = html;
  }

  function pintarDatos(cambiado) {
    document.getElementById('titulo-datos-texto').textContent = 'Lo que ve ' + NOMBRE_VISTA[vista];
    listaDatos.innerHTML = '';
    datos.forEach(function (d) {
      var visible = ve(d), n = NIVELES[d.nivel];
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
      li.querySelector('.nivel').addEventListener('click', function () { elegirNivel(d); });
      Gestos.mantenerPulsado(li, { alActivar: function () { elegirNivel(d); } });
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

  /* ---------------- Hoja "¿Quién ve tu …?" ---------------- */
  function elegirNivel(d) {
    var grupo = document.createElement('div');
    grupo.className = 'opciones-visibilidad';
    grupo.setAttribute('role', 'radiogroup');
    grupo.setAttribute('aria-label', 'Quién ve tu ' + d.nombre.toLowerCase());

    var hoja;
    Object.keys(NIVELES).forEach(function (clave) {
      if (clave === 'familia' && d.sinLista) return;
      var n = NIVELES[clave];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opcion-visibilidad';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(clave === d.nivel));
      if (clave === d.nivel) b.dataset.enfocar = '';
      b.innerHTML = UI.iconos[n.icono] + '<span>' + n.texto + '<small>' + n.ayuda + '</small></span>' +
        (clave === d.nivel ? UI.iconos.check : '');
      b.addEventListener('click', function () { hoja.cerrar(clave); });
      grupo.appendChild(b);
    });

    hoja = UI.hoja({
      icono: UI.iconos[NIVELES[d.nivel].icono],
      titulo: '¿Quién ve tu ' + d.nombre.toLowerCase() + '?',
      texto: 'El cambio se ve al instante en la vista previa.',
      cuerpo: grupo,
      acciones: [{ texto: 'Cancelar', valor: null }]
    });
    hoja.then(function (nuevo) {
      if (!nuevo || nuevo === d.nivel) return;
      // HU03: mostrar el número a todos pide una confirmación extra
      if (d.id === 'telefono' && nuevo === 'todos') {
        UI.hoja({
          icono: UI.iconos.mundo, tono: 'peligro',
          titulo: '¿Mostrar tu número a todos?',
          texto: 'Cualquier persona que te encuentre podrá ver tu número y escribirte por otras apps.',
          acciones: [
            { texto: 'Mantener en ' + NIVELES[d.nivel].texto, valor: null, clase: 'boton--primario' },
            { texto: 'Sí, mostrar', valor: 'si' }
          ]
        }).then(function (v) { if (v === 'si') aplicar(d, nuevo); });
        return;
      }
      aplicar(d, nuevo);
    });
  }

  function aplicar(d, nuevo) {
    var anterior = d.nivel;
    d.nivel = nuevo;
    pintar(d.id);
    UI.aviso(d.nombre + ': ahora ' + d.art + ' ve ' + NIVELES[nuevo].texto.toLowerCase() + '.', {
      alDeshacer: function () { d.nivel = anterior; pintar(d.id); }
    });
  }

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
    '<kbd>Mantén pulsado</kbd> un dato para cambiar quién lo ve sin salir de la vista previa.');

  pintar();
})();

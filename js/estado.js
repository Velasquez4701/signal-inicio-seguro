/* =========================================================
   Signal Inicio Seguro · TB2 · js/estado.js
   Estado compartido entre pantallas (equivale a las variables
   del prototipo de Figma). Se guarda en localStorage para que
   lo que la persona elige en una pantalla se vea en las demás.
   Si el navegador no deja guardar, funciona igual en memoria.
   ========================================================= */
(function () {
  'use strict';

  var CLAVE = 'sis:estado:v1';

  /* Niveles de visibilidad de un dato (HU03). El número no admite listas. */
  var NIVELES = {
    todos:     { texto: 'Todos',     ayuda: 'Cualquier persona con tu @usuario',  icono: 'mundo' },
    contactos: { texto: 'Contactos', ayuda: 'Solo quienes tienes guardados',      icono: 'grupo' },
    familia:   { texto: 'Familia',   ayuda: 'Solo tu lista Familia (4 personas)', icono: 'familia' },
    trabajo:   { texto: 'Trabajo',   ayuda: 'Solo tu lista Trabajo (6 personas)', icono: 'maletin' },
    nadie:     { texto: 'Nadie',     ayuda: 'Solo tú',                            icono: 'candado' }
  };

  /* Datos del perfil: orden, nombre, artículo para frases como «lo ve» y
     frase para etiquetas como «Quién ve tu correo» (mejora PU4 del test). */
  var DATOS = [
    { id: 'foto',        nombre: 'Foto',        art: 'la', frase: 'tu foto' },
    { id: 'descripcion', nombre: 'Descripción', art: 'la', frase: 'tu descripción' },
    { id: 'correo',      nombre: 'Correo',      art: 'lo', frase: 'tu correo' },
    { id: 'linkedin',    nombre: 'LinkedIn',    art: 'lo', frase: 'tu LinkedIn' },
    { id: 'telefono',    nombre: 'Teléfono',    art: 'lo', frase: 'tu teléfono', sinLista: true },
    // Dato opcional: solo aparece en las listas cuando la persona lo agrega (HU02)
    { id: 'web',         nombre: 'Web',         art: 'la', frase: 'tu web', opcional: true }
  ];

  /* Listas propias (HU03). Familia y Trabajo vienen de ejemplo; las que
     crea la persona se agregan a NIVELES para que sirvan en todo lado. */
  var LISTAS_BASE = ['familia', 'trabajo'];
  function registrarListas(listas) {
    Object.keys(NIVELES).forEach(function (k) { if (NIVELES[k].lista && LISTAS_BASE.indexOf(k) === -1) delete NIVELES[k]; });
    (listas || []).forEach(function (l) {
      NIVELES[l.id] = { texto: l.nombre, ayuda: 'Solo tu lista ' + l.nombre + ' (' + l.miembros.length +
        (l.miembros.length === 1 ? ' persona)' : ' personas)'), icono: 'grupo', lista: true };
    });
  }
  NIVELES.familia.lista = true;
  NIVELES.trabajo.lista = true;

  /* Niveles del chequeo de privacidad (HU06) y lo que cambia cada uno. */
  var CHEQUEO = {
    basico: {
      texto: 'Básico', resumen: 'Tus contactos ven tu foto, descripción y correo.',
      niveles: { foto: 'contactos', descripcion: 'contactos', correo: 'contactos', linkedin: 'nadie', telefono: 'nadie', web: 'nadie' },
      grupos: 'contactos', llamadas: 'contactos'
    },
    recomendado: {
      texto: 'Recomendado', resumen: 'Oculta tus datos a desconocidos. Luego te pedimos tu PIN.', sugerido: true,
      niveles: { foto: 'contactos', descripcion: 'contactos', correo: 'nadie', linkedin: 'nadie', telefono: 'nadie', web: 'nadie' },
      grupos: 'contactos', llamadas: 'contactos'
    },
    maximo: {
      texto: 'Máximo', resumen: 'Todo oculto y mensajes que se borran solos.', temporales: true,
      niveles: { foto: 'nadie', descripcion: 'nadie', correo: 'nadie', linkedin: 'nadie', telefono: 'nadie', web: 'nadie' },
      grupos: 'nadie', llamadas: 'contactos'
    }
  };

  /* Estado inicial común a todas las pantallas (igual que en Figma):
     nivel Básico, PIN pendiente y 2 de 4 puntos en Mi seguridad. */
  function inicial() {
    return {
      guiaVista: false,
      perfil: {
        nombre: 'Lucía Ramos', usuario: 'lucia.r27', iniciales: 'LR',
        descripcion: 'Diseñadora en Lima · Fan del café',
        correo: 'lucia.ramos@correo.ejemplo', linkedin: '', web: '',
        telefono: '+51 9•• ••• 482'
      },
      niveles: { foto: 'familia', descripcion: 'contactos', correo: 'contactos', linkedin: 'nadie', telefono: 'nadie', web: 'nadie' },
      listas: [],
      mensajesDesconocidos: 'solicitudes',
      grupos: 'contactos',
      llamadas: 'contactos',
      chequeo: 'basico',
      mensajesTemporales: false,
      pin: false,
      tarjetasOcultas: [],
      revisionOculta: false,
      solicitudesNuevas: 1,
      solicitudAceptada: false,
      // Chat con el mensaje de estafa: activa (con alerta), ignorada o bloqueada
      estafa: 'activa',
      bloqueados: [{ id: 'b1', nombre: '+44 7•• •••• 905', desde: 'hace 3 semanas', reporte: null }],
      reportesPendientes: 0
    };
  }

  var memoria = null;

  function leer() {
    if (memoria) return memoria;
    try {
      var guardado = JSON.parse(localStorage.getItem(CLAVE) || 'null');
      memoria = guardado ? mezclar(inicial(), guardado) : inicial();
    } catch (e) { memoria = inicial(); }
    registrarListas(memoria.listas);
    return memoria;
  }

  // Completa con valores iniciales lo que falte (si el modelo creció).
  function mezclar(base, extra) {
    Object.keys(extra).forEach(function (k) {
      var v = extra[k];
      base[k] = (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object')
        ? mezclar(base[k], v) : v;
    });
    return base;
  }

  var oyentes = [];

  function guardar() {
    registrarListas(memoria.listas);
    try { localStorage.setItem(CLAVE, JSON.stringify(memoria)); } catch (e) { /* sin almacenamiento */ }
    oyentes.forEach(function (fn) { fn(memoria); });
  }

  /* Cambia el estado con una función y avisa a quien escucha.
     Devuelve una función para deshacer el cambio (H3). */
  function cambiar(fn) {
    var antes = JSON.stringify(leer());
    fn(memoria);
    guardar();
    return function deshacer() { memoria = JSON.parse(antes); guardar(); };
  }

  /* ---------------- Valores derivados ---------------- */
  // Datos que se muestran en las listas: los opcionales solo si tienen valor.
  function datosActivos() {
    var e = leer();
    return DATOS.filter(function (d) { return !d.opcional || e.perfil[d.id]; });
  }

  function ocultos() {
    var e = leer();
    return datosActivos().filter(function (d) { return e.niveles[d.id] === 'nadie'; }).length;
  }

  // Los 4 puntos de Mi seguridad (HU09), en el orden del diseño.
  function puntos() {
    var e = leer();
    var expuestos = datosActivos().filter(function (d) { return e.niveles[d.id] === 'todos'; });
    return [
      { id: 'nivel', titulo: 'Nivel de privacidad', ok: e.chequeo !== 'basico',
        estado: CHEQUEO[e.chequeo].texto, destino: 'chequeo.html' },
      { id: 'desconocidos', titulo: 'Visible a desconocidos', ok: !expuestos.length,
        estado: expuestos.length
          ? 'Ven tu ' + expuestos.map(function (d) { return d.nombre.toLowerCase(); }).join(', ')
          : 'Solo tu nombre y @usuario',
        destino: 'asi-te-ven.html' },
      { id: 'solicitudes', titulo: 'Solicitudes de desconocidos', ok: e.mensajesDesconocidos === 'solicitudes',
        estado: e.mensajesDesconocidos === 'solicitudes' ? 'Activadas' : 'Desactivadas: te escriben directo',
        destino: 'privacidad.html' },
      { id: 'pin', titulo: 'PIN de registro', ok: e.pin, estado: e.pin ? 'Creado' : 'Pendiente', destino: 'pin.html' }
    ];
  }

  function pendientes() {
    return puntos().filter(function (p) { return !p.ok; }).length;
  }

  window.Estado = {
    NIVELES: NIVELES, DATOS: DATOS, CHEQUEO: CHEQUEO,
    leer: leer, cambiar: cambiar,
    alCambiar: function (fn) { oyentes.push(fn); },
    reiniciar: function () { memoria = inicial(); guardar(); },
    // Copia del estado para deshacer una acción después de cambiar de pantalla.
    instantanea: function () { return JSON.stringify(leer()); },
    restaurar: function (copia) { memoria = JSON.parse(copia); guardar(); },
    ocultos: ocultos, puntos: puntos, datosActivos: datosActivos, pendientes: pendientes,
    dato: function (id) { return DATOS.filter(function (d) { return d.id === id; })[0]; }
  };

  // Si otra pestaña cambia el estado, esta lo vuelve a leer.
  window.addEventListener('storage', function (e) {
    if (e.key === CLAVE) { memoria = null; leer(); oyentes.forEach(function (fn) { fn(memoria); }); }
  });
})();

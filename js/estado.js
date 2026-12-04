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

  /* Datos del perfil: orden, nombre y artículo para frases como «lo ve». */
  var DATOS = [
    { id: 'foto',        nombre: 'Foto',        art: 'la' },
    { id: 'descripcion', nombre: 'Descripción', art: 'la' },
    { id: 'correo',      nombre: 'Correo',      art: 'lo' },
    { id: 'linkedin',    nombre: 'LinkedIn',    art: 'lo' },
    { id: 'telefono',    nombre: 'Teléfono',    art: 'lo', sinLista: true },
    // Dato opcional: solo aparece en las listas cuando la persona lo agrega (HU02)
    { id: 'web',         nombre: 'Web',         art: 'la', opcional: true }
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
      texto: 'Básico', resumen: 'Lo esencial: tu número oculto y los desconocidos van a Solicitudes.',
      niveles: { foto: 'contactos', descripcion: 'contactos', correo: 'contactos', linkedin: 'nadie', telefono: 'nadie' },
      grupos: 'contactos', llamadas: 'contactos'
    },
    recomendado: {
      texto: 'Recomendado', resumen: 'Para la mayoría: solo tus contactos ven tus datos y nadie te agrega a grupos sin permiso.',
      niveles: { foto: 'contactos', descripcion: 'contactos', correo: 'nadie', linkedin: 'nadie', telefono: 'nadie' },
      grupos: 'contactos', llamadas: 'contactos'
    },
    maximo: {
      texto: 'Máximo', resumen: 'Lo más cerrado: nadie ve tus datos y solo tus contactos pueden llamarte.',
      niveles: { foto: 'nadie', descripcion: 'nadie', correo: 'nadie', linkedin: 'nadie', telefono: 'nadie' },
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
      pin: false,
      tarjetasOcultas: [],
      revisionOculta: false,
      solicitudesNuevas: 1,
      bloqueados: [{ id: 'b1', nombre: '+44 7•• •••• 905', desde: 'hace 3 semanas' }],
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

  // Los 4 puntos de Mi seguridad (HU09).
  function puntos() {
    var e = leer();
    return [
      { id: 'numero', ok: e.niveles.telefono === 'nadie', texto: 'Tu número está oculto',
        pendiente: 'Tu número es visible', destino: 'privacidad-dato.html#telefono' },
      { id: 'solicitudes', ok: e.mensajesDesconocidos === 'solicitudes', texto: 'Los desconocidos llegan a Solicitudes',
        pendiente: 'Los desconocidos te escriben directo', destino: 'privacidad.html' },
      { id: 'nivel', ok: e.chequeo !== 'basico', texto: 'Nivel de privacidad ' + CHEQUEO[e.chequeo].texto,
        pendiente: 'Nivel Básico: elige uno más protegido', destino: 'chequeo.html' },
      { id: 'pin', ok: e.pin, texto: 'PIN de registro creado',
        pendiente: 'Falta crear tu PIN de registro', destino: 'mi-seguridad.html#pin' }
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
    ocultos: ocultos, puntos: puntos, datosActivos: datosActivos, pendientes: pendientes,
    dato: function (id) { return DATOS.filter(function (d) { return d.id === id; })[0]; }
  };

  // Si otra pestaña cambia el estado, esta lo vuelve a leer.
  window.addEventListener('storage', function (e) {
    if (e.key === CLAVE) { memoria = null; leer(); oyentes.forEach(function (fn) { fn(memoria); }); }
  });
})();

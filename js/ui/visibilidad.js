/* =========================================================
   Signal Inicio Seguro · TB2 · js/ui/visibilidad.js
   Hoja «¿Quién ve tu …?» (cp_selector-visibilidad / modal-hoja-
   visibilidad en Figma). La usan Así te ven, Privacidad,
   Privacidad por dato y Editar perfil, así que se escribe una vez.
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;

  /* Hoja genérica de opciones con radio: devuelve la clave elegida o null. */
  UI.elegirOpcion = function (op) {
    var grupo = document.createElement('div');
    grupo.className = 'opciones-visibilidad';
    grupo.setAttribute('role', 'radiogroup');
    grupo.setAttribute('aria-label', op.titulo);
    var hoja;
    op.opciones.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opcion-visibilidad';
      b.setAttribute('role', 'radio');
      var marcada = o.valor === op.actual;
      b.setAttribute('aria-checked', String(marcada));
      if (marcada) b.dataset.enfocar = '';
      b.innerHTML = (o.icono ? UI.iconos[o.icono] : '') + '<span>' + o.texto +
        (o.ayuda ? '<small>' + o.ayuda + '</small>' : '') + '</span>' + (marcada ? UI.iconos.check : '');
      b.addEventListener('click', function () { hoja.cerrar(o.valor); });
      grupo.appendChild(b);
    });
    hoja = UI.hoja({
      icono: op.icono ? UI.iconos[op.icono] : null,
      titulo: op.titulo, texto: op.texto, cuerpo: grupo,
      acciones: [{ texto: 'Cancelar', valor: null }]
    });
    return hoja;
  };

  /* Elegir quién ve un dato del perfil. Aplica el cambio, avisa con
     Deshacer y resuelve true si cambió algo (para repintar). */
  UI.elegirVisibilidad = function (idDato, op) {
    op = op || {};
    var d = Estado.dato(idDato);
    var actual = Estado.leer().niveles[idDato];
    var opciones = Object.keys(Estado.NIVELES)
      .filter(function (k) { return !(d.sinLista && Estado.NIVELES[k].lista); })
      .sort(function (a, b) { return (a === 'nadie') - (b === 'nadie'); })   // «Nadie» siempre al final
      .map(function (k) {
        var n = Estado.NIVELES[k];
        return { valor: k, texto: n.texto, ayuda: n.ayuda, icono: n.icono };
      });

    return UI.elegirOpcion({
      icono: Estado.NIVELES[actual].icono,
      titulo: '¿Quién ve tu ' + d.nombre.toLowerCase() + '?',
      texto: op.texto || 'El cambio se guarda al instante y lo puedes deshacer.',
      opciones: opciones, actual: actual
    }).then(function (nuevo) { return UI.cambiarNivel(idDato, nuevo); });
  };

  /* Cambia el nivel de un dato, con la confirmación extra para el
     número (HU03, H5), el aviso con Deshacer y true si cambió. */
  UI.cambiarNivel = function (idDato, nuevo) {
    var d = Estado.dato(idDato), actual = Estado.leer().niveles[idDato];
    if (!nuevo || nuevo === actual) return Promise.resolve(false);
    if (idDato === 'telefono' && nuevo === 'todos') {
      return UI.hoja({
        icono: UI.iconos.mundo, tono: 'peligro',
        titulo: '¿Mostrar tu número a todos?',
        texto: 'Cualquier persona que te encuentre podrá ver tu número y escribirte por otras apps.',
        acciones: [
          { texto: 'Mantener en ' + Estado.NIVELES[actual].texto, valor: null, clase: 'boton--primario' },
          { texto: 'Sí, mostrar', valor: 'si' }
        ]
      }).then(function (v) { return v === 'si' ? aplicar(d, nuevo) : false; });
    }
    return Promise.resolve(aplicar(d, nuevo));
  };

  function aplicar(d, nuevo) {
    var deshacer = Estado.cambiar(function (e) { e.niveles[d.id] = nuevo; });
    var frase = nuevo === 'nadie' ? 'ahora no ' + d.art + ' ve nadie' : 'ahora ' + d.art + ' ve ' + textoNivel(nuevo);
    UI.aviso(d.nombre + ': ' + frase + '.', { alDeshacer: deshacer });
    return true;
  }

  // «lo ve todos» no concuerda: se usa la forma correcta para cada nivel.
  function textoNivel(n) {
    var fijos = { todos: 'todo el mundo', contactos: 'tus contactos', nadie: 'nadie' };
    return fijos[n] || 'tu lista ' + Estado.NIVELES[n].texto;
  }
  UI.textoNivel = textoNivel;
})();

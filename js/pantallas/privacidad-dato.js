/* =========================================================
   Pantalla P03 · Privacidad de mi perfil (HU03)
   Criterios:
   - En cada dato se elige Todos, Contactos, una lista o Nadie,
     con ícono y texto.
   - Una lista nueva (nombre + contactos) aparece como opción en
     cada dato.
   - El cambio queda guardado al salir y se puede deshacer.
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;
  var ICONO_DATO = { foto: 'persona', descripcion: 'lapiz', correo: 'mensaje', linkedin: 'maletin', telefono: 'telefono', web: 'mundo' };
  var CONTACTOS = ['Andrés Quispe', 'Rosa Torres', 'Mamá', 'Diego (hermano)', 'Carla – Oficina', 'Jorge – Proveedor'];

  var lista = document.getElementById('datos');
  var resaltar = location.hash.slice(1);

  function pintar() {
    var e = Estado.leer();
    lista.innerHTML = '';
    Estado.datosActivos().forEach(function (d) {
      var nivel = e.niveles[d.id];
      var esLista = Estado.NIVELES[nivel].lista;
      var li = document.createElement('li');
      li.className = 'dato-nivel' + (d.id === resaltar ? ' dato-nivel--resaltado' : '');
      li.id = d.id;
      li.innerHTML = '<h2 class="dato-nivel__titulo" id="t-' + d.id + '">' + UI.iconos[ICONO_DATO[d.id]] + 'Quién ve ' + d.frase +
        (d.sinLista && nivel === 'nadie' ? '<small>Predeterminado</small>' : '') + '</h2>';

      var grupo = document.createElement('div');
      grupo.className = 'selector-nivel';
      grupo.setAttribute('role', 'radiogroup');
      grupo.setAttribute('aria-labelledby', 't-' + d.id);
      var opciones = d.sinLista ? ['todos', 'contactos', 'nadie'] : ['todos', 'contactos', 'lista', 'nadie'];
      opciones.forEach(function (op) {
        var marcada = op === 'lista' ? esLista : op === nivel;
        var texto = op === 'lista' ? (esLista ? Estado.NIVELES[nivel].texto : 'Lista') : Estado.NIVELES[op].texto;
        var icono = op === 'lista' ? (esLista ? Estado.NIVELES[nivel].icono : 'grupo') : Estado.NIVELES[op].icono;
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(marcada));
        b.dataset.nivel = op === 'lista' ? 'lista' : op;
        b.tabIndex = marcada ? 0 : -1;
        b.innerHTML = (marcada ? UI.iconos[icono] : '') + texto;
        if (op === 'lista') b.setAttribute('aria-label', esLista ? 'Lista ' + texto + '. Cambiar de lista' : 'Una de mis listas');
        b.addEventListener('click', function () { op === 'lista' ? elegirLista(d) : UI.cambiarNivel(d.id, op); });
        grupo.appendChild(b);
      });
      // Flechas del teclado entre opciones (patrón radiogroup)
      grupo.addEventListener('keydown', function (ev) {
        var paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
        if (!paso) return;
        ev.preventDefault();
        var botones = Array.prototype.slice.call(grupo.children);
        var i = botones.indexOf(document.activeElement);
        botones[(i + paso + botones.length) % botones.length].focus();
      });
      li.appendChild(grupo);
      lista.appendChild(li);
    });
  }

  /* Elegir una de mis listas o crear una nueva. */
  function elegirLista(d) {
    var e = Estado.leer();
    var listas = Object.keys(Estado.NIVELES).filter(function (k) { return Estado.NIVELES[k].lista; });
    var opciones = listas.map(function (k) {
      var n = Estado.NIVELES[k];
      return { valor: k, texto: n.texto, ayuda: n.ayuda, icono: n.icono };
    });
    opciones.push({ valor: '__nueva', texto: 'Crear lista', ayuda: 'Ponle nombre y elige quiénes están', icono: 'mas' });
    UI.elegirOpcion({
      icono: 'grupo', titulo: '¿Qué lista ve tu ' + d.nombre.toLowerCase() + '?',
      opciones: opciones, actual: e.niveles[d.id]
    }).then(function (v) {
      if (v === '__nueva') crearLista(d);
      else if (v) UI.cambiarNivel(d.id, v);
    });
  }

  function crearLista(d) {
    var cuerpo = document.createElement('form');
    cuerpo.className = 'formulario formulario--hoja';
    cuerpo.noValidate = true;
    cuerpo.innerHTML =
      '<div class="campo"><label class="campo__etiqueta" for="nombre-lista">Nombre de la lista</label>' +
      '<span class="campo__control"><input id="nombre-lista" maxlength="20" placeholder="Por ejemplo: Amigos" data-enfocar aria-describedby="nombre-lista-error"></span>' +
      '<span class="campo__error" id="nombre-lista-error" role="alert"></span></div>' +
      '<fieldset class="contactos-lista"><legend class="campo__etiqueta">Quiénes están</legend>' +
      CONTACTOS.map(function (c, i) {
        return '<label class="casilla"><input type="checkbox" value="' + i + '"><span>' + c + '</span></label>';
      }).join('') + '<span class="campo__error" id="miembros-error" role="alert"></span></fieldset>';

    var hoja = UI.hoja({
      icono: UI.iconos.grupo, titulo: 'Nueva lista', cuerpo: cuerpo,
      acciones: [{ texto: 'Guardar lista', valor: 'guardar', clase: 'boton--primario' }, { texto: 'Cancelar', valor: null }]
    });
    // Validar antes de cerrar: se intercepta el botón Guardar.
    var guardarBtn = cuerpo.parentNode.querySelector('.boton--primario');
    guardarBtn.addEventListener('click', function (ev) {
      var nombre = cuerpo.querySelector('#nombre-lista').value.trim();
      var miembros = Array.prototype.map.call(cuerpo.querySelectorAll('input[type=checkbox]:checked'), function (c) { return CONTACTOS[c.value]; });
      var existe = Object.keys(Estado.NIVELES).some(function (k) { return Estado.NIVELES[k].texto.toLowerCase() === nombre.toLowerCase(); });
      var errNombre = !nombre ? 'Ponle un nombre a la lista.' : existe ? 'Ya tienes una lista o un nivel con ese nombre.' : '';
      var errMiembros = miembros.length ? '' : 'Elige al menos una persona.';
      cuerpo.querySelector('#nombre-lista-error').textContent = errNombre;
      cuerpo.querySelector('#miembros-error').textContent = errMiembros;
      if (errNombre || errMiembros) {
        ev.stopImmediatePropagation();
        (errNombre ? cuerpo.querySelector('#nombre-lista') : cuerpo.querySelector('input[type=checkbox]')).focus();
        return;
      }
      hoja.datos = { nombre: nombre, miembros: miembros };
    }, true);
    cuerpo.addEventListener('submit', function (ev) { ev.preventDefault(); guardarBtn.click(); });

    hoja.then(function (v) {
      if (v !== 'guardar' || !hoja.datos) return;
      var id = 'lista-' + Date.now().toString(36);
      Estado.cambiar(function (s) { s.listas.push({ id: id, nombre: hoja.datos.nombre, miembros: hoja.datos.miembros }); });
      UI.cambiarNivel(d.id, id);
    });
  }

  Estado.alCambiar(function () { resaltar = ''; pintar(); });
  pintar();
  if (resaltar && document.getElementById(resaltar)) {
    document.getElementById(resaltar).scrollIntoView({ block: 'center' });
    var marcado = document.querySelector('#' + resaltar + ' [aria-checked="true"]');
    if (marcado) marcado.focus({ preventScroll: true });
  }
})();

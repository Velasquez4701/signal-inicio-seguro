/* =========================================================
   Pantalla P02 · Editar perfil (HU02) · estados E01 y E02
   Criterios:
   - Un correo o enlace con formato inválido muestra un error en
     línea y no se guarda.
   - Un dato nuevo válido se guarda con visibilidad «Nadie» y se
     puede deshacer.
   - «Quién lo ve» permite mostrarlo solo a la lista Trabajo y
     aplicar lo mismo a LinkedIn.
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;
  var form = document.getElementById('perfil');
  var CAMPOS = ['nombre', 'usuario', 'descripcion', 'correo', 'linkedin', 'web'];
  var campo = {};
  CAMPOS.forEach(function (id) { campo[id] = document.getElementById(id); });

  /* ---------------- Validaciones (mensajes que dicen cómo corregir, H9) ---------------- */
  var REGLAS = {
    nombre: function (v) { return v ? '' : 'Escribe tu nombre. Puede ser solo el primero.'; },
    usuario: function (v) {
      v = v.replace(/^@/, '');
      if (v.length < 3) return 'Escribe al menos 3 caracteres.';
      return /^[a-z0-9_][a-z0-9._]{2,23}$/i.test(v) ? '' : 'Usa solo letras, números, punto o guion bajo, sin espacios ni tildes.';
    },
    descripcion: function () { return ''; },
    correo: function (v) {
      return !v || /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v) ? '' : 'Revisa el formato del correo. Ejemplo: nombre@dominio.com';
    },
    linkedin: function (v) {
      return !v || /^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[a-z0-9\-_%]{3,100}\/?$/i.test(v)
        ? '' : 'Revisa el enlace. Ejemplo: linkedin.com/in/tu-nombre';
    },
    web: function (v) {
      return !v || /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(v) ? '' : 'Revisa el enlace. Ejemplo: tusitio.com';
    }
  };

  function valor(id) { return campo[id].value.trim(); }

  function validar(id, mostrarOk) {
    var error = REGLAS[id](valor(id));
    var caja = document.getElementById(id + '-error');
    if (caja) caja.innerHTML = error ? UI.iconos.alerta + '<span>' + error + '</span>' : '';
    campo[id].setAttribute('aria-invalid', String(!!error));
    if (!error && mostrarOk) ayuda(id, true);
    return !error;
  }

  /* ---------------- Ayudas bajo cada dato con «Quién lo ve» ---------------- */
  var guardado;   // copia del perfil tal como está guardado
  function esNuevo(id) { return !guardado[id]; }

  function ayuda(id, valido) {
    var el = document.getElementById(id + '-ayuda');
    if (!el) return;
    var nivel = Estado.leer().niveles[id];
    el.classList.remove('campo__ayuda--ok');
    if (valido && valor(id) && valor(id) !== guardado[id]) {
      el.classList.add('campo__ayuda--ok');
      el.textContent = esNuevo(id) ? 'Formato válido. Al guardar queda oculto (Nadie).' : 'Formato válido.';
    } else if (esNuevo(id)) {
      el.textContent = 'Dato nuevo: queda oculto hasta que lo cambies.';
    } else {
      el.textContent = { nadie: 'Solo lo ves tú.', contactos: 'Lo ven tus contactos.', todos: 'Lo ve todo el mundo.' }[nivel] ||
        'Lo ve solo ' + UI.textoNivel(nivel) + '.';
    }
  }

  function pintarChips() {
    var e = Estado.leer();
    document.querySelectorAll('.chip-nivel').forEach(function (b) {
      var id = b.dataset.dato, nivel = esNuevo(id) && id !== 'descripcion' ? 'nadie' : e.niveles[id];
      var n = Estado.NIVELES[nivel];
      b.dataset.nivel = nivel;
      b.innerHTML = '<span class="chip-nivel__etiqueta">Quién lo ve: </span>' + UI.iconos[n.icono] + n.texto;
      b.setAttribute('aria-label', 'Quién lo ve: ' + n.texto + '. Tu ' + Estado.dato(id).nombre.toLowerCase() + '. Cambiar');
      b.disabled = esNuevo(id) && id !== 'descripcion';
      b.title = b.disabled ? 'Guarda el dato primero para elegir quién lo ve' : '';
    });
    ['correo', 'linkedin', 'web'].forEach(function (id) { if (!campo[id].getAttribute('aria-invalid') || campo[id].getAttribute('aria-invalid') === 'false') ayuda(id); });
  }

  /* ---------------- Cargar el perfil guardado ---------------- */
  function cargar() {
    var p = Estado.leer().perfil;
    guardado = { nombre: p.nombre, usuario: p.usuario, descripcion: p.descripcion, correo: p.correo, linkedin: p.linkedin, web: p.web };
    CAMPOS.forEach(function (id) { campo[id].value = guardado[id] || ''; campo[id].removeAttribute('aria-invalid'); });
    CAMPOS.forEach(function (id) { var c = document.getElementById(id + '-error'); if (c) c.innerHTML = ''; });
    document.getElementById('campo-web').hidden = !guardado.web;
    document.getElementById('agregar-web').hidden = !!guardado.web;
    document.getElementById('iniciales').textContent = p.iniciales;
    contador();
    pintarChips();
  }

  function contador() {
    document.getElementById('descripcion-contador').textContent = campo.descripcion.value.length + '/150 caracteres';
  }

  function hayCambios() {
    return CAMPOS.some(function (id) { return valor(id).replace(/^@/, '') !== (guardado[id] || ''); });
  }

  /* ---------------- Eventos de los campos ---------------- */
  CAMPOS.forEach(function (id) {
    campo[id].addEventListener('blur', function () { if (valor(id) !== (guardado[id] || '')) validar(id, true); });
    campo[id].addEventListener('input', function () {
      if (campo[id].getAttribute('aria-invalid') === 'true') validar(id, true);
      if (id === 'descripcion') contador();
    });
  });

  document.getElementById('agregar-web').addEventListener('click', function () {
    document.getElementById('campo-web').hidden = false;
    this.hidden = true;
    ayuda('web');
    campo.web.focus();
  });

  document.getElementById('cambiar-foto').addEventListener('click', function () {
    UI.aviso('En el prototipo se usa una foto de ejemplo. Elige quién la ve en Privacidad de mi perfil.');
  });

  /* «Quién lo ve»: misma hoja que en Privacidad. Si se elige una lista
     para el correo, se ofrece aplicar lo mismo a LinkedIn (HU02). */
  document.querySelectorAll('.chip-nivel').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.dataset.dato;
      UI.elegirVisibilidad(id).then(function (cambio) {
        var e = Estado.leer(), nivel = e.niveles[id];
        if (!cambio || !Estado.NIVELES[nivel].lista) return;
        var otro = id === 'correo' ? 'linkedin' : id === 'linkedin' ? 'correo' : null;
        if (!otro || !guardado[otro] || e.niveles[otro] === nivel) return;
        var nombreOtro = Estado.dato(otro).nombre;
        UI.hoja({
          icono: UI.iconos[Estado.NIVELES[nivel].icono],
          titulo: '¿Aplicar lo mismo a ' + nombreOtro + '?',
          texto: 'Así solo tu lista ' + Estado.NIVELES[nivel].texto + ' verá tu correo y tu LinkedIn.',
          acciones: [
            { texto: 'Sí, aplicar a ' + nombreOtro, valor: 'si', clase: 'boton--primario' },
            { texto: 'No, solo ' + Estado.dato(id).nombre.toLowerCase(), valor: null }
          ]
        }).then(function (v) {
          if (!v) return;
          var deshacer = Estado.cambiar(function (s) { s.niveles[otro] = nivel; });
          UI.aviso('Correo y LinkedIn: solo los ve tu lista ' + Estado.NIVELES[nivel].texto + '.', { alDeshacer: deshacer });
        });
      });
    });
  });
  Estado.alCambiar(pintarChips);

  /* ---------------- Guardar (E02) ---------------- */
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var invalidos = CAMPOS.filter(function (id) { return !validar(id); });
    if (invalidos.length) {
      campo[invalidos[0]].focus();
      UI.aviso('Revisa los datos marcados en rojo. No se guardó nada.');
      return;
    }
    if (!hayCambios()) { UI.aviso('No hay cambios que guardar.'); return; }

    var nuevos = ['correo', 'linkedin', 'web'].filter(function (id) { return valor(id) && !guardado[id]; });
    var deshacer = Estado.cambiar(function (s) {
      CAMPOS.forEach(function (id) { s.perfil[id] = valor(id).replace(/^@/, '').replace(/^https?:\/\//, ''); });
      s.perfil.usuario = s.perfil.usuario.toLowerCase();
      s.perfil.iniciales = s.perfil.nombre.split(/\s+/).map(function (p) { return p[0]; }).join('').slice(0, 2).toUpperCase();
      nuevos.forEach(function (id) { s.niveles[id] = 'nadie'; });   // privacidad por defecto
    });
    cargar();
    UI.aviso(nuevos.length ? 'Perfil guardado. Tus datos nuevos quedan en «Nadie».' : 'Perfil guardado.', {
      alDeshacer: function () { deshacer(); cargar(); }
    });
  });

  /* ---------------- Cancelar (E01: salir sin guardar) ---------------- */
  document.getElementById('cancelar').addEventListener('click', function (ev) {
    ev.preventDefault();
    var salir = function () {
      if (document.referrer && history.length > 1) history.back(); else location.href = 'ajustes.html';
    };
    if (!hayCambios()) { salir(); return; }
    UI.hoja({
      icono: UI.iconos.alerta, tono: 'peligro',
      titulo: '¿Salir sin guardar?',
      texto: 'Perderás los cambios que hiciste en tu perfil.',
      acciones: [
        { texto: 'Seguir editando', valor: null, clase: 'boton--primario' },
        { texto: 'Salir sin guardar', valor: 'salir', clase: 'boton--peligro-texto' }
      ]
    }).then(function (v) { if (v) salir(); });
  });

  cargar();
  if (location.hash === '#usuario') setTimeout(function () { campo.usuario.focus(); campo.usuario.select(); }, 300);
})();

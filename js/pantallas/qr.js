/* =========================================================
   Pantalla P05 · Mi código QR (HU05) · estados E03 y E04
   Criterios:
   - El QR contiene el @usuario y no el número de teléfono.
   - «Compartir enlace» permite copiarlo o enviarlo a otra app; si
     falla, se puede reintentar o copiar el enlace.
   El QR es real (librería qrcode-generator, MIT) y abre este
   prototipo, así que se puede escanear en el user testing.
   ========================================================= */
(function () {
  'use strict';

  var UI = window.UI, Estado = window.Estado;
  var e = Estado.leer();

  // Enlace con el @usuario, nunca con el número.
  var base = location.protocol === 'file:' ? 'https://velasquez4701.github.io/signal-inicio-seguro/'
    : location.href.replace(/[^/]*([?#].*)?$/, '');
  var enlace = base + '#@' + e.perfil.usuario;

  document.getElementById('qr-iniciales').textContent = e.perfil.iniciales;
  document.getElementById('qr-nombre').textContent = e.perfil.nombre;
  document.getElementById('qr-usuario').textContent = '@' + e.perfil.usuario;
  document.getElementById('enlace').textContent = enlace.replace(/^https?:\/\//, '');

  /* E03: el código se genera tras una breve carga. */
  function dibujarQR(texto) {
    var qr = window.qrcode(0, 'H');          // nivel H: admite el logo al centro
    qr.addData(texto);
    qr.make();
    var n = qr.getModuleCount(), d = '';
    for (var f = 0; f < n; f++) for (var c = 0; c < n; c++) if (qr.isDark(f, c)) d += 'M' + c + ' ' + f + 'h1v1h-1z';
    var logo = n * 0.22, o = (n - logo) / 2;
    return '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" aria-hidden="true" shape-rendering="crispEdges">' +
      '<rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/><path d="' + d + '" fill="#16181D"/>' +
      '<rect x="' + o + '" y="' + o + '" width="' + logo + '" height="' + logo + '" rx="1.2" fill="#1F4FD1"/>' +
      '<path transform="translate(' + (o + logo * 0.2) + ' ' + (o + logo * 0.18) + ') scale(' + (logo * 0.6 / 24) + ')" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  setTimeout(function () { document.getElementById('codigo').innerHTML = dibujarQR(enlace); }, 500);

  /* Copiar: portapapeles y, si no se puede, se selecciona el texto. */
  function copiar(texto) {
    var hecho = function () { UI.aviso('Enlace copiado. Pégalo donde quieras: no incluye tu número.'); };
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(texto).then(hecho, function () { seleccionar(); });
    }
    seleccionar();
    function seleccionar() {
      var r = document.createRange(); r.selectNodeContents(document.getElementById('enlace'));
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      UI.aviso('Mantén pulsado el enlace seleccionado y elige «Copiar».');
    }
  }

  /* E04: si compartir falla (por ejemplo, sin conexión), se ofrece
     reintentar o copiar el enlace (H9). */
  function errorCompartir(texto, titulo) {
    UI.hoja({
      icono: UI.iconos.alerta, tono: 'peligro',
      titulo: 'No se pudo compartir el enlace',
      texto: navigator.onLine ? 'La otra app no respondió. Puedes intentarlo de nuevo o copiar el enlace.'
        : 'No tienes conexión. Puedes reintentar cuando vuelva o copiar el enlace ahora.',
      acciones: [{ texto: 'Reintentar', valor: 'reintentar', clase: 'boton--primario' }, { texto: 'Copiar enlace', valor: 'copiar' }]
    }).then(function (v) {
      if (v === 'reintentar') compartir(texto, titulo);
      if (v === 'copiar') copiar(texto);
    });
  }

  function compartir(texto, titulo) {
    if (!navigator.onLine) { errorCompartir(texto, titulo); return; }
    var mensaje = titulo + ': ' + texto;
    if (navigator.share) {
      navigator.share({ title: titulo, text: titulo, url: texto }).catch(function (err) {
        if (err && err.name !== 'AbortError') errorCompartir(texto, titulo);
      });
      return;
    }
    // Sin hoja nativa (laptop): opciones propias.
    UI.elegirOpcion({
      icono: 'compartir', titulo: 'Compartir enlace', texto: 'El enlace lleva a tu @usuario, no a tu número.',
      opciones: [
        { valor: 'copiar', texto: 'Copiar enlace', icono: 'copiar' },
        { valor: 'whatsapp', texto: 'Enviar por WhatsApp', icono: 'mensaje' },
        { valor: 'correo', texto: 'Enviar por correo', icono: 'mensaje' }
      ]
    }).then(function (v) {
      if (v === 'copiar') copiar(texto);
      if (v === 'whatsapp') window.open('https://wa.me/?text=' + encodeURIComponent(mensaje), '_blank', 'noopener');
      if (v === 'correo') location.href = 'mailto:?subject=' + encodeURIComponent(titulo) + '&body=' + encodeURIComponent(mensaje);
    });
  }

  var tituloPerfil = 'Escríbeme en Signal: @' + e.perfil.usuario;
  document.getElementById('compartir').addEventListener('click', function () { compartir(enlace, tituloPerfil); });
  document.getElementById('copiar').addEventListener('click', function () { copiar(enlace); });

  document.getElementById('invitar').addEventListener('click', function () {
    var grupo = base + '#grupo-estudio-ux';
    UI.hoja({
      icono: UI.iconos.grupo, titulo: 'Invitar a mi grupo',
      texto: 'Quien abra el enlace se une a «Grupo de estudio UX» con su @usuario. Nadie ve el número de los demás.',
      acciones: [{ texto: 'Compartir invitación', valor: 'compartir', clase: 'boton--primario' }, { texto: 'Copiar invitación', valor: 'copiar' }]
    }).then(function (v) {
      if (v === 'compartir') compartir(grupo, 'Únete a «Grupo de estudio UX»');
      if (v === 'copiar') copiar(grupo);
    });
  });

  /* Escanear (la otra mitad del flujo): en el prototipo no se usa la
     cámara; se agrega a alguien con su @usuario. */
  function escanear() {
    var cuerpo = document.createElement('form');
    cuerpo.className = 'formulario formulario--hoja';
    cuerpo.noValidate = true;
    cuerpo.innerHTML = '<div class="campo"><label class="campo__etiqueta" for="otro-usuario">@usuario de la persona</label>' +
      '<span class="campo__control"><span aria-hidden="true">@</span><input id="otro-usuario" autocapitalize="none" spellcheck="false" data-enfocar></span>' +
      '<span class="campo__error" id="otro-error" role="alert"></span></div>';
    var hoja = UI.hoja({
      icono: UI.iconos.escanear, titulo: 'Escanear un código QR',
      texto: 'Apunta la cámara al código de la otra persona. En este prototipo, escribe su @usuario.',
      cuerpo: cuerpo,
      acciones: [{ texto: 'Agregar', valor: 'agregar', clase: 'boton--primario' }, { texto: 'Cancelar', valor: null }]
    });
    var btn = cuerpo.parentNode.querySelector('.boton--primario');
    btn.addEventListener('click', function (ev) {
      var v = cuerpo.querySelector('input').value.trim().replace(/^@/, '');
      if (!/^[a-z0-9_][a-z0-9._]{2,23}$/i.test(v)) {
        ev.stopImmediatePropagation();
        cuerpo.querySelector('#otro-error').textContent = 'Escribe un @usuario válido, por ejemplo andres.q';
        cuerpo.querySelector('input').focus();
        return;
      }
      hoja.usuario = v;
    }, true);
    cuerpo.addEventListener('submit', function (ev) { ev.preventDefault(); btn.click(); });
    hoja.then(function (v) {
      if (v && hoja.usuario) UI.aviso('Listo: agregaste a @' + hoja.usuario + '. Verá tu nombre y @usuario, no tu número.');
    });
  }
  document.getElementById('escanear').addEventListener('click', escanear);
  if (location.hash === '#escanear') setTimeout(escanear, 300);
})();

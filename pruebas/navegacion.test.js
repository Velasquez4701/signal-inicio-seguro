/* =========================================================
   Pruebas del recorrido de entrada (bienvenida, chats, ajustes,
   privacidad) y del estado compartido entre pantallas.
   Ejecutar:  node pruebas/navegacion.test.js
   ========================================================= */
const { chromium } = require('playwright');
const path = require('path');

const { prepararPagina } = require('./util');
const base = 'file://' + path.resolve(__dirname, '..') + '/';
let fallas = 0;
function ok(cond, msg) { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) fallas++; }
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const navegador = await chromium.launch();
  const ctx = await navegador.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = prepararPagina(await ctx.newPage());
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));

  console.log('Bienvenida');
  await page.goto(base + 'index.html');
  await page.waitForURL(/bienvenida\.html/);
  ok(true, 'la primera vez la app abre en la bienvenida');
  ok(!/\b(HU|N0|P0)\d/.test(await page.locator('body').innerText()), 'la interfaz no muestra códigos internos');
  ok((await page.locator('#paso-texto').innerText()) === 'Paso 1 de 3', 'muestra «Paso 1 de 3»');
  await page.locator('#siguiente').click();
  await page.locator('#siguiente').click();
  ok((await page.locator('#siguiente').innerText()) === 'Terminar y continuar', 'el último paso dice «Terminar y continuar»');
  await page.locator('#usuario').fill('lu');
  await page.locator('#siguiente').click();
  ok((await page.locator('#usuario-error').innerText()).length > 0, 'un @usuario corto muestra un error en línea');
  await page.locator('#usuario').fill('lucia.ramos');
  await page.locator('#siguiente').click();
  await espera(400);
  ok((await page.locator('.hoja').innerText()).includes('@lucia.ramos'), 'el resumen muestra lo configurado');
  await page.getByRole('button', { name: 'Entrar a Chats' }).click();
  await page.waitForURL(/chats\.html/);
  ok(true, '«Entrar a Chats» lleva a Chats');

  console.log('Chats y Ajustes');
  await page.goto(base + 'index.html');
  await page.waitForURL(/chats\.html/);
  ok(true, 'con la guía vista, la app abre en Chats');
  await page.locator('#buscar').fill('rosa');
  ok(await page.locator('#chats > li:not([hidden])').count() === 2, 'el buscador filtra los chats');
  await page.getByRole('button', { name: /Descartar «Elige tu @usuario»/ }).click();
  await espera(200);
  ok(await page.locator('.tarjeta-empezar').count() === 2, 'una tarjeta «Empezar» se puede descartar');
  await page.locator('.aviso__accion').click();
  await espera(200);
  ok(await page.locator('.tarjeta-empezar').count() === 3, 'y se puede deshacer');
  await page.locator('#avatar').click();
  await page.waitForURL(/ajustes\.html/);
  ok((await page.locator('#usuario').innerText()) === '@lucia.ramos', 'Ajustes muestra el @usuario elegido en la bienvenida');
  ok((await page.locator('#v-seguridad').innerText()).includes('2 pendientes'), 'Mi seguridad dice «2 pendientes»');
  await page.locator('#buscar').fill('numero');
  ok(await page.locator('a[href="privacidad.html"]').isVisible() && !(await page.locator('a[href="qr.html"]').isVisible()),
    'buscar «numero» (sin tilde) encuentra Privacidad');

  console.log('Privacidad y Así te ven (estado compartido)');
  await page.goto(base + 'privacidad.html');
  await page.getByRole('button', { name: /Agregarte a grupos/ }).click();
  await espera(300);
  await page.getByRole('radio', { name: /Nadie/ }).click();
  await espera(300);
  ok((await page.locator('[data-ajuste="grupos"] .fila__valor').innerText()) === 'Nadie', 'cambiar «Agregarte a grupos» se refleja en la fila');
  await page.goto(base + 'asi-te-ven.html');
  await page.locator('.dato').nth(2).locator('.nivel').click();
  await espera(300);
  await page.getByRole('radio', { name: /Nadie/ }).click();
  await espera(300);
  await page.goto(base + 'privacidad.html');
  ok((await page.locator('#datos li').nth(2).innerText()).includes('Nadie'), 'un cambio en Así te ven aparece en Privacidad');
  await page.goto(base + 'ajustes.html');
  ok((await page.locator('#v-privacidad').innerText()) === '3 ocultos', 'y en Ajustes («3 ocultos»)');

  console.log('Editar perfil');
  await page.goto(base + 'editar-perfil.html');
  await page.locator('#correo').fill('lucia.ramos@correo');
  await page.locator('#guardar').click();
  await espera(200);
  ok((await page.locator('#correo-error').innerText()).includes('nombre@dominio.com'), 'un correo inválido muestra el error en línea');
  await page.goto(base + 'ajustes.html');
  await page.goto(base + 'editar-perfil.html');
  ok((await page.locator('#correo').inputValue()) === 'lucia.ramos@correo.ejemplo', 'y no se guarda');
  ok(await page.locator('.chip-nivel[data-dato="linkedin"]').isDisabled(), 'LinkedIn sin guardar no deja elegir quién lo ve');
  await page.locator('#linkedin').fill('linkedin.com/in/lucia-ramos');
  await page.locator('#guardar').click();
  await espera(300);
  ok((await page.locator('.aviso').innerText()).includes('quedan en «Nadie»'), 'un dato nuevo se guarda en «Nadie»');
  ok((await page.locator('.chip-nivel[data-dato="linkedin"]').innerText()).includes('Nadie'), 'el chip de LinkedIn dice «Nadie»');
  await page.locator('.chip-nivel[data-dato="correo"]').click();
  await espera(300);
  await page.getByRole('radio', { name: /Trabajo/ }).click();
  await espera(400);
  ok((await page.locator('.hoja').innerText()).includes('¿Aplicar lo mismo a LinkedIn?'), 'elegir Trabajo para el correo ofrece aplicarlo a LinkedIn');
  await page.getByRole('button', { name: /Sí, aplicar/ }).click();
  await espera(400);
  ok((await page.locator('.chip-nivel[data-dato="linkedin"]').innerText()).includes('Trabajo'), 'LinkedIn queda solo para Trabajo');
  await page.locator('#nombre').fill('Lucía R.');
  await page.locator('#cancelar').click();
  await espera(300);
  ok((await page.locator('.hoja').innerText()).includes('¿Salir sin guardar?'), 'cancelar con cambios pregunta antes de salir');
  await page.getByRole('button', { name: 'Seguir editando' }).click();
  await espera(300);

  console.log('Privacidad de mi perfil');
  await page.goto(base + 'privacidad-dato.html#telefono');
  ok(await page.locator('#telefono [role=radio]').count() === 3, 'el teléfono no ofrece listas');
  await page.locator('#foto [data-nivel="lista"]').click();
  await espera(300);
  await page.getByRole('radio', { name: /Crear lista/ }).click();
  await espera(400);
  await page.getByRole('button', { name: 'Guardar lista' }).click();
  await espera(200);
  ok((await page.locator('#nombre-lista-error').innerText()).length > 0, 'una lista sin nombre no se guarda');
  await page.locator('#nombre-lista').fill('Amigos');
  await page.locator('.casilla').first().click();
  await page.getByRole('button', { name: 'Guardar lista' }).click();
  await espera(400);
  ok((await page.locator('#foto [aria-checked="true"]').innerText()).includes('Amigos'), 'la lista nueva queda elegida para la foto');
  await page.locator('#descripcion [data-nivel="lista"]').click();
  await espera(300);
  const nAmigos = await page.locator('.hoja').getByRole('radio', { name: /Amigos/ }).count();
  ok(nAmigos === 1, 'y aparece como opción en los otros datos' + (nAmigos === 1 ? '' : ' (' + nAmigos + ')'));

  console.log('Mi seguridad, chequeo y PIN');
  await ctx.clearCookies();
  await page.goto(base + 'ajustes.html');
  await page.evaluate(() => { localStorage.clear(); });
  await page.goto(base + 'mi-seguridad.html');
  ok(await page.locator('#esqueleto').count() === 1, 'muestra un esqueleto mientras carga');
  await espera(800);
  ok((await page.locator('#t-resumen').innerText()).includes('2 de 4'), 'parte en 2 de 4 puntos');
  await page.locator('.punto__ayuda').last().click();
  await espera(300);
  ok((await page.locator('.hoja').innerText()).includes('No es la clave para desbloquear'.slice(0, 10)) ||
     (await page.locator('.hoja').innerText()).includes('PIN de registro'), '«¿Qué es esto?» explica sin salir de la pantalla');
  await page.keyboard.press('Escape');
  await espera(300);
  await page.locator('#accion-principal').click();
  await page.waitForURL(/chequeo\.html/);
  ok(true, 'el primer pendiente lleva directo a corregirlo (Chequeo)');
  ok(await page.locator('.nivel-tarjeta').count() === 3, 'el chequeo muestra 3 niveles');
  await page.locator('.nivel-tarjeta').nth(1).click();
  ok((await page.locator('#t-cambios').innerText()).includes('Recomendado'), 'muestra qué cambia con el nivel elegido');
  await page.locator('#aplicar').click();
  await espera(300);
  ok((await page.locator('.aviso').innerText()).includes('Recomendado'), 'aplicar avisa con Deshacer');
  await espera(800);
  await page.getByRole('button', { name: 'Crear PIN ahora' }).click();
  await page.waitForURL(/pin\.html/);
  await page.locator('#pin').fill('1234');
  await page.locator('#pin2').fill('1234');
  await page.getByRole('button', { name: 'Guardar PIN' }).click();
  ok((await page.locator('#pin-error').innerText()).includes('fácil'), 'un PIN fácil se rechaza');
  await page.locator('#pin').fill('5821');
  await page.locator('#pin2').fill('5822');
  await page.getByRole('button', { name: 'Guardar PIN' }).click();
  ok((await page.locator('#pin2-error').innerText()).includes('no coinciden'), 'si no coinciden, lo dice en línea');
  await page.locator('#pin2').fill('5821');
  await page.getByRole('button', { name: 'Guardar PIN' }).click();
  await page.waitForURL(/mi-seguridad\.html/);
  await espera(900);
  ok((await page.locator('#t-resumen').innerText()).includes('4 de 4'), 'con nivel y PIN queda en 4 de 4');
  ok((await page.locator('.aviso').innerText()).includes('PIN creado'), 'y avisa con Deshacer');

  console.log('Mi código QR');
  await page.goto(base + 'qr.html');
  await espera(700);
  ok(await page.locator('#codigo svg').count() === 1, 'genera el código QR');
  const enlace = await page.locator('#enlace').innerText();
  ok(enlace.includes('@lucia.r27') && !/\d{3}/.test(enlace.split('#')[1]), 'el enlace lleva el @usuario y no el número');
  await ctx.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await page.locator('#compartir').click();
  await espera(300);
  ok((await page.locator('.hoja').innerText()).includes('No se pudo compartir'), 'sin conexión, compartir ofrece reintentar o copiar');
  await ctx.setOffline(false);

  console.log('Solicitud de mensaje');
  await page.goto(base + 'chats.html');
  ok((await page.locator('#chat-estafa').innerText()).includes('Posible estafa'), 'Chats marca el mensaje sospechoso');
  await page.locator('#solicitud').click();
  await page.waitForURL(/solicitud\.html/);
  const contexto = await page.locator('.tarjeta-contexto').innerText();
  ok(contexto.includes('+62') && contexto.includes('grupos en común') && contexto.includes('Primer mensaje'),
    'muestra país, grupos en común y si es el primer mensaje');
  ok((await page.locator('#principal').innerText()).includes('No sabrá que leíste'), 'aclara que no hay confirmación de lectura');
  ok(await page.locator('.decision__acciones .boton').count() === 3, 'tiene las tres acciones visibles');
  await page.locator('#aceptar').click();
  await page.waitForURL(/chats\.html/);
  await espera(500);
  ok(await page.locator('#chat-aceptado').isVisible() && !(await page.locator('#solicitud').isVisible()),
    'Aceptar pasa la conversación a Chats');
  await page.locator('.aviso__accion').click();
  await espera(200);
  ok(await page.locator('#solicitud').isVisible(), 'y se puede deshacer');

  console.log('Alerta de estafa y bloqueo');
  await page.goto(base + 'alerta.html');
  ok((await page.locator('#alerta').innerText()).includes('Pide una transferencia'), 'la alerta explica las señales');
  await page.locator('#ignorar').click();
  await espera(300);
  await page.getByRole('button', { name: 'Sí, ocultar' }).click();
  await espera(300);
  ok(!(await page.locator('#alerta').isVisible()) && await page.locator('#alerta-oculta').isVisible(), 'ocultar la alerta pide confirmación');
  await page.locator('.aviso__accion').click();
  await espera(200);
  ok(await page.locator('#alerta').isVisible(), 'y se puede deshacer');
  await page.locator('#bloquear').click();
  await espera(300);
  ok(await page.locator('.hoja').count() === 1, 'bloquear pide una sola confirmación');
  await page.getByRole('button', { name: 'Sí, bloquear y reportar' }).click();
  await page.waitForURL(/bloqueo-hecho\.html/);
  ok((await page.locator('#principal').innerText()).includes('Reporte enviado'), 'el resultado confirma el bloqueo y el reporte');
  await page.goto(base + 'chats.html');
  ok(!(await page.locator('#chat-estafa').isVisible()), 'el chat bloqueado sale de Chats');
  await page.goBack();
  await page.locator('#deshacer').click();
  await page.waitForURL(/alerta\.html/);
  await espera(500);
  ok(await page.locator('#alerta').isVisible() && (await page.locator('.aviso').innerText()).includes('Desbloqueaste'),
    '«Deshacer bloqueo» devuelve el chat como estaba');

  console.log('Bloqueo sin conexión');
  await page.goto(base + 'solicitud.html');
  await page.locator('[data-demo-conexion]').check();
  await page.locator('#bloquear').click();
  await espera(300);
  await page.getByRole('button', { name: 'Sí, bloquear y reportar' }).click();
  await page.waitForURL(/bloqueo-hecho\.html/);
  await espera(1400);
  ok((await page.locator('#reporte-titulo').innerText()) === 'Reporte pendiente', 'sin conexión el reporte queda pendiente');
  await page.locator('[data-demo-conexion]').uncheck();
  await espera(900);
  ok((await page.locator('#reporte-titulo').innerText()) === 'Reporte enviado', 'al reconectar se envía solo');

  console.log('Personas bloqueadas');
  await page.goto(base + 'bloqueados.html');
  const antes = await page.locator('#lista > li').count();
  ok(antes === 2, 'lista los números bloqueados');
  await page.getByRole('button', { name: /Desbloquear \+44/ }).click();
  await espera(200);
  ok(await page.locator('#lista > li').count() === antes - 1, 'desbloquear quita el número');
  await page.locator('.aviso__accion').click();
  await espera(200);
  ok(await page.locator('#lista > li').count() === antes, 'y se puede deshacer');

  ok(errores.length === 0, 'sin errores de JavaScript' + (errores.length ? ': ' + errores.join(' | ') : ''));
  await navegador.close();
  console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas las pruebas pasaron');
  process.exit(fallas ? 1 : 0);
})();

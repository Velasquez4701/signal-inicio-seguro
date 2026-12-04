/* =========================================================
   Pruebas del recorrido de entrada (bienvenida, chats, ajustes,
   privacidad) y del estado compartido entre pantallas.
   Ejecutar:  node pruebas/navegacion.test.js
   ========================================================= */
const { chromium } = require('playwright');
const path = require('path');

const base = 'file://' + path.resolve(__dirname, '..') + '/';
let fallas = 0;
function ok(cond, msg) { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) fallas++; }
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const navegador = await chromium.launch();
  const ctx = await navegador.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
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

  ok(errores.length === 0, 'sin errores de JavaScript' + (errores.length ? ': ' + errores.join(' | ') : ''));
  await navegador.close();
  console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas las pruebas pasaron');
  process.exit(fallas ? 1 : 0);
})();

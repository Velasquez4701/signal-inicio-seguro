/* =========================================================
   Pruebas de la página de presentación (pantallas grandes).
   Ejecutar:  node pruebas/presentacion.test.js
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
  const errores = [];

  console.log('Presentación en pantalla grande');
  const ctx = await navegador.newContext({ viewport: { width: 1440, height: 900 } });
  const page = prepararPagina(await ctx.newPage());
  page.on('pageerror', (e) => errores.push(e.message));
  // Estado de una visita anterior: la presentación debe empezar de cero igual
  await page.goto(base + 'chats.html');
  await page.evaluate(() => localStorage.setItem('sis:estado:v1', JSON.stringify({ guiaVista: true })));
  await page.goto(base + 'index.html');
  await page.waitForURL(/presentacion\.html/);
  ok(true, 'en pantalla grande index.html abre la presentación');
  await espera(1200);
  ok(!/\b(HU|N0|P0|G)\d/.test(await page.locator('body').innerText()), 'la presentación no muestra códigos internos');
  const marco = page.frameLocator('#app');
  await marco.locator('#paso-texto').waitFor();
  ok((await page.locator('#app').getAttribute('src')) === 'bienvenida.html', 'el celular empieza en la Bienvenida');
  ok((await marco.locator('#paso-texto').innerText()) === 'Paso 1 de 3', 'la Bienvenida empieza en el paso 1 de 3');
  ok(await page.evaluate(() => localStorage.getItem('sis:estado:v1') === null), 'la demo empieza en su estado inicial');
  ok((await page.locator('.vidrio[aria-pressed="true"]').count()) === 0, 'al empezar ninguna tarjeta de gesto está resaltada');

  await page.getByRole('button', { name: /Deslizar/ }).click();
  await page.waitForFunction(() => document.getElementById('app').src.endsWith('solicitudes.html'));
  await marco.locator('#lista').waitFor();
  ok(await marco.locator('.demo').isHidden(), 'dentro del celular se ocultan las opciones de la demo');
  ok((await page.locator('.vidrio[aria-pressed="true"] b').innerText()) === 'Deslizar', 'la tarjeta «Deslizar» queda resaltada');

  await page.getByRole('button', { name: /Mantener pulsado/ }).click();
  await page.waitForFunction(() => document.getElementById('app').src.endsWith('asi-te-ven.html'));
  await page.frameLocator('#app').locator('main').first().waitFor();
  await espera(600);
  ok((await page.locator('#app').getAttribute('src')) === 'asi-te-ven.html', 'la tarjeta lleva el celular a «Así te ven»');
  ok((await page.locator('.vidrio[aria-pressed="true"] b').innerText()) === 'Mantener pulsado', 'la tarjeta tocada queda resaltada');
  ok(!(await page.locator('#app-marco').getAttribute('class')).includes('cambiando'), 'la pantalla vuelve a verse tras el fundido');

  await page.getByRole('button', { name: /Probar la demo/ }).click();
  await page.waitForFunction(() => document.getElementById('app').src.endsWith('bienvenida.html'));
  await marco.locator('#paso-texto').waitFor();
  ok((await page.locator('.vidrio[aria-pressed="true"]').count()) === 0, '«Probar la demo» vuelve a la Bienvenida y quita el resaltado');
  ok(await page.locator('#qr svg').count() === 1, 'genera el código QR hacia la demo');

  console.log('App a pantalla completa');
  await page.goto(base + 'index.html?app');
  await page.waitForURL(/(bienvenida|chats)\.html/);
  ok(true, '«index.html?app» abre la app aunque la pantalla sea grande');
  ok(await page.locator('.demo').count() === 0 || await page.locator('.demo').first().isVisible(), 'fuera de la presentación la demo se ve igual que antes');

  console.log('Celular');
  const movil = await navegador.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p2 = prepararPagina(await movil.newPage());
  await p2.goto(base + 'presentacion.html');
  await p2.waitForURL(/(bienvenida|chats)\.html/);
  ok(true, 'en el celular la presentación abre la app a pantalla completa');

  ok(errores.length === 0, 'sin errores de JavaScript' + (errores.length ? ': ' + errores.join(' | ') : ''));
  await navegador.close();
  console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas las pruebas pasaron');
  process.exit(fallas ? 1 : 0);
})();

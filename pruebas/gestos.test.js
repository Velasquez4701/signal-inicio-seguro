/* =========================================================
   Pruebas automáticas de los 3 gestos (QA · Integrante 5)
   Requisitos: Node 18+ y Playwright  (npm i -D playwright)
   Ejecutar desde TB2/frontend:   node pruebas/gestos.test.js
   Simula toques reales (CDP) en un celular de 390×844 y también
   el ratón, para cubrir la demo en laptop.
   ========================================================= */
const { chromium } = require('playwright');
const path = require('path');

const { prepararPagina } = require('./util');
const base = 'file://' + path.resolve(__dirname, '..') + '/';
let fallas = 0;
function ok(cond, msg) { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) fallas++; }
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/** Arrastre táctil de (x1,y1) a (x2,y2) en n pasos. */
async function tocarYArrastrar(cdp, x1, y1, x2, y2, pasos = 12, pausaFinal = 0) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] });
  for (let i = 1; i <= pasos; i++) {
    const x = x1 + ((x2 - x1) * i) / pasos, y = y1 + ((y2 - y1) * i) / pasos;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
    await espera(16);
  }
  if (pausaFinal) await espera(pausaFinal);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

(async () => {
  const navegador = await chromium.launch();
  const ctx = await navegador.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = prepararPagina(await ctx.newPage());
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  const cdp = await ctx.newCDPSession(page);

  /* ---------------- G1 · Deslizar ---------------- */
  console.log('G1 · Deslizar (Solicitudes)');
  await page.goto(base + 'solicitudes.html');
  const tarjeta = page.locator('.solicitud').first();
  let c = await tarjeta.boundingBox();
  const yMedio = c.y + 40;

  // Soltar a medias: no debe pasar nada
  await tocarYArrastrar(cdp, c.x + 60, yMedio, c.x + 120, yMedio, 6);
  await espera(400);
  ok(await page.locator('.solicitud').count() === 2, 'soltar a medias deja la tarjeta en su sitio');

  // Derecha: aceptar + Deshacer
  await tocarYArrastrar(cdp, c.x + 40, yMedio, c.x + c.width * 0.8, yMedio, 14);
  await espera(600);
  ok(await page.locator('.solicitud').count() === 1, 'deslizar a la derecha acepta la solicitud');
  ok(await page.locator('.aviso').isVisible(), 'aparece el aviso con Deshacer');
  await page.locator('.aviso__accion').click();
  await espera(300);
  ok(await page.locator('.solicitud').count() === 2, 'Deshacer devuelve la solicitud');

  // Izquierda: pide una sola confirmación (HU10); Cancelar la devuelve
  c = await page.locator('.solicitud').first().boundingBox();
  await tocarYArrastrar(cdp, c.x + c.width - 40, yMedio, c.x + c.width * 0.2, yMedio, 14);
  await espera(400);
  ok(await page.locator('.hoja[role="dialog"]').isVisible(), 'deslizar a la izquierda abre la confirmación');
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await espera(400);
  ok(await page.locator('.solicitud').count() === 2, 'Cancelar no bloquea');

  // Swipe vertical no debe accionar la tarjeta
  await tocarYArrastrar(cdp, c.x + 100, yMedio + 60, c.x + 104, yMedio - 60, 8);
  await espera(400);
  ok(await page.locator('.solicitud').count() === 2, 'un arrastre vertical no acciona la tarjeta');

  // Alternativa accesible: Revisar → 3 acciones
  await page.locator('[data-accion="revisar"]').first().click();
  await espera(300);
  ok(await page.getByRole('button', { name: 'Bloquear y reportar' }).isVisible(), 'Revisar muestra Aceptar, Eliminar y Bloquear');
  await page.keyboard.press('Escape');
  await espera(300);

  /* ---------------- G3 · Tirar para actualizar ---------------- */
  console.log('G3 · Tirar para actualizar (Solicitudes)');
  await page.evaluate(() => window.scrollTo(0, 0));
  const z = await page.locator('#actualizado').boundingBox();
  await tocarYArrastrar(cdp, 200, z.y + 5, 200, z.y + 60, 8);       // poco: no actualiza
  await espera(300);
  ok(await page.locator('#zona').getAttribute('data-estado') === 'reposo', 'tirar poco no actualiza');
  await tocarYArrastrar(cdp, 200, z.y + 5, 200, z.y + 260, 16);     // suficiente
  await espera(150);
  ok(await page.locator('#zona').getAttribute('data-estado') === 'actualizando', 'tirar y soltar inicia la búsqueda');
  await espera(1500);
  ok(await page.locator('.chip--nueva').count() === 1, 'llega una solicitud nueva marcada «Nueva»');

  await page.locator('#sin-conexion').check();
  await page.locator('#btn-actualizar').click();                    // alternativa visible
  await espera(1500);
  ok(await page.locator('#error-conexion').isVisible(), 'sin conexión muestra el error con Reintentar');

  /* ---------------- G2 · Mantener pulsado ---------------- */
  console.log('G2 · Mantener pulsado (Así te ven)');
  await page.goto(base + 'asi-te-ven.html');
  const fila = page.locator('.dato').nth(2);                          // Correo
  const f = await fila.boundingBox();
  // Pulsación corta: nada
  await tocarYArrastrar(cdp, f.x + 60, f.y + 20, f.x + 60, f.y + 20, 1, 150);
  await espera(300);
  ok(!(await page.locator('.hoja').count()), 'un toque corto no abre la hoja');
  // Mantener 650 ms: abre la hoja
  await tocarYArrastrar(cdp, f.x + 60, f.y + 20, f.x + 61, f.y + 20, 1, 650);
  await espera(400);
  ok(await page.locator('.hoja').isVisible(), 'mantener pulsado abre «¿Quién ve tu correo?»');
  await page.getByRole('radio', { name: /Todos/ }).click();
  await espera(400);
  ok((await page.locator('#previa').innerText()).includes('lucia.ramos@correo'), 'la vista previa se actualiza al instante');
  await page.locator('.aviso__accion').click();
  await espera(200);
  ok(!(await page.locator('#previa').innerText()).includes('lucia.ramos@correo'), 'Deshacer revierte el cambio');

  // Mover el dedo cancela la pulsación (es scroll)
  await tocarYArrastrar(cdp, f.x + 60, f.y + 20, f.x + 60, f.y + 60, 4, 650);
  await espera(300);
  ok(!(await page.locator('.hoja').count()), 'mover el dedo cancela la pulsación');

  // Ratón (demo en laptop)
  await page.mouse.move(f.x + 60, f.y + 20);
  await page.mouse.down();
  await espera(650);
  await page.mouse.up();
  await espera(300);
  ok(await page.locator('.hoja').isVisible(), 'con ratón también funciona');

  ok(errores.length === 0, 'sin errores de JavaScript' + (errores.length ? ': ' + errores.join(' | ') : ''));
  await navegador.close();
  console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas las pruebas pasaron');
  process.exit(fallas ? 1 : 0);
})();

/* =========================================================
   Pruebas de las mejoras que salieron del test con usuarios
   (Tabla 45 del informe: PU1 a PU4).
   Ejecutar:  node pruebas/mejoras.test.js
   ========================================================= */
const { chromium } = require('playwright');
const path = require('path');

const { prepararPagina } = require('./util');
const base = 'file://' + path.resolve(__dirname, '..') + '/';
let fallas = 0;
function ok(cond, msg) { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) fallas++; }
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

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

  /* ---------------- PU1 · Alerta de estafa ---------------- */
  console.log('PU1 · Alerta de estafa');
  await page.goto(base + 'alerta.html');
  const reco = page.locator('#recomendacion');
  ok(await reco.isVisible() && (await reco.innerText()).includes('Te recomendamos bloquearlo y reportarlo'),
    'la alerta dice cuál es la acción recomendada');
  const yReco = (await reco.boundingBox()).y, yBoton = (await page.locator('#bloquear').boundingBox()).y;
  ok(yReco < yBoton, 'la recomendación aparece antes del botón «Bloquear y reportar»');
  ok((await page.locator('#bloquear').getAttribute('aria-describedby')) === 'recomendacion',
    'el lector de pantalla lee la recomendación junto con el botón');
  ok((await page.locator('#ignorar').innerText()) === 'Ignorar de todos modos', 'ignorar queda como opción secundaria');
  await page.locator('#ignorar').click();
  await espera(300);
  ok(await page.locator('.hoja').isVisible(), 'ignorar sigue pidiendo confirmación');

  /* ---------------- PU2 · Mi código QR ---------------- */
  console.log('PU2 · Mi código QR');
  await page.goto(base + 'ajustes.html');
  const atajo = page.locator('#atajo-qr');
  ok(await atajo.isVisible() && (await atajo.getAttribute('aria-label')) === 'Mi código QR',
    'Ajustes tiene un acceso a Mi código QR en la barra superior');
  await atajo.click();
  await page.waitForURL(/qr\.html/);
  ok(true, 'el acceso abre Mi código QR');
  const instr = page.locator('#instruccion-qr');
  ok(await instr.isVisible() && (await instr.innerText()).includes('no a tu número'),
    'Mi código QR explica qué hacer con el enlace');
  const yInstr = (await instr.boundingBox()).y, yCompartir = (await page.locator('#compartir').boundingBox()).y;
  ok(yInstr < yCompartir, 'la explicación aparece antes de Compartir y Copiar');

  /* ---------------- PU3 · Pista de gestos ---------------- */
  console.log('PU3 · Pista de gestos');
  await page.goto(base + 'solicitudes.html');
  await page.evaluate(() => { localStorage.removeItem('pista:deslizar'); sessionStorage.clear(); });
  await page.reload();
  const pista = page.locator('.pista[data-pista="deslizar"]');
  ok(await pista.isVisible(), 'la pista de deslizar aparece');
  ok(await pista.locator('.pista__demo--deslizar').count() === 1, 'la pista muestra una animación del gesto');
  // La X la oculta solo en esta visita
  await pista.getByRole('button', { name: 'Ocultar la pista por ahora' }).click();
  ok(await pista.count() === 0, 'la X oculta la pista');
  await page.reload();
  ok(await page.locator('.pista[data-pista="deslizar"]').count() === 0, 'no vuelve en la misma visita');
  await page.evaluate(() => sessionStorage.clear());
  await page.reload();
  ok(await page.locator('.pista[data-pista="deslizar"]').isVisible(), 'vuelve en otra visita si el gesto no se usó');
  // Usar el gesto la retira para siempre
  const c = await page.locator('.solicitud').first().boundingBox();
  await tocarYArrastrar(cdp, c.x + 40, c.y + 40, c.x + c.width * 0.8, c.y + 40, 14);
  await espera(600);
  ok(await page.locator('.pista[data-pista="deslizar"]').count() === 0, 'deslizar una tarjeta retira la pista');
  await page.evaluate(() => sessionStorage.clear());
  await page.reload();
  ok(await page.locator('.pista[data-pista="deslizar"]').count() === 0, 'y ya no vuelve a aparecer');

  await page.goto(base + 'asi-te-ven.html');
  await page.evaluate(() => { localStorage.removeItem('pista:mantener'); sessionStorage.clear(); });
  await page.reload();
  ok(await page.locator('.pista__demo--mantener').count() === 1, 'Así te ven muestra la animación de mantener pulsado');
  const f = await page.locator('.dato').nth(2).boundingBox();
  await tocarYArrastrar(cdp, f.x + 60, f.y + 20, f.x + 61, f.y + 20, 1, 650);
  await espera(400);
  ok(await page.locator('.pista[data-pista="mantener"]').count() === 0, 'mantener pulsado un dato retira la pista');
  await page.keyboard.press('Escape');

  /* ---------------- PU4 · Etiquetas ---------------- */
  console.log('PU4 · Etiquetas que nombran el dato');
  await page.goto(base + 'privacidad.html');
  const filas = await page.locator('#datos .fila__texto').allInnerTexts();
  ok(filas.includes('Quién ve tu correo'), 'Privacidad dice «Quién ve tu correo»');
  ok(filas.includes('Quién ve tu LinkedIn'), 'los nombres propios conservan sus mayúsculas');
  await page.goto(base + 'privacidad-dato.html#correo');
  ok((await page.locator('#t-correo').innerText()).includes('Quién ve tu correo'), 'Privacidad de mi perfil usa la misma etiqueta');
  await page.goto(base + 'bienvenida.html');
  ok((await page.locator('.interruptor strong').innerText()) === 'Ocultar mi número a todos',
    'la configuración inicial dice a quién se oculta el número');

  ok(errores.length === 0, 'sin errores de JavaScript' + (errores.length ? ': ' + errores.join(' | ') : ''));
  await navegador.close();
  console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas las pruebas pasaron');
  process.exit(fallas ? 1 : 0);
})();

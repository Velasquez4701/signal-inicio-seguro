// Ayuda común de las pruebas: espera a que cada pantalla termine de pintarse.
// Las pantallas se ocultan con html.cargando hasta que JavaScript las pinta (evita CLS).
// Si una prueba lee el texto antes, innerText devuelve vacío y la prueba falla al azar.
async function pantallaLista(page) {
  await page.waitForFunction(() => document.readyState !== 'loading' &&
    !document.documentElement.classList.contains('cargando'), null, { timeout: 5000 });
  // Un cuadro más para que terminen los requestAnimationFrame de la pantalla
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

// Envuelve la navegación de la página para que siempre espere a la pantalla lista
function prepararPagina(page) {
  for (const metodo of ['goto', 'waitForURL', 'goBack', 'goForward', 'reload']) {
    const original = page[metodo].bind(page);
    page[metodo] = async (...args) => {
      // Si ya estamos en la pantalla esperada (por ejemplo, tras la redirección de index.html),
      // no se espera otra navegación: solo que la pantalla termine de pintarse
      const yaEsta = metodo === 'waitForURL' && args[0] instanceof RegExp && args[0].test(page.url());
      const r = yaEsta ? null : await original(...args);
      // index.html redirige a otra pantalla: la espera la hace el waitForURL siguiente
      if (metodo === 'goto' && /index\.html|\/(\?.*)?$/.test(String(args[0]))) return r;
      try { await pantallaLista(page); } catch (e) { /* páginas sin marca de carga */ }
      return r;
    };
  }
  return page;
}

module.exports = { pantallaLista, prepararPagina };

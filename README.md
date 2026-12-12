# Signal Inicio Seguro · Frontend TB2

Prototipo funcional del Trabajo Final del curso Diseño y Tecnologías UX (1FIS0282, UPC).
Concepto académico, no afiliado a Signal. Todos los datos son de ejemplo y ficticios.

## Cómo abrirlo
- **En línea (celular o laptop):** https://velasquez4701.github.io/signal-inicio-seguro/
- **Local, rápido:** doble clic en `index.html` (no necesita servidor).
- **Local, con recarga automática:** abrir la carpeta en Visual Studio Code y usar la extensión Live Server (el proyecto la recomienda al abrirlo).
- **En la laptop o el proyector:** `index.html` abre una página de presentación con la app real dentro de un celular, las tarjetas de los 3 gestos y la sección «Cómo lo hicimos». Para abrir la app a pantalla completa: `index.html?app`. En el celular la app se abre directo, sin marco.
- **Probar los gestos en la laptop:** F12 → modo dispositivo (Ctrl + Mayús + M) para usar el "dedo" del navegador; con el ratón también funciona.

## Pantallas
La app abre directo en el recorrido real: la primera vez en la Bienvenida y después en Chats. Los códigos de pantalla e historia (P01, HU01…) solo se usan en el informe y en los comentarios del código, nunca en la interfaz.

| Archivo | Pantalla (código del informe) | HU | Gesto |
|---|---|---|---|
| `bienvenida.html` | Bienvenida (P01) | HU01 | |
| `chats.html` | Chats con tarjetas «Empezar» (N06) | HU01, HU06, HU07 | |
| `ajustes.html` | Ajustes con buscador (N01, N11) | HU02, HU03, HU06, HU09 | |
| `privacidad.html` | Privacidad (N07) | HU03, HU04, HU07 | |
| `editar-perfil.html` | Editar perfil, salir sin guardar y guardado con Deshacer (P02, E01, E02) | HU02 | |
| `privacidad-dato.html` | Privacidad de mi perfil, con listas propias (P03) | HU03 | |
| `qr.html` | Mi código QR real con @usuario, compartir con error y escanear (P05, E03, E04, N04) | HU05 | |
| `chequeo.html` | Chequeo de privacidad por niveles (P06) | HU06 | |
| `mi-seguridad.html`, `pin.html` | Mi seguridad con 4 puntos y PIN de registro (P09, P09b, E05, E06) | HU09 | |
| `asi-te-ven.html` | Así te ven (P04) | HU03, HU04 | G2 mantener pulsado |
| `solicitudes.html` | Solicitudes (N08) | HU07, HU10 | G1 deslizar · G3 tirar para actualizar |
| `solicitud.html` | Solicitud de mensaje con contexto y 3 acciones (P07) | HU07, HU10 | |
| `alerta.html` | Alerta de posible estafa en el chat, ocultar con confirmación (P08) | HU08, HU10 | |
| `bloqueo-hecho.html` | Resultado del bloqueo con Deshacer y reporte pendiente sin conexión (P10, E08) | HU10 | |
| `bloqueados.html` | Personas bloqueadas, desbloquear con Deshacer (N10) | HU10 | |
| `presentacion.html` | Página de presentación para pantallas grandes (no es pantalla de la app) | | Tarjetas que llevan a cada gesto |
| `llamadas.html`, `historias.html` | Pestañas de la barra inferior (N12, N13) | | |

Lo que la persona elige en una pantalla se ve en las demás: `js/estado.js` guarda el estado (como las variables del prototipo de Figma) y «Ajustes › Reiniciar la demo» lo devuelve al inicio. La casilla «Simular sin conexión» de la demo se mantiene al cambiar de pantalla, para probar el reporte pendiente sin apagar el wifi.

Ficha completa para el informe: [docs/gestos.md](docs/gestos.md). Capturas: `docs/capturas/`.

## Pruebas
```
npm install
npx playwright install chromium
npm test
```
`npm test` corre las cuatro suites (gestos, navegación, presentación y mejoras) aunque una falle y al final muestra el total: 121 comprobaciones. Cada prueba espera a que la pantalla termine de pintarse antes de leerla (`pruebas/util.js`), para que el resultado no dependa de la velocidad del equipo.

## Auditoría de calidad (Lighthouse)
Las 16 pantallas de la app se auditan con Lighthouse 12.8 (perfil móvil, Chromium sin interfaz, servidor local). La ronda 1 encontró 21 fallas (favicon ausente, 2 nombres accesibles que no coincidían con el texto visible, un contraste de 4,46:1, un rol ARIA no permitido en Solicitudes y saltos de diseño CLS de hasta 0,465 en 5 pantallas). Tras corregirlas, la ronda 2 obtuvo 100 en accesibilidad, buenas prácticas y SEO en las 16 pantallas, y CLS menor que 0,1 en todas.

## Evidencias del informe
- `evidencias/lighthouse_rondas.csv`: resultados de Lighthouse de las 16 pantallas en las rondas 1 y 2 (puntajes, CLS, FCP, LCP y peso), resumidos en la Tabla 38 del informe.
- `evidencias/plantilla_test_usuarios.xlsx`: registro del test con usuarios (30 registros U1 a U5 × T1 a T6, SUS y resumen), descrito en el Anexo J. Solo contiene códigos anónimos.

## Tecnologías
HTML5 semántico · CSS3 (variables, flexbox, media queries, `prefers-color-scheme`, `prefers-reduced-motion`) · JavaScript puro (Pointer Events y Touch Events) · Playwright para pruebas.

## Cómo trabajamos en el repositorio
- Rama `main` = lo que se ve publicado en GitHub Pages.
- Cada cambio en un commit pequeño con un mensaje que diga qué hace, en español (por ejemplo, «Agrega pantalla N10 Personas bloqueadas»).
- Antes de subir: abrir las pantallas tocadas y correr `npm test`.

## Equipo (Grupo 2)
| Integrante | Rol |
|---|---|
| Alvarado Sánchez, Yarko Joel | Coordinación y análisis del experimento |
| Maturrano Rios, Danny Daniel | UX Research |
| Velasquez Campos, Luis Enrique | UX/UI Design |
| Rios Ortega, Sebastian Paolo | Frontend: HTML y CSS |
| Caicay Ramos, Juan Edson | Frontend: JavaScript y QA |

Curso Diseño y Tecnologías UX (1FIS0282), UPC, ciclo 2625.

## Créditos
- Generador de QR: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) de Kazuhiko Arase (licencia MIT), en `js/vendor/qrcode.js`.

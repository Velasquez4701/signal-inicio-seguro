# Signal Inicio Seguro · Frontend TB2

Prototipo funcional del Trabajo Final del curso Diseño y Tecnologías UX (1FIS0282, UPC).
Concepto académico, no afiliado a Signal. Todos los datos son de ejemplo y ficticios.

## Cómo abrirlo
- **En línea (celular o laptop):** https://velasquez4701.github.io/signal-inicio-seguro/
- **Local, rápido:** doble clic en `index.html` (no necesita servidor).
- **Local, con recarga automática:** abrir la carpeta en Visual Studio Code y usar la extensión Live Server (el proyecto la recomienda al abrirlo).
- **Probar los gestos en la laptop:** F12 → modo dispositivo (Ctrl + Mayús + M) para usar el "dedo" del navegador; con el ratón también funciona.

## Pantallas y gestos
| Pantalla | Gesto |
|---|---|
| `solicitudes.html` (N08) | G1 deslizar tarjeta (→ aceptar, ← bloquear y reportar) · G3 tirar para actualizar |
| `asi-te-ven.html` (P04) | G2 mantener pulsado un dato para cambiar quién lo ve |

Ficha completa para el informe: [docs/gestos.md](docs/gestos.md). Capturas: `docs/capturas/`.

## Pruebas
```
npm install
npx playwright install chromium
npm test
```

## Tecnologías
HTML5 semántico · CSS3 (variables, flexbox, media queries, `prefers-color-scheme`, `prefers-reduced-motion`) · JavaScript puro (Pointer Events y Touch Events) · Playwright para pruebas.

## Cómo trabajamos en el repositorio
- Rama `main` = lo que se ve publicado en GitHub Pages.
- Cada cambio en un commit pequeño con un mensaje que diga qué hace, en español (por ejemplo, «Agrega pantalla N10 Personas bloqueadas»).
- Antes de subir: abrir las pantallas tocadas y correr `npm test`.

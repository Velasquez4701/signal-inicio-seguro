# Gestos de interacción · Signal Inicio Seguro (TB2)

**Sección del informe:** Diseño UX – Frontend (TB2). Sirve también como insumo para la validación con usuarios (ABET 6).
**Código:** `TB2/frontend/` (HTML semántico, CSS con flexbox y media queries, JavaScript puro, sin librerías).
**Pruebas automáticas:** `node pruebas/gestos.test.js` (19 de 19 pasan, con toques reales emulados en un celular de 390 × 844 y con ratón).

## 1. Por qué estos tres gestos

Se eligieron tres gestos **físicamente distintos** (deslizar en horizontal, mantener pulsado y tirar en vertical), cada uno en la pantalla donde resuelve una tarea frecuente de una historia de usuario. Ningún gesto es la única forma de hacer algo: todos son **atajos** con una alternativa visible (heurística 7 de Nielsen, flexibilidad y eficiencia de uso; WCAG 2.2, criterios 2.5.1 y 2.5.7).

| Código | Gesto | Pantalla | HU | Qué resuelve | Alternativa sin gesto |
|---|---|---|---|---|---|
| G1 | Deslizar horizontal (swipe) | N08 Solicitudes | HU07, HU10 | Decidir rápido sobre varias solicitudes: → aceptar (en Spam: «No es spam»), ← bloquear y reportar | Botones «Revisar» (abre Aceptar, Eliminar y Bloquear y reportar) y «Eliminar» en cada tarjeta |
| G2 | Mantener pulsado (long press) | P04 Así te ven | HU03, HU04 | Cambiar quién ve un dato sin salir de la vista previa y ver el efecto al instante | Tocar la etiqueta de nivel (p. ej. «Contactos») abre la misma hoja. Teclado: tecla Menú o Mayús + F10 |
| G3 | Tirar para actualizar (pull to refresh) | N08 Solicitudes | HU07 | Saber si llegó algo nuevo y desde cuándo está actualizada la bandeja | Botón «Buscar solicitudes nuevas» (ícono ↻) en la barra superior |

## 2. Ficha de cada gesto

### G1 · Deslizar una solicitud (N08)

| Aspecto | Comportamiento |
|---|---|
| Inicio | Arrastrar la tarjeta en horizontal. Los primeros 10 px deciden el eje: si el movimiento es vertical, el gesto se abandona y la página hace scroll (o actúa G3). |
| Retroalimentación durante el gesto | La tarjeta sigue al dedo. Detrás aparece el fondo de la acción: verde con ✓ «Aceptar» a la derecha y rojo con ⊘ «Bloquear y reportar» a la izquierda. El ícono crece con el avance. |
| Umbral | 35 % del ancho de la tarjeta, o un deslizamiento rápido (más de 0,6 px/ms y más de 40 px). Al cruzar el umbral el texto cambia a «Suelta para aceptar» / «Suelta para bloquear» y el teléfono vibra una vez. |
| Soltar a medias | No pasa nada: la tarjeta vuelve a su sitio. Retroceder antes de soltar desarma la acción. |
| Al confirmar → | La tarjeta sale por la derecha y aparece el aviso «Aceptaste a … » con **Deshacer** (6 s). |
| Al confirmar ← | Se abre **una sola confirmación** (criterio de HU10, mismo texto que la pantalla 8b). «Cancelar» devuelve la tarjeta; «Sí, bloquear y reportar» la retira y muestra el aviso con **Deshacer**. Sin conexión, el aviso dice que el reporte se enviará al reconectar (estado E08). |
| Bandeja Spam | Mismas direcciones con el mismo significado (→ acción positiva: «No es spam», ← bloquear), por consistencia. |
| Accesibilidad | Cada tarjeta anuncia al lector de pantalla «Desliza a la derecha para aceptar o a la izquierda para bloquear y reportar. También puedes usar los botones». Los botones siguen funcionando aunque se toquen dentro de la tarjeta. |

### G2 · Mantener pulsado un dato (P04)

| Aspecto | Comportamiento |
|---|---|
| Inicio | Presionar una fila de «Lo que ve un desconocido / un contacto / alguien de Familia». |
| Retroalimentación durante el gesto | La fila se hunde levemente, se tiñe de azul y una barra inferior se llena en 500 ms, para que se entienda que «algo va a pasar». |
| Activación | A los 500 ms: vibración corta, pequeño rebote y se abre la hoja «¿Quién ve tu correo?» con Todos, Contactos, Familia y Nadie (el teléfono no ofrece listas, como en el diseño de HU03). |
| Cancelación | Levantar el dedo antes de tiempo o moverlo más de 10 px (se interpreta como scroll) cancela sin hacer nada. Se desactiva el menú contextual del navegador sobre la fila. |
| Resultado | Al elegir un nivel, la hoja se cierra, la vista previa y la fila se actualizan al instante (criterio de HU04) y aparece el aviso con **Deshacer**. Elegir «Todos» para el teléfono pide la confirmación «¿Mostrar tu número a todos?» (HU03). |
| Toque fantasma | Se corrigió un error encontrado en las pruebas: al abrirse la hoja bajo el dedo, el navegador «tocaba» la opción que quedaba debajo al soltar. Ahora la hoja solo acepta toques que empiezan con ella ya abierta. |

### G3 · Tirar para actualizar (N08)

| Aspecto | Comportamiento |
|---|---|
| Inicio | Solo si la página está arriba del todo y el primer movimiento es hacia abajo. Un movimiento horizontal se deja pasar a G1. |
| Retroalimentación durante el gesto | La lista baja con resistencia elástica (máximo 110 px). Aparece un círculo con una flecha que gira y el texto «Tira para buscar solicitudes». |
| Umbral | 70 px. Al cruzarlo: «Suelta para buscar», la flecha apunta hacia arriba y vibra una vez. |
| Soltar a medias | La lista vuelve a su sitio sin buscar. |
| Al soltar | Spinner y texto «Buscando solicitudes…». Al terminar: si llegó una solicitud, aparece arriba con la etiqueta «Nueva» y el aviso «1 solicitud nueva en …»; si no, «No hay solicitudes nuevas». La línea «Actualizado hace …» se renueva. |
| Error | Sin conexión: mensaje en rojo «Sin conexión. No se pudieron buscar solicitudes. Lo que ves es de hace …» con **Reintentar** (heurística 9). En el prototipo se prueba con la casilla «Simular sin conexión». |
| Navegador | Se usa `overscroll-behavior-y: contain` y se cancela el desplazamiento nativo para que el celular no recargue la página. |

## 3. Respaldo en heurísticas y accesibilidad

| Principio | Cómo se cumple |
|---|---|
| H1 Visibilidad del estado del sistema | Fondo de acción, barra de progreso del long press, indicador y «Actualizado hace …» del pull to refresh. |
| H3 Control y libertad del usuario | Soltar a medias no ejecuta nada; toda acción hecha con gesto tiene **Deshacer**. |
| H4 Consistencia y estándares | Derecha = acción positiva, izquierda = acción destructiva en ambas bandejas; long press = menú contextual, como en las apps que ya usan los participantes. |
| H5 Prevención de errores | Umbral del 35 %, eje decidido a los 10 px, confirmación antes de bloquear y antes de mostrar el número a todos. |
| H6 Reconocer antes que recordar | Pista de primera vez en cada pantalla («Desliza una solicitud…», «Mantén pulsado un dato…»), descartable con ✕. |
| H7 Flexibilidad y eficiencia | Los gestos son atajos para usuarios frecuentes; los botones siguen ahí para quien no los conoce. |
| H9 Recuperarse de errores | Mensaje sin conexión con Reintentar; bloqueo sin conexión queda pendiente. |
| WCAG 2.5.1 Gestos del puntero (A) | Deslizar y tirar tienen alternativa de un solo toque (botones). |
| WCAG 2.5.2 Cancelación del puntero (A) | Las acciones se ejecutan al soltar y se pueden abortar volviendo atrás antes de soltar. |
| WCAG 2.5.7 Movimientos de arrastre (AA, 2.2) | Ninguna función exige arrastrar. |
| WCAG 2.5.8 Tamaño del objetivo (AA, 2.2) | Botones y filas de al menos 44 × 44 px (48 px en la barra superior). |
| Movimiento reducido | Con `prefers-reduced-motion` se eliminan animaciones y rebotes. |
| Lector de pantalla | Región `aria-live` que anuncia cada resultado («Aceptaste a …. Puedes deshacer»), hoja con `role="dialog"`, foco atrapado y Escape para cerrar. |

## 4. Estructura del código

```
TB2/frontend/
├── index.html               Menú de pantallas
├── solicitudes.html         N08 (G1 + G3)
├── asi-te-ven.html          P04 (G2)
├── css/
│   ├── base.css             Tokens de la guía de estilo, modo oscuro, botones
│   ├── componentes.css      Aviso con Deshacer, hoja inferior, pista, estado vacío
│   ├── gestos.css           Retroalimentación visual de los 3 gestos
│   └── pantallas.css        Estilos propios de N08 y P04
├── js/
│   ├── gestos/
│   │   ├── nucleo.js                 Utilidades comunes (eje, resistencia, vibración, aria-live)
│   │   ├── deslizar.js               G1, reutilizable en cualquier tarjeta
│   │   ├── mantener.js               G2, reutilizable en cualquier elemento
│   │   └── tirar-para-actualizar.js  G3, reutilizable en cualquier lista
│   ├── ui/componentes.js    UI.aviso, UI.hoja, UI.pista, íconos SVG
│   └── pantallas/           Lógica de cada pantalla (datos de ejemplo ficticios)
├── pruebas/gestos.test.js   Pruebas automáticas (Playwright)
└── docs/                    Esta ficha y capturas (docs/capturas/)
```

Los reconocedores de gestos están separados de las pantallas: cada uno recibe un elemento y funciones de respuesta (`alConfirmar`, `alActivar`, `alActualizar`). Así, cuando se programen las demás pantallas del TB2, se reutilizan sin copiar código (por ejemplo, G1 sirve para N10 Personas bloqueadas y G3 para Chats). Se usan scripts clásicos, no módulos, para que el prototipo abra con doble clic sin servidor y también funcione en GitHub Pages o Netlify.

## 5. Propuesta de tareas para el user testing (ABET 6)

Tareas concretas para medir si los gestos ayudan. Los resultados deben salir de las sesiones reales, por eso quedan en [COMPLETAR].

| Tarea | Gesto evaluado | Métricas |
|---|---|---|
| T1. «Llegó un mensaje de alguien que no conoces. Bloquéalo y repórtalo.» | G1 (o botones) | Éxito, tiempo, errores, ¿usó el gesto o el botón? [COMPLETAR] |
| T2. «Acepta la solicitud de Andrea y luego arrepiéntete.» | G1 + Deshacer | Éxito, ¿encontró Deshacer? [COMPLETAR] |
| T3. «Haz que un desconocido no pueda ver tu correo y comprueba que ya no lo ve.» | G2 (o etiqueta de nivel) | Éxito, tiempo, ¿descubrió el long press solo o por la pista? [COMPLETAR] |
| T4. «Revisa si te llegó alguna solicitud nueva.» | G3 (o botón ↻) | Éxito, tiempo, gesto o botón [COMPLETAR] |
| T5. Igual que T4, con «Simular sin conexión» activado. | G3, error | ¿Entendió el mensaje y usó Reintentar? [COMPLETAR] |

Al final, preguntar satisfacción de 1 a 5 por cada gesto y si lo usaría en su día a día [COMPLETAR].
Hipótesis a contrastar: los participantes completan T1 y T3 en menos tiempo cuando usan el gesto que cuando usan los botones, sin más errores [COMPLETAR con los datos].

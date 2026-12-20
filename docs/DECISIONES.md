# Registro de decisiones

Cada decisión importante con su razón. Si una decisión cambia, se agrega una nueva entrada; no se borra la vieja.

## D1 — Web primero (2026-12-20)
Se publica como página web, no como ejecutable. Razón: cualquiera lo abre con un enlace y el navegador moderno
(WebGL/WebGPU, Web Audio) alcanza para el nivel de detalle buscado. El ejecutable con Electron pesaba 360 MB y
tardaba en abrir. Si se necesita escritorio más adelante, se usará Tauri (usa el navegador de Windows, ~10 MB).

## D2 — Vite + TypeScript + three.js (2026-12-20)
Vite para el desarrollo rápido, TypeScript para detectar errores antes de ejecutar, three.js por flexibilidad para
terreno procedural a escala planetaria. Se descartaron Astro (es para sitios de contenido, no para 3D),
Unity/Godot web (cargas pesadas, poca flexibilidad para planetas generados) y Babylon.js (válido, sin ventaja clara).

## D3 — El prototipo se conserva como "legado" (2026-12-20)
El prototipo v0.3 se migró tal cual a `src/legado/explorador.js` con three.js 0.128 fijo, para no romper nada.
Se reemplaza por módulos TypeScript fase por fase. La actualización de three.js se hace en la Fase 1 porque
cambian la iluminación y los colores.

## D4 — Escala real con "ancla" (2026-12-20)
Todo se mide en kilómetros. Para no perder precisión numérica a escalas enormes, la escena se dibuja relativa
a la estrella más cercana a la cámara (`anchor`), con buffer de profundidad logarítmico.

## D5 — Arte y música propios (2026-12-20)
No se usan diseños de las películas (Villeneuve), del juego oficial ni el soundtrack de Hans Zimmer: tienen
derechos de autor. Naves y lugares se diseñan a partir de las descripciones del libro. La música la compone William.

## D6 — Explorador, no juego (2026-12-20)
Sin misiones ni combate. La interacción es recorrer, mirar, manejar naves y leer.

## D7 — Trabajo en equipo (2026-12-20)
Claude Code en el PC es el taller de programación; el chat de Claude es la sala de diseño e investigación.
Este repositorio (CLAUDE.md y docs/) es la memoria compartida entre ambos.

## D8 — Terreno por bloques con alturas en doble precisión (2026-12-20)
Arrakis se genera como esfera-cubo con quadtree de bloques. Las alturas grandes se calculan en un Web Worker
(doble precisión) y el detalle fino en el sombreador con coordenadas locales, para evitar temblores a escala
planetaria. Se usa three.js actual con WebGPURenderer y TSL, desarrollado primero en una página de laboratorio.
Detalle en `docs/diseno/FASE1_TERRENO.md`.

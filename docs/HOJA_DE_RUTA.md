# Hoja de ruta

Cada fase deja algo que se puede ver y probar. Se trabaja una fase a la vez.

## Fase 0 — Base del proyecto ✅
- Proyecto con Vite + TypeScript + pruebas (Vitest) y publicación automática en GitHub Pages.
- El prototipo v0.3 migrado sin cambios a `src/legado/explorador.js`.
- Núcleo de astronomía en TypeScript con pruebas (`src/nucleo/astro.ts`).
- Fuentes tipográficas locales. Documentos de visión, decisiones y canon.

## Fase 1 — Terreno de Arrakis (el "wow") — diseño en `docs/diseno/FASE1_TERRENO.md`
- Planeta como esfera-cubo dividida en bloques con nivel de detalle (quadtree): de órbita a suelo sin cortes.
- Relieve calculado en la tarjeta de video: dunas alineadas con el viento (crestas, barjanes, dunas lineales),
  llanuras de grava, roca de la Muralla Escudo, cañones secos, salinas y mesetas.
- Materiales por pendiente y altura (arena / roca / sal), normales detalladas, sombras.
- Atmósfera con dispersión de luz: cielo, amaneceres, polvo en el aire.
- Datos de clima de Climate Archive (Universidad de Bristol) si su licencia lo permite, para orientar vientos.
- Migrar a three.js actual y evaluar WebGPU (con WebGL de respaldo).

## Fase 2 — Clima vivo
- Tormentas de Coriolis: remolinos visibles desde órbita; muro de arena desde el suelo.
- Ciclo de día y noche, las dos lunas en su lugar.

## Fase 3 — Gusanos de arena
- Gusano animado que nada bajo la arena levantando un surco, sale a la superficie y se hunde.
- Comportamiento: atraído por vibraciones rítmicas (como describe el libro).

## Fase 4 — Naves y viajes
- Diseños propios a partir del libro: ornitóptero (alas que baten), fragata, crucero de la Cofradía.
- Ver las naves por fuera y manejarlas desde la cabina (primera persona).
- Viaje completo en crucero: la fragata entra a la bodega, el Navegante pliega el espacio, llegada a otro sistema.

## Fase 5 — Sonido y música
- Motor de audio (Web Audio) con sonido posicional: viento, arena, ornitópteros, gusanos.
- Música original de William por escala y ambiente, con transiciones suaves.

## Fase 6 — Ciudades y lugares
- Arrakeen en el motor nuevo, con carga por bloques. Carthag, sietch Tabr, Castillo de Caladan, Palacio de Kaitain.

## Fase 7 — El resto del universo
- Migrar sistemas estelares, galaxia y Grupo Local al motor nuevo. Otros planetas con su propio carácter.

## Siempre
- Calidad automática según el equipo (alta en PC, reducida en celular).
- Libro del Imperio creciendo con cada fase.

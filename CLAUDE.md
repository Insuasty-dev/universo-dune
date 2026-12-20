# Universo de Dune — guía para Claude Code

Explorador 3D del universo de Dune a escala real. Antes de trabajar, lee `docs/VISION.md` (reglas de la casa),
`docs/HOJA_DE_RUTA.md` (en qué fase vamos) y `docs/DECISIONES.md` (por qué está hecho así).

## Con quién trabajas
William es el dueño de la idea; observa, opina y decide. Habla en español y no lee mucho inglés:
**todo lo que le escribas y todo el texto de la interfaz va en español.** Explícale los cambios paso a paso y con
ejemplos; quiere entender el código, no solo copiarlo. Trabaja una fase o tarea a la vez y evita la
sobreingeniería. Los comentarios del código van en español.

## Comandos
- `npm run dev` — servidor de desarrollo (recarga instantánea).
- `npm test` — pruebas (Vitest). Corre las pruebas antes de cada commit.
- `npm run build` — revisa tipos (`tsc`) y genera `dist/`. Debe pasar sin errores.

## Estructura
- `src/main.ts` — punto de entrada (fuentes, estilos, explorador).
- `src/nucleo/` — código nuevo en TypeScript, puro y con pruebas (`astro.ts`: unidades y coordenadas).
- `src/legado/explorador.js` — prototipo v0.3 en un solo archivo (three.js 0.128). Se reemplaza fase por fase.
  No agregar funciones grandes aquí; crear módulos nuevos en `src/` y conectarlos.
- `src/estilos/estilo.css` — interfaz.
- `docs/` — visión, hoja de ruta, decisiones y canon del libro.

## Ideas clave del motor actual (legado)
- Unidades en km. Escala real. La escena se dibuja relativa a la estrella más cercana (`anchor`, `rebase()`),
  con `logarithmicDepthBuffer`. Helpers: `relW`, `relS`, `plPos`, `sitePos`.
- Niveles: 0 Casa, 1 Lugar, 2 Planeta, 3 Sistema, 4 Imperio, 5 Galaxia, 6 Grupo Local, 7 Universo.
- Controles: `mode` 'orbit' (Explorar) o 'fly' (Volar); `orbitCam`, `zoomAt`, `panBy`, `inputStep`, `travel`.
- Arrakeen se genera por código (`buildCity`, `valleyH`, `CITY_D`).

## Reglas
- Fiel al libro (ver `docs/CANON.md`); lo inventado se marca como ilustrativo en la interfaz.
- Arte, naves y música propios: nada de diseños de las películas, del juego oficial ni del soundtrack original.
- Sin spoilers grandes de la trama.
- Cada decisión importante se anota en `docs/DECISIONES.md`.
- Commits pequeños con mensajes en español que digan qué cambió y por qué.

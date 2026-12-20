# Fase 1 — Diseño técnico: el terreno de Arrakis

Documento de diseño. Lo escribe la "sala de diseño" (Claude en el chat); lo ejecuta Claude Code tarea por tarea.
Si algo de aquí resulta mal pensado al implementarlo, se corrige este documento y se anota en `docs/DECISIONES.md`.

## 1. Qué debe ver William al terminar la fase

1. Desde órbita: Arrakis como planeta creíble, con zonas claramente distintas (mares de dunas, llanuras,
   macizos de roca, depresiones de sal) y un borde de atmósfera polvorienta.
2. Bajando sin cortes hasta 2 km de altura: cordilleras con crestas, cañones con paredes escalonadas,
   campos de dunas con su forma real (crestas alineadas con el viento).
3. A ras de suelo (2 m): la duna bajo los pies, la transición arena → grava → roca, y el horizonte curvo y lejano.
4. Todo a 60 cuadros por segundo en un PC de gama media; en celular, calidad reducida pero fluida.

## 2. Geografía: qué dice el libro

El glosario del libro ya nombra los tipos de terreno. Los usamos como "biomas" del planeta
(verificar cada definición contra el glosario antes de escribir textos de la interfaz):

| Término del libro | Qué es | Cómo se genera |
|---|---|---|
| **Erg** | Gran extensión de dunas, mar de arena | Campos de dunas con viento (sección 4.2) |
| **Bled** | Desierto llano y abierto | Llanura casi plana con grava y arena suelta |
| **Pan / Sink** | Depresión o hundimiento del terreno | Cuencas bajas y planas, con costras de sal |
| **Graben** | Fosa larga formada al hundirse el suelo | Cañones y fosas rectas con paredes escalonadas |
| **Muralla Escudo** | Cordillera que protege el norte | Gran cinturón montañoso alrededor de la cuenca de Arrakeen |
| **Tormenta de Coriolis** | Tormentas enormes en las llanuras | Fase 2 |

**Mapa:** el libro trae un mapa de la región polar norte de Arrakis (Arrakeen, Carthag, la Muralla Escudo,
sietches y otros nombres). **Tarea pendiente:** conseguir ese mapa y transcribir posiciones y nombres a
`docs/CANON.md`. Hasta entonces, las posiciones del prototipo son provisionales.

**Ciencia de apoyo:** Climate Archive (Universidad de Bristol) simuló el clima de Arrakis y publica capas de
vientos y de **dunas de arena**. Sus datos no parecen descargables; se usan como referencia visual para orientar
vientos y zonas de dunas. Ver la sección 8 para pedirles permiso.

## 3. Arquitectura

### 3.1 Motor
- **three.js actual** con `WebGPURenderer` (usa WebGPU si existe y cae a WebGL2 si no) y sombreadores escritos
  en **TSL** (el lenguaje de nodos de three.js), para escribir una sola vez y que funcione en ambos.
- El prototipo sigue con three.js 0.128 con un alias de npm (`three-legado`) mientras convivan.
- La fase se desarrolla primero en una **página de laboratorio aislada** (`lab/terreno.html`) y al final se integra
  al explorador. Así se prueba el terreno sin pelearse con el resto.

### 3.2 Planeta por bloques (esfera-cubo con quadtree)
- El planeta es un cubo "inflado" en esfera: 6 caras, cada cara un árbol de bloques (quadtree).
- Cada bloque usa la **misma malla base** (65 × 65 vértices) y se deforma con su mapa de alturas.
- Un bloque se divide en 4 cuando su error en pantalla supera ~2 píxeles; se une cuando baja.
- Las costuras entre bloques de distinto nivel se tapan con "faldas" (bordes que bajan un poco).
- Radio de Arrakis: 6.400 km (provisional, el libro no da cifra; tamaño parecido a la Tierra).

### 3.3 Precisión numérica (el problema escondido)
Un planeta de 6.400 km con detalle de 1 m necesita más precisión de la que tiene la tarjeta de video (float32).
Solución en dos capas:
1. **Alturas grandes en un Web Worker con doble precisión** (JavaScript usa float64): genera el mapa de alturas
   de cada bloque y lo manda como textura. No congela la pantalla.
2. **Detalle fino en el sombreador** con coordenadas locales del bloque (pequeñas, sin perder precisión):
   ondas de arena, grava, grietas de sal.
3. La cámara se dibuja relativa al bloque más cercano (igual que el "ancla" actual pero a escala de bloque).

### 3.4 Módulos nuevos (TypeScript)
```
src/planeta/
  esferaCubo.ts      coordenadas cara/bloque ↔ dirección en la esfera (puro, con pruebas)
  quadtree.ts        dividir/unir bloques según la cámara (puro, con pruebas)
  bloque.ts          malla y material de un bloque
  alturas.worker.ts  genera alturas en doble precisión
  relieve/           una función por bioma: erg.ts, bled.ts, pan.ts, graben.ts, macizo.ts
  viento.ts          campo de vientos global (dirección e intensidad por latitud y zona)
  material.ts        mezcla de arena / grava / roca / sal por pendiente, altura y bioma (TSL)
  atmosfera.ts       cielo y bruma
lab/terreno.html     página de laboratorio con panel de depuración
```

## 4. Cómo se genera cada relieve

### 4.1 Mapa de provincias
Primero un mapa global de baja resolución que dice "aquí hay erg, aquí bled, aquí macizo...". Se genera con
ruido de baja frecuencia y luego se **corrige a mano con el mapa del libro** (zonas fijas alrededor de
Arrakeen, la Muralla Escudo, etc.). Entre provincias hay transiciones suaves, no bordes duros.

### 4.2 Dunas (lo más importante)
Las dunas reales se forman según el viento. Usamos tres tipos, según el viento y la arena disponible:
- **Transversales**: crestas perpendiculares al viento cuando sopla de una sola dirección y sobra arena.
- **Lineales (seif)**: crestas largas paralelas al viento promedio cuando el viento alterna entre dos direcciones.
- **Estrella**: picos con brazos donde el viento viene de muchas direcciones.
- **Barjanes**: medialunas sueltas sobre grava donde hay poca arena (bordes del erg).

Técnica: ruido "de cresta" (ridged) estirado y rotado según la dirección del viento de `viento.ts`, con
perfil asimétrico (pendiente suave del lado del viento, cara de avalancha empinada del otro).
Escalas: dunas de 50 a 300 m de alto y 1 a 3 km entre crestas; encima, ondas de arena de centímetros.

### 4.3 Macizos y la Muralla Escudo
Ruido multifractal con crestas y "domain warping" (deformar el ruido con otro ruido) para que no se vea repetido.
Terrazas suaves para mesetas y paredes en capas. La Muralla Escudo es un cinturón definido a mano a partir del mapa.

### 4.4 Graben y cañones
Trazos definidos (líneas en el mapa de provincias); la altura baja en función de la distancia al trazo, con
paredes escalonadas y fondo plano lleno de arena.

### 4.5 Pan / Sink (depresiones de sal)
Zonas bajas y muy planas. En el sombreador: costra clara con grietas poligonales (ruido de Voronoi).

### 4.6 Bled
Llanura casi plana: grava oscura, arena suelta en manchas, pequeñas ondulaciones.

## 5. Materiales y luz
- Mezcla por pendiente (lo empinado es roca), altura, bioma y orientación al viento (arena acumulada a sotavento).
- Todo procedural en el sombreador al inicio; luego se pueden sumar las texturas que haga William.
- Sombras: mapas de sombra en cascada cerca de la cámara; lejos, sombreado por el propio relieve.
- **Atmósfera:** cielo con dispersión de luz y bruma por distancia teñida de ocre (perspectiva aérea).
  Es lo que más ayuda a sentir la escala.

## 6. Presupuesto de rendimiento
| | PC gama media | Celular |
|---|---|---|
| Cuadros por segundo | 60 | 30 |
| Bloques visibles | ≤ 400 | ≤ 150 |
| Vértices por bloque | 65 × 65 | 33 × 33 |
| Sombras | cascada de 3 | ninguna o 1 |
El panel de depuración del laboratorio muestra estos números en vivo.

## 7. Tareas para Claude Code (en orden, cada una verificable)
1. **T1 — Laboratorio y three.js actual.** Alias `three-legado` para el prototipo, three.js nuevo para `src/planeta`,
   página `lab/terreno.html` con `WebGPURenderer` y cámara orbital. *Listo cuando:* el laboratorio abre con una esfera
   y el explorador sigue funcionando igual.
2. **T2 — Esfera-cubo y quadtree.** Con pruebas: conversiones cara/dirección ida y vuelta; los bloques se dividen al
   acercarse. *Listo cuando:* se ve el planeta con bloques coloreados por nivel y el panel muestra el conteo.
3. **T3 — Alturas en el Worker.** Ruido simple en doble precisión, texturas por bloque, faldas. Prueba: los bordes de
   bloques vecinos coinciden. *Listo cuando:* se puede bajar de órbita a 2 m sin grietas ni temblores.
4. **T4 — Mapa de provincias y relieves** (macizo, graben, pan, bled).
5. **T5 — Viento y dunas.**
6. **T6 — Materiales y sombras.**
7. **T7 — Atmósfera.**
8. **T8 — Integración:** el Arrakis nuevo reemplaza al del prototipo dentro del explorador.

Después de cada tarea: pruebas pasando, `npm run build` sin errores, commit en español, y captura para William.

## 8. Pendientes
- Mapa polar del libro → `docs/CANON.md` (William o Claude, con una copia del libro).
- Escribir a los autores de Climate Archive (Farnsworth, Steinig) para preguntar si comparten los datos de vientos y
  dunas para un proyecto de fans sin fines de lucro, con crédito. Borrador abajo.

### Borrador del correo (en inglés, que es su idioma)
> Subject: Non-commercial fan project — Arrakis climate data
>
> Hello, I'm building a free, non-commercial 3D explorer of the Dune universe at real scale
> (github.com/Insuasty-dev/universo-dune). Your Arrakis climate simulation is the best scientific reference for how
> the planet would look. Would you be willing to share the wind and sand-dune fields (any resolution or format),
> under whatever terms you prefer? We would credit you and link to Climate Archive. Thank you!
>
> William Jacanamejoy

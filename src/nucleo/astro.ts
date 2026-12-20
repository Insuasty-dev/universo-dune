/**
 * Astronomía básica del proyecto: unidades y conversión de coordenadas.
 *
 * Convención de ejes de la escena (three.js, Y hacia arriba):
 *   X = hacia el centro de la galaxia, Y = polo norte galáctico, Z = contrario al giro de la galaxia.
 * Así el plano de la Vía Láctea queda en el plano XZ.
 */

/** Kilómetros en una unidad astronómica (distancia Tierra-Sol). */
export const AU_KM = 1.496e8;
/** Kilómetros en un año luz. */
export const LY_KM = 9.4607e12;
/** Radio del Sol en km. */
export const RSUN_KM = 696000;
/** Distancia aproximada del Sol al centro de la galaxia, en años luz. */
export const SOL_A_CENTRO_LY = 26000;

export type Vec3 = [number, number, number];

const DEG = Math.PI / 180;

/**
 * Dirección unitaria en la escena a partir de coordenadas ecuatoriales (J2000).
 * @param raDeg ascensión recta en grados
 * @param decDeg declinación en grados
 */
export function ecuatorialADireccion(raDeg: number, decDeg: number): Vec3 {
  const a = raDeg * DEG, d = decDeg * DEG;
  const xe = Math.cos(d) * Math.cos(a), ye = Math.cos(d) * Math.sin(a), ze = Math.sin(d);
  // Matriz de rotación ecuatorial -> galáctica (J2000)
  const xg = -0.0548755604 * xe - 0.8734370902 * ye - 0.4838350155 * ze;
  const yg = 0.4941094279 * xe - 0.44482963 * ye + 0.7469822445 * ze;
  const zg = -0.867666149 * xe - 0.1980763734 * ye + 0.4559837762 * ze;
  return [xg, zg, -yg];
}

/** Dirección unitaria en la escena a partir de longitud y latitud galácticas (grados). */
export function galacticaADireccion(lDeg: number, bDeg: number): Vec3 {
  const l = lDeg * DEG, b = bDeg * DEG;
  return [Math.cos(b) * Math.cos(l), Math.sin(b), -Math.cos(b) * Math.sin(l)];
}

/** Distancia entre dos puntos. */
export function distancia(a: Vec3, b: Vec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/** Años que tarda la luz en recorrer una distancia en años luz (por definición, el mismo número). */
export const anosLuz = (ly: number): number => ly;

/** Años que tardaría la sonda Voyager 1 (unos 17 km/s) en recorrer una distancia en años luz. */
export function anosVoyager(ly: number): number {
  const segundos = (ly * LY_KM) / 17;
  return segundos / 3.156e7;
}

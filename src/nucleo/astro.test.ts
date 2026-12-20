import { describe, it, expect } from 'vitest';
import { ecuatorialADireccion, galacticaADireccion, anosVoyager } from './astro';

const largo = (v: number[]) => Math.hypot(v[0], v[1], v[2]);

describe('conversión de coordenadas', () => {
  it('devuelve vectores unitarios', () => {
    expect(largo(ecuatorialADireccion(95.988, -52.696))).toBeCloseTo(1, 6);
    expect(largo(galacticaADireccion(121.17, -21.57))).toBeCloseTo(1, 6);
  });

  it('el centro galáctico (Sagitario A*) apunta hacia +X', () => {
    // Sagitario A*: AR 266.405°, Dec -28.936°
    const [x, y, z] = ecuatorialADireccion(266.405, -28.936);
    expect(x).toBeGreaterThan(0.99);
    expect(Math.abs(y)).toBeLessThan(0.05);
    expect(Math.abs(z)).toBeLessThan(0.05);
  });

  it('el polo norte galáctico apunta hacia +Y', () => {
    // Polo norte galáctico: AR 192.859°, Dec +27.128°
    const [, y] = ecuatorialADireccion(192.859, 27.128);
    expect(y).toBeGreaterThan(0.999);
  });

  it('longitud galáctica 0 coincide con el centro', () => {
    expect(galacticaADireccion(0, 0)).toEqual([1, 0, -0]);
  });
});

describe('tiempos de viaje', () => {
  it('la Voyager tardaría unas 17.600 años por año luz', () => {
    expect(anosVoyager(1)).toBeGreaterThan(17000);
    expect(anosVoyager(1)).toBeLessThan(18000);
  });
});

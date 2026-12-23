/**
 * Rutinas por hora. `lugar`: 'calle', el id de un interior, o 'casa' (fuera de escena).
 * En interiores, x y z son relativas al interior.
 * PROPUESTA: aspecto, horarios y frases no salen de la Biblia; están pendientes de aprobar.
 */
export const NPCS = [
  {
    id: 'beto', nombre: 'Beto', yawInterior: Math.PI,
    aspecto: { piel: 0xb98260, pelo: 0x1f1a18, peinado: 'gorra', ropa: 0x3f5f78, camiseta: 0xd8cfb8, pantalon: 0x3a3f46, calzado: 0x2b2522, alto: 1.74, cuerpo: 0.92 },
    rutina: [
      { desde: 0, lugar: 'casa' },
      { desde: 7.5, lugar: 'taller', x: 1.5, z: -4.6, yaw: 0 },
      { desde: 13, lugar: 'calle', x: -21.5, z: 9.9, yaw: Math.PI / 2 },
      { desde: 15, lugar: 'taller', x: -7.6, z: -4, yaw: Math.PI / 2 },
      { desde: 20, lugar: 'calle', x: 33, z: -7.2, yaw: Math.PI },
      { desde: 23, lugar: 'casa' },
    ],
    frases: ['Pásame la llave de ruedas, ¿no?', 'Ese motor suena mejor que ayer.', 'Tranquilo. Lo tengo controlado.'],
  },
  {
    id: 'ray', nombre: 'Loco Ray', yawInterior: 0,
    aspecto: { piel: 0xa06a48, pelo: 0x2a1c14, peinado: 'largo', ropa: 0xb5532c, camiseta: 0x2c2c2c, pantalon: 0x4a4438, calzado: 0x1f1c1a, alto: 1.8, cuerpo: 1 },
    rutina: [
      { desde: 0, lugar: 'casa' },
      { desde: 9, lugar: 'taller', x: -4.5, z: 2.2, yaw: 0 },
      { desde: 19, lugar: 'calle', x: 12, z: -7, yaw: Math.PI },
      { desde: 22, lugar: 'casa' },
    ],
    frases: ['Si se mueve, lo arreglo. Si no se mueve, también.', 'Con lluvia frena antes. Mucho antes.', 'Esa curva se toma sin miedo y con freno.'],
  },
  {
    id: 'sweetie', nombre: 'Sweetie', yawInterior: Math.PI,
    aspecto: { piel: 0x8d5a3c, pelo: 0x17110f, peinado: 'mono', ropa: 0x2f7a6b, camiseta: 0xe6b34a, pantalon: 0x2d2b3a, calzado: 0x5a2f28, alto: 1.68, cuerpo: 0.94 },
    rutina: [
      { desde: 0, lugar: 'casa' },
      { desde: 7, lugar: 'lavanderia', x: 4.2, z: -3.6, yaw: Math.PI },
      { desde: 14, lugar: 'calle', x: -26, z: 7.2, yaw: Math.PI },
      { desde: 16, lugar: 'lavanderia', x: -4.8, z: -2, yaw: Math.PI / 2 },
      { desde: 21, lugar: 'casa' },
    ],
    frases: ['El barrio se cuida entre todos, CJ.', 'Las máquinas no paran. Nosotras tampoco.', 'Escucha primero. Luego hablas.'],
  },
];

/** Dos tipos de civil. Pasean en bucle por las aceras. */
export const CIVILES = [
  {
    tipo: 'vecina',
    aspecto: { piel: 0xc99572, pelo: 0x5a3a26, peinado: 'largo', ropa: 0x9a4f5e, camiseta: 0xe5ddc8, pantalon: 0x4d5a6b, calzado: 0x39302b, alto: 1.66, cuerpo: 0.9 },
    paseos: [
      [{ x: 45, z: -6.9 }, { x: 59.1, z: -30 }, { x: 20, z: -45.1 }, { x: 6.9, z: -25 }],
      [{ x: -50, z: 6.9 }, { x: -59.1, z: 30 }, { x: -30, z: 45.1 }, { x: -6.9, z: 25 }],
    ],
  },
  {
    tipo: 'obrero',
    aspecto: { piel: 0x7a4e35, pelo: 0x141110, peinado: 'casco', ropa: 0xc98a2b, camiseta: 0x6b6f70, pantalon: 0x3c4650, calzado: 0x4a3524, alto: 1.79, cuerpo: 1.06 },
    paseos: [
      [{ x: -10, z: -6.9 }, { x: -6.9, z: -30 }, { x: -35, z: -45.1 }, { x: -59.1, z: -20 }],
      [{ x: 30, z: 6.9 }, { x: 59.1, z: 25 }, { x: 35, z: 45.1 }, { x: 6.9, z: 30 }],
    ],
  },
];

/** PROPUESTA de aspecto para CJ. */
export const ASPECTO_CJ = { piel: 0xb07a55, pelo: 0x1a1513, peinado: 'corto', ropa: 0x56683f, camiseta: 0x8d8f8c, pantalon: 0x26303f, calzado: 0x5b3b25, alto: 1.78, cuerpo: 1, reloj: true };

/** Tramo de la rutina que toca a una hora. */
export function tramoActual(rutina, minuto) {
  const hora = minuto / 60;
  let actual = rutina[0];
  for (const t of rutina) if (hora >= t.desde) actual = t;
  return actual;
}

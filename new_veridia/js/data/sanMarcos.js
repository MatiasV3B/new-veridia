/**
 * Plano de San Marcos: solo datos. De aquí salen el dibujo, las colisiones y el minimapa.
 * Medidas en metros. X este, Z sur.
 */
export const ALTO_ACERA = 0.15;
export const LIMITE = { x: 76, z: 62 };
export const INICIO = { x: 20, z: 1.5, yaw: 0 };

/** Calles por su eje central. */
export const ANCHO_CALLE = 10;
export const CALLES = { verticales: [-66, 0, 66], horizontales: [-52, 0, 52] };

/** Manzanas (acera incluida). */
export const MANZANAS = [
  { id: 'noreste', minX: 5, maxX: 61, minZ: -47, maxZ: -5 },
  { id: 'noroeste', minX: -61, maxX: -5, minZ: -47, maxZ: -5 },
  { id: 'suroeste', minX: -61, maxX: -5, minZ: 5, maxZ: 47 },
  { id: 'sureste', minX: 5, maxX: 61, minZ: 5, maxZ: 47 },
];

/** frente: lado al que da la fachada ('n' = -Z, 's' = +Z). */
export const EDIFICIOS = [
  { id: 'taller', modelo: 'taller', x: 20, z: -15.5, ancho: 20, fondo: 14, alto: 5.6, frente: 's', rotulo: 'LOS HERMANOS' },
  { id: 'bloque-ne', modelo: 'bloque', x: 48, z: -17.5, ancho: 19, fondo: 18, alto: 16, frente: 's', color: 0xa85b42 },
  { id: 'fabrica-ne', modelo: 'fabrica', x: 33, z: -37, ancho: 49, fondo: 13, alto: 9, frente: 'n', color: 0x8a5a44 },
  { id: 'lavanderia', modelo: 'lavanderia', x: -16, z: -14.5, ancho: 15, fondo: 12, alto: 5.2, frente: 's', rotulo: 'LAVANDERÍA' },
  { id: 'bloque-no', modelo: 'bloque', x: -44, z: -17, ancho: 27, fondo: 17, alto: 19, frente: 's', color: 0x8f8a78 },
  { id: 'bloque-no-2', modelo: 'bloque', x: -17, z: -37, ancho: 17, fondo: 13, alto: 13, frente: 'n', color: 0xb0764c },
  { id: 'mercado', modelo: 'mercado', x: -38, z: 17.5, ancho: 39, fondo: 18, alto: 6, frente: 'n', rotulo: 'MERCADO SAN MARCOS' },
  { id: 'bloque-so', modelo: 'bloque', x: -33, z: 37, ancho: 49, fondo: 13, alto: 11, frente: 's', color: 0x6d7a6a },
  { id: 'bloque-se', modelo: 'bloque', x: 17, z: 17, ancho: 17, fondo: 17, alto: 15, frente: 'n', color: 0x9b4f3c },
  { id: 'fabrica-se', modelo: 'fabrica', x: 44, z: 20, ancho: 27, fondo: 23, alto: 10, frente: 'n', color: 0x7b6a58 },
  { id: 'bloque-se-2', modelo: 'bloque', x: 33, z: 38, ancho: 49, fondo: 11, alto: 12, frente: 's', color: 0xa38a63 },
];

export const CANCHA = { x: -43, z: -35.5, ancho: 26, fondo: 14 };
export const MURAL = { x: 30.06, z: -15.5, ancho: 12, alto: 4.2 };

/** Puertas con interior. El jugador aparece en `salida` al volver a la calle. */
export const PUERTAS = [
  { interior: 'taller', nombre: 'Taller Los Hermanos', x: 26.5, z: -8.5, salida: { x: 26.5, z: -7, yaw: Math.PI } },
  { interior: 'lavanderia', nombre: 'la lavandería', x: -16, z: -8.5, salida: { x: -16, z: -7, yaw: Math.PI } },
];

/** Zona frente al portón donde se repara y reposta. */
export const SERVICIO = { x: 18, z: -5, radio: 7 };

const farolas = [];
for (const x of [-52, -36, -12, 12, 40, 54]) {
  farolas.push({ modelo: 'farola', x, z: -5.6, yaw: Math.PI }, { modelo: 'farola', x: x + 4, z: 5.6, yaw: 0 });
}
for (const z of [-38, -20, 20, 38]) {
  farolas.push({ modelo: 'farola', x: -5.6, z, yaw: -Math.PI / 2 }, { modelo: 'farola', x: 5.6, z: z + 4, yaw: Math.PI / 2 });
}

export const PROPS = [
  ...farolas,
  { modelo: 'contenedor', x: 36.9, z: -20, yaw: Math.PI / 2 },
  { modelo: 'contenedor', x: 36.9, z: -23, yaw: Math.PI / 2 },
  { modelo: 'contenedor', x: -29.2, z: -18, yaw: -Math.PI / 2 },
  { modelo: 'contenedor', x: 27.2, z: 13, yaw: Math.PI / 2 },
  { modelo: 'contenedor', x: -12, z: 41.5, yaw: 0 },
  { modelo: 'neon', x: -10.2, z: -8.3, y: 3, yaw: Math.PI },
  { modelo: 'neon', x: 40.5, z: -8.3, y: 3.2, yaw: Math.PI },
  { modelo: 'toldo', x: 48, z: -8.5, y: 2.7, yaw: Math.PI },
  { modelo: 'toldo', x: -44, z: -8.5, y: 2.7, yaw: Math.PI },
  { modelo: 'toldo', x: 17, z: 8.5, y: 2.7, yaw: 0 },
  { modelo: 'puesto', x: -52, z: 14, yaw: 0 },
  { modelo: 'puesto', x: -45, z: 14, yaw: 0 },
  { modelo: 'puesto', x: -38, z: 14, yaw: 0 },
  { modelo: 'puesto', x: -31, z: 14, yaw: 0 },
  { modelo: 'puesto', x: -24, z: 14, yaw: 0 },
  { modelo: 'puesto', x: -48, z: 21, yaw: Math.PI },
  { modelo: 'puesto', x: -38, z: 21, yaw: Math.PI },
  { modelo: 'puesto', x: -28, z: 21, yaw: Math.PI },
  { modelo: 'barrera', x: 34, z: -28.5, yaw: 0 },
  { modelo: 'barrera', x: 37, z: -28.5, yaw: 0 },
  { modelo: 'barrera', x: -14, z: 14, yaw: Math.PI / 2 },
  { modelo: 'caja', x: 13, z: -7.9, yaw: 0.3 },
];

/**
 * Interiores: viven lejos de la calle, en su propio sitio del mundo.
 * Las posiciones son relativas a `origen`. La salida está en la pared sur (+Z).
 */
export const INTERIORES = {
  taller: {
    nombre: 'Taller Los Hermanos', origen: { x: 400, z: 0 }, ancho: 20, fondo: 13, alto: 4.8,
    pared: 0x9a5a41, suelo: 0x5b5a55, luz: 0xffc98a,
    entrada: { x: 6.5, z: 4.6, yaw: 0 }, salida: { x: 6.5, z: 6.5 }, guardado: { x: 8.2, z: -4.6 },
    muebles: [
      { modelo: 'elevador', x: -4.5, z: -1, yaw: 0 },
      { modelo: 'banco', x: 1.5, z: -5.7, yaw: Math.PI },
      { modelo: 'banco', x: -8.9, z: -4, yaw: -Math.PI / 2 },
      { modelo: 'caja', x: 3.8, z: -5.6, yaw: 0.2 },
      { modelo: 'caja', x: -1.2, z: 1.6, yaw: 0.8 },
      { modelo: 'barrera', x: -8.5, z: 5.6, yaw: 0 },
    ],
  },
  lavanderia: {
    nombre: 'Lavandería', origen: { x: 400, z: 100 }, ancho: 14, fondo: 11, alto: 3.8,
    pared: 0x5f8478, suelo: 0xa9a692, luz: 0xdcf5e2,
    entrada: { x: 0, z: 3.6, yaw: 0 }, salida: { x: 0, z: 5.5 }, guardado: null,
    muebles: [
      { modelo: 'lavadora', x: -6.4, z: -3.6, yaw: -Math.PI / 2 },
      { modelo: 'lavadora', x: -6.4, z: -2.6, yaw: -Math.PI / 2 },
      { modelo: 'lavadora', x: -6.4, z: -1.6, yaw: -Math.PI / 2 },
      { modelo: 'lavadora', x: -6.4, z: -0.6, yaw: -Math.PI / 2 },
      { modelo: 'lavadora', x: -2.5, z: -4.9, yaw: Math.PI },
      { modelo: 'lavadora', x: -1.5, z: -4.9, yaw: Math.PI },
      { modelo: 'lavadora', x: -0.5, z: -4.9, yaw: Math.PI },
      { modelo: 'banco', x: 4.2, z: -2.4, yaw: 0 },
    ],
  },
};

/** Fichas de conducción. Velocidades en m/s, aceleraciones en m/s². */
export const TIPOS_VEHICULO = {
  sedan: {
    nombre: 'Sedán', modelo: 'sedan', ancho: 1.8, alto: 1.46, largo: 4.5, vmax: 33, marchaAtras: 8,
    aceleracion: 6.5, freno: 11, giro: 1.9, agarre: 9, consumo: 0.03,
    asiento: { x: -0.38, y: 1.18, z: 0.25 },
  },
  compacto: {
    nombre: 'Compacto', modelo: 'compacto', ancho: 1.65, alto: 1.51, largo: 3.6, vmax: 29, marchaAtras: 8,
    aceleracion: 7, freno: 12, giro: 2.2, agarre: 10, consumo: 0.022,
    asiento: { x: -0.36, y: 1.2, z: 0.1 },
  },
  furgoneta: {
    nombre: 'Furgoneta', modelo: 'furgoneta', ancho: 2, alto: 2.12, largo: 5.2, vmax: 25, marchaAtras: 6,
    aceleracion: 4.4, freno: 8.5, giro: 1.55, agarre: 7, consumo: 0.045,
    asiento: { x: -0.45, y: 1.6, z: -1.05 },
  },
};

export const VEHICULOS = [
  { id: 'sedan-1', tipo: 'sedan', x: 34, z: -3.7, yaw: -Math.PI / 2, combustible: 70 },
  { id: 'compacto-1', tipo: 'compacto', x: -28, z: 3.7, yaw: Math.PI / 2, combustible: 85 },
  { id: 'furgoneta-1', tipo: 'furgoneta', x: 3.7, z: 26, yaw: 0, combustible: 60 },
];

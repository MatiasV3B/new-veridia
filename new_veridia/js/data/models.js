/**
 * Medidas de cada modelo [ancho, alto, fondo] en metros. Mandan sobre el dibujo:
 * un GLB se ajusta a ellas, así las colisiones no cambian al sustituir un modelo.
 * Los edificios toman sus medidas del plano.
 */
export const MODELOS = {
  farola: { medidas: [0.25, 5.4, 0.25], colision: true },
  contenedor: { medidas: [1.9, 1.35, 1.1], colision: true },
  neon: { medidas: [1.4, 0.9, 0.15], colision: false },
  toldo: { medidas: [4.2, 0.7, 1.5], colision: false },
  puesto: { medidas: [3, 2.5, 1.5], colision: true },
  barrera: { medidas: [2, 1, 0.5], colision: true },
  caja: { medidas: [0.75, 0.5, 0.4], colision: true },
  banco: { medidas: [2.6, 1, 0.85], colision: true },
  elevador: { medidas: [3.6, 3.4, 4], colision: false },
  lavadora: { medidas: [0.9, 1.15, 0.85], colision: true },
};

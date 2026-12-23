/**
 * Única definición de ejes del juego: X este, Z sur, Y arriba.
 * Con yaw 0 se mira hacia -Z; al aumentar se gira a la izquierda (como en Three.js).
 */
export const adelante = (yaw) => ({ x: -Math.sin(yaw), z: -Math.cos(yaw) });
export const derecha = (yaw) => ({ x: Math.cos(yaw), z: -Math.sin(yaw) });

export const yawHacia = (dx, dz) => Math.atan2(-dx, -dz);

/** Diferencia de ángulo más corta, entre -PI y PI. */
export function diferenciaAngulo(desde, hasta) {
  return Math.atan2(Math.sin(hasta - desde), Math.cos(hasta - desde));
}

/** Acercamiento suave que no depende de los fotogramas por segundo. */
export const suavizar = (actual, objetivo, rapidez, dt) =>
  objetivo + (actual - objetivo) * Math.exp(-rapidez * dt);

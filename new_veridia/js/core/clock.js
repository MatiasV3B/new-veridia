export const MINUTOS_DIA = 1440;

/** Un segundo real es un minuto de juego: un día dura 24 minutos. */
export const MINUTOS_POR_SEGUNDO = 1;

/** Avanza el reloj de la partida y devuelve los minutos transcurridos. */
export function avanzarReloj(reloj, dt) {
  const minutos = dt * MINUTOS_POR_SEGUNDO;
  reloj.minuto += minutos;
  while (reloj.minuto >= MINUTOS_DIA) {
    reloj.minuto -= MINUTOS_DIA;
    reloj.dia += 1;
  }
  return minutos;
}

export function textoHora(minuto) {
  const h = Math.floor(minuto / 60) % 24;
  const m = Math.floor(minuto % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** 0 es noche cerrada y 1 pleno día, con amanecer (6-8) y atardecer (18-20) graduales. */
export function luzDelDia(minuto) {
  const h = minuto / 60;
  const subida = Math.min(1, Math.max(0, (h - 6) / 2));
  const bajada = Math.min(1, Math.max(0, (20 - h) / 2));
  const t = Math.min(subida, bajada);
  return t * t * (3 - 2 * t);
}

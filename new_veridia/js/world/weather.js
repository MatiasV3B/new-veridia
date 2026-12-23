const TRAMO = 180; // minutos que dura cada tiempo
const SUBIDA = 25; // minutos en empaparse la calle
const SECADO = 70;

export const NOMBRES = { despejado: 'Despejado', nublado: 'Nublado', lluvia: 'Lluvia' };

/** Azar fijo: el mismo día y tramo dan siempre el mismo tiempo, también al cargar. */
function azar(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Tiempo previsto. La primera mañana siempre está despejada. */
export function tiempoEn(dia, minuto) {
  const tramo = (dia - 1) * (1440 / TRAMO) + Math.floor(minuto / TRAMO);
  if (tramo <= 3) return 'despejado';
  const v = azar(tramo);
  if (v < 0.45) return 'despejado';
  return v < 0.7 ? 'nublado' : 'lluvia';
}

export function pronostico({ dia, minuto }) {
  const siguiente = (Math.floor(minuto / TRAMO) + 1) * TRAMO;
  const en = siguiente >= 1440 ? tiempoEn(dia + 1, siguiente - 1440) : tiempoEn(dia, siguiente);
  return { ahora: tiempoEn(dia, minuto), despues: en, faltan: Math.ceil(siguiente - minuto) };
}

/** La calle se moja y se seca poco a poco: humedad de 0 a 1. */
export function avanzarHumedad(humedad, tiempo, minutos) {
  const cambio = tiempo === 'lluvia' ? minutos / SUBIDA : -minutos / SECADO;
  return Math.min(1, Math.max(0, humedad + cambio));
}

/** Agarre de los neumáticos: 1 en seco y 0,6 con la calle empapada. */
export const agarre = (humedad) => 1 - 0.4 * humedad;

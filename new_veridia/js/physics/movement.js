import { adelante, derecha } from './direction.js';

export const CUERPO = { radio: 0.32, alto: 1.78, altoAgachado: 1.15, escalon: 0.36 };
export const VELOCIDAD = { andar: 2.6, correr: 5.6, agachado: 1.4 };
const GRAVEDAD = 18;
const SALTO = 5.6;

/** Dirección en el mundo a partir de las teclas y de hacia dónde mira la cámara. */
export function direccionDeseada(yaw, avance, lateral) {
  const f = adelante(yaw);
  const r = derecha(yaw);
  const x = f.x * avance + r.x * lateral;
  const z = f.z * avance + r.z * lateral;
  const largo = Math.hypot(x, z);
  return largo > 0 ? { x: x / largo, z: z / largo } : { x: 0, z: 0 };
}

/**
 * Mueve un cuerpo {x, y, z, vy, enSuelo} y resuelve cada eje por separado
 * para que se deslice por las paredes en lugar de quedarse pegado.
 */
export function moverCuerpo(mundo, cuerpo, vx, vz, dt, alto = CUERPO.alto) {
  const { radio, escalon } = CUERPO;
  const partes = Math.max(1, Math.ceil((Math.hypot(vx, vz) * dt) / (radio * 0.5)));
  for (let i = 0; i < partes; i++) {
    intentar(mundo, cuerpo, (vx * dt) / partes, 0, radio, alto, escalon);
    intentar(mundo, cuerpo, 0, (vz * dt) / partes, radio, alto, escalon);
  }

  cuerpo.vy -= GRAVEDAD * dt;
  let y = cuerpo.y + cuerpo.vy * dt;
  if (cuerpo.vy > 0 && mundo.choque(cuerpo.x, y, cuerpo.z, radio, alto)) {
    cuerpo.vy = 0;
    y = cuerpo.y;
  }
  const suelo = mundo.suelo(cuerpo.x, cuerpo.z, radio, cuerpo.y + escalon);
  if (y <= suelo) {
    y = suelo;
    cuerpo.vy = 0;
    cuerpo.enSuelo = true;
  } else {
    // Bajar un bordillo no cuenta como caída.
    cuerpo.enSuelo = cuerpo.enSuelo && cuerpo.vy <= 0 && y - suelo < escalon;
    if (cuerpo.enSuelo) {
      y = suelo;
      cuerpo.vy = 0;
    }
  }
  cuerpo.y = y;
}

function intentar(mundo, cuerpo, dx, dz, radio, alto, escalon) {
  const x = cuerpo.x + dx;
  const z = cuerpo.z + dz;
  const obstaculo = mundo.choque(x, cuerpo.y, z, radio, alto);
  if (!obstaculo) {
    cuerpo.x = x;
    cuerpo.z = z;
    return;
  }
  const subida = mundo.suelo(x, z, radio, cuerpo.y + escalon);
  if (cuerpo.enSuelo && subida > cuerpo.y && !mundo.choque(x, subida, z, radio, alto)) {
    cuerpo.x = x;
    cuerpo.y = subida;
    cuerpo.z = z;
  }
}

export function saltar(cuerpo) {
  if (!cuerpo.enSuelo) return;
  cuerpo.vy = SALTO;
  cuerpo.enSuelo = false;
}

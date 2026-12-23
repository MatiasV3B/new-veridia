import { VEHICULOS } from '../data/vehicles.js';
import { INICIO } from '../data/sanMarcos.js';

/** Estado completo de una partida: solo datos, para poder guardarlo tal cual. */
export function crearPartida() {
  return {
    jugador: { x: INICIO.x, y: 0, z: INICIO.z, yaw: INICIO.yaw, primeraPersona: false },
    interior: null,
    conduciendo: null,
    reloj: { dia: 1, minuto: 8 * 60 },
    clima: { humedad: 0 },
    vehiculos: VEHICULOS.map((v) => ({
      id: v.id, x: v.x, z: v.z, yaw: v.yaw, vida: 100, combustible: v.combustible,
    })),
  };
}

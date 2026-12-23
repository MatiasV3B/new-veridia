import { crearPartida } from './gameState.js';

export const CLAVE = 'newVeridia.laDeuda.partida';
export const VERSION = 1;

const esNumero = (v) => typeof v === 'number' && Number.isFinite(v);

/**
 * Copia los valores guardados sobre una partida nueva. Lo que falte o tenga
 * otro tipo se queda con el valor inicial, así un guardado dañado no rompe el juego.
 */
function combinar(base, guardado) {
  if (guardado === null || typeof guardado !== 'object') return base;
  const salida = { ...base };
  for (const clave of Object.keys(base)) {
    const inicial = base[clave];
    const valor = guardado[clave];
    if (valor === undefined) continue;
    if (Array.isArray(inicial)) {
      if (Array.isArray(valor)) {
        salida[clave] = inicial.map((item) => combinar(item, valor.find((v) => v?.id === item.id) ?? {}));
      }
    } else if (inicial === null) {
      if (valor === null || typeof valor === 'string') salida[clave] = valor;
    } else if (typeof inicial === 'object') {
      salida[clave] = combinar(inicial, valor);
    } else if (typeof inicial === 'number' ? esNumero(valor) : typeof valor === typeof inicial) {
      salida[clave] = valor;
    }
  }
  return salida;
}

export class SaveSystem {
  constructor(almacen) {
    this.almacen = almacen;
  }

  /** Devuelve false si el navegador no deja guardar (modo privado, sin espacio). */
  guardar(partida) {
    try {
      this.almacen.setItem(CLAVE, JSON.stringify({ version: VERSION, fecha: new Date().toISOString(), partida }));
      return true;
    } catch {
      return false;
    }
  }

  cargar() {
    try {
      const datos = JSON.parse(this.almacen.getItem(CLAVE));
      if (datos?.version !== VERSION || typeof datos.partida !== 'object' || !datos.partida) return null;
      return combinar(crearPartida(), datos.partida);
    } catch {
      return null;
    }
  }

  existe() {
    return this.cargar() !== null;
  }
}

import { ANCHO_CALLE, CALLES, MANZANAS } from '../data/sanMarcos.js';

const MARGEN_ACERA = 1.9;
const COSTE_CALZADA = 6;

/** Puntos de paso: las cuatro esquinas de acera de cada manzana. */
export function esquinas() {
  return MANZANAS.flatMap((m) => [
    { x: m.minX + MARGEN_ACERA, z: m.minZ + MARGEN_ACERA }, { x: m.maxX - MARGEN_ACERA, z: m.minZ + MARGEN_ACERA },
    { x: m.minX + MARGEN_ACERA, z: m.maxZ - MARGEN_ACERA }, { x: m.maxX - MARGEN_ACERA, z: m.maxZ - MARGEN_ACERA },
  ]);
}

const enCalzada = (x, z) => CALLES.verticales.some((c) => Math.abs(x - c) < ANCHO_CALLE / 2)
  || CALLES.horizontales.some((c) => Math.abs(z - c) < ANCHO_CALLE / 2);

/** Tramo recto libre: devuelve su coste, o Infinity si hay algo en medio. */
function costeTramo(mundo, a, b, radio) {
  const largo = Math.hypot(b.x - a.x, b.z - a.z);
  const pasos = Math.max(1, Math.ceil(largo / 0.25));
  let calzada = 0;
  for (let i = 0; i <= pasos; i++) {
    const x = a.x + ((b.x - a.x) * i) / pasos;
    const z = a.z + ((b.z - a.z) * i) / pasos;
    if (mundo.choque(x, 0.2, z, radio, 1.6)) return Infinity;
    if (enCalzada(x, z)) calzada += largo / pasos;
  }
  // De esquina a esquina hay paso de cebra: cruzar ahí no penaliza.
  const cebra = a.esquina && b.esquina && largo < ANCHO_CALLE + 2 * MARGEN_ACERA + 1;
  return cebra ? largo : largo + calzada * COSTE_CALZADA;
}

export class Navegacion {
  constructor(mundo, radio = 0.3) {
    this.mundo = mundo;
    this.radio = radio;
    this.nodos = esquinas().map((p) => ({ ...p, esquina: true }));
    this.costes = this.nodos.map((a) => this.nodos.map((b) => (a === b ? 0 : costeTramo(mundo, a, b, radio))));
  }

  /** Camino por las aceras. Lista de puntos, sin contar el de salida; null si no hay. */
  ruta(desde, hasta) {
    const n = this.nodos.length;
    const nodos = [...this.nodos, { x: desde.x, z: desde.z }, { x: hasta.x, z: hasta.z }];
    const extremos = [n, n + 1].map((i) => nodos.map((p) => (p === nodos[i] ? 0 : costeTramo(this.mundo, nodos[i], p, this.radio))));
    const coste = (i, j) => {
      if (i >= n) return extremos[i - n][j];
      return j >= n ? extremos[j - n][i] : this.costes[i][j];
    };
    const total = nodos.map(() => Infinity);
    const previo = nodos.map(() => -1);
    const pendientes = new Set(nodos.keys());
    total[n] = 0;
    while (pendientes.size) {
      let actual = -1;
      for (const i of pendientes) if (actual < 0 || total[i] < total[actual]) actual = i;
      if (total[actual] === Infinity) return null;
      if (actual === n + 1) break;
      pendientes.delete(actual);
      for (const j of pendientes) {
        const nuevo = total[actual] + coste(actual, j);
        if (nuevo < total[j]) {
          total[j] = nuevo;
          previo[j] = actual;
        }
      }
    }
    const camino = [];
    for (let i = n + 1; i !== n; i = previo[i]) camino.unshift({ x: nodos[i].x, z: nodos[i].z });
    return camino;
  }
}

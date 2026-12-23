const CELDA = 8;

/** Caja apoyada en `y`, con centro en x y z. */
export function caja(x, y, z, ancho, alto, fondo, extra = {}) {
  return {
    minX: x - ancho / 2, maxX: x + ancho / 2,
    minY: y, maxY: y + alto,
    minZ: z - fondo / 2, maxZ: z + fondo / 2,
    ...extra,
  };
}

/** Cajas fijas del mundo, repartidas en una rejilla para mirar solo las cercanas. */
export class MundoColision {
  constructor(cajas = []) {
    this.cajas = [];
    this.rejilla = new Map();
    for (const c of cajas) this.agregar(c);
  }

  agregar(c) {
    this.cajas.push(c);
    this.#celdas(c.minX, c.maxX, c.minZ, c.maxZ, (clave) => {
      if (!this.rejilla.has(clave)) this.rejilla.set(clave, []);
      this.rejilla.get(clave).push(c);
    });
  }

  #celdas(minX, maxX, minZ, maxZ, funcion) {
    for (let i = Math.floor(minX / CELDA); i <= Math.floor(maxX / CELDA); i++) {
      for (let j = Math.floor(minZ / CELDA); j <= Math.floor(maxZ / CELDA); j++) funcion(`${i},${j}`);
    }
  }

  cercanas(minX, maxX, minZ, maxZ) {
    const encontradas = new Set();
    this.#celdas(minX, maxX, minZ, maxZ, (clave) => {
      for (const c of this.rejilla.get(clave) ?? []) encontradas.add(c);
    });
    return encontradas;
  }

  /** Primera caja que toca un cilindro vertical, o null si el sitio está libre. */
  choque(x, y, z, radio, alto) {
    for (const c of this.cercanas(x - radio, x + radio, z - radio, z + radio)) {
      if (y >= c.maxY || y + alto <= c.minY) continue;
      const dx = x - Math.max(c.minX, Math.min(x, c.maxX));
      const dz = z - Math.max(c.minZ, Math.min(z, c.maxZ));
      if (dx * dx + dz * dz < radio * radio) return c;
    }
    return null;
  }

  /** Altura del suelo bajo un punto, sin contar lo que quede por encima de `yMax`. */
  suelo(x, z, radio, yMax) {
    let altura = 0;
    for (const c of this.cercanas(x - radio, x + radio, z - radio, z + radio)) {
      if (c.maxY > yMax || c.maxY <= altura) continue;
      const dx = x - Math.max(c.minX, Math.min(x, c.maxX));
      const dz = z - Math.max(c.minZ, Math.min(z, c.maxZ));
      if (dx * dx + dz * dz < radio * radio) altura = c.maxY;
    }
    return altura;
  }

  /** Distancia libre desde un punto en una dirección unitaria. `margen` engorda las cajas. */
  rayo(origen, dir, maximo, margen = 0) {
    const fx = origen.x + dir.x * maximo;
    const fz = origen.z + dir.z * maximo;
    let distancia = maximo;
    const candidatas = this.cercanas(
      Math.min(origen.x, fx) - margen, Math.max(origen.x, fx) + margen,
      Math.min(origen.z, fz) - margen, Math.max(origen.z, fz) + margen,
    );
    for (const c of candidatas) {
      let entra = 0;
      let sale = distancia;
      for (const [eje, min, max] of [['x', c.minX, c.maxX], ['y', c.minY, c.maxY], ['z', c.minZ, c.maxZ]]) {
        if (Math.abs(dir[eje]) < 1e-9) {
          if (origen[eje] < min - margen || origen[eje] > max + margen) entra = Infinity;
          continue;
        }
        const a = (min - margen - origen[eje]) / dir[eje];
        const b = (max + margen - origen[eje]) / dir[eje];
        entra = Math.max(entra, Math.min(a, b));
        sale = Math.min(sale, Math.max(a, b));
      }
      if (entra <= sale) distancia = Math.min(distancia, entra);
    }
    return distancia;
  }
}

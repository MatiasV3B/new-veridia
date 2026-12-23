import { ALTO_ACERA, CANCHA, EDIFICIOS, LIMITE, MANZANAS, PROPS } from '../data/sanMarcos.js';
import { INTERIORES } from '../data/interiors.js';
import { MODELOS } from '../data/models.js';
import { MundoColision, caja } from '../physics/collisions.js';

const GROSOR_MURO = 1;

/** El mercado es una nave abierta: solo chocan la pared del fondo y las columnas. */
export function columnasMercado(e) {
  const signo = e.frente === 'n' ? -1 : 1;
  const columnas = [];
  for (let i = 0; i <= 6; i++) {
    const x = e.x - e.ancho / 2 + 0.4 + (i * (e.ancho - 0.8)) / 6;
    columnas.push({ x, z: e.z + signo * (e.fondo / 2 - 0.4) });
    if (i === 0 || i === 6) columnas.push({ x, z: e.z });
  }
  return { columnas, fondo: { x: e.x, z: e.z - signo * (e.fondo / 2 - 0.2) } };
}

function cajasEdificio(e) {
  if (e.modelo !== 'mercado') return [caja(e.x, 0, e.z, e.ancho, e.alto, e.fondo, { id: e.id })];
  const { columnas, fondo } = columnasMercado(e);
  return [
    caja(fondo.x, 0, fondo.z, e.ancho, e.alto, 0.4, { id: e.id }),
    caja(e.x, e.alto - 1, e.z, e.ancho, 1, e.fondo, { id: `${e.id}-techo` }),
    ...columnas.map((c) => caja(c.x, 0, c.z, 0.45, e.alto, 0.45, { id: `${e.id}-columna` })),
  ];
}

/** Caja de un prop girado: los giros de 90° intercambian ancho y fondo. */
function cajaProp({ modelo, x, z, y = 0, yaw = 0 }, base) {
  const [ancho, alto, fondo] = MODELOS[modelo].medidas;
  const c = Math.abs(Math.cos(yaw));
  const s = Math.abs(Math.sin(yaw));
  return caja(x, base + y, z, ancho * c + fondo * s, alto, ancho * s + fondo * c, { id: modelo });
}

const chocan = (lista) => lista.filter((p) => MODELOS[p.modelo].colision);

/** Las cuatro patas del elevador: se puede pasar por debajo del coche levantado. */
function cajasElevador({ x, z }, origen) {
  return [-1.7, 1.7].map((dx) => caja(origen.x + x + dx, 0, origen.z + z, 0.35, 3.4, 0.6, { id: 'elevador' }));
}

export function crearColisiones() {
  const cajas = [];
  for (const m of MANZANAS) {
    cajas.push(caja((m.minX + m.maxX) / 2, 0, (m.minZ + m.maxZ) / 2, m.maxX - m.minX, ALTO_ACERA, m.maxZ - m.minZ, { id: 'acera' }));
  }
  for (const e of EDIFICIOS) cajas.push(...cajasEdificio(e));
  for (const p of chocan(PROPS)) cajas.push(cajaProp(p, ALTO_ACERA));
  for (const lado of [-1, 1]) {
    cajas.push(caja(CANCHA.x + lado * (CANCHA.ancho / 2 - 0.6), 0, CANCHA.z, 0.25, 4, 0.25, { id: 'canasta' }));
    cajas.push(caja(lado * (LIMITE.x + GROSOR_MURO / 2), 0, 0, GROSOR_MURO, 12, LIMITE.z * 2 + 2, { id: 'limite' }));
    cajas.push(caja(0, 0, lado * (LIMITE.z + GROSOR_MURO / 2), LIMITE.x * 2 + 2, 12, GROSOR_MURO, { id: 'limite' }));
  }
  for (const [id, i] of Object.entries(INTERIORES)) {
    const { x, z } = i.origen;
    for (const lado of [-1, 1]) {
      cajas.push(caja(x + lado * (i.ancho / 2 + 0.25), 0, z, 0.5, i.alto, i.fondo + 1, { id: `${id}-pared` }));
      cajas.push(caja(x, 0, z + lado * (i.fondo / 2 + 0.25), i.ancho + 1, i.alto, 0.5, { id: `${id}-pared` }));
    }
    cajas.push(caja(x, i.alto, z, i.ancho + 1, 0.5, i.fondo + 1, { id: `${id}-techo` }));
    for (const m of i.muebles) {
      if (m.modelo === 'elevador') cajas.push(...cajasElevador(m, i.origen));
    }
    for (const m of chocan(i.muebles)) cajas.push(cajaProp({ ...m, x: x + m.x, z: z + m.z }, 0));
  }
  return new MundoColision(cajas);
}

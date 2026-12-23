import * as THREE from 'three';
import { ALTO_ACERA, ANCHO_CALLE, CALLES, CANCHA, EDIFICIOS, LIMITE, MANZANAS, MURAL, PROPS } from '../data/sanMarcos.js';
import { MODELOS } from '../data/models.js';
import { Molde } from '../models/mold.js';
import { DIBUJAR_EDIFICIO } from '../models/buildings.js';
import { DIBUJAR_PROP } from '../models/props.js';
import { crearMural, crearRotulo } from '../models/signs.js';

const giroFachada = (e) => (e.frente === 's' ? Math.PI : 0);

function dibujarCalles(m) {
  m.caja(0x3a3d3d, LIMITE.x * 2 + 4, 0.1, LIMITE.z * 2 + 4, 0, -0.1, 0, { capa: 'asfalto' });
  const linea = { capa: 'asfalto' };
  const alto = 0.012;
  for (const x of CALLES.verticales) {
    for (let z = -LIMITE.z + 4; z < LIMITE.z - 3; z += 5) {
      if (CALLES.horizontales.every((c) => Math.abs(z - c) > 8)) m.caja(0xc9a24a, 0.14, alto, 2.2, x, 0, z, linea);
    }
  }
  for (const z of CALLES.horizontales) {
    for (let x = -LIMITE.x + 4; x < LIMITE.x - 3; x += 5) {
      if (CALLES.verticales.every((c) => Math.abs(x - c) > 8)) m.caja(0xc9a24a, 2.2, alto, 0.14, x, 0, z, linea);
    }
  }
  // Pasos de cebra donde cruzan los peatones: a la altura de cada esquina de acera.
  const mitad = ANCHO_CALLE / 2;
  for (const cx of CALLES.verticales) for (const cz of CALLES.horizontales) for (const s of [-1, 1]) for (let i = -4; i <= 4; i++) {
    m.caja(0xb9b5a6, 0.55, alto, 2.2, cx + i * 1.05, 0, cz + s * (mitad + 1.9), linea);
    m.caja(0xb9b5a6, 2.2, alto, 0.55, cx + s * (mitad + 1.9), 0, cz + i * 1.05, linea);
  }
  // Parches y charcos secos: rompen el gris.
  for (let i = 0; i < 46; i++) {
    const x = ((i * 37.7) % (LIMITE.x * 2)) - LIMITE.x;
    const z = CALLES.horizontales[i % 3] + ((i * 3.1) % 7) - 3.5;
    m.caja(i % 2 ? 0x323535 : 0x444643, 1 + (i % 4) * 0.7, 0.006, 0.8 + (i % 3) * 0.6, x, 0, z, linea);
  }
}

function dibujarManzana(m, b) {
  const ancho = b.maxX - b.minX;
  const fondo = b.maxZ - b.minZ;
  const x = (b.minX + b.maxX) / 2;
  const z = (b.minZ + b.maxZ) / 2;
  m.caja(0x8d897d, ancho, ALTO_ACERA, fondo, x, 0, z);
  m.caja(0x6d6b60, ancho - 7, 0.012, fondo - 7, x, ALTO_ACERA, z);
  for (const s of [-1, 1]) {
    m.caja(0xaaa596, ancho, 0.02, 0.28, x, ALTO_ACERA, z + s * (fondo / 2 - 0.14));
    m.caja(0xaaa596, 0.28, 0.02, fondo, x + s * (ancho / 2 - 0.14), ALTO_ACERA, z);
    for (let i = 3; i < ancho - 2; i += 3) m.caja(0x7f7b70, 0.05, 0.008, 3.1, b.minX + i, ALTO_ACERA, z + s * (fondo / 2 - 1.85));
    for (let i = 3; i < fondo - 2; i += 3) m.caja(0x7f7b70, 3.1, 0.008, 0.05, x + s * (ancho / 2 - 1.85), ALTO_ACERA, b.minZ + i);
  }
}

function dibujarCancha(m) {
  const { x, z, ancho, fondo } = CANCHA;
  const y = ALTO_ACERA + 0.012;
  m.caja(0x4b7a62, ancho, 0.015, fondo, x, y, z);
  const linea = (a, f, dx, dz) => m.caja(0xe4dcc0, a, 0.008, f, x + dx, y + 0.015, z + dz);
  for (const s of [-1, 1]) {
    linea(ancho - 1, 0.08, 0, s * (fondo / 2 - 0.5));
    linea(0.08, fondo - 1, s * (ancho / 2 - 0.5), 0);
    linea(0.08, 4, s * (ancho / 2 - 5), 0);
    for (const t of [-1, 1]) linea(4.5, 0.08, s * (ancho / 2 - 2.75), t * 2);
    const px = x + s * (ancho / 2 - 0.6);
    m.caja(0x3b4340, 0.2, 3.6, 0.2, px, ALTO_ACERA, z, { capa: 'metal' });
    m.caja(0xe4dcc0, 0.08, 1.1, 1.7, px - s * 0.35, 3, z);
    m.geo(new THREE.TorusGeometry(0.24, 0.025, 5, 12), 0xd5562f, { x: px - s * 0.68, y: 3.2, z, rx: Math.PI / 2 });
  }
  linea(0.08, fondo - 1, 0, 0);
}

/** Muro de ladrillo del ferrocarril alrededor del barrio y silueta de la ciudad detrás. */
function dibujarBorde(m) {
  const { x: lx, z: lz } = LIMITE;
  const tramo = (x, z, largo, girado) => m.en(x, 0, z, girado ? Math.PI / 2 : 0, () => {
    m.caja(0x86503d, largo, 3.4, 0.6);
    m.caja(0x9a968a, largo, 0.25, 0.8, 0, 3.4, 0);
    for (let i = -largo / 2 + 2; i < largo / 2; i += 6) m.caja(0x74432f, 0.6, 3.7, 0.9, i, 0, 0);
  });
  for (const s of [-1, 1]) {
    tramo(0, s * (lz + 0.5), lx * 2 + 2, false);
    tramo(s * (lx + 0.5), 0, lz * 2 + 2, true);
  }
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const lejos = 1.25 + ((i * 7) % 5) * 0.09;
    const alto = 12 + ((i * 13) % 7) * 4.5;
    // The Spire asoma al norte: torres más altas y frías.
    const centro = a > 4.2 && a < 5.2;
    m.caja(centro ? 0x6f7f8c : [0x7b6a5c, 0x6c6a62, 0x8a6a54][i % 3], 9 + (i % 4) * 3, centro ? alto * 2.1 : alto, 10, Math.cos(a) * lx * lejos * 1.15, 0, Math.sin(a) * lz * lejos * 1.35);
  }
}

function agregarRotulo(grupo, e) {
  const ancho = Math.min(e.ancho * 0.55, e.rotulo.length * 0.62 + 1);
  const rotulo = crearRotulo(e.rotulo, ancho, 1.05);
  const signo = e.frente === 's' ? 1 : -1;
  const y = e.modelo === 'mercado' ? e.alto - 0.35 : e.alto - 0.85;
  rotulo.position.set(e.x, y, e.z + signo * (e.fondo / 2 + (e.modelo === 'mercado' ? 0.9 : 0.28)));
  rotulo.rotation.y = e.frente === 's' ? 0 : Math.PI;
  grupo.add(rotulo);
}

const enManzana = (b, p) => p.x >= b.minX && p.x <= b.maxX && p.z >= b.minZ && p.z <= b.maxZ;

/**
 * Construye el barrio. Todo lo que no tenga GLB se funde por manzana para dibujar poco.
 * Devuelve el grupo y los puntos de luz de la calle.
 */
export async function crearSanMarcos(cargador) {
  const grupo = new THREE.Group();
  const base = new Molde();
  dibujarCalles(base);
  dibujarBorde(base);
  grupo.add(base.construir());

  const pendientes = [];
  const colocar = (molde, id, medidas, { x, y, z, yaw }, dibujar) => {
    if (!cargador.tiene(id)) {
      molde.en(x, y, z, yaw, dibujar);
      return;
    }
    pendientes.push(cargador.crear(id, medidas).then((glb) => {
      const modelo = glb ?? new Molde().en(0, 0, 0, 0, dibujar).construir();
      modelo.position.set(x, y, z);
      modelo.rotation.y = yaw;
      grupo.add(modelo);
    }));
  };

  for (const b of MANZANAS) {
    const molde = new Molde();
    dibujarManzana(molde, b);
    if (enManzana(b, CANCHA)) dibujarCancha(molde);
    for (const e of EDIFICIOS.filter((p) => enManzana(b, p))) {
      colocar(molde, e.modelo, [e.ancho, e.alto, e.fondo], { x: e.x, y: 0, z: e.z, yaw: giroFachada(e) }, (m) => DIBUJAR_EDIFICIO[e.modelo](m, e));
      if (e.rotulo) agregarRotulo(grupo, e);
    }
    for (const p of PROPS.filter((q) => enManzana(b, q))) {
      colocar(molde, p.modelo, MODELOS[p.modelo].medidas, { x: p.x, y: ALTO_ACERA + (p.y ?? 0), z: p.z, yaw: p.yaw }, DIBUJAR_PROP[p.modelo]);
    }
    grupo.add(molde.construir());
  }
  await Promise.all(pendientes);

  const mural = crearMural(MURAL.ancho, MURAL.alto);
  mural.position.set(MURAL.x, MURAL.alto / 2 + 0.85, MURAL.z);
  mural.rotation.y = Math.PI / 2;
  grupo.add(mural);

  const luces = PROPS.filter((p) => p.modelo === 'farola').map((p) => ({
    x: p.x - Math.sin(p.yaw) * 1.3, y: 4.9, z: p.z - Math.cos(p.yaw) * 1.3, color: 0xffc27a, brillo: 1,
  }));
  for (const p of PROPS.filter((q) => q.modelo === 'neon')) luces.push({ x: p.x, y: p.y + 0.5, z: p.z - Math.cos(p.yaw) * 0.8, color: 0x63f0b0, brillo: 0.35 });
  return { grupo, luces };
}

import * as THREE from 'three';
import { INTERIORES } from '../data/interiors.js';
import { TIPOS_VEHICULO } from '../data/vehicles.js';
import { MODELOS } from '../data/models.js';
import { Molde } from '../models/mold.js';
import { DIBUJAR_PROP } from '../models/props.js';
import { crearModeloVehiculo } from '../models/vehicles.js';

function dibujarSala(m, i) {
  const { ancho, fondo, alto, pared, suelo } = i;
  m.caja(suelo, ancho, 0.1, fondo, 0, -0.1, 0);
  for (let x = -ancho / 2 + 2; x < ancho / 2; x += 2) m.caja(0x4a4944, 0.03, 0.004, fondo, x, 0, 0);
  const zocalo = new THREE.Color(pared).multiplyScalar(0.62);
  for (const s of [-1, 1]) {
    m.caja(pared, ancho + 1, alto, 0.5, 0, 0, s * (fondo / 2 + 0.25));
    m.caja(pared, 0.5, alto, fondo, s * (ancho / 2 + 0.25), 0, 0);
    m.caja(zocalo, ancho, 1.1, 0.04, 0, 0, s * (fondo / 2 - 0.02));
    m.caja(zocalo, 0.04, 1.1, fondo, s * (ancho / 2 - 0.02), 0, 0);
  }
  m.caja(0x6b675d, ancho + 1, 0.3, fondo + 1, 0, alto, 0);
  for (let z = -fondo / 2 + 1.5; z < fondo / 2; z += 3) m.caja(0x4b4a44, ancho, 0.28, 0.2, 0, alto - 0.28, z, { capa: 'metal' });
  for (const x of [-ancho / 4, ancho / 4]) for (const z of [-fondo / 5, fondo / 4]) {
    m.caja(0x3b4340, 2, 0.08, 0.28, x, alto - 0.4, z, { capa: 'metal' });
    m.caja(i.luz, 1.8, 0.05, 0.18, x, alto - 0.45, z, { capa: 'luz' });
  }
  const { x, z } = i.salida;
  m.caja(0x54524c, 1.5, 2.5, 0.1, x, 0, z - 0.04);
  m.caja(0x2f6156, 1.15, 2.25, 0.08, x, 0, z - 0.1);
  m.caja(0x63f0b0, 0.6, 0.16, 0.06, x, 2.65, z - 0.08, { capa: 'luz' });
}

/** Lo propio de cada sala: mesa y mapa mural en el taller, mostrador en la lavandería. */
const DETALLES = {
  taller(m, i) {
    const { x, z } = i.guardado;
    m.caja(0x6d4a2d, 1.8, 0.08, 0.8, x, 0.75, z - 1.2);
    for (const s of [-0.8, 0.8]) m.caja(0x3d4543, 0.08, 0.75, 0.7, x + s, 0, z - 1.2);
    m.caja(0xe4dcc0, 0.5, 0.02, 0.35, x - 0.3, 0.83, z - 1.2, { ry: 0.2 });
    m.caja(0xffd79a, 0.16, 0.2, 0.16, x + 0.6, 1.05, z - 1.3, { capa: 'luz' });
    m.caja(0x3d2f24, 3, 1.8, 0.06, 7.6, 1.3, -i.fondo / 2 + 0.05);
    m.caja(0xcfc09a, 2.8, 1.6, 0.03, 7.6, 1.4, -i.fondo / 2 + 0.09);
    for (const [a, b, w, h] of [[-1, 0.2, 0.5, 0.5], [-0.2, 0.7, 0.6, 0.4], [0.6, 0.1, 0.7, 0.6], [0.8, 1, 0.5, 0.3]]) m.caja(0xa9492f, w, h, 0.02, 7.6 + a, 1.5 + b, -i.fondo / 2 + 0.115);
    // Panel de herramientas.
    m.caja(0x5f6b62, 4, 1.4, 0.05, 1.5, 1.5, -i.fondo / 2 + 0.04);
    for (let k = 0; k < 9; k++) m.caja([0xb9bdb8, 0xc2452f, 0xd6a63c][k % 3], 0.07, 0.4 + (k % 4) * 0.14, 0.05, -0.2 + k * 0.42, 1.75, -i.fondo / 2 + 0.09, { capa: 'metal', rz: (k % 3 - 1) * 0.12 });
    for (let k = 0; k < 5; k++) m.tubo(0x232527, 0.36, 0.36, 0.22, 10, -9.2, 0.12 + k * 0.22, 1.5);
    m.caja(0x353935, 3, 0.006, 1.6, -4.5, 0, -0.6);
  },
  lavanderia(m, i) {
    m.caja(0x8a623e, 0.7, 1, 3.4, 6.1, 0, 1);
    m.caja(0xe4dcc0, 0.8, 0.06, 3.5, 6.1, 1, 1);
    m.caja(0x4b3f36, 3, 0.1, 0.5, -3, 0.45, 3.6);
    for (const x of [-4.2, -1.8]) m.caja(0x3d4543, 0.08, 0.45, 0.45, x, 0, 3.6);
    for (let k = 0; k < 4; k++) m.caja([0xb5452f, 0xe4dcc0, 0x3f5f78, 0xd19a45][k], 0.5, 0.16, 0.4, 3.5 + (k % 2) * 0.7, 0.95 + Math.floor(k / 2) * 0.16, -2.45);
    m.caja(0xd9d2b8, 5.2, 0.1, 0.4, -1.5, 1.6, -i.fondo / 2 + 0.22);
    for (let k = 0; k < 6; k++) m.tubo([0x3f7f9a, 0xd98a2b, 0xe4dcc0][k % 3], 0.09, 0.1, 0.32, 7, -3.6 + k * 0.8, 1.86, -i.fondo / 2 + 0.22);
  },
};

export async function crearInteriores(cargador) {
  const salas = {};
  for (const [id, i] of Object.entries(INTERIORES)) {
    const grupo = new THREE.Group();
    const molde = new Molde();
    dibujarSala(molde, i);
    DETALLES[id](molde, i);
    for (const mueble of i.muebles) {
      const glb = cargador.tiene(mueble.modelo) ? await cargador.crear(mueble.modelo, MODELOS[mueble.modelo].medidas) : null;
      if (glb) {
        glb.position.set(mueble.x, 0, mueble.z);
        glb.rotation.y = mueble.yaw;
        grupo.add(glb);
      } else {
        molde.en(mueble.x, 0, mueble.z, mueble.yaw, DIBUJAR_PROP[mueble.modelo]);
      }
    }
    grupo.add(molde.construir());
    if (id === 'taller') {
      const { grupo: coche } = crearModeloVehiculo(TIPOS_VEHICULO.compacto);
      coche.position.set(-4.5, 1.62, -1);
      grupo.add(coche);
    }
    grupo.position.set(i.origen.x, 0, i.origen.z);
    grupo.visible = false;
    salas[id] = grupo;
  }
  return salas;
}

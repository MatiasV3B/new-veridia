import * as THREE from 'three';
import { Molde } from './mold.js';

const GOMA = 0x1d1f20;
const NEGRO = 0x24292a;
const CROMO = 0xb9bdb8;

/**
 * Carrocería hueca: el hueco de la cabina baja hasta `piso` y los costados se cierran con paneles.
 * `corte` es la posición en la silueta donde empieza la cabina.
 */
function carroceria(m, color, silueta, ancho, corte, piso) {
  const delante = silueta[corte];
  const detras = silueta[corte + 1];
  const hueco = [[delante[0] + 0.02, piso], [detras[0] - 0.02, piso]];
  m.perfil(color, [...silueta.slice(0, corte + 1), ...hueco, ...silueta.slice(corte + 1)], ancho, { capa: 'metal' });
  for (const s of [-1, 1]) {
    m.perfil(color, [[delante[0], piso - 0.05], delante, detras, [detras[0], piso - 0.05]], 0.08, { x: s * (ancho / 2 - 0.04), capa: 'metal' });
  }
  m.caja(0x2b2d2b, ancho - 0.18, 0.02, detras[0] - delante[0] - 0.06, 0, piso, (delante[0] + detras[0]) / 2);
}

function rueda(radio, ancho) {
  const m = new Molde();
  m.tubo(GOMA, radio, radio, ancho, 14, 0, 0, 0, { rz: Math.PI / 2 });
  m.tubo(0x9aa09c, radio * 0.58, radio * 0.58, ancho + 0.02, 8, 0, 0, 0, { rz: Math.PI / 2, capa: 'metal' });
  m.tubo(NEGRO, radio * 0.2, radio * 0.2, ancho + 0.05, 6, 0, 0, 0, { rz: Math.PI / 2 });
  for (let i = 0; i < 4; i++) m.caja(0x7b817d, ancho + 0.03, radio * 1.05, radio * 0.12, 0, -radio * 0.525, 0, { rx: (i * Math.PI) / 4 });
  return m.construir();
}

/** Salpicadero, volante y asientos. Desde fuera los tapa el cristal. */
function cabina(m, { asiento, ancho, frente }) {
  const { x, y, z } = asiento;
  m.caja(0x4a463d, ancho - 0.18, 0.26, 0.4, 0, y - 0.54, frente - 0.04);
  m.caja(0x1b1f1e, 0.42, 0.13, 0.12, x, y - 0.3, frente + 0.12);
  for (const s of [-0.09, 0.09]) m.tubo(0xffd9a0, 0.045, 0.045, 0.02, 8, x + s, y - 0.23, frente + 0.19, { rx: Math.PI / 2 - 0.2, capa: 'luz' });
  for (const s of [x, -x]) {
    m.caja(0x4b3f36, 0.5, 0.14, 0.5, s, y - 0.72, z + 0.12);
    m.caja(0x4b3f36, 0.5, 0.62, 0.13, s, y - 0.62, z + 0.42, { rx: 0.15 });
  }
}

function luces(m, { ancho, delante, detras, y }) {
  for (const s of [-1, 1]) {
    m.caja(0xffedc4, 0.34, 0.15, 0.06, s * (ancho / 2 - 0.28), y, delante - 0.01, { capa: 'luz' });
    m.caja(0xe0392c, 0.3, 0.15, 0.06, s * (ancho / 2 - 0.24), y + 0.04, detras + 0.01, { capa: 'luz' });
  }
  m.caja(0xd8d3c0, 0.5, 0.13, 0.03, 0, y - 0.24, delante - 0.09);
  m.caja(0xd8d3c0, 0.5, 0.13, 0.03, 0, y - 0.2, detras + 0.09);
}

/** Costuras de puerta y tiradores a los dos lados. */
function puertas(m, { ancho, cortes, y0, y1, tirador }) {
  for (const s of [-1, 1]) {
    for (const z of cortes) m.caja(NEGRO, 0.02, y1 - y0, 0.025, s * (ancho / 2 + 0.005), y0, z);
    for (const z of tirador) m.caja(CROMO, 0.04, 0.04, 0.16, s * (ancho / 2 + 0.02), y1 - 0.14, z, { capa: 'metal' });
  }
}

function montantes(m, { ancho, techo, lineas, color }) {
  for (const s of [-1, 1]) for (const [z1, y1, z2, y2] of lineas) {
    const largo = Math.hypot(z2 - z1, y2 - y1);
    m.geo(new THREE.BoxGeometry(0.06, largo + 0.05, 0.08), color, {
      x: s * (ancho / 2 - 0.01), y: (y1 + y2) / 2, z: (z1 + z2) / 2, rx: Math.atan2(z2 - z1, y2 - y1), capa: 'metal',
    });
  }
  m.caja(color, ancho + 0.03, 0.06, techo[1] - techo[0] + 0.06, 0, techo[2] - 0.01, (techo[0] + techo[1]) / 2, { capa: 'metal' });
  m.caja(0x6b6457, ancho - 0.06, 0.02, techo[1] - techo[0] - 0.02, 0, techo[2] - 0.04, (techo[0] + techo[1]) / 2);
}

function espejos(m, ancho, y, z, color) {
  for (const s of [-1, 1]) m.caja(color, 0.2, 0.13, 0.09, s * (ancho / 2 + 0.08), y, z, { capa: 'metal' });
}

const PINTAR = {
  sedan(m, ficha) {
    const color = 0xa9492f;
    const { ancho } = ficha;
    carroceria(m, color, [[-2.22, 0.36], [-2.25, 0.7], [-2.12, 0.82], [-1.02, 0.94], [1.42, 0.97], [2.18, 0.93], [2.25, 0.66], [2.2, 0.36]], ancho, 3, 0.45);
    m.caja(NEGRO, ancho - 0.1, 0.2, 4.2, 0, 0.22, 0);
    m.perfil(0x2c3b40, [[-1.02, 0.94], [-0.36, 1.45], [0.98, 1.45], [1.5, 0.97]], ancho - 0.2, { capa: 'vidrio' });
    montantes(m, { ancho: ancho - 0.2, techo: [-0.36, 0.98, 1.43], color, lineas: [[-1.02, 0.94, -0.36, 1.45], [0.32, 0.95, 0.32, 1.45], [1.5, 0.97, 0.98, 1.45]] });
    for (const z of [-2.24, 2.24]) m.caja(CROMO, ancho + 0.06, 0.16, 0.16, 0, 0.42, z, { capa: 'metal' });
    m.caja(NEGRO, ancho - 1, 0.18, 0.05, 0, 0.58, -2.25);
    // Una puerta de otro coche: es un sedán reparado.
    m.caja(0x8b908c, 0.03, 0.5, 1.2, -ancho / 2 - 0.003, 0.42, -0.32, { capa: 'metal' });
    puertas(m, { ancho, cortes: [-0.95, 0.3, 1.3], y0: 0.42, y1: 0.93, tirador: [0.12, 1.1] });
    luces(m, { ancho, delante: -2.25, detras: 2.24, y: 0.6 });
    espejos(m, ancho, 0.98, -0.72, color);
    cabina(m, { asiento: ficha.asiento, ancho, frente: -0.62 });
    return { radio: 0.34, ejes: [-1.4, 1.36], via: ancho / 2 - 0.08 };
  },
  compacto(m, ficha) {
    const color = 0xd0a33c;
    const { ancho } = ficha;
    carroceria(m, color, [[-1.76, 0.36], [-1.8, 0.7], [-1.66, 0.85], [-0.98, 0.98], [1.7, 1], [1.8, 0.7], [1.76, 0.36]], ancho, 3, 0.45);
    m.caja(NEGRO, ancho - 0.1, 0.2, 3.3, 0, 0.22, 0);
    m.perfil(0x2c3b40, [[-0.98, 0.98], [-0.42, 1.5], [1.2, 1.5], [1.7, 1]], ancho - 0.18, { capa: 'vidrio' });
    montantes(m, { ancho: ancho - 0.18, techo: [-0.42, 1.2, 1.48], color, lineas: [[-0.98, 0.98, -0.42, 1.5], [0.46, 0.99, 0.46, 1.5], [1.7, 1, 1.2, 1.5]] });
    for (const z of [-1.8, 1.8]) m.caja(0x3a403f, ancho + 0.05, 0.18, 0.14, 0, 0.4, z);
    puertas(m, { ancho, cortes: [-0.86, 0.46], y0: 0.42, y1: 0.96, tirador: [0.26] });
    luces(m, { ancho, delante: -1.8, detras: 1.79, y: 0.62 });
    espejos(m, ancho, 1.03, -0.68, color);
    cabina(m, { asiento: ficha.asiento, ancho, frente: -0.66 });
    return { radio: 0.31, ejes: [-1.12, 1.16], via: ancho / 2 - 0.07 };
  },
  furgoneta(m, ficha) {
    const color = 0xc9c3ae;
    const { ancho } = ficha;
    carroceria(m, color, [[-2.55, 0.4], [-2.6, 0.95], [-2.42, 1.15], [-1.95, 1.22], [-0.35, 1.22], [2.55, 1.22], [2.6, 0.4]], ancho, 3, 0.55);
    m.caja(NEGRO, ancho - 0.1, 0.22, 4.9, 0, 0.24, 0);
    m.perfil(0x2c3b40, [[-1.95, 1.22], [-1.45, 2.02], [-0.35, 2.02], [-0.35, 1.22]], ancho - 0.14, { capa: 'vidrio' });
    m.perfil(color, [[-0.36, 1.2], [-0.36, 2.12], [2.5, 2.12], [2.6, 1.2]], ancho, { capa: 'metal' });
    montantes(m, { ancho: ancho - 0.14, techo: [-1.45, -0.35, 2.02], color, lineas: [[-1.95, 1.22, -1.45, 2.02]] });
    for (const s of [-1, 1]) m.caja(0x2f7a6b, 0.012, 0.26, 5.1, s * (ancho / 2 + 0.004), 0.78, 0, { capa: 'metal' });
    for (const z of [-2.6, 2.6]) m.caja(0x3a403f, ancho + 0.06, 0.24, 0.16, 0, 0.4, z);
    m.caja(NEGRO, ancho - 1.1, 0.2, 0.05, 0, 0.66, -2.6);
    m.caja(NEGRO, 0.025, 1.5, 0.03, 0, 0.55, 2.6);
    puertas(m, { ancho, cortes: [-1.75, -0.45, 1.05], y0: 0.45, y1: 1.2, tirador: [-0.65, 0.85] });
    luces(m, { ancho, delante: -2.6, detras: 2.6, y: 0.72 });
    espejos(m, ancho, 1.4, -1.6, NEGRO);
    cabina(m, { asiento: ficha.asiento, ancho, frente: -1.78 });
    return { radio: 0.38, ejes: [-1.62, 1.55], via: ancho / 2 - 0.09 };
  },
};

/** Devuelve el dibujo del coche con las piezas que se mueven a mano. */
export function crearModeloVehiculo(ficha) {
  const m = new Molde();
  const { radio, ejes, via } = PINTAR[ficha.modelo](m, ficha);
  const grupo = new THREE.Group();
  const carroceria = m.construir();
  grupo.add(carroceria);

  const ruedas = [];
  for (const [i, z] of ejes.entries()) for (const s of [-1, 1]) {
    const direccion = new THREE.Group();
    direccion.position.set(s * via, radio, z);
    const giro = rueda(radio, 0.22);
    direccion.add(giro);
    grupo.add(direccion);
    ruedas.push({ direccion, giro, delantera: i === 0 });
  }

  const volante = new THREE.Group();
  const aro = new Molde();
  aro.geo(new THREE.TorusGeometry(0.17, 0.02, 5, 16), 0x5a3f2a);
  aro.caja(0x3b3f3d, 0.32, 0.04, 0.02, 0, -0.02, 0);
  aro.caja(0x3b3f3d, 0.04, 0.17, 0.02, 0, -0.17, 0);
  volante.add(aro.construir({ sombra: false }));
  const { x, y, z } = ficha.asiento;
  volante.position.set(x, y - 0.36, z - 0.5);
  volante.rotation.x = -0.35;
  carroceria.add(volante);
  return { grupo, carroceria, ruedas, volante, radioRueda: radio };
}

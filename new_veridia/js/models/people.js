import * as THREE from 'three';
import { Molde } from './mold.js';

/** Pelo de la nuca: media esfera por detrás de la cabeza, pegada al cráneo. */
const nuca = (m, color, hasta) => m.geo(new THREE.SphereGeometry(0.127, 8, 6, 0, Math.PI, 0, Math.PI * hasta), color, { y: 0.14, z: 0.004 });

/** Peinados sobre una cabeza de radio ~0,12 centrada en y=0,13 (relativo al cuello). */
const PEINADOS = {
  corto(m, c) {
    m.geo(new THREE.SphereGeometry(0.128, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.48), c, { y: 0.155, z: 0.012 });
    nuca(m, c, 0.68);
  },
  largo(m, c) {
    m.geo(new THREE.SphereGeometry(0.135, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.5), c, { y: 0.15, z: 0.015 });
    nuca(m, c, 0.75);
    m.caja(c, 0.2, 0.2, 0.07, 0, -0.05, 0.085);
    for (const s of [-1, 1]) m.caja(c, 0.04, 0.2, 0.13, s * 0.118, 0, 0.03);
  },
  mono(m, c) {
    m.geo(new THREE.SphereGeometry(0.132, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.5), c, { y: 0.15, z: 0.012 });
    nuca(m, c, 0.68);
    m.geo(new THREE.IcosahedronGeometry(0.075, 0), c, { y: 0.27, z: 0.09 });
  },
  gorra(m, c) {
    nuca(m, c, 0.7);
    m.geo(new THREE.SphereGeometry(0.136, 8, 4, 0, Math.PI * 2, 0, Math.PI * 0.45), 0xa8402e, { y: 0.16, z: 0.01 });
    m.caja(0x8d3325, 0.18, 0.02, 0.13, 0, 0.185, -0.155, { rx: 0.12 });
  },
  casco(m, c) {
    nuca(m, c, 0.7);
    m.geo(new THREE.SphereGeometry(0.15, 9, 5, 0, Math.PI * 2, 0, Math.PI * 0.48), 0xe3b23c, { y: 0.165, z: 0 });
    m.tubo(0xe3b23c, 0.17, 0.175, 0.02, 10, 0, 0.175, -0.015);
  },
};

const articulacion = (padre, x, y, z) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  padre.add(g);
  return g;
};

/**
 * Persona articulada, mirando a -Z y con los pies en y=0.
 * Devuelve las articulaciones para que el animador las mueva.
 */
export function crearPersona(a) {
  const grupo = new THREE.Group();
  const cuerpo = articulacion(grupo, 0, 0.92, 0);
  const pieza = (padre, dibujar) => {
    const m = new Molde();
    dibujar(m);
    padre.add(m.construir());
  };

  pieza(cuerpo, (m) => {
    m.tubo(a.pantalon, 0.165, 0.17, 0.2, 8, 0, 0, 0);
    m.tubo(0x2a211b, 0.17, 0.17, 0.045, 8, 0, 0.095, 0);
  });
  const torso = articulacion(cuerpo, 0, 0.1, 0);
  pieza(torso, (m) => {
    const ropa = (arriba, abajo, alto, y, color) => {
      const g = new THREE.CylinderGeometry(arriba, abajo, alto, 8);
      g.scale(1, 1, 0.66);
      m.geo(g, color, { y, ry: Math.PI / 8 });
    };
    ropa(0.225, 0.185, 0.36, 0.2, a.ropa);
    ropa(0.12, 0.225, 0.1, 0.43, a.ropa);
    // Camiseta a la vista por la chaqueta abierta.
    m.caja(a.camiseta, 0.13, 0.36, 0.05, 0, 0.05, -0.128, { rx: -0.06 });
    for (const s of [-1, 1]) {
      m.caja(a.ropa, 0.05, 0.12, 0.05, s * 0.075, 0.4, -0.115, { rz: s * 0.5 });
      m.caja(new THREE.Color(a.ropa).multiplyScalar(0.72), 0.1, 0.09, 0.02, s * 0.125, 0.1, -0.135);
    }
    m.tubo(a.piel, 0.055, 0.065, 0.1, 7, 0, 0.5, 0);
  });

  const cabeza = articulacion(torso, 0, 0.52, 0);
  pieza(cabeza, (m) => {
    const craneo = new THREE.SphereGeometry(0.12, 8, 7);
    craneo.scale(0.9, 1.14, 1);
    m.geo(craneo, a.piel, { y: 0.13 });
    m.caja(a.piel, 0.12, 0.07, 0.1, 0, 0.005, -0.045);
    m.caja(a.piel, 0.032, 0.06, 0.045, 0, 0.095, -0.122, { rx: -0.2 });
    for (const s of [-1, 1]) {
      m.caja(0xf1ece0, 0.036, 0.02, 0.012, s * 0.043, 0.138, -0.11);
      m.caja(0x201814, 0.016, 0.021, 0.014, s * 0.041, 0.1375, -0.112);
      m.caja(a.pelo, 0.05, 0.012, 0.016, s * 0.044, 0.172, -0.108, { rz: s * -0.08 });
      m.caja(a.piel, 0.022, 0.05, 0.035, s * 0.112, 0.105, 0.005);
    }
    m.caja(new THREE.Color(a.piel).multiplyScalar(0.68), 0.055, 0.011, 0.012, 0, 0.045, -0.106);
    PEINADOS[a.peinado](m, a.pelo);
  });

  const brazos = [-1, 1].map((s) => {
    const hombro = articulacion(torso, s * 0.24, 0.38, 0);
    pieza(hombro, (m) => {
      m.geo(new THREE.SphereGeometry(0.072, 8, 6), a.ropa);
      m.tubo(a.ropa, 0.062, 0.052, 0.28, 7, 0, -0.14, 0);
    });
    const codo = articulacion(hombro, 0, -0.28, 0);
    pieza(codo, (m) => {
      m.tubo(a.ropa, 0.053, 0.045, 0.22, 7, 0, -0.11, 0);
      m.tubo(a.piel, 0.034, 0.034, 0.05, 6, 0, -0.235, 0);
      m.caja(a.piel, 0.045, 0.1, 0.075, 0, -0.345, 0);
      m.caja(a.piel, 0.03, 0.05, 0.028, s * -0.02, -0.3, -0.045, { rx: 0.4 });
      if (a.reloj && s < 0) {
        m.tubo(0x3a2a1e, 0.042, 0.042, 0.022, 7, 0, -0.23, 0);
        m.caja(0xe3d9a8, 0.012, 0.034, 0.034, -0.042, -0.247, 0, { capa: 'metal' });
      }
    });
    return { hombro, codo };
  });

  const piernas = [-1, 1].map((s) => {
    const cadera = articulacion(cuerpo, s * 0.095, -0.05, 0);
    pieza(cadera, (m) => m.tubo(a.pantalon, 0.088, 0.066, 0.42, 7, 0, -0.2, 0));
    const rodilla = articulacion(cadera, 0, -0.41, 0);
    pieza(rodilla, (m) => {
      m.tubo(a.pantalon, 0.066, 0.056, 0.36, 7, 0, -0.17, 0);
      m.tubo(a.calzado, 0.06, 0.062, 0.12, 7, 0, -0.35, 0);
      m.caja(a.calzado, 0.1, 0.075, 0.25, 0, -0.455, -0.045);
      m.caja(0x1a1615, 0.106, 0.022, 0.262, 0, -0.46, -0.045);
    });
    return { cadera, rodilla };
  });

  grupo.scale.set(a.cuerpo * (a.alto / 1.77), a.alto / 1.77, a.cuerpo * (a.alto / 1.77));
  return { grupo, cuerpo, torso, cabeza, brazos, piernas };
}

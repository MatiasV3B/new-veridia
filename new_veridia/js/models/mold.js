import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MATERIALES } from './materials.js';

/** Junta piezas simples y las funde en una malla por material. */
export class Molde {
  constructor() {
    this.capas = new Map();
    this.matriz = new THREE.Matrix4();
  }

  /** Dibuja con el origen movido y girado. Se puede anidar. */
  en(x, y, z, yaw, dibujar) {
    const previa = this.matriz.clone();
    this.matriz.multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z));
    dibujar(this);
    this.matriz.copy(previa);
    return this;
  }

  geo(geometria, color, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, capa = 'mate' } = {}) {
    let g = geometria.index ? geometria.toNonIndexed() : geometria;
    g.deleteAttribute('uv');
    const local = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
    g = g.applyMatrix4(local).applyMatrix4(this.matriz);
    const c = new THREE.Color(color);
    const total = g.attributes.position.count;
    const colores = new Float32Array(total * 3);
    for (let i = 0; i < total; i++) colores.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(colores, 3));
    if (!this.capas.has(capa)) this.capas.set(capa, []);
    this.capas.get(capa).push(g);
    return this;
  }

  /** Caja apoyada en `y`. */
  caja(color, ancho, alto, fondo, x = 0, y = 0, z = 0, opciones = {}) {
    return this.geo(new THREE.BoxGeometry(ancho, alto, fondo), color, { x, y: y + alto / 2, z, ...opciones });
  }

  /** Cilindro o cono truncado, centrado en la posición. */
  tubo(color, radioArriba, radioAbajo, alto, lados, x = 0, y = 0, z = 0, opciones = {}) {
    return this.geo(new THREE.CylinderGeometry(radioArriba, radioAbajo, alto, lados), color, { x, y, z, ...opciones });
  }

  /** Silueta lateral [z, y] estirada a lo ancho. Sirve para carrocerías y tejados. */
  perfil(color, puntos, ancho, opciones = {}) {
    const silueta = new THREE.Shape(puntos.map(([z, y]) => new THREE.Vector2(z, y)));
    const g = new THREE.ExtrudeGeometry(silueta, { depth: ancho, bevelEnabled: false });
    g.translate(0, 0, -ancho / 2).rotateY(-Math.PI / 2);
    return this.geo(g, color, opciones);
  }

  construir({ sombra = true } = {}) {
    const grupo = new THREE.Group();
    for (const [capa, piezas] of this.capas) {
      const malla = new THREE.Mesh(mergeGeometries(piezas), MATERIALES[capa]);
      malla.castShadow = sombra && capa !== 'luz' && capa !== 'asfalto';
      malla.receiveShadow = capa !== 'luz';
      grupo.add(malla);
    }
    this.capas.clear();
    return grupo;
  }
}

import * as THREE from 'three';
import { luzDelDia } from '../core/clock.js';
import { ambientarMateriales } from '../models/materials.js';
import { adelante, suavizar } from '../physics/direction.js';

const COLOR = {
  diaArriba: new THREE.Color(0x6f9fb8), diaAbajo: new THREE.Color(0xd8cfb4),
  tardeAbajo: new THREE.Color(0xe08a4f),
  nocheArriba: new THREE.Color(0x0b1220), nocheAbajo: new THREE.Color(0x2a2c3d),
  gris: new THREE.Color(0x7d8586), grisNoche: new THREE.Color(0x1a1f26),
  solDia: new THREE.Color(0xfff0d2), solTarde: new THREE.Color(0xffa45c), luna: new THREE.Color(0x8fa9d8),
};
const GOTAS = 1100;
const CAJA_LLUVIA = { ancho: 34, alto: 16 };
/** Siempre hay las mismas luces: cambiar el número obligaría a recompilar los materiales. */
const LUCES_PUNTO = 4;

/** Cielo, sol, niebla, farolas y lluvia. */
export class Ambiente {
  constructor(escena, puntosDeLuz) {
    this.escena = escena;
    this.puntos = puntosDeLuz;
    this.cubierto = 0;
    this.lloviendo = 0;
    escena.fog = new THREE.Fog(0xffffff, 40, 170);

    this.arriba = { value: new THREE.Color() };
    this.abajo = { value: new THREE.Color() };
    this.cielo = new THREE.Mesh(
      new THREE.SphereGeometry(300, 24, 12),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: { arriba: this.arriba, abajo: this.abajo },
        vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform vec3 arriba; uniform vec3 abajo; varying float h; void main(){ gl_FragColor = vec4(mix(abajo, arriba, smoothstep(0.02, 0.55, h)), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
      }),
    );
    escena.add(this.cielo);

    this.hemisferio = new THREE.HemisphereLight(0xffffff, 0x5a5245, 1);
    this.sol = new THREE.DirectionalLight(0xffffff, 2);
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(2048, 2048);
    this.sol.shadow.bias = -0.0006;
    this.sol.shadow.normalBias = 0.04;
    Object.assign(this.sol.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 190 });
    escena.add(this.hemisferio, this.sol, this.sol.target);

    this.puntuales = Array.from({ length: LUCES_PUNTO }, () => new THREE.PointLight(0xffc27a, 0, 22, 1.6));
    this.faros = new THREE.SpotLight(0xffe2b0, 0, 42, 0.55, 0.6, 1.3);
    escena.add(...this.puntuales, this.faros, this.faros.target);
    this.#crearLluvia();
  }

  #crearLluvia() {
    const posiciones = new Float32Array(GOTAS * 6);
    this.gotas = Array.from({ length: GOTAS }, () => ({
      x: (Math.random() - 0.5) * CAJA_LLUVIA.ancho, y: Math.random() * CAJA_LLUVIA.alto, z: (Math.random() - 0.5) * CAJA_LLUVIA.ancho,
    }));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
    this.lluvia = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xb9cdd2, transparent: true, opacity: 0.4 }));
    this.lluvia.frustumCulled = false;
    this.escena.add(this.lluvia);
  }

  actualizar(dt, { minuto, tiempo, humedad, sala, coche, camara, inmediato = false }) {
    const dentro = Boolean(sala);
    const mezcla = (a, b) => (inmediato ? b : suavizar(a, b, 0.5, dt));
    this.cubierto = mezcla(this.cubierto, tiempo === 'despejado' ? 0 : tiempo === 'nublado' ? 0.7 : 1);
    this.lloviendo = mezcla(this.lloviendo, tiempo === 'lluvia' ? 1 : 0);
    const dia = luzDelDia(minuto);
    const noche = 1 - dia;
    const tarde = 4 * dia * (1 - dia) * (1 - this.cubierto);
    ambientarMateriales(dentro ? 0.75 : noche, humedad);

    const gris = COLOR.grisNoche.clone().lerp(COLOR.gris, dia);
    this.arriba.value.copy(COLOR.nocheArriba).lerp(COLOR.diaArriba, dia).lerp(gris, this.cubierto * 0.85);
    this.abajo.value.copy(COLOR.nocheAbajo).lerp(COLOR.diaAbajo, dia).lerp(COLOR.tardeAbajo, tarde * 0.8).lerp(gris, this.cubierto * 0.8);
    this.escena.fog.color.copy(this.abajo.value);
    this.escena.fog.near = 45 - this.lloviendo * 25;
    this.escena.fog.far = 215 - this.cubierto * 45 - this.lloviendo * 60;
    this.cielo.position.copy(camara);

    // De día el sol cruza de este a oeste; de noche queda una luna fría y fija.
    const arco = ((minuto / 60 - 6) / 14) * Math.PI;
    const alto = Math.max(0.28, Math.sin(arco));
    const direccion = dia > 0.02 ? new THREE.Vector3(Math.cos(arco), alto, 0.45) : new THREE.Vector3(-0.4, 0.9, 0.5);
    this.sol.target.position.set(Math.round(camara.x / 4) * 4, 0, Math.round(camara.z / 4) * 4);
    this.sol.position.copy(this.sol.target.position).addScaledVector(direccion.normalize(), 95);
    this.sol.color.copy(COLOR.luna).lerp(COLOR.solDia, dia).lerp(COLOR.solTarde, tarde * 0.75);
    this.sol.intensity = dentro ? 0 : (0.35 + dia * 2.9) * (1 - this.cubierto * 0.72);
    this.hemisferio.color.copy(this.arriba.value).lerp(new THREE.Color(0xffffff), 0.45);
    this.hemisferio.intensity = dentro ? 1.7 : 0.85 + dia * 1.7 + this.cubierto * dia * 0.5;

    if (dentro) this.#iluminarSala(sala);
    else this.#moverFarolas(Math.min(1, noche + this.cubierto * 0.25), camara);
    this.#moverFaros(dentro || noche < 0.35 ? null : coche);
    this.#moverLluvia(dt, dentro ? 0 : this.lloviendo, camara);
    this.cielo.visible = !dentro;
  }

  /** Pocas luces reales, siempre en los puntos más cercanos a la cámara. */
  #moverFarolas(fuerza, camara) {
    const cerca = fuerza > 0.05
      ? this.puntos.map((p) => ({ p, d: (p.x - camara.x) ** 2 + (p.z - camara.z) ** 2 })).sort((a, b) => a.d - b.d)
      : [];
    this.puntuales.forEach((luz, i) => {
      const punto = cerca[i]?.p;
      luz.intensity = punto ? 40 * fuerza * punto.brillo : 0;
      if (!punto) return;
      luz.position.set(punto.x, punto.y, punto.z);
      luz.color.set(punto.color);
    });
  }

  #iluminarSala({ origen, ancho, fondo, alto, luz: color }) {
    this.puntuales.forEach((luz, i) => {
      luz.position.set(origen.x + (i % 2 ? 1 : -1) * ancho * 0.26, alto - 0.9, origen.z + (i < 2 ? -1 : 1) * fondo * 0.22);
      luz.color.set(color);
      luz.intensity = 34;
    });
  }

  #moverFaros(coche) {
    this.faros.intensity = coche ? 130 : 0;
    if (!coche) return;
    const { x, z, yaw } = coche.fisica;
    const f = adelante(yaw);
    const morro = coche.ficha.largo / 2;
    this.faros.position.set(x + f.x * morro, coche.altura + 0.75, z + f.z * morro);
    this.faros.target.position.set(x + f.x * 14, 0.1, z + f.z * 14);
  }

  #moverLluvia(dt, fuerza, camara) {
    this.lluvia.visible = fuerza > 0.03;
    if (!this.lluvia.visible) return;
    const { ancho, alto } = CAJA_LLUVIA;
    const pos = this.lluvia.geometry.attributes.position;
    const visibles = Math.floor(GOTAS * fuerza);
    const envolver = (v, centro) => centro + ((((v - centro + ancho / 2) % ancho) + ancho) % ancho) - ancho / 2;
    for (let i = 0; i < visibles; i++) {
      const g = this.gotas[i];
      g.y -= 21 * dt;
      if (g.y < 0) g.y += alto;
      const x = envolver(g.x, camara.x);
      const z = envolver(g.z, camara.z);
      pos.array.set([x, g.y, z, x + 0.03, g.y + 0.55, z + 0.02], i * 6);
    }
    this.lluvia.geometry.setDrawRange(0, visibles * 2);
    pos.needsUpdate = true;
  }
}

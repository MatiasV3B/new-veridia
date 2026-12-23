import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * Lee assets/models/manifest.json: { "modelos": { "farola": { "archivo": "farola.glb", "yaw": 0 } } }
 * Un modelo sin entrada, o que no carga, se queda con su versión hecha por código.
 */
export class CargadorModelos {
  constructor(base = 'assets/models/') {
    this.base = base;
    this.entradas = {};
    this.cache = new Map();
    this.gltf = new GLTFLoader();
  }

  async leerManifiesto() {
    try {
      const r = await fetch(`${this.base}manifest.json`);
      if (r.ok) this.entradas = (await r.json()).modelos ?? {};
    } catch (error) {
      console.warn('Sin manifiesto de modelos: se usan los hechos por código.', error);
    }
  }

  tiene(id) {
    return id in this.entradas;
  }

  /** Copia del GLB ajustada a [ancho, alto, fondo], apoyada en y=0. null si no se puede cargar. */
  async crear(id, medidas) {
    const entrada = this.entradas[id];
    if (!entrada) return null;
    if (!this.cache.has(id)) this.cache.set(id, this.gltf.loadAsync(this.base + entrada.archivo));
    try {
      const { scene } = await this.cache.get(id);
      const modelo = scene.clone();
      modelo.rotation.y = entrada.yaw ?? 0;
      const caja = new THREE.Box3().setFromObject(modelo);
      const tam = caja.getSize(new THREE.Vector3());
      const centro = caja.getCenter(new THREE.Vector3());
      const envoltorio = new THREE.Group();
      modelo.position.set(-centro.x, -caja.min.y, -centro.z);
      envoltorio.add(modelo);
      envoltorio.scale.set(medidas[0] / tam.x, medidas[1] / tam.y, medidas[2] / tam.z);
      envoltorio.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
      return envoltorio;
    } catch (error) {
      console.warn(`No se pudo cargar el modelo "${id}": se usa el hecho por código.`, error);
      return null;
    }
  }
}

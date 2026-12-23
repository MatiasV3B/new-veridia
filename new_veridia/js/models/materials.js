import * as THREE from 'three';

/**
 * Materiales compartidos por todos los modelos hechos por código.
 * El color va en los vértices, así un edificio entero se dibuja de una sola vez.
 */
export const MATERIALES = {
  mate: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92 }),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.45, metalness: 0.35 }),
  vidrio: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.18, metalness: 0.55 }),
  /** Ventanas con gente: solo brillan de noche. */
  ventana: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: 0xffb45e, emissiveIntensity: 0 }),
  /** Neones, faros y farolas. */
  luz: new THREE.MeshBasicMaterial({ vertexColors: true }),
  asfalto: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }),
};

/** noche y humedad van de 0 a 1. */
export function ambientarMateriales(noche, humedad) {
  MATERIALES.ventana.emissiveIntensity = noche * 0.95;
  MATERIALES.luz.color.setScalar(0.55 + noche * 0.9);
  MATERIALES.asfalto.color.setScalar(1 - humedad * 0.42);
  MATERIALES.asfalto.roughness = 0.95 - humedad * 0.62;
  MATERIALES.asfalto.metalness = humedad * 0.25;
}

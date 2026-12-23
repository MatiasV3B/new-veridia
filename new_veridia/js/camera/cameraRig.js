import { adelante, derecha, diferenciaAngulo, suavizar } from '../physics/direction.js';

const PITCH = { min: -1.1, max: 1.1 };
const TRANSICION = 0.28;

/** Dirección 3D a la que mira la cámara. Pitch positivo mira hacia arriba. */
export function mirada(yaw, pitch) {
  const f = adelante(yaw);
  const c = Math.cos(pitch);
  return { x: f.x * c, y: Math.sin(pitch), z: f.z * c };
}

/**
 * Sitio de la cámara en tercera persona, sin atravesar paredes.
 * Primero busca hueco hacia el hombro y luego hacia atrás.
 */
export function sitioTercera(mundo, pivote, yaw, pitch, distancia, hombro) {
  const r = derecha(yaw);
  const lado = Math.sign(hombro);
  const libre = mundo.rayo(pivote, { x: r.x * lado, y: 0, z: r.z * lado }, Math.abs(hombro), 0.2);
  const base = { x: pivote.x + r.x * lado * libre, y: pivote.y, z: pivote.z + r.z * lado * libre };
  const m = mirada(yaw, pitch);
  const atras = { x: -m.x, y: -m.y, z: -m.z };
  let d = Math.max(0.15, mundo.rayo(base, atras, distancia, 0.2));
  if (atras.y < 0) d = Math.min(d, Math.max(0.15, (base.y - 0.25) / -atras.y));
  return { x: base.x + atras.x * d, y: base.y + atras.y * d, z: base.z + atras.z * d };
}

export class CamaraDual {
  constructor(camara, settings) {
    this.camara = camara;
    this.camara.rotation.order = 'YXZ';
    this.settings = settings;
    this.yaw = 0;
    this.pitch = -0.12;
    this.primera = false;
    this.hombro = 1;
    this.mezcla = 1;
    this.origen = { x: 0, y: 0, z: 0 };
    this.altura = 1.6;
    this.sinRaton = 0;
    this.golpe = 0;
    this.balanceo = 0;
  }

  alternar() {
    this.primera = !this.primera;
    this.origen = { x: this.camara.position.x, y: this.camara.position.y, z: this.camara.position.z };
    this.mezcla = 0;
  }

  cambiarHombro() {
    this.hombro *= -1;
  }

  sacudir(fuerza) {
    this.golpe = Math.min(1, this.golpe + fuerza);
  }

  /** Salta al sitio nuevo sin transición: al cargar o cruzar una puerta. */
  recolocar(yaw) {
    this.yaw = yaw;
    this.pitch = -0.12;
    this.mezcla = 1;
    this.altura = 1.6;
  }

  girar(raton, teclas, dt) {
    const { sensibilidad, invertirY } = this.settings.valores;
    const dx = raton.x * 0.0022 + teclas.x * 2.1 * dt;
    const dy = raton.y * 0.0019 + teclas.y * 1.4 * dt;
    this.yaw -= dx * sensibilidad;
    this.pitch = Math.min(PITCH.max, Math.max(PITCH.min, this.pitch - dy * sensibilidad * (invertirY ? -1 : 1)));
    this.sinRaton = dx || dy ? 0 : this.sinRaton + dt;
  }

  /** objetivo: { x, y, z, yaw, coche: ficha|null, velocidad, agachado, mirarAtras } */
  actualizar(mundo, objetivo, dt) {
    const { valores } = this.settings;
    const { coche } = objetivo;
    if (coche && this.sinRaton > 1.1 && Math.abs(objetivo.velocidad) > 1.5) {
      this.yaw += diferenciaAngulo(this.yaw, objetivo.yaw) * (1 - Math.exp(-3 * dt));
      this.pitch = suavizar(this.pitch, this.primera ? -0.03 : -0.16, 2, dt);
    }
    const yaw = this.yaw + (objetivo.mirarAtras ? Math.PI : 0);
    this.altura = suavizar(this.altura, objetivo.agachado ? 1.0 : 1.6, 10, dt);
    this.balanceo += Math.abs(objetivo.velocidad) * dt;
    this.golpe = suavizar(this.golpe, 0, 6, dt);

    let destino;
    if (this.primera) {
      destino = coche ? this.#asiento(objetivo, coche) : { x: objetivo.x, y: objetivo.y + this.altura, z: objetivo.z };
      if (!coche) destino.y += Math.sin(this.balanceo * 4.4) * 0.028 * valores.movimientoCamara * Math.min(1, objetivo.velocidad);
      else destino.y += Math.sin(this.balanceo * 1.9) * 0.012 * valores.movimientoCamara;
    } else if (coche) {
      const pivote = { x: objetivo.x, y: objetivo.y + 1.5, z: objetivo.z };
      destino = sitioTercera(mundo, pivote, yaw, this.pitch, valores.distanciaCoche, 0.001);
    } else {
      const pivote = { x: objetivo.x, y: objetivo.y + this.altura, z: objetivo.z };
      destino = sitioTercera(mundo, pivote, yaw, this.pitch, valores.distanciaPie, 0.55 * this.hombro);
    }

    this.mezcla = Math.min(1, this.mezcla + dt / TRANSICION);
    const t = this.mezcla * this.mezcla * (3 - 2 * this.mezcla);
    const s = this.golpe * valores.movimientoCamara * 0.16;
    this.camara.position.set(
      this.origen.x + (destino.x - this.origen.x) * t + (Math.random() - 0.5) * s,
      this.origen.y + (destino.y - this.origen.y) * t + (Math.random() - 0.5) * s,
      this.origen.z + (destino.z - this.origen.z) * t,
    );
    this.camara.rotation.set(this.pitch, yaw, 0);
    if (this.camara.fov !== valores.fov) {
      this.camara.fov = valores.fov;
      this.camara.updateProjectionMatrix();
    }
  }

  #asiento(objetivo, coche) {
    const f = adelante(objetivo.yaw);
    const r = derecha(objetivo.yaw);
    const { x, y, z } = coche.asiento;
    return { x: objetivo.x + r.x * x - f.x * z, y: objetivo.y + y, z: objetivo.z + r.z * x - f.z * z };
  }
}

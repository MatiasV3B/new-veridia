import { TIPOS_VEHICULO } from '../data/vehicles.js';
import { crearModeloVehiculo } from '../models/vehicles.js';
import { circulos, crearConduccion, pasoCompleto, velocidadFrontal } from '../physics/driving.js';

export class Vehiculo {
  constructor(escena, { id, tipo }) {
    this.id = id;
    this.tipo = tipo;
    this.ficha = TIPOS_VEHICULO[tipo];
    this.fisica = crearConduccion({ x: 0, z: 0, yaw: 0 });
    this.piezas = crearModeloVehiculo(this.ficha);
    this.modelo = this.piezas.grupo;
    this.altura = 0;
    this.inclinacion = 0;
    escena.add(this.modelo);
  }

  /** Cambia la carrocería hecha por código por un GLB, si existe. Las ruedas van incluidas en él. */
  async usarGlb(cargador) {
    const glb = await cargador.crear(this.ficha.modelo, [this.ficha.ancho, this.ficha.alto, this.ficha.largo]);
    if (!glb) return;
    this.piezas.carroceria.visible = false;
    for (const r of this.piezas.ruedas) r.direccion.visible = false;
    this.modelo.add(glb);
  }

  cargar({ x, z, yaw, vida, combustible }) {
    this.fisica = crearConduccion({ x, z, yaw, vida, combustible });
  }

  guardar() {
    const { x, z, yaw, vida, combustible } = this.fisica;
    return { id: this.id, x, z, yaw, vida, combustible };
  }

  get velocidad() {
    return velocidadFrontal(this.fisica);
  }

  circulos() {
    return circulos(this.fisica, this.ficha);
  }

  paso(mundo, controles, agarre, otros, dt) {
    return pasoCompleto(mundo, this.fisica, controles, this.ficha, agarre, otros, dt);
  }

  detener() {
    this.fisica.vx = 0;
    this.fisica.vz = 0;
  }

  dibujar(mundo, dt) {
    const { x, z, yaw, giro } = this.fisica;
    const suelo = mundo.suelo(x, z, 0.8, 0.4);
    this.altura += (suelo - this.altura) * Math.min(1, dt * 10);
    this.modelo.position.set(x, this.altura, z);
    this.modelo.rotation.y = yaw;

    const v = this.velocidad;
    this.inclinacion += (giro * Math.min(1, Math.abs(v) / 15) * 0.045 - this.inclinacion) * Math.min(1, dt * 6);
    this.piezas.carroceria.rotation.z = this.inclinacion;
    for (const r of this.piezas.ruedas) {
      r.giro.rotation.x -= (v / this.piezas.radioRueda) * dt;
      if (r.delantera) r.direccion.rotation.y = -giro * 0.45;
    }
    this.piezas.volante.rotation.z = -giro * 1.7;
  }
}

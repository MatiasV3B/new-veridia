import { suavizar } from '../physics/direction.js';

/** Mueve las articulaciones de una persona hecha por código según su velocidad y postura. */
export class Animador {
  constructor(persona) {
    this.persona = persona;
    this.fase = Math.random() * 6;
    this.marcha = 0;
    this.agachado = 0;
    this.aire = 0;
    this.tiempo = Math.random() * 10;
  }

  actualizar(dt, { velocidad = 0, agachado = false, enSuelo = true, trabajando = false }) {
    const { cuerpo, torso, cabeza, brazos, piernas } = this.persona;
    this.tiempo += dt;
    this.marcha = suavizar(this.marcha, Math.min(1.25, velocidad / 4.2), 10, dt);
    this.agachado = suavizar(this.agachado, agachado ? 1 : 0, 12, dt);
    this.aire = suavizar(this.aire, enSuelo ? 0 : 1, 14, dt);
    // El paso avanza con la distancia recorrida: los pies no patinan.
    this.fase += velocidad * dt * (velocidad > 4 ? 2.6 : 4.4);

    const m = this.marcha;
    const correr = Math.max(0, m - 0.65);
    const amplitud = Math.min(0.95, m * 0.95);
    const respira = Math.sin(this.tiempo * 1.7) * 0.012;
    const k = this.agachado;

    piernas.forEach(({ cadera, rodilla }, i) => {
      const f = this.fase + i * Math.PI;
      const paso = Math.sin(f) * amplitud;
      const flexion = Math.max(0, Math.cos(f)) * amplitud * 1.25;
      cadera.rotation.x = paso + k * 1.05 + this.aire * (i ? 0.7 : 0.2);
      rodilla.rotation.x = -flexion - k * 1.75 - this.aire * 0.9;
    });
    brazos.forEach(({ hombro, codo }, i) => {
      const f = this.fase + (i + 1) * Math.PI;
      hombro.rotation.x = Math.sin(f) * amplitud * 0.8 + k * 0.3;
      hombro.rotation.z = (i ? 1 : -1) * (0.09 + this.aire * 0.5);
      codo.rotation.x = 0.16 + m * 0.35 + correr * 1.6 + k * 0.5;
      if (trabajando) {
        hombro.rotation.x = 0.75 + Math.sin(this.tiempo * 3.2 + i * 1.9) * 0.16;
        codo.rotation.x = 0.85 + Math.sin(this.tiempo * 3.2 + i) * 0.14;
      }
    });
    cuerpo.position.y = 0.92 - k * 0.3 + Math.abs(Math.sin(this.fase)) * m * 0.035 - m * 0.015;
    torso.rotation.x = -0.02 - correr * 0.32 - k * 0.42 + respira;
    torso.rotation.y = Math.sin(this.fase) * amplitud * 0.1;
    cabeza.rotation.x = correr * 0.25 + k * 0.36 + (trabajando ? -0.3 : 0);
  }
}

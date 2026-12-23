import { ASPECTO_CJ } from '../data/npcs.js';
import { crearPersona } from '../models/people.js';
import { diferenciaAngulo, yawHacia } from '../physics/direction.js';
import { CUERPO, VELOCIDAD, direccionDeseada, moverCuerpo, saltar } from '../physics/movement.js';
import { Animador } from './animator.js';

export class Jugador {
  constructor(escena) {
    this.persona = crearPersona(ASPECTO_CJ);
    this.modelo = this.persona.grupo;
    this.animador = new Animador(this.persona);
    escena.add(this.modelo);
    this.cuerpo = { x: 0, y: 0, z: 0, vy: 0, enSuelo: true };
    this.agachado = false;
    this.rapidez = 0;
  }

  colocar({ x, y = 0, z, yaw }) {
    Object.assign(this.cuerpo, { x, y, z, vy: 0, enSuelo: true });
    this.agachado = false;
    this.rapidez = 0;
    if (yaw !== undefined) this.modelo.rotation.y = yaw;
    this.dibujar();
  }

  paso(mundo, input, yawCamara, dt) {
    const c = this.cuerpo;
    const quiereAgacharse = input.mantiene('agacharse');
    // No se levanta si tiene algo encima.
    this.agachado = quiereAgacharse || (this.agachado && mundo.choque(c.x, c.y, c.z, CUERPO.radio, CUERPO.alto) !== null);
    const d = direccionDeseada(yawCamara, input.eje('atras', 'adelante'), input.eje('izquierda', 'derecha'));
    const v = this.agachado ? VELOCIDAD.agachado : input.mantiene('correr') ? VELOCIDAD.correr : VELOCIDAD.andar;
    const antes = { x: c.x, z: c.z };
    moverCuerpo(mundo, c, d.x * v, d.z * v, dt, this.agachado ? CUERPO.altoAgachado : CUERPO.alto);
    this.rapidez = Math.hypot(c.x - antes.x, c.z - antes.z) / dt;
    if (d.x || d.z) {
      const giro = diferenciaAngulo(this.modelo.rotation.y, yawHacia(d.x, d.z));
      this.modelo.rotation.y += giro * (1 - Math.exp(-12 * dt));
    }
  }

  saltar() {
    if (!this.agachado) saltar(this.cuerpo);
  }

  dibujar(dt = 0) {
    const { x, y, z, enSuelo } = this.cuerpo;
    this.modelo.position.set(x, y, z);
    if (dt) this.animador.actualizar(dt, { velocidad: this.rapidez, agachado: this.agachado, enSuelo });
  }
}

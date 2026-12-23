import { INTERIORES } from '../data/interiors.js';
import { PUERTAS, ALTO_ACERA } from '../data/sanMarcos.js';
import { tramoActual } from '../data/npcs.js';
import { crearPersona } from '../models/people.js';
import { diferenciaAngulo, yawHacia } from '../physics/direction.js';
import { Animador } from './animator.js';

const PASO = 1.35;
const HUIDA = 4.2;

/** Base común: una persona que sigue una lista de puntos por la calle. */
class Peaton {
  constructor(escena, aspecto) {
    this.persona = crearPersona(aspecto);
    this.modelo = this.persona.grupo;
    this.animador = new Animador(this.persona);
    escena.add(this.modelo);
    this.x = 0;
    this.y = ALTO_ACERA;
    this.z = 0;
    this.yaw = 0;
    this.camino = [];
    this.rapidez = 0;
    this.lugar = 'calle';
  }

  seguirCamino(dt) {
    const destino = this.camino[0];
    if (!destino) return true;
    const dx = destino.x - this.x;
    const dz = destino.z - this.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.12) {
      this.camino.shift();
      return this.camino.length === 0;
    }
    const avance = Math.min(d, PASO * dt);
    this.x += (dx / d) * avance;
    this.z += (dz / d) * avance;
    this.rapidez = PASO;
    this.girar(yawHacia(dx, dz), dt);
    return false;
  }

  girar(objetivo, dt) {
    this.yaw += diferenciaAngulo(this.yaw, objetivo) * (1 - Math.exp(-7 * dt));
  }

  /** Se aparta de un coche en marcha. Devuelve true mientras huye. */
  esquivar(mundo, coche, dt) {
    if (!coche || this.lugar !== 'calle' || Math.abs(coche.velocidad) < 2) return false;
    const { x, z, vx, vz } = coche.fisica;
    const dx = this.x - x;
    const dz = this.z - z;
    const v = Math.hypot(vx, vz);
    const delante = (dx * vx + dz * vz) / v;
    const lado = (dx * vz - dz * vx) / v;
    if (delante < -2 || delante > 4 + v * 0.8 || Math.abs(lado) > 2.2) return false;
    const s = lado >= 0 ? 1 : -1;
    const nx = this.x + ((s * vz) / v) * HUIDA * dt;
    const nz = this.z - ((s * vx) / v) * HUIDA * dt;
    if (!mundo.choque(nx, 0.2, nz, 0.3, 1.6)) {
      this.girar(yawHacia(nx - this.x, nz - this.z), dt * 2);
      this.x = nx;
      this.z = nz;
      this.rapidez = HUIDA;
    }
    this.camino = [];
    return true;
  }

  dibujar(mundo, dt, trabajando = false) {
    if (this.lugar === 'calle') this.y = mundo.suelo(this.x, this.z, 0.2, 0.5);
    this.modelo.position.set(this.x, this.y, this.z);
    this.modelo.rotation.y = this.yaw;
    this.animador.actualizar(dt, { velocidad: this.rapidez, trabajando });
  }
}

/** Vecino con rutina: va andando de un sitio a otro cuando toca. */
export class Vecino extends Peaton {
  constructor(escena, datos) {
    super(escena, datos.aspecto);
    this.datos = datos;
    this.id = datos.id;
    this.nombre = datos.nombre;
    this.tramo = null;
    this.frase = 0;
    this.mirando = 0;
  }

  /** Lo coloca directamente donde debe estar a esa hora (al empezar o cargar). */
  situar(minuto) {
    this.tramo = tramoActual(this.datos.rutina, minuto);
    this.camino = [];
    this.#llegar();
  }

  #llegar() {
    const t = this.tramo;
    this.lugar = t.lugar;
    if (t.lugar === 'casa') return;
    const interior = INTERIORES[t.lugar];
    this.x = (interior?.origen.x ?? 0) + t.x;
    this.z = (interior?.origen.z ?? 0) + t.z;
    this.y = interior ? 0 : ALTO_ACERA;
    this.yaw = t.yaw;
  }

  siguienteFrase() {
    const texto = this.datos.frases[this.frase % this.datos.frases.length];
    this.frase += 1;
    this.mirando = 4;
    return texto;
  }

  actualizar({ dt, minuto, mundo, navegacion, coche, jugador, interiorVisible }) {
    this.rapidez = 0;
    const tramo = tramoActual(this.datos.rutina, minuto);
    if (tramo !== this.tramo) this.#salirHacia(tramo, navegacion);
    this.mirando = Math.max(0, this.mirando - dt);

    if (!this.esquivar(mundo, coche, dt)) {
      if (this.camino.length) {
        if (this.seguirCamino(dt)) this.#llegar();
      } else if (this.lugar === 'calle' && Math.hypot(this.x - this.tramo.x, this.z - this.tramo.z) > 0.3 && this.tramo.lugar === 'calle') {
        this.camino = navegacion.ruta(this, this.tramo) ?? [];
        if (!this.camino.length) this.#llegar();
      } else if (this.lugar === 'calle' && this.tramo.lugar !== 'calle') {
        this.#salirHacia(this.tramo, navegacion);
      } else if (this.lugar !== 'casa') {
        this.girar(this.mirando > 0 ? yawHacia(jugador.x - this.x, jugador.z - this.z) : this.tramo.yaw, dt);
      }
    }
    this.modelo.visible = this.lugar === 'calle' ? !interiorVisible : this.lugar === interiorVisible;
    if (this.modelo.visible) this.dibujar(mundo, dt, this.lugar !== 'calle' && this.mirando === 0);
  }

  /** Sale por la puerta de donde esté y camina hasta la puerta o el punto que toque. */
  #salirHacia(tramo, navegacion) {
    this.tramo = tramo;
    if (this.lugar === tramo.lugar && tramo.lugar !== 'calle') {
      this.#llegar();
      return;
    }
    const puerta = PUERTAS.find((p) => p.interior === this.lugar);
    if (puerta) Object.assign(this, { x: puerta.salida.x, z: puerta.salida.z, y: ALTO_ACERA });
    if (this.lugar === 'casa') Object.assign(this, { x: 34, z: -7.5, y: ALTO_ACERA });
    this.lugar = 'calle';
    const entrada = PUERTAS.find((p) => p.interior === tramo.lugar)?.salida;
    const destino = tramo.lugar === 'calle' ? tramo : entrada ?? { x: 34, z: -7.5 };
    this.camino = navegacion.ruta(this, destino) ?? [];
    if (!this.camino.length) this.#llegar();
  }
}

/** Civil que pasea en bucle. */
export class Civil extends Peaton {
  constructor(escena, aspecto, paseo) {
    super(escena, aspecto);
    this.paseo = paseo;
    this.siguiente = 1;
    this.pausa = 0;
    this.x = paseo[0].x;
    this.z = paseo[0].z;
  }

  actualizar({ dt, mundo, navegacion, coche, interiorVisible }) {
    this.rapidez = 0;
    this.modelo.visible = !interiorVisible;
    if (!this.esquivar(mundo, coche, dt)) {
      this.pausa -= dt;
      if (!this.camino.length && this.pausa <= 0) {
        this.camino = navegacion.ruta(this, this.paseo[this.siguiente]) ?? [];
        if (!this.camino.length) this.pausa = 2;
      }
      if (this.camino.length && this.seguirCamino(dt)) {
        this.siguiente = (this.siguiente + 1) % this.paseo.length;
        this.pausa = 3;
      }
    }
    if (this.modelo.visible) this.dibujar(mundo, dt);
  }
}

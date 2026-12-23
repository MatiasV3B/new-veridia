/** Traduce teclas y ratón a acciones. El resto del juego nunca mira teclas sueltas. */
export class Input {
  constructor(settings, ventana = window, documento = document) {
    this.settings = settings;
    this.abajo = new Set();
    this.pulsadas = new Set();
    this.ratonX = 0;
    this.ratonY = 0;
    /** Mientras el juego no está activo, las teclas son de los menús. */
    this.activo = false;

    ventana.addEventListener('keydown', (e) => {
      if (!this.activo || e.ctrlKey || e.metaKey || e.altKey) return;
      if (Object.values(this.settings.teclas).includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pulsadas.add(e.code);
      this.abajo.add(e.code);
    });
    ventana.addEventListener('keyup', (e) => this.abajo.delete(e.code));
    ventana.addEventListener('blur', () => this.limpiar());
    documento.addEventListener('mousemove', (e) => {
      if (!this.activo || !documento.pointerLockElement) return;
      this.ratonX += e.movementX;
      this.ratonY += e.movementY;
    });
  }

  activar(valor) {
    this.activo = valor;
    this.limpiar();
  }

  limpiar() {
    this.abajo.clear();
    this.pulsadas.clear();
    this.ratonX = 0;
    this.ratonY = 0;
  }

  mantiene(accion) {
    return this.abajo.has(this.settings.teclas[accion]);
  }

  /** Verdadero una sola vez por pulsación, y solo dentro del fotograma actual. */
  pulsa(accion) {
    return this.pulsadas.has(this.settings.teclas[accion]);
  }

  eje(negativa, positiva) {
    return (this.mantiene(positiva) ? 1 : 0) - (this.mantiene(negativa) ? 1 : 0);
  }

  leerRaton() {
    const giro = { x: this.ratonX, y: this.ratonY };
    this.ratonX = 0;
    this.ratonY = 0;
    return giro;
  }

  finDeFotograma() {
    this.pulsadas.clear();
  }
}

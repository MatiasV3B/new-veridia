export const CLAVE_AJUSTES = 'newVeridia.laDeuda.ajustes';

/** min y max solo aplican a los ajustes numéricos. */
export const DEFINICION = {
  sensibilidad: { inicial: 1, min: 0.2, max: 3, paso: 0.1, nombre: 'Sensibilidad de cámara' },
  fov: { inicial: 68, min: 50, max: 100, paso: 1, nombre: 'Campo de visión' },
  distanciaPie: { inicial: 4.2, min: 2.5, max: 7, paso: 0.1, nombre: 'Distancia de cámara a pie' },
  distanciaCoche: { inicial: 7.5, min: 5, max: 12, paso: 0.5, nombre: 'Distancia de cámara en coche' },
  movimientoCamara: { inicial: 0.5, min: 0, max: 1, paso: 0.1, nombre: 'Balanceo y sacudida' },
  invertirY: { inicial: false, nombre: 'Invertir eje vertical' },
  subtitulos: { inicial: true, nombre: 'Subtítulos' },
  textoGrande: { inicial: false, nombre: 'Texto grande' },
  sombras: { inicial: true, nombre: 'Sombras' },
};

export const TECLAS_INICIALES = {
  adelante: 'KeyW', atras: 'KeyS', izquierda: 'KeyA', derecha: 'KeyD',
  correr: 'ShiftLeft', agacharse: 'KeyC', saltar: 'Space',
  interactuar: 'KeyE', vehiculo: 'KeyF', camara: 'KeyV', hombro: 'KeyX', mirarAtras: 'KeyB',
  camIzquierda: 'ArrowLeft', camDerecha: 'ArrowRight', camArriba: 'ArrowUp', camAbajo: 'ArrowDown',
  pausa: 'KeyP',
};

export class Settings {
  constructor(almacen) {
    this.almacen = almacen;
    this.oyentes = new Set();
    this.valores = Object.fromEntries(Object.entries(DEFINICION).map(([k, d]) => [k, d.inicial]));
    this.teclas = { ...TECLAS_INICIALES };
    this.#leer();
  }

  #leer() {
    try {
      const datos = JSON.parse(this.almacen.getItem(CLAVE_AJUSTES));
      for (const [k, v] of Object.entries(datos?.valores ?? {})) this.#asignar(k, v);
      const teclas = datos?.teclas ?? {};
      const validas = Object.keys(TECLAS_INICIALES).every((a) => typeof teclas[a] === 'string');
      const sinRepetir = new Set(Object.values(teclas)).size === Object.keys(teclas).length;
      if (validas && sinRepetir) for (const a of Object.keys(TECLAS_INICIALES)) this.teclas[a] = teclas[a];
    } catch {
      // Ajustes ilegibles: se usan los iniciales.
    }
  }

  #asignar(clave, valor) {
    const def = DEFINICION[clave];
    if (!def || typeof valor !== typeof def.inicial) return false;
    if (typeof valor === 'number') {
      if (!Number.isFinite(valor)) return false;
      valor = Math.min(def.max, Math.max(def.min, valor));
    }
    this.valores[clave] = valor;
    return true;
  }

  #guardar() {
    try {
      this.almacen.setItem(CLAVE_AJUSTES, JSON.stringify({ valores: this.valores, teclas: this.teclas }));
    } catch {
      // Sin almacenamiento, los ajustes duran lo que dure la página.
    }
    for (const f of this.oyentes) f(this.valores);
  }

  alCambiar(funcion) {
    this.oyentes.add(funcion);
  }

  cambiar(clave, valor) {
    if (this.#asignar(clave, valor)) this.#guardar();
  }

  /** Si la tecla ya se usa, las dos acciones se intercambian: ninguna queda sin tecla. */
  cambiarTecla(accion, codigo) {
    if (!(accion in this.teclas)) return;
    const otra = Object.keys(this.teclas).find((a) => a !== accion && this.teclas[a] === codigo);
    if (otra) this.teclas[otra] = this.teclas[accion];
    this.teclas[accion] = codigo;
    this.#guardar();
  }

  restaurarTeclas() {
    this.teclas = { ...TECLAS_INICIALES };
    this.#guardar();
  }
}

/** Avisos entre sistemas sin que se conozcan entre sí. */
export class EventBus {
  constructor() {
    this.oyentes = new Map();
  }

  /** Devuelve una función para dejar de escuchar. */
  on(nombre, funcion) {
    if (!this.oyentes.has(nombre)) this.oyentes.set(nombre, new Set());
    this.oyentes.get(nombre).add(funcion);
    return () => this.oyentes.get(nombre).delete(funcion);
  }

  emit(nombre, datos) {
    for (const funcion of [...(this.oyentes.get(nombre) ?? [])]) funcion(datos);
  }
}

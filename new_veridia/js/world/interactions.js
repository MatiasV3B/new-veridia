import { INTERIORES } from '../data/interiors.js';
import { PUERTAS, SERVICIO } from '../data/sanMarcos.js';

const cerca = (a, x, z, radio) => Math.hypot(a.x - x, a.z - z) < radio;

/** Lo que CJ puede hacer ahora mismo, por orden de importancia: [{ accion, texto, hacer }]. */
export function buscarInteraccion(juego) {
  const { partida, coche } = juego;
  const c = juego.jugador.cuerpo;
  const opciones = [];

  if (coche) {
    const { x, z, vida, combustible } = coche.fisica;
    const parado = Math.abs(coche.velocidad) < 2;
    if (parado && cerca(SERVICIO, x, z, SERVICIO.radio) && (vida < 99 || combustible < 95)) {
      opciones.push({ accion: 'interactuar', texto: 'Reparar y repostar', hacer: () => juego.reparar() });
    }
    // El aviso de bajar solo sale parado, para no tapar la conducción.
    opciones.push({ accion: 'vehiculo', texto: parado ? 'Bajar' : '', hacer: () => juego.bajar() });
    return opciones;
  }

  const vecino = juego.vecinos.find((v) => v.modelo.visible && cerca(c, v.x, v.z, 1.9));
  if (vecino) opciones.push({ accion: 'interactuar', texto: `Hablar con ${vecino.nombre}`, hacer: () => juego.hablar(vecino) });

  if (partida.interior) {
    const { origen, salida, guardado } = INTERIORES[partida.interior];
    if (cerca(c, origen.x + salida.x, origen.z + salida.z, 2.4)) {
      const puerta = PUERTAS.find((p) => p.interior === partida.interior);
      opciones.unshift({ accion: 'interactuar', texto: 'Salir a la calle', hacer: () => juego.salirDeInterior(puerta) });
    }
    if (guardado && cerca(c, origen.x + guardado.x, origen.z + guardado.z, 1.5)) {
      opciones.push({ accion: 'interactuar', texto: 'Guardar partida', hacer: () => juego.guardar() });
    }
    return opciones;
  }

  const puerta = PUERTAS.find((p) => cerca(c, p.x, p.z, 2));
  if (puerta) opciones.unshift({ accion: 'interactuar', texto: `Entrar en ${puerta.nombre}`, hacer: () => juego.entrar(puerta.interior) });
  const cercano = juego.vehiculos
    .map((v) => ({ v, d: Math.min(...v.circulos().map((o) => Math.hypot(o.x - c.x, o.z - c.z) - o.radio)) }))
    .filter(({ d }) => d < 1.7)
    .sort((a, b) => a.d - b.d)[0];
  if (cercano) opciones.push({ accion: 'vehiculo', texto: `Subir: ${cercano.v.ficha.nombre}`, hacer: () => juego.subir(cercano.v) });
  return opciones;
}

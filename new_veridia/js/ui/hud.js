import { textoHora } from '../core/clock.js';
import { NOMBRES } from '../world/weather.js';
import { Minimapa } from './minimap.js';
import { nombreTecla } from './keys.js';

const $ = (id) => document.getElementById(id);

export class Hud {
  constructor(settings) {
    this.settings = settings;
    this.raiz = $('hud');
    this.minimapa = new Minimapa($('minimapa'));
    this.textos = new Map();
    this.finSubtitulo = 0;
    this.finAviso = 0;
  }

  mostrar(visible) {
    this.raiz.hidden = !visible;
  }

  /** Solo toca la página si el texto cambia. */
  #poner(id, texto) {
    if (this.textos.get(id) === texto) return;
    this.textos.set(id, texto);
    $(id).textContent = texto;
  }

  aviso(texto) {
    this.#poner('aviso', texto);
    $('aviso').hidden = false;
    this.finAviso = performance.now() + 3200;
  }

  subtitulo(quien, texto) {
    if (!this.settings.valores.subtitulos) return;
    this.#poner('subtitulo-quien', quien);
    this.#poner('subtitulo-texto', texto);
    $('subtitulo').hidden = false;
    this.finSubtitulo = performance.now() + 2200 + texto.length * 55;
  }

  indicacion(accion, texto) {
    $('indicacion').hidden = !texto;
    if (!texto) return;
    this.#poner('indicacion-tecla', nombreTecla(this.settings.teclas[accion]));
    this.#poner('indicacion-texto', texto);
  }

  actualizar({ reloj, clima, lugar, jugador, vehiculo, vehiculos, vecinos }) {
    this.#poner('hora', textoHora(reloj.minuto));
    this.#poner('dia', `Día ${reloj.dia}`);
    this.#poner('lugar', lugar);
    const cambio = clima.despues !== clima.ahora ? ` · ${NOMBRES[clima.despues].toLowerCase()} en ${clima.faltan} min` : '';
    this.#poner('tiempo', NOMBRES[clima.ahora] + cambio);
    this.#poner('calzada', clima.humedad > 0.1 ? `Calzada mojada: ${Math.round((1 - clima.agarre) * 100)} % menos agarre` : '');

    $('vehiculo').hidden = !vehiculo;
    if (vehiculo) {
      this.#poner('velocidad', String(Math.round(Math.abs(vehiculo.velocidad) * 3.6)));
      this.#poner('vehiculo-nombre', vehiculo.ficha.nombre);
      this.#barra('combustible', vehiculo.fisica.combustible);
      this.#barra('estado', vehiculo.fisica.vida);
    }
    $('mapa').hidden = jugador.interior !== null;
    if (jugador.interior === null) this.minimapa.dibujar(jugador, vehiculos, vecinos);

    const ahora = performance.now();
    if (ahora > this.finSubtitulo) $('subtitulo').hidden = true;
    if (ahora > this.finAviso) $('aviso').hidden = true;
  }

  #barra(id, valor) {
    const redondo = Math.ceil(valor);
    if (this.textos.get(id) === redondo) return;
    this.textos.set(id, redondo);
    $(id).value = redondo;
    $(`${id}-texto`).textContent = `${redondo} %`;
    $(id).classList.toggle('bajo', redondo < 25);
  }
}

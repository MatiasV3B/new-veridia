import { ANCHO_CALLE, CALLES, CANCHA, EDIFICIOS, LIMITE, MANZANAS, PUERTAS } from '../data/sanMarcos.js';
import { adelante } from '../physics/direction.js';

const ESCALA = 2.1;

/** Mapa local centrado en CJ, con el norte arriba. Sale del mismo plano que el mundo. */
export class Minimapa {
  constructor(lienzo) {
    this.lienzo = lienzo;
    this.ctx = lienzo.getContext('2d');
    this.fondo = this.#dibujarFondo();
  }

  #dibujarFondo() {
    const f = document.createElement('canvas');
    f.width = LIMITE.x * 2 * ESCALA;
    f.height = LIMITE.z * 2 * ESCALA;
    const c = f.getContext('2d');
    c.scale(ESCALA, ESCALA);
    c.translate(LIMITE.x, LIMITE.z);
    c.fillStyle = '#4a5250';
    c.fillRect(-LIMITE.x, -LIMITE.z, LIMITE.x * 2, LIMITE.z * 2);
    c.fillStyle = '#65706b';
    for (const x of CALLES.verticales) c.fillRect(x - ANCHO_CALLE / 2, -LIMITE.z, ANCHO_CALLE, LIMITE.z * 2);
    for (const z of CALLES.horizontales) c.fillRect(-LIMITE.x, z - ANCHO_CALLE / 2, LIMITE.x * 2, ANCHO_CALLE);
    c.fillStyle = '#2b3431';
    for (const b of MANZANAS) c.fillRect(b.minX, b.minZ, b.maxX - b.minX, b.maxZ - b.minZ);
    c.fillStyle = '#3f6a56';
    c.fillRect(CANCHA.x - CANCHA.ancho / 2, CANCHA.z - CANCHA.fondo / 2, CANCHA.ancho, CANCHA.fondo);
    for (const e of EDIFICIOS) {
      c.fillStyle = e.rotulo ? '#c98f3c' : '#16201d';
      c.fillRect(e.x - e.ancho / 2, e.z - e.fondo / 2, e.ancho, e.fondo);
    }
    return f;
  }

  dibujar({ x, z, yaw }, vehiculos, vecinos) {
    const { ctx: c } = this;
    const w = this.lienzo.width;
    const px = (v) => w / 2 + (v - x) * ESCALA;
    const pz = (v) => w / 2 + (v - z) * ESCALA;
    c.fillStyle = '#111816';
    c.fillRect(0, 0, w, w);
    c.drawImage(this.fondo, px(-LIMITE.x), pz(-LIMITE.z));
    c.fillStyle = '#63f0b0';
    for (const p of PUERTAS) c.fillRect(px(p.x) - 3, pz(p.z) - 3, 6, 6);
    c.fillStyle = '#e9e2cb';
    for (const v of vehiculos) c.fillRect(px(v.fisica.x) - 3, pz(v.fisica.z) - 3, 6, 6);
    c.fillStyle = '#ff7a59';
    for (const v of vecinos) {
      if (v.lugar !== 'calle') continue;
      c.beginPath();
      c.arc(px(v.x), pz(v.z), 3, 0, Math.PI * 2);
      c.fill();
    }
    const f = adelante(yaw);
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(w / 2 + f.x * 9, w / 2 + f.z * 9);
    c.lineTo(w / 2 - f.x * 5 - f.z * 5, w / 2 - f.z * 5 + f.x * 5);
    c.lineTo(w / 2 - f.x * 5 + f.z * 5, w / 2 - f.z * 5 - f.x * 5);
    c.fill();
  }
}

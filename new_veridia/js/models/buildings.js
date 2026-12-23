import { columnasMercado } from '../world/worldCollisions.js';

/**
 * Edificios por código. Se dibujan centrados, apoyados en y=0 y con la fachada hacia -Z.
 * `e` trae ancho, alto, fondo y color.
 */
const HORMIGON = 0x9a968a;
const OSCURO = 0x2b3132;
const VIDRIO = 0x33474d;

/** Variación fija a partir de un número: siempre sale el mismo barrio. */
const azar = (n) => {
  const s = Math.sin(n * 91.7) * 9301.13;
  return s - Math.floor(s);
};

function ventana(m, x, y, z, ancho, alto, semilla, giro = 0) {
  m.en(x, y, z, giro, () => {
    m.caja(0xcfc4a8, ancho + 0.24, 0.1, 0.22, 0, -0.1, -0.06);
    const encendida = azar(semilla) > 0.62;
    m.caja(encendida ? 0x6d6a55 : VIDRIO, ancho, alto, 0.08, 0, 0, -0.02, { capa: encendida ? 'ventana' : 'vidrio' });
    m.caja(OSCURO, 0.06, alto, 0.12, 0, 0, -0.03);
  });
}

function pretil(m, e, color) {
  const { ancho, alto, fondo } = e;
  for (const s of [-1, 1]) {
    m.caja(color, ancho + 0.3, 0.7, 0.3, 0, alto - 0.35, s * (fondo / 2));
    m.caja(color, 0.3, 0.7, fondo, s * (ancho / 2), alto - 0.35, 0);
  }
}

function deposito(m, x, y, z) {
  for (const [a, b] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) m.caja(0x4b4238, 0.12, 1.2, 0.12, x + a, y, z + b);
  m.tubo(0x7a5a3e, 0.95, 0.95, 1.5, 9, x, y + 1.95, z);
  m.tubo(0x4b4238, 0.05, 1.05, 0.5, 9, x, y + 2.95, z);
}

function bloque(m, e) {
  const { ancho, alto, fondo, color } = e;
  const planta = 3.1;
  m.caja(color, ancho, alto, fondo);
  m.caja(HORMIGON, ancho + 0.16, planta, fondo + 0.16);
  m.caja(0x7d796e, ancho + 0.36, 0.22, fondo + 0.36, 0, planta, 0);
  pretil(m, e, 0x7d796e);

  const columnas = Math.floor((ancho - 1.5) / 3);
  const lados = Math.floor((fondo - 1.5) / 3.4);
  const pisos = Math.floor((alto - planta - 0.8) / 2.75);
  for (let p = 0; p < pisos; p++) {
    const y = planta + 0.95 + p * 2.75;
    for (let i = 0; i < columnas; i++) {
      const x = (i - (columnas - 1) / 2) * 3;
      ventana(m, x, y, -fondo / 2, 1.35, 1.4, e.x + i * 7 + p * 31);
      ventana(m, x, y, fondo / 2, 1.35, 1.4, e.z + i * 11 + p * 17, Math.PI);
      if (azar(e.x + i * 3 + p) > 0.72) {
        m.caja(0x8b877b, 2.1, 0.12, 0.9, x, y - 0.35, -fondo / 2 - 0.45);
        m.caja(0x3a4a4a, 2.1, 0.7, 0.06, x, y - 0.23, -fondo / 2 - 0.88, { capa: 'metal' });
      } else if (azar(e.z + i + p * 5) > 0.7) {
        m.caja(0xb8b5a8, 0.75, 0.5, 0.4, x + 0.2, y - 0.6, -fondo / 2 - 0.2, { capa: 'metal' });
      }
    }
    for (let i = 0; i < lados; i++) {
      const z = (i - (lados - 1) / 2) * 3.4;
      ventana(m, ancho / 2, y, z, 1.2, 1.4, i + p * 13 + e.x, -Math.PI / 2);
      ventana(m, -ancho / 2, y, z, 1.2, 1.4, i + p * 19 + e.z, Math.PI / 2);
    }
  }
  // Planta baja: portal al centro y locales a los lados.
  m.caja(OSCURO, 1.7, 2.4, 0.14, 0, 0, -fondo / 2 - 0.09);
  const locales = Math.floor((ancho / 2 - 1.6) / 4.2);
  for (let i = 0; i < locales; i++) for (const s of [-1, 1]) {
    const x = s * (3.4 + i * 4.2);
    if (azar(e.x * 3 + i * s) > 0.4) {
      m.caja(VIDRIO, 3, 1.7, 0.1, x, 0.6, -fondo / 2 - 0.08, { capa: 'vidrio' });
    } else {
      for (let k = 0; k < 8; k++) m.caja(k % 2 ? 0x6e7672 : 0x858d88, 3, 0.3, 0.1, x, 0.1 + k * 0.3, -fondo / 2 - 0.09, { capa: 'metal' });
    }
  }
  deposito(m, ancho * 0.28, alto, fondo * 0.15);
  m.caja(0x77736a, 2.6, 2.1, 2.6, -ancho * 0.25, alto, fondo * 0.1);
}

function fabrica(m, e) {
  const { ancho, alto, fondo, color } = e;
  const muro = alto - 2;
  m.caja(color, ancho, muro, fondo);
  m.caja(0x5f5a50, ancho + 0.2, 0.9, fondo + 0.2);
  const dientes = Math.round(ancho / 6);
  const paso = ancho / dientes;
  for (let i = 0; i < dientes; i++) {
    const x = -ancho / 2 + paso * (i + 0.5);
    m.en(x, 0, 0, Math.PI / 2, () => {
      m.perfil(0x6b5648, [[-paso / 2, muro], [paso / 2, muro], [paso / 2, alto]], fondo);
    });
    m.caja(VIDRIO, 0.06, 1.4, fondo - 1, x + paso / 2 - 0.02, muro + 0.3, 0, { capa: 'vidrio' });
    for (const s of [-1, 1]) {
      const z = (s * fondo) / 2;
      if (i % 4 === 1 && s < 0) {
        for (let k = 0; k < 9; k++) m.caja(k % 2 ? 0x55705f : 0x64806d, 4, 0.4, 0.12, x, 0.05 + k * 0.4, z - 0.06, { capa: 'metal' });
      } else {
        m.caja(0x4a3b32, paso * 0.74, 3, 0.1, x, 2.2, z);
        for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) {
          const rota = azar(i * 7 + a * 3 + b + e.x) > 0.8;
          m.caja(rota ? 0x1c2122 : 0x57706b, paso * 0.2, 1.25, 0.08, x + (a - 1) * paso * 0.24, 2.35 + b * 1.4, z + s * 0.05, { capa: rota ? 'mate' : 'vidrio' });
        }
      }
      m.caja(0x6b4a39, 0.45, muro, 0.3, x - paso / 2, 0, z);
    }
  }
  m.tubo(0x8b4f3c, 0.75, 1.15, 9, 8, ancho * 0.36, alto + 2.4, fondo * 0.2);
  m.tubo(0xd8cdb2, 0.8, 0.84, 0.9, 8, ancho * 0.36, alto + 5.6, fondo * 0.2);
}

function taller(m, e) {
  const { ancho, alto, fondo } = e;
  const z = -fondo / 2;
  m.caja(0xa4513a, ancho, alto, fondo);
  m.caja(HORMIGON, ancho + 0.2, 0.7, fondo + 0.2);
  // Remiendos de ladrillo y hormigón.
  for (const [x, y, a, b] of [[8.3, 1.3, 1.6, 1.1], [-3.6, 3.4, 1.2, 0.7], [4.9, 2.8, 0.9, 1.4]]) m.caja(0xb9745a, a, b, 0.06, x, y, z - 0.02);
  pretil(m, e, 0xd19a45);
  m.caja(0xd19a45, ancho + 0.1, 0.35, 0.2, 0, 3.75, z - 0.06);
  // Portón enrollable.
  m.caja(0x54524c, 6.8, 3.7, 0.2, 2, 0, z - 0.06);
  for (let k = 0; k < 11; k++) m.caja(k % 2 ? 0x8e9490 : 0x7a817d, 6.2, 0.31, 0.16, 2, 0.05 + k * 0.31, z - 0.14, { capa: 'metal' });
  m.caja(0x4a4f4c, 6.8, 0.5, 0.6, 2, 3.4, z - 0.25, { capa: 'metal' });
  // Puerta de personas (coincide con PUERTAS en el plano).
  m.caja(0x54524c, 1.5, 2.5, 0.18, -6.5, 0, z - 0.05);
  m.caja(0x2f6156, 1.15, 2.2, 0.14, -6.5, 0.02, z - 0.12);
  m.caja(0xd9c27a, 0.1, 0.1, 0.12, -6.1, 1.05, z - 0.22, { capa: 'metal' });
  m.caja(0xffd58a, 0.5, 0.18, 0.25, -6.5, 2.65, z - 0.2, { capa: 'luz' });
  for (const x of [-3.6, 7.8]) {
    ventana(m, x, 1.35, z, 1.7, 1.15, 3);
    for (let i = -3; i <= 3; i++) m.caja(OSCURO, 0.05, 1.3, 0.05, x + i * 0.26, 1.28, z - 0.18, { capa: 'metal' });
  }
  for (let i = 0; i < 3; i++) ventana(m, ancho / 2, 2, -4 + i * 4, 1.6, 1.1, i + 40, -Math.PI / 2);
  // Neumáticos, cubierta y chimenea de ventilación.
  for (let i = 0; i < 4; i++) m.tubo(0x232527, 0.36, 0.36, 0.2, 10, 9.2, 0.1 + i * 0.2, z - 0.55);
  deposito(m, -6, alto, 3);
  m.tubo(0x8b918e, 0.4, 0.4, 1.4, 8, 5, alto + 0.7, 2, { capa: 'metal' });
  m.tubo(0x6d7370, 0.65, 0.65, 0.25, 8, 5, alto + 1.5, 2, { capa: 'metal' });
}

function lavanderia(m, e) {
  const { ancho, alto, fondo } = e;
  const z = -fondo / 2;
  m.caja(0x4f7f74, ancho, alto, fondo);
  m.caja(0xd9d2b8, ancho + 0.16, 0.8, fondo + 0.16);
  pretil(m, e, 0xd9d2b8);
  m.caja(0xd9d2b8, ancho, 0.25, 0.2, 0, 3.4, z - 0.05);
  // Escaparates con lavadoras a la vista y puerta central.
  for (const s of [-1, 1]) {
    m.caja(0xd9d2b8, 5, 2.4, 0.12, s * 4, 0.75, z - 0.04);
    m.caja(0x7d9d95, 4.7, 2.1, 0.12, s * 4, 0.9, z - 0.08, { capa: 'ventana' });
    for (let i = 0; i < 4; i++) {
      m.caja(0xe6e4da, 0.85, 1, 0.05, s * 4 - 1.6 + i * 1.07, 0.95, z - 0.13);
      m.tubo(0x3c5a5e, 0.27, 0.27, 0.05, 10, s * 4 - 1.6 + i * 1.07, 1.42, z - 0.17, { rx: Math.PI / 2, capa: 'vidrio' });
    }
  }
  m.caja(0x33443f, 1.7, 2.6, 0.14, 0, 0, z - 0.05);
  m.caja(0x8fb3a8, 1.3, 2.2, 0.12, 0, 0.1, z - 0.1, { capa: 'vidrio' });
  m.caja(0xb8b5a8, 1.6, 1, 1.3, -4, alto, 1, { capa: 'metal' });
  for (let i = 0; i < 3; i++) m.tubo(0xaeb3b0, 0.16, 0.16, 1.3, 7, 2 + i, alto + 0.6, 2, { capa: 'metal' });
}

function mercado(m, e) {
  const { ancho, alto, fondo } = e;
  // Las columnas salen de los mismos datos que las colisiones.
  const { columnas } = columnasMercado({ ...e, x: 0, z: 0, frente: 'n' });
  m.caja(0x8d867a, ancho, 0.02, fondo);
  m.caja(0xb7a37c, ancho, alto - 0.6, 0.4, 0, 0, fondo / 2 - 0.2);
  for (const c of columnas) {
    m.caja(0x3f6a5c, 0.36, alto - 1, 0.36, c.x, 0, c.z, { capa: 'metal' });
    m.caja(0x7f7a6e, 0.6, 0.5, 0.6, c.x, 0, c.z);
  }
  // Cubierta a dos aguas en franjas, con lucernario.
  const franjas = 13;
  for (let i = 0; i < franjas; i++) {
    m.en(-ancho / 2 + (ancho / franjas) * (i + 0.5), 0, 0, 0, () => {
      m.perfil(i % 2 ? 0xc9b98f : 0xb5452f, [[-fondo / 2 - 0.8, alto - 1], [0, alto + 0.6], [fondo / 2, alto - 1], [fondo / 2, alto - 0.8], [0, alto + 0.85], [-fondo / 2 - 0.8, alto - 0.8]], ancho / franjas);
    });
  }
  m.caja(0xa8c5bd, ancho * 0.8, 0.35, 1.4, 0, alto + 0.6, 0, { capa: 'vidrio' });
  m.caja(0x3f6a5c, ancho, 0.35, 0.2, 0, alto - 1.35, -fondo / 2 + 0.3, { capa: 'metal' });
  for (let i = 0; i < 5; i++) m.tubo(0xffd79a, 0.12, 0.3, 0.25, 7, -14 + i * 7, alto - 1.7, 0, { capa: 'luz' });
}

export const DIBUJAR_EDIFICIO = { bloque, fabrica, taller, lavanderia, mercado };

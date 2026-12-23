import test from 'node:test';
import assert from 'node:assert/strict';
import { TIPOS_VEHICULO } from '../../new_veridia/js/data/vehicles.js';
import { MundoColision, caja } from '../../new_veridia/js/physics/collisions.js';
import { circulos, crearConduccion, pasoCompleto, pasoConduccion, sitioParaBajar, velocidadFrontal } from '../../new_veridia/js/physics/driving.js';
import { CUERPO } from '../../new_veridia/js/physics/movement.js';
import { agarre, avanzarHumedad, pronostico, tiempoEn } from '../../new_veridia/js/world/weather.js';

const DT = 1 / 60;
const { sedan, compacto, furgoneta } = TIPOS_VEHICULO;
const nada = { gas: 0, volante: 0, freno: false };
const vacio = new MundoColision();
const nuevo = (extra = {}) => crearConduccion({ x: 0, z: 0, yaw: 0, ...extra });
function conducir(v, controles, segundos, { mundo = vacio, ficha = sedan, a = 1, otros = [] } = {}) {
  let golpe = 0;
  for (let t = 0; t < segundos; t += DT) golpe = Math.max(golpe, pasoCompleto(mundo, v, controles, ficha, a, otros, DT));
  return golpe;
}
function distanciaDeFrenado(ficha, a) {
  const v = nuevo();
  v.vz = -20;
  while (velocidadFrontal(v) > 0.05) {
    pasoConduccion(v, { ...nada, freno: true }, ficha, a, DT);
    v.z += v.vz * DT;
  }
  return -v.z;
}

test('acelera hacia delante sin pasar de su velocidad máxima', () => {
  for (const ficha of [sedan, compacto, furgoneta]) {
    const v = nuevo();
    conducir(v, { ...nada, gas: 1 }, 30, { ficha });
    assert.ok(v.z < -100 && Math.abs(v.x) < 1e-6);
    assert.ok(velocidadFrontal(v) > ficha.vmax * 0.7 && velocidadFrontal(v) <= ficha.vmax);
  }
});

test('girar el volante a la derecha lleva a la derecha', () => {
  const v = nuevo();
  conducir(v, { gas: 1, volante: 1, freno: false }, 1.5);
  assert.ok(v.x > 0.5 && v.yaw < 0);
});

test('marcha atrás va hacia atrás y es más lenta', () => {
  const v = nuevo();
  conducir(v, { ...nada, gas: -1 }, 6);
  assert.ok(v.z > 5 && velocidadFrontal(v) >= -sedan.marchaAtras);
});

test('cuanto más mojado, más lejos se frena, de forma gradual', () => {
  for (const ficha of [sedan, compacto, furgoneta]) {
    const d = [0, 0.25, 0.5, 0.75, 1].map((h) => distanciaDeFrenado(ficha, agarre(h)));
    for (let i = 1; i < d.length; i++) {
      assert.ok(d[i] > d[i - 1], 'debe crecer');
      assert.ok(d[i] / d[i - 1] < 1.3, 'sin saltos bruscos');
    }
    assert.ok(d[4] / d[0] > 1.4 && d[4] / d[0] < 2);
  }
});

test('en mojado el coche derrapa más', () => {
  const deriva = (a) => {
    const v = nuevo();
    v.vz = -20;
    v.vx = 4;
    for (let i = 0; i < 15; i++) pasoConduccion(v, nada, sedan, a, DT);
    return Math.abs(v.vx);
  };
  assert.ok(deriva(agarre(1)) > deriva(1));
});

test('chocar frena, daña y no atraviesa la pared', () => {
  const mundo = new MundoColision([caja(0, 0, -40, 20, 4, 1)]);
  const v = nuevo();
  const golpe = conducir(v, { ...nada, gas: 1 }, 6, { mundo });
  assert.ok(golpe > 8 && v.vida < 100);
  assert.ok(circulos(v, sedan).every((c) => c.z - c.radio >= -39.5 - 1e-6));
  conducir(v, { ...nada, gas: -1 }, 3, { mundo });
  assert.ok(v.z > -34, 'puede salir marcha atrás');
});

test('un roce lento no hace daño', () => {
  const mundo = new MundoColision([caja(0, 0, -4, 20, 4, 1)]);
  const v = nuevo();
  conducir(v, { ...nada, gas: 1 }, 1, { mundo });
  assert.equal(v.vida, 100);
});

test('no atraviesa otro coche', () => {
  const otro = nuevo({ z: -20 });
  const v = nuevo();
  conducir(v, { ...nada, gas: 1 }, 5, { otros: circulos(otro, sedan) });
  assert.ok(v.z > -16);
});

test('sin combustible o averiado no acelera, pero sí frena', () => {
  for (const extra of [{ combustible: 0 }, { vida: 0 }]) {
    const v = nuevo(extra);
    conducir(v, { ...nada, gas: 1 }, 2);
    assert.equal(v.z, 0);
    v.vz = -10;
    conducir(v, { ...nada, freno: true }, 3);
    assert.ok(Math.abs(velocidadFrontal(v)) < 0.01);
  }
});

test('el combustible baja al conducir y no al estar parado', () => {
  const v = nuevo();
  conducir(v, nada, 5);
  assert.equal(v.combustible, 100);
  conducir(v, { ...nada, gas: 1 }, 20);
  assert.ok(v.combustible < 100 && v.combustible > 90);
});

test('al bajar se busca un lado libre', () => {
  const v = nuevo();
  const libre = sitioParaBajar(vacio, v, sedan, CUERPO);
  assert.ok(libre.x < -1);
  const pared = new MundoColision([caja(-2, 0, 0, 1.5, 3, 20)]);
  assert.ok(sitioParaBajar(pared, v, sedan, CUERPO).x > 1);
  const encerrado = new MundoColision([caja(-2, 0, 0, 1.9, 3, 20), caja(2, 0, 0, 1.9, 3, 20), caja(0, 0, 4, 9, 3, 3), caja(0, 0, -4, 9, 3, 3)]);
  assert.equal(sitioParaBajar(encerrado, v, sedan, CUERPO), null);
});

test('el tiempo es estable, empieza despejado y acaba lloviendo algún día', () => {
  assert.equal(tiempoEn(1, 480), 'despejado');
  const vistos = new Set();
  for (let dia = 1; dia <= 10; dia++) for (let m = 0; m < 1440; m += 180) {
    assert.equal(tiempoEn(dia, m), tiempoEn(dia, m + 179));
    vistos.add(tiempoEn(dia, m));
  }
  assert.deepEqual([...vistos].sort(), ['despejado', 'lluvia', 'nublado']);
  const p = pronostico({ dia: 2, minuto: 1430 });
  assert.equal(p.despues, tiempoEn(3, 0));
  assert.equal(p.faltan, 10);
});

test('la calle se moja y se seca poco a poco', () => {
  let h = avanzarHumedad(0, 'lluvia', 5);
  assert.ok(h > 0.1 && h < 0.3);
  h = avanzarHumedad(h, 'lluvia', 500);
  assert.equal(h, 1);
  assert.ok(avanzarHumedad(h, 'despejado', 10) > 0.8);
  assert.equal(avanzarHumedad(h, 'nublado', 500), 0);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { adelante, derecha, diferenciaAngulo, yawHacia } from '../../new_veridia/js/physics/direction.js';
import { MundoColision, caja } from '../../new_veridia/js/physics/collisions.js';
import { CUERPO, direccionDeseada, moverCuerpo, saltar } from '../../new_veridia/js/physics/movement.js';
import { INICIO } from '../../new_veridia/js/data/sanMarcos.js';
import { crearColisiones } from '../../new_veridia/js/world/worldCollisions.js';

const cerca = (a, b, margen = 1e-6) => assert.ok(Math.abs(a - b) < margen, `${a} no es ${b}`);
const cuerpo = (x = 0, z = 0, y = 0) => ({ x, y, z, vy: 0, enSuelo: true });
function andar(mundo, c, vx, vz, segundos) {
  for (let t = 0; t < segundos; t += 1 / 60) moverCuerpo(mundo, c, vx, vz, 1 / 60);
  return c;
}

test('W avanza hacia donde se mira y D va a la derecha, con cualquier giro', () => {
  for (let yaw = -7; yaw < 7; yaw += 0.37) {
    const w = direccionDeseada(yaw, 1, 0);
    const d = direccionDeseada(yaw, 0, 1);
    cerca(w.x, adelante(yaw).x);
    cerca(w.z, adelante(yaw).z);
    // Derecha = adelante × arriba.
    cerca(d.x, -w.z);
    cerca(d.z, w.x);
    cerca(diferenciaAngulo(yawHacia(w.x, w.z), yaw), 0);
  }
  cerca(derecha(0).x, 1);
});

test('en diagonal no se corre más', () => {
  const d = direccionDeseada(0.4, 1, 1);
  cerca(Math.hypot(d.x, d.z), 1);
  assert.deepEqual(direccionDeseada(1, 0, 0), { x: 0, z: 0 });
});

test('desde el punto de inicio se puede andar en las cuatro direcciones', () => {
  const mundo = crearColisiones();
  assert.equal(mundo.choque(INICIO.x, 0, INICIO.z, CUERPO.radio, CUERPO.alto), null);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const c = andar(mundo, cuerpo(INICIO.x, INICIO.z), dx * 2, dz * 2, 1);
    assert.ok(Math.hypot(c.x - INICIO.x, c.z - INICIO.z) > 1.8, `bloqueado hacia ${dx},${dz}`);
  }
});

test('una pared frena, pero deja deslizarse', () => {
  const mundo = new MundoColision([caja(5, 0, 0, 1, 3, 40)]);
  const c = andar(mundo, cuerpo(), 4, 2, 3);
  assert.ok(c.x <= 4.5 - CUERPO.radio + 1e-6 && c.x > 3.9);
  assert.ok(c.z > 5.5);
});

test('se pasa por debajo de un dintel, no a través de un muro', () => {
  const mundo = new MundoColision([caja(0, 2.4, -3, 4, 1, 1), caja(10, 0, -3, 4, 3, 1)]);
  assert.ok(andar(mundo, cuerpo(0), 0, -2, 3).z < -5);
  assert.ok(andar(mundo, cuerpo(10), 0, -2, 3).z > -2.5);
});

test('se sube un bordillo andando y se baja sin caer', () => {
  const mundo = new MundoColision([caja(0, 0, -5, 6, 0.15, 4)]);
  const c = andar(mundo, cuerpo(), 0, -2, 2);
  cerca(c.y, 0.15);
  moverCuerpo(mundo, c, 0, -2, 1 / 60);
  assert.equal(c.enSuelo, true);
  andar(mundo, c, 0, -2, 2);
  cerca(c.y, 0);
});

test('saltar sube, cae y no permite doble salto', () => {
  const mundo = new MundoColision();
  const c = cuerpo();
  saltar(c);
  moverCuerpo(mundo, c, 0, 0, 1 / 60);
  assert.ok(c.y > 0);
  const vy = c.vy;
  saltar(c);
  assert.equal(c.vy, vy);
  andar(mundo, c, 0, 0, 1);
  cerca(c.y, 0);
  assert.equal(c.enSuelo, true);
});

test('a mucha velocidad no se atraviesan paredes finas', () => {
  const mundo = new MundoColision([caja(5, 0, 0, 0.2, 3, 10)]);
  const c = cuerpo();
  moverCuerpo(mundo, c, 300, 0, 0.1);
  assert.ok(c.x < 5);
});

test('el rayo mide la distancia hasta la primera caja', () => {
  const mundo = new MundoColision([caja(0, 0, -10, 4, 4, 2), caja(0, 0, -20, 4, 4, 2)]);
  const origen = { x: 0, y: 1.5, z: 0 };
  cerca(mundo.rayo(origen, { x: 0, y: 0, z: -1 }, 50), 9);
  cerca(mundo.rayo(origen, { x: 0, y: 0, z: -1 }, 50, 0.25), 8.75);
  cerca(mundo.rayo(origen, { x: 0, y: 0, z: 1 }, 50), 50);
  cerca(mundo.rayo({ x: 0, y: 6, z: 0 }, { x: 0, y: 0, z: -1 }, 50), 50);
});

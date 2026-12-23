import test from 'node:test';
import assert from 'node:assert/strict';
import { mirada, sitioTercera } from '../../new_veridia/js/camera/cameraRig.js';
import { adelante } from '../../new_veridia/js/physics/direction.js';
import { MundoColision, caja } from '../../new_veridia/js/physics/collisions.js';
import { PUERTAS } from '../../new_veridia/js/data/sanMarcos.js';
import { INTERIORES } from '../../new_veridia/js/data/interiors.js';
import { crearColisiones } from '../../new_veridia/js/world/worldCollisions.js';

const pivote = { x: 0, y: 1.6, z: 0 };
const dentroDeCaja = (mundo, p) => mundo.cajas.some((c) => p.x > c.minX && p.x < c.maxX && p.y > c.minY && p.y < c.maxY && p.z > c.minZ && p.z < c.maxZ);

test('la cámara mira hacia donde avanza W', () => {
  for (let yaw = -3; yaw < 3; yaw += 0.5) {
    const m = mirada(yaw, 0);
    assert.ok(Math.abs(m.x - adelante(yaw).x) < 1e-9 && Math.abs(m.z - adelante(yaw).z) < 1e-9);
  }
});

test('en campo abierto queda detrás, a la distancia pedida', () => {
  const p = sitioTercera(new MundoColision(), pivote, 0, 0, 4, 0.5);
  assert.ok(Math.abs(p.z - 4) < 1e-6 && Math.abs(p.x - 0.5) < 1e-6);
});

test('una pared detrás la acerca sin atravesarla', () => {
  const mundo = new MundoColision([caja(0, 0, 2.5, 20, 6, 1)]);
  const p = sitioTercera(mundo, pivote, 0, 0, 4, 0.5);
  assert.ok(p.z < 2 && p.z > 1);
});

test('nunca acaba dentro de una pared ni bajo el suelo junto a las puertas', () => {
  const mundo = crearColisiones();
  const sitios = [
    ...PUERTAS.map((p) => ({ x: p.salida.x, y: 1.75, z: p.salida.z })),
    ...Object.values(INTERIORES).map((i) => ({ x: i.origen.x + i.entrada.x, y: 1.6, z: i.origen.z + i.entrada.z })),
  ];
  for (const s of sitios) for (let yaw = 0; yaw < 6.3; yaw += 0.2) for (const pitch of [-1, -0.4, 0, 0.5, 1]) for (const hombro of [-0.55, 0.55]) {
    const p = sitioTercera(mundo, s, yaw, pitch, 7, hombro);
    assert.ok(!dentroDeCaja(mundo, p) && p.y > 0.2, JSON.stringify({ s, yaw, pitch, p }));
  }
});

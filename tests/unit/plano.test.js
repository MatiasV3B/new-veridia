import test from 'node:test';
import assert from 'node:assert/strict';
import { ANCHO_CALLE, CALLES, EDIFICIOS, INICIO, LIMITE, MANZANAS, PROPS, PUERTAS } from '../../new_veridia/js/data/sanMarcos.js';
import { INTERIORES } from '../../new_veridia/js/data/interiors.js';
import { TIPOS_VEHICULO, VEHICULOS } from '../../new_veridia/js/data/vehicles.js';
import { MODELOS } from '../../new_veridia/js/data/models.js';
import { CUERPO } from '../../new_veridia/js/physics/movement.js';
import { crearColisiones } from '../../new_veridia/js/world/worldCollisions.js';

const mundo = crearColisiones();
const huella = (e) => ({ minX: e.x - e.ancho / 2, maxX: e.x + e.ancho / 2, minZ: e.z - e.fondo / 2, maxZ: e.z + e.fondo / 2 });
const libre = (x, z, y = 0.15) => mundo.choque(x, y, z, CUERPO.radio, CUERPO.alto) === null;

test('cada edificio está entero en una manzana y deja acera para pasar', () => {
  for (const e of EDIFICIOS) {
    const h = huella(e);
    const dentro = MANZANAS.some((m) => h.minX >= m.minX + 3 && h.maxX <= m.maxX - 3 && h.minZ >= m.minZ + 3 && h.maxZ <= m.maxZ - 3);
    assert.ok(dentro, `${e.id} invade la acera o la calle`);
  }
});

test('ningún edificio pisa a otro', () => {
  EDIFICIOS.forEach((a, i) => EDIFICIOS.slice(i + 1).forEach((b) => {
    const [p, q] = [huella(a), huella(b)];
    assert.ok(p.maxX <= q.minX || q.maxX <= p.minX || p.maxZ <= q.minZ || q.maxZ <= p.minZ, `${a.id} y ${b.id}`);
  }));
});

test('todo edificio llega hasta el suelo', () => {
  for (const e of EDIFICIOS) {
    const suyas = mundo.cajas.filter((c) => c.id === e.id);
    assert.ok(suyas.length && suyas.every((c) => c.minY === 0), e.id);
  }
});

test('las calles están libres de lado a lado', () => {
  const choca = (x, z) => mundo.choque(x, 0.4, z, ANCHO_CALLE / 2 - 0.1, 2);
  for (const x of CALLES.verticales) for (let z = -LIMITE.z + 6; z <= LIMITE.z - 6; z += 2) assert.equal(choca(x, z), null, `${x},${z}`);
  for (const z of CALLES.horizontales) for (let x = -LIMITE.x + 6; x <= LIMITE.x - 6; x += 2) assert.equal(choca(x, z), null, `${x},${z}`);
});

test('las puertas y sus interiores dejan sitio para entrar y salir', () => {
  for (const p of PUERTAS) {
    const i = INTERIORES[p.interior];
    assert.ok(libre(p.salida.x, p.salida.z), `salida de ${p.interior}`);
    assert.ok(libre(i.origen.x + i.entrada.x, i.origen.z + i.entrada.z, 0), `entrada a ${p.interior}`);
    const e = EDIFICIOS.find((x) => x.id === p.interior);
    assert.ok(p.x > e.x - e.ancho / 2 && p.x < e.x + e.ancho / 2 && Math.abs(p.z - (e.z + e.fondo / 2)) < 0.1, 'la puerta está en la fachada');
  }
});

test('los vehículos y CJ empiezan en sitio libre', () => {
  assert.ok(libre(INICIO.x, INICIO.z, 0));
  for (const v of VEHICULOS) {
    const t = TIPOS_VEHICULO[v.tipo];
    assert.equal(mundo.choque(v.x, 0.4, v.z, t.ancho / 2, 1), null, v.id);
  }
});

test('todo prop usa un modelo que existe', () => {
  const muebles = Object.values(INTERIORES).flatMap((i) => i.muebles);
  for (const p of [...PROPS, ...muebles]) assert.ok(MODELOS[p.modelo], p.modelo);
});

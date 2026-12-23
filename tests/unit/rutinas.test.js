import test from 'node:test';
import assert from 'node:assert/strict';
import { CIVILES, NPCS, tramoActual } from '../../new_veridia/js/data/npcs.js';
import { INTERIORES } from '../../new_veridia/js/data/interiors.js';
import { ANCHO_CALLE, CALLES, PUERTAS } from '../../new_veridia/js/data/sanMarcos.js';
import { Navegacion } from '../../new_veridia/js/physics/navigation.js';
import { crearColisiones } from '../../new_veridia/js/world/worldCollisions.js';

const mundo = crearColisiones();
const navegacion = new Navegacion(mundo);

test('la rutina cambia con la hora', () => {
  const beto = NPCS.find((n) => n.id === 'beto');
  assert.equal(tramoActual(beto.rutina, 3 * 60).lugar, 'casa');
  assert.equal(tramoActual(beto.rutina, 8 * 60).lugar, 'taller');
  assert.equal(tramoActual(beto.rutina, 13 * 60 + 5).lugar, 'calle');
  for (const n of NPCS) assert.equal(n.rutina[0].desde, 0, n.id);
});

test('cada parada de las rutinas está en sitio libre', () => {
  for (const n of NPCS) for (const t of n.rutina) {
    if (t.lugar === 'casa') continue;
    const o = INTERIORES[t.lugar]?.origen ?? { x: 0, z: 0 };
    const y = t.lugar === 'calle' ? 0.2 : 0;
    const choque = mundo.choque(o.x + t.x, y, o.z + t.z, 0.3, 1.6);
    assert.equal(choque, null, `${n.id} a las ${t.desde} choca con ${choque?.id}`);
  }
});

test('hay camino a pie entre todas las paradas de la calle y las puertas', () => {
  const puntos = [
    ...NPCS.flatMap((n) => n.rutina.filter((t) => t.lugar === 'calle')),
    ...PUERTAS.map((p) => p.salida),
    ...CIVILES.flatMap((c) => c.paseos.flat()),
  ];
  for (const a of puntos) for (const b of puntos) {
    if (a !== b) assert.ok(navegacion.ruta(a, b), `${a.x},${a.z} -> ${b.x},${b.z}`);
  }
});

test('los caminos no cruzan paredes y cruzan la calle por las esquinas', () => {
  const desde = PUERTAS[0].salida;
  const hasta = { x: 40, z: 6.9 };
  let previo = desde;
  let calzada = 0;
  for (const p of navegacion.ruta(desde, hasta)) {
    const largo = Math.hypot(p.x - previo.x, p.z - previo.z);
    for (let d = 0; d <= largo; d += 0.1) {
      const x = previo.x + ((p.x - previo.x) * d) / largo;
      const z = previo.z + ((p.z - previo.z) * d) / largo;
      assert.equal(mundo.choque(x, 0.2, z, 0.29, 1.6), null);
      if (CALLES.horizontales.some((c) => Math.abs(z - c) < ANCHO_CALLE / 2)) calzada += 0.1;
    }
    previo = p;
  }
  assert.ok(calzada < ANCHO_CALLE + 1, `${calzada} m por la calzada`);
});

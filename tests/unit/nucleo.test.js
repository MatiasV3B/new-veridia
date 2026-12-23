import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../../new_veridia/js/core/eventBus.js';
import { crearPartida } from '../../new_veridia/js/core/gameState.js';
import { CLAVE, SaveSystem, VERSION } from '../../new_veridia/js/core/saveSystem.js';
import { CLAVE_AJUSTES, Settings, TECLAS_INICIALES } from '../../new_veridia/js/core/settings.js';
import { avanzarReloj, luzDelDia, textoHora } from '../../new_veridia/js/core/clock.js';
import { almacenFalso } from './ayuda.js';

test('los eventos llegan y se pueden dejar de escuchar', () => {
  const bus = new EventBus();
  const recibidos = [];
  const parar = bus.on('x', (v) => recibidos.push(v));
  bus.emit('x', 1);
  parar();
  bus.emit('x', 2);
  assert.deepEqual(recibidos, [1]);
});

test('guardar y cargar devuelve la misma partida', () => {
  const guardado = new SaveSystem(almacenFalso());
  const partida = crearPartida();
  partida.jugador = { x: -12.5, y: 0.15, z: 7.25, yaw: 1.2, primeraPersona: true };
  partida.interior = 'taller';
  partida.reloj = { dia: 3, minuto: 1111.5 };
  partida.clima.humedad = 0.4;
  Object.assign(partida.vehiculos[1], { x: 9, vida: 42, combustible: 3 });
  assert.equal(guardado.existe(), false);
  assert.equal(guardado.guardar(partida), true);
  assert.deepEqual(guardado.cargar(), partida);
});

test('un guardado ilegible o de otra versión no rompe el juego', () => {
  for (const texto of ['{roto', 'null', '[]', '{"version":1}', '{"version":1,"partida":7}', '{"version":99,"partida":{}}']) {
    assert.equal(new SaveSystem(almacenFalso({ [CLAVE]: texto })).cargar(), null, texto);
  }
});

test('un guardado con datos dañados conserva los valores válidos', () => {
  const partida = { jugador: { x: 'hola', z: 5, y: null }, vehiculos: [{ id: 'sedan-1', vida: 10 }, null], reloj: 3 };
  const cargada = new SaveSystem(almacenFalso({ [CLAVE]: JSON.stringify({ version: VERSION, partida }) })).cargar();
  const nueva = crearPartida();
  assert.equal(cargada.jugador.x, nueva.jugador.x);
  assert.equal(cargada.jugador.z, 5);
  assert.equal(cargada.vehiculos.length, nueva.vehiculos.length);
  assert.equal(cargada.vehiculos[0].vida, 10);
  assert.deepEqual(cargada.reloj, nueva.reloj);
});

test('si el navegador no deja guardar, se avisa sin error', () => {
  const lleno = { getItem: () => null, setItem: () => { throw new Error('lleno'); } };
  assert.equal(new SaveSystem(lleno).guardar(crearPartida()), false);
});

test('los ajustes se limitan, se guardan y se recuperan', () => {
  const almacen = almacenFalso();
  const ajustes = new Settings(almacen);
  ajustes.cambiar('fov', 500);
  ajustes.cambiar('subtitulos', 'si');
  ajustes.cambiar('invertirY', true);
  const otros = new Settings(almacen);
  assert.equal(otros.valores.fov, 100);
  assert.equal(otros.valores.subtitulos, true);
  assert.equal(otros.valores.invertirY, true);
});

test('cambiar una tecla ocupada intercambia las dos acciones', () => {
  const almacen = almacenFalso();
  const ajustes = new Settings(almacen);
  ajustes.cambiarTecla('interactuar', 'KeyF');
  assert.equal(ajustes.teclas.interactuar, 'KeyF');
  assert.equal(ajustes.teclas.vehiculo, 'KeyE');
  assert.deepEqual(new Settings(almacen).teclas, ajustes.teclas);
  ajustes.restaurarTeclas();
  assert.deepEqual(ajustes.teclas, TECLAS_INICIALES);
});

test('ajustes dañados vuelven a los iniciales', () => {
  const malos = JSON.stringify({ valores: { fov: null }, teclas: { adelante: 'KeyW' } });
  const ajustes = new Settings(almacenFalso({ [CLAVE_AJUSTES]: malos }));
  assert.equal(ajustes.valores.fov, 68);
  assert.deepEqual(ajustes.teclas, TECLAS_INICIALES);
});

test('el reloj cambia de día y la luz sigue la hora', () => {
  const reloj = { dia: 1, minuto: 1439 };
  avanzarReloj(reloj, 2);
  assert.deepEqual(reloj, { dia: 2, minuto: 1 });
  assert.equal(textoHora(8 * 60 + 5.9), '08:05');
  assert.equal(luzDelDia(12 * 60), 1);
  assert.equal(luzDelDia(23 * 60), 0);
  assert.ok(luzDelDia(7 * 60) > 0 && luzDelDia(7 * 60) < 1);
});

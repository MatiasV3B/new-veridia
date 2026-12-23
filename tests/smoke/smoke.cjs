/**
 * Prueba de humo en navegador: juega unos segundos por HTTP y comprueba lo básico.
 * Uso: npm run smoke. Necesita Playwright instalado en la máquina.
 * Variables: CAPTURAS=carpeta guarda imágenes; HTTPS_PROXY se respeta para el CDN.
 */
const { spawn } = require('node:child_process');
const { mkdirSync } = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const RAIZ = path.resolve(__dirname, '../..');
const PUERTO = Number(process.env.PUERTO ?? 8123);
const URL_JUEGO = `http://localhost:${PUERTO}/new_veridia/?depurar=1`;
const CAPTURAS = process.env.CAPTURAS;
const pausa = (ms) => new Promise((r) => { setTimeout(r, ms); });
const resultados = [];
const comprobar = (nombre, bien, detalle = '') => {
  resultados.push(bien);
  console.log(`${bien ? 'BIEN ' : 'FALLO'} ${nombre}${detalle === '' ? '' : ` (${detalle})`}`);
};

async function abrir(navegador, errores) {
  const contexto = await navegador.newContext({ viewport: { width: 960, height: 540 } });
  const p = await contexto.newPage();
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('requestfailed', (r) => errores.push(`sin respuesta: ${r.url()}`));
  p.on('response', (r) => { if (r.status() >= 400) errores.push(`${r.status()}: ${r.url()}`); });
  return p;
}

/** Atajos para manejar la página como lo haría una persona. */
function mandos(p) {
  const leer = (f) => p.evaluate(f);
  const foto = async (n) => { if (CAPTURAS) await p.screenshot({ path: path.join(CAPTURAS, `${n}.png`) }); };
  const mantener = async (tecla, ms) => { await p.keyboard.down(tecla); await p.waitForTimeout(ms); await p.keyboard.up(tecla); await p.waitForTimeout(80); };
  const pulsar = async (tecla) => { await p.keyboard.press(tecla, { delay: 60 }); await p.waitForTimeout(450); };
  const sitio = () => leer(() => ({ ...window.juego.jugador.cuerpo }));
  const poner = (x, z, yaw) => p.evaluate(([a, b, c]) => { const j = window.juego; j.jugador.colocar({ x: a, y: 0.15, z: b, yaw: c }); j.vista.recolocar(c); }, [x, z, yaw]);

  const cargarPagina = async () => {
    await p.goto(URL_JUEGO);
    await p.waitForFunction(() => window.juego?.modo === 'menu', null, { timeout: 45000 });
    await p.waitForTimeout(500);
  };
  return { leer, foto, mantener, pulsar, sitio, poner, cargarPagina };
}

async function aPie(p) {
  const { leer, foto, mantener, pulsar, sitio, poner, cargarPagina } = mandos(p);
  await cargarPagina();
  await foto('01-menu');
  comprobar('el menú enfoca «Nueva partida»', await leer(() => document.activeElement.dataset.accion === 'nueva'));
  await p.keyboard.press('Enter');
  await p.waitForTimeout(700);
  comprobar('se empieza a jugar con el teclado', await leer(() => window.juego.modo === 'jugando'));
  await foto('02-inicio');

  const inicio = await leer(() => ({ ...window.juego.partida.jugador }));
  for (const [tecla, eje, signo] of [['w', 'z', -1], ['s', 'z', 1], ['a', 'x', -1], ['d', 'x', 1]]) {
    await poner(inicio.x, inicio.z, 0);
    await mantener(tecla, 700);
    const s = await sitio();
    comprobar(`${tecla.toUpperCase()} mueve hacia donde toca`, (s[eje] - inicio[eje]) * signo > 0.6, (s[eje] - inicio[eje]).toFixed(2));
  }

  await pulsar('v');
  await poner(inicio.x, inicio.z, 0);
  await mantener('w', 700);
  comprobar('en primera persona W también avanza', (await sitio()).z < inicio.z - 0.6);
  await foto('03-primera-persona');
  await pulsar('v');

  for (const [id, x, z] of [['taller', 26.5, -7.2], ['lavanderia', -16, -7.2]]) {
    await poner(x, z, 0);
    await p.waitForTimeout(200);
    await pulsar('e');
    comprobar(`E entra en ${id}`, await p.evaluate((i) => window.juego.partida.interior === i, id));
    await p.waitForTimeout(300);
    await foto(`04-interior-${id}`);
    await pulsar('e');
    comprobar(`E sale de ${id}`, await leer(() => window.juego.partida.interior === null));
  }

  await pulsar('p');
  comprobar('P pausa y el reloj se detiene', await p.evaluate(async () => {
    const j = window.juego;
    const m = j.partida.reloj.minuto;
    await new Promise((r) => { setTimeout(r, 400); });
    return j.modo === 'pausa' && j.partida.reloj.minuto === m;
  }));
  await foto('09-pausa');
  await p.click('#pausa [data-abrir="controles"]');
  await foto('10-controles');
  await p.click('[data-tecla="interactuar"]');
  await p.keyboard.press('g');
  comprobar('se puede cambiar una tecla', await leer(() => window.juego.settings.teclas.interactuar === 'KeyG'));
  await p.click('#restaurar');
  await p.keyboard.press('Escape');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(200);
  comprobar('Escape vuelve de los menús al juego', await leer(() => window.juego.modo === 'jugando'));
}

async function enCoche(p) {
  const { leer, foto, mantener, pulsar, sitio, poner, cargarPagina } = mandos(p);
  await cargarPagina();
  await p.click('[data-accion="nueva"]');
  await poner(34, -6, Math.PI);
  await p.waitForTimeout(200);
  await pulsar('f');
  comprobar('F sube al sedán', await leer(() => window.juego.coche?.id === 'sedan-1'));
  const x0 = await leer(() => window.juego.coche.fisica.x);
  await mantener('w', 1500);
  comprobar('el coche avanza hacia el este', (await leer(() => window.juego.coche.fisica.x)) > x0 + 2);
  await foto('05-coche-tercera');
  await pulsar('v');
  await foto('06-coche-cabina');
  await mantener('Space', 1800);
  await p.evaluate(async () => {
    const { SERVICIO } = await import('./js/data/sanMarcos.js');
    Object.assign(window.juego.coche.fisica, { x: SERVICIO.x, z: SERVICIO.z, vx: 0, vz: 0, vida: 40, combustible: 10 });
  });
  await p.waitForTimeout(200);
  await pulsar('e');
  comprobar('E repara y reposta junto al taller', await leer(() => window.juego.coche.fisica.vida === 100 && window.juego.coche.fisica.combustible > 99));
  await pulsar('f');
  comprobar('F baja del coche en sitio libre', await leer(() => {
    const { coche, mundo, jugador: { cuerpo: c } } = window.juego;
    return coche === null && mundo.choque(c.x, c.y, c.z, 0.3, 1.7) === null;
  }));
  await pulsar('v');

  const antes = await leer(() => {
    const j = window.juego;
    j.partida.reloj.minuto = 21 * 60;
    j.partida.clima.humedad = 0.5;
    return j.guardar();
  });
  comprobar('guardar funciona', antes === true);
  const guardado = await sitio();
  await p.reload();
  await p.waitForFunction(() => window.juego?.modo === 'menu', null, { timeout: 45000 });
  await p.click('[data-accion="cargar"]');
  await p.waitForTimeout(400);
  const cargado = await sitio();
  comprobar('cargar tras recargar la página devuelve el mismo sitio', Math.hypot(cargado.x - guardado.x, cargado.z - guardado.z) < 0.01);
  comprobar('cargar devuelve la hora y el clima', await leer(() => window.juego.partida.reloj.minuto >= 1260 && window.juego.partida.clima.humedad > 0.4));

  await poner(12, -6.6, 0.6);
  await p.waitForTimeout(500);
  await foto('07-noche');
  // Busca un tramo de lluvia de día en el calendario del propio juego.
  await p.evaluate(async () => {
    const { tiempoEn } = await import('./js/world/weather.js');
    const j = window.juego;
    for (let dia = 1; dia < 30; dia++) for (const m of [600, 780, 960]) {
      if (tiempoEn(dia, m) !== 'lluvia') continue;
      Object.assign(j.partida.reloj, { dia, minuto: m });
      j.partida.clima.humedad = 1;
      j.primerFotograma = true;
      return;
    }
  });
  await p.waitForTimeout(700);
  await foto('08-lluvia');
  comprobar('llueve y el marcador avisa del agarre', await leer(() => window.juego.ambiente.lluvia.visible && document.getElementById('calzada').textContent.includes('menos agarre')));

  const dibujo = await leer(() => ({ ...window.juego.render.info.render }));
  console.log(`      dibujo: ${dibujo.calls} llamadas, ${dibujo.triangles} triángulos`);
}

/** GLB mínimo válido: un tetraedro. Sirve para probar la carga sin guardar archivos de prueba en el juego. */
function glbDePrueba() {
  const v = [[0, 1, 0], [-1, 0, 1], [1, 0, 1], [0, 0, -1]];
  const datos = Buffer.from(new Float32Array([0, 1, 2, 0, 2, 3, 0, 3, 1, 1, 3, 2].flatMap((i) => v[i])).buffer);
  let json = JSON.stringify({
    asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: 'prueba' }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    accessors: [{ bufferView: 0, componentType: 5126, count: 12, type: 'VEC3', min: [-1, 0, -1], max: [1, 1, 1] }],
    bufferViews: [{ buffer: 0, byteLength: datos.length }], buffers: [{ byteLength: datos.length }],
  });
  json = json.padEnd(Math.ceil(json.length / 4) * 4);
  const trozo = (tipo, cuerpo) => {
    const cabeza = Buffer.alloc(8);
    cabeza.writeUInt32LE(cuerpo.length, 0);
    cabeza.write(tipo, 4, 'latin1');
    return Buffer.concat([cabeza, cuerpo]);
  };
  const cuerpo = Buffer.concat([trozo('JSON', Buffer.from(json)), trozo('BIN\0', datos)]);
  const cabeza = Buffer.alloc(12);
  cabeza.write('glTF', 0, 'latin1');
  cabeza.writeUInt32LE(2, 4);
  cabeza.writeUInt32LE(cuerpo.length + 12, 8);
  return Buffer.concat([cabeza, cuerpo]);
}

/** Un GLB bueno sustituye al modelo por código; uno perdido no rompe el juego. */
async function modelosYRutinas(p) {
  const { leer, cargarPagina } = mandos(p);
  await p.route('**/manifest.json', (r) => r.fulfill({ json: { modelos: { sedan: { archivo: 'prueba.glb' }, compacto: { archivo: 'no-existe.glb' } } } }));
  await p.route('**/prueba.glb', (r) => r.fulfill({ body: glbDePrueba(), contentType: 'model/gltf-binary' }));
  await cargarPagina();
  const coche = (id) => p.evaluate((i) => window.juego.vehiculos.find((v) => v.id === i).piezas.carroceria.visible, id);
  comprobar('un GLB del manifiesto sustituye al sedán', !(await coche('sedan-1')));
  comprobar('un GLB perdido deja el modelo por código', await coche('compacto-1'));

  await p.click('[data-accion="nueva"]');
  const beto = () => leer(() => { const { lugar, x, z } = window.juego.vecinos.find((n) => n.id === 'beto'); return { lugar, x, z }; });
  const antes = await beto();
  await leer(() => { window.juego.partida.reloj.minuto = 13 * 60 + 1; });
  await p.waitForTimeout(1500);
  const uno = await beto();
  await p.waitForTimeout(1500);
  const dos = await beto();
  comprobar('Beto sale del taller andando a su hora', antes.lugar === 'taller' && dos.lugar === 'calle' && Math.hypot(dos.x - uno.x, dos.z - uno.z) > 0.3);
}

(async () => {
  if (CAPTURAS) mkdirSync(CAPTURAS, { recursive: true });
  const servidor = spawn('python3', ['-m', 'http.server', String(PUERTO)], { cwd: RAIZ, stdio: 'ignore' });
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost' } : undefined;
  let navegador;
  const errores = [];
  try {
    await pausa(700);
    navegador = await chromium.launch({ proxy, args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    // Partes independientes a la vez, cada una con su propio almacenamiento.
    // La de modelos provoca un 404 a propósito: sus errores no cuentan.
    const partes = await Promise.allSettled([[aPie, errores], [enCoche, errores], [modelosYRutinas, []]].map(async ([parte, lista]) => parte(await abrir(navegador, lista))));
    for (const r of partes) if (r.status === 'rejected') throw r.reason;
  } catch (error) {
    comprobar('la prueba termina sin cortes', false, error.message.split('\n')[0]);
  } finally {
    await navegador?.close();
    servidor.kill();
  }
  comprobar('sin errores de consola ni archivos perdidos', errores.length === 0, [...new Set(errores)].join(' | '));
  const fallos = resultados.filter((r) => !r).length;
  console.log(`\n${resultados.length - fallos} de ${resultados.length} comprobaciones bien`);
  process.exit(fallos ? 1 : 0);
})();

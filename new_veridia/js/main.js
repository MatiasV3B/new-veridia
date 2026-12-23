import { Settings } from './core/settings.js';
import { Juego } from './game.js';

const carga = document.getElementById('carga');
try {
  const juego = new Juego(document.getElementById('juego'), new Settings(window.localStorage));
  await juego.preparar();
  carga.hidden = true;
  // Solo para las pruebas automáticas y depurar: ?depurar=1
  if (new URLSearchParams(location.search).has('depurar')) window.juego = juego;
  const bucle = (ahora) => {
    requestAnimationFrame(bucle);
    juego.fotograma(ahora);
  };
  requestAnimationFrame(bucle);
} catch (error) {
  console.error(error);
  carga.textContent = 'No se pudo iniciar el juego. Tu navegador necesita WebGL 2 activado.';
}

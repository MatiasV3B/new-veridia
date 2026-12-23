import * as THREE from 'three';
import { avanzarReloj } from './core/clock.js';
import { EventBus } from './core/eventBus.js';
import { crearPartida } from './core/gameState.js';
import { Input } from './core/input.js';
import { SaveSystem } from './core/saveSystem.js';
import { INTERIORES } from './data/interiors.js';
import { CIVILES, NPCS } from './data/npcs.js';
import { VEHICULOS } from './data/vehicles.js';
import { CamaraDual } from './camera/cameraRig.js';
import { Jugador } from './entities/player.js';
import { Civil, Vecino } from './entities/npc.js';
import { Vehiculo } from './entities/vehicle.js';
import { sitioParaBajar } from './physics/driving.js';
import { CUERPO } from './physics/movement.js';
import { Navegacion } from './physics/navigation.js';
import { Hud } from './ui/hud.js';
import { Menus } from './ui/menus.js';
import { Ambiente } from './world/environment.js';
import { buscarInteraccion } from './world/interactions.js';
import { crearInteriores } from './world/interiors.js';
import { CargadorModelos } from './world/modelLoader.js';
import { crearSanMarcos } from './world/sanMarcos.js';
import { agarre, avanzarHumedad, pronostico } from './world/weather.js';
import { crearColisiones } from './world/worldCollisions.js';

const PASO = 1 / 60;
const MAX_ATRASO = 0.2;

export class Juego {
  constructor(lienzo, settings) {
    this.settings = settings;
    this.render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
    this.render.shadowMap.enabled = true;
    this.render.shadowMap.type = THREE.PCFShadowMap;
    this.render.toneMapping = THREE.ACESFilmicToneMapping;
    this.render.toneMappingExposure = 1.2;
    this.escena = new THREE.Scene();
    this.camara = new THREE.PerspectiveCamera(settings.valores.fov, 1, 0.08, 420);
    this.vista = new CamaraDual(this.camara, settings);
    this.input = new Input(settings);
    this.bus = new EventBus();
    this.guardados = new SaveSystem(window.localStorage);
    this.partida = crearPartida();
    this.modo = 'menu';
    this.coche = null;
    this.atraso = 0;
    this.anterior = 0;
  }

  async preparar() {
    const cargador = new CargadorModelos();
    await cargador.leerManifiesto();
    this.mundo = crearColisiones();
    this.navegacion = new Navegacion(this.mundo);
    const barrio = await crearSanMarcos(cargador);
    this.barrio = barrio.grupo;
    this.salas = await crearInteriores(cargador);
    this.escena.add(this.barrio, ...Object.values(this.salas));
    this.ambiente = new Ambiente(this.escena, barrio.luces);
    this.jugador = new Jugador(this.escena);
    this.vehiculos = VEHICULOS.map((v) => new Vehiculo(this.escena, v));
    await Promise.all(this.vehiculos.map((v) => v.usarGlb(cargador)));
    this.vecinos = NPCS.map((n) => new Vecino(this.escena, n));
    this.civiles = CIVILES.flatMap((c) => c.paseos.map((p) => new Civil(this.escena, c.aspecto, p)));

    this.hud = new Hud(this.settings);
    this.menus = new Menus(this.settings, {
      nueva: () => this.nueva(), cargar: () => this.cargar(), guardar: () => this.guardar(),
      continuar: () => this.continuar(), salir: () => this.salir(),
    });
    this.#aplicarAjustes();
    this.settings.alCambiar(() => this.#aplicarAjustes());
    this.#escucharPagina();
    this.#colocarPartida();
    this.menus.permitirCargar(this.guardados.existe());
    this.menus.mostrar('menu');
    this.#redimensionar();
  }

  #aplicarAjustes() {
    this.ambiente.sol.castShadow = this.settings.valores.sombras;
    document.body.classList.toggle('texto-grande', this.settings.valores.textoGrande);
  }

  #escucharPagina() {
    window.addEventListener('resize', () => this.#redimensionar());
    const lienzo = this.render.domElement;
    lienzo.addEventListener('click', () => {
      if (this.modo === 'jugando') this.#capturarRaton();
    });
    // Escape suelta el ratón antes de que llegue la tecla: soltarlo ya es pausar.
    document.addEventListener('pointerlockchange', () => {
      if (!document.pointerLockElement && this.modo === 'jugando') this.pausar();
    });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.modo === 'jugando') this.pausar();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.modo === 'jugando') this.pausar();
    });
  }

  #capturarRaton() {
    // Puede negarse (por ejemplo, justo tras soltarlo): se juega igual con las flechas.
    Promise.resolve(this.render.domElement.requestPointerLock?.()).catch(() => {});
  }

  #redimensionar() {
    this.render.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.render.setSize(innerWidth, innerHeight, false);
    this.camara.aspect = innerWidth / innerHeight;
    this.camara.updateProjectionMatrix();
  }

  // --- Partida -------------------------------------------------------------

  nueva() {
    this.partida = crearPartida();
    this.#colocarPartida();
    this.#jugar();
    this.hud.aviso('San Marcos, 08:00. El taller está enfrente.');
  }

  cargar() {
    const partida = this.guardados.cargar();
    if (!partida) return;
    this.partida = partida;
    this.#colocarPartida();
    this.#jugar();
    this.hud.aviso('Partida cargada.');
  }

  /** Pasa los datos de la partida al mundo. */
  #colocarPartida() {
    const { jugador, vehiculos, reloj, interior, conduciendo } = this.partida;
    if (interior !== null && !INTERIORES[interior]) this.partida.interior = null;
    for (const v of this.vehiculos) v.cargar(vehiculos.find((d) => d.id === v.id));
    this.coche = this.vehiculos.find((v) => v.id === conduciendo) ?? null;
    this.jugador.colocar(jugador);
    this.jugador.modelo.visible = !this.coche;
    this.vista.primera = jugador.primeraPersona;
    this.vista.recolocar(jugador.yaw);
    for (const n of this.vecinos) n.situar(reloj.minuto);
    this.#mostrarLugar();
    this.primerFotograma = true;
  }

  guardar() {
    const { x, y, z } = this.coche ? this.coche.fisica : this.jugador.cuerpo;
    Object.assign(this.partida, {
      jugador: { x, y: y ?? 0, z, yaw: this.vista.yaw, primeraPersona: this.vista.primera },
      conduciendo: this.coche?.id ?? null,
      vehiculos: this.vehiculos.map((v) => v.guardar()),
    });
    const bien = this.guardados.guardar(this.partida);
    const texto = bien ? 'Partida guardada.' : 'No se pudo guardar: el navegador no lo permite.';
    this.hud.aviso(texto);
    this.menus.mensaje(texto);
    this.menus.permitirCargar(this.guardados.existe());
    return bien;
  }

  #jugar() {
    this.modo = 'jugando';
    this.menus.mostrar(null);
    this.menus.mensaje('');
    this.hud.mostrar(true);
    this.input.activar(true);
    document.activeElement?.blur();
    this.#capturarRaton();
  }

  pausar() {
    this.modo = 'pausa';
    this.input.activar(false);
    if (document.pointerLockElement) document.exitPointerLock();
    this.menus.mensaje('');
    this.menus.mostrar('pausa');
  }

  continuar() {
    this.#jugar();
  }

  salir() {
    this.modo = 'menu';
    this.hud.mostrar(false);
    this.menus.mostrar('menu');
  }

  // --- Acciones ------------------------------------------------------------

  #mostrarLugar() {
    const { interior } = this.partida;
    this.barrio.visible = interior === null;
    for (const v of this.vehiculos) v.modelo.visible = interior === null;
    for (const [id, sala] of Object.entries(this.salas)) sala.visible = id === interior;
  }

  entrar(id) {
    const { origen, entrada } = INTERIORES[id];
    this.partida.interior = id;
    this.jugador.colocar({ x: origen.x + entrada.x, z: origen.z + entrada.z, yaw: entrada.yaw });
    this.vista.recolocar(entrada.yaw);
    this.#mostrarLugar();
    this.primerFotograma = true;
    if (id === 'taller') this.guardar();
  }

  salirDeInterior(puerta) {
    this.partida.interior = null;
    const { x, z, yaw } = puerta.salida;
    this.jugador.colocar({ x, y: this.mundo.suelo(x, z, CUERPO.radio, 0.4), z, yaw });
    this.vista.recolocar(yaw);
    this.#mostrarLugar();
    this.primerFotograma = true;
  }

  subir(vehiculo) {
    this.coche = vehiculo;
    this.jugador.modelo.visible = false;
    this.vista.recolocar(vehiculo.fisica.yaw);
    if (vehiculo.fisica.combustible <= 0) this.hud.aviso('Sin combustible.');
  }

  bajar() {
    if (Math.abs(this.coche.velocidad) > 3) {
      this.hud.aviso('Frena antes de bajar.');
      return;
    }
    const sitio = sitioParaBajar(this.mundo, this.coche.fisica, this.coche.ficha, CUERPO, this.#circulosDeOtros(this.coche));
    if (!sitio) {
      this.hud.aviso('No hay sitio para bajar aquí.');
      return;
    }
    this.coche.detener();
    this.jugador.colocar({ ...sitio, yaw: this.coche.fisica.yaw });
    this.jugador.modelo.visible = true;
    this.coche = null;
  }

  reparar() {
    Object.assign(this.coche.fisica, { vida: 100, combustible: 100 });
    this.hud.aviso('Reparado y con el depósito lleno.');
  }

  hablar(vecino) {
    this.hud.subtitulo(vecino.nombre, vecino.siguienteFrase());
  }

  // --- Bucle ---------------------------------------------------------------

  #circulosDeOtros(propio) {
    return this.vehiculos.filter((v) => v !== propio).flatMap((v) => v.circulos());
  }

  #paso() {
    const { input } = this;
    if (this.coche) {
      const controles = { gas: input.eje('atras', 'adelante'), volante: input.eje('izquierda', 'derecha'), freno: input.mantiene('saltar') };
      const golpe = this.coche.paso(this.mundo, controles, agarre(this.partida.clima.humedad), this.#circulosDeOtros(this.coche), PASO);
      if (golpe > 4) this.vista.sacudir(golpe / 18);
      return;
    }
    const antes = { ...this.jugador.cuerpo };
    this.jugador.paso(this.mundo, input, this.vista.yaw, PASO);
    this.#separar(antes);
  }

  /** CJ no atraviesa los coches aparcados ni a la gente. */
  #separar(antes) {
    const c = this.jugador.cuerpo;
    const coches = this.partida.interior === null ? this.#circulosDeOtros(null) : [];
    const gente = [...this.vecinos, ...this.civiles].filter((n) => n.modelo.visible).map((n) => ({ x: n.x, z: n.z, radio: 0.25, persona: true }));
    for (const o of [...coches, ...gente]) {
      const d = Math.hypot(c.x - o.x, c.z - o.z);
      const minimo = o.radio + CUERPO.radio;
      if (d >= minimo) continue;
      const nx = d ? (c.x - o.x) / d : 1;
      const nz = d ? (c.z - o.z) / d : 0;
      const x = o.x + nx * minimo;
      const z = o.z + nz * minimo;
      if (!this.mundo.choque(x, c.y + CUERPO.escalon, z, CUERPO.radio, 1.2)) Object.assign(c, { x, z });
      // Una persona nunca encierra a CJ contra una pared; un coche sí lo frena.
      else if (!o.persona) Object.assign(c, { x: antes.x, z: antes.z });
    }
  }

  #acciones() {
    const { input } = this;
    if (input.pulsa('pausa')) {
      this.pausar();
      return;
    }
    if (input.pulsa('camara')) this.vista.alternar();
    if (input.pulsa('hombro')) this.vista.cambiarHombro();
    if (input.pulsa('saltar') && !this.coche) this.jugador.saltar();
    const opciones = buscarInteraccion(this);
    const principal = opciones[0];
    this.hud.indicacion(principal?.accion, principal?.texto);
    for (const accion of ['interactuar', 'vehiculo']) {
      if (input.pulsa(accion)) opciones.find((o) => o.accion === accion)?.hacer();
    }
  }

  #actualizarJuego(dt) {
    const { reloj, clima } = this.partida;
    const { input } = this;
    this.vista.girar(input.leerRaton(), { x: input.eje('camIzquierda', 'camDerecha'), y: input.eje('camArriba', 'camAbajo') }, dt);
    this.#acciones();
    if (this.modo !== 'jugando') return;
    this.atraso = Math.min(MAX_ATRASO, this.atraso + dt);
    while (this.atraso >= PASO) {
      this.#paso();
      this.atraso -= PASO;
    }
    const minutos = avanzarReloj(reloj, dt);
    clima.humedad = avanzarHumedad(clima.humedad, pronostico(reloj).ahora, minutos);
    const contexto = {
      dt, minuto: reloj.minuto, mundo: this.mundo, navegacion: this.navegacion, coche: this.coche,
      jugador: this.jugador.cuerpo, interiorVisible: this.partida.interior,
    };
    for (const n of [...this.vecinos, ...this.civiles]) n.actualizar(contexto);
  }

  #dibujar(dt) {
    const { reloj, clima, interior } = this.partida;
    const tiempo = pronostico(reloj);
    const enPausa = this.modo !== 'jugando';
    const dtMundo = enPausa ? 0 : dt;
    const { coche, jugador } = this;
    for (const v of this.vehiculos) v.dibujar(this.mundo, dtMundo);
    jugador.dibujar(dtMundo);
    if (!coche) jugador.modelo.visible = !(this.vista.primera && this.vista.mezcla > 0.6);

    const objetivo = coche
      ? { x: coche.fisica.x, y: coche.altura, z: coche.fisica.z, yaw: coche.fisica.yaw, coche: coche.ficha, velocidad: coche.velocidad }
      : { ...jugador.cuerpo, yaw: this.vista.yaw, coche: null, velocidad: jugador.rapidez, agachado: jugador.agachado };
    objetivo.mirarAtras = this.input.mantiene('mirarAtras');
    this.vista.actualizar(this.mundo, objetivo, dtMundo);
    this.ambiente.actualizar(dtMundo, {
      minuto: reloj.minuto, tiempo: tiempo.ahora, humedad: clima.humedad, sala: INTERIORES[interior], coche, camara: this.camara.position, inmediato: this.primerFotograma,
    });
    this.primerFotograma = false;
    this.hud.actualizar({
      reloj, clima: { ...tiempo, humedad: clima.humedad, agarre: agarre(clima.humedad) },
      lugar: interior ? INTERIORES[interior].nombre : 'San Marcos',
      jugador: { x: objetivo.x, z: objetivo.z, yaw: this.vista.yaw, interior }, vehiculo: coche, vehiculos: this.vehiculos, vecinos: this.vecinos,
    });
    this.render.render(this.escena, this.camara);
  }

  fotograma(ahora) {
    const dt = Math.min(MAX_ATRASO, (ahora - this.anterior) / 1000);
    this.anterior = ahora;
    if (this.modo === 'jugando') this.#actualizarJuego(dt);
    this.#dibujar(dt);
    this.input.finDeFotograma();
  }
}

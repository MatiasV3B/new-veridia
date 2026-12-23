import { adelante, derecha } from './direction.js';

const RODADURA = 0.35;
const AIRE = 0.0025;
const DANO_DESDE = 4;

export function crearConduccion({ x, z, yaw, vida = 100, combustible = 100 }) {
  return { x, z, yaw, vx: 0, vz: 0, giro: 0, vida, combustible };
}

/** Velocidad hacia delante; negativa si va marcha atrás. */
export function velocidadFrontal(v) {
  const f = adelante(v.yaw);
  return v.vx * f.x + v.vz * f.z;
}

/**
 * Un paso de conducción arcade.
 * controles: { gas: -1..1, volante: -1..1 (derecha positivo), freno: boolean }
 * agarre: 1 en seco, menos sobre mojado. Reduce tracción, frenada y giro a la vez.
 */
export function pasoConduccion(v, controles, ficha, agarre, dt) {
  const f = adelante(v.yaw);
  const r = derecha(v.yaw);
  let frontal = v.vx * f.x + v.vz * f.z;
  let lateral = v.vx * r.x + v.vz * r.z;

  const averiado = v.vida <= 0;
  const conMotor = v.combustible > 0 && !averiado;
  const potencia = v.vida < 40 ? 0.6 : 1;
  const { gas } = controles;

  if (controles.freno || (gas !== 0 && Math.sign(gas) !== Math.sign(frontal) && Math.abs(frontal) > 0.5)) {
    frontal -= Math.sign(frontal) * Math.min(Math.abs(frontal), ficha.freno * agarre * dt);
  } else if (gas > 0 && conMotor) {
    const margen = Math.max(0, 1 - frontal / (ficha.vmax * potencia));
    frontal += ficha.aceleracion * potencia * Math.min(1, agarre * 1.1) * gas * margen * dt;
  } else if (gas < 0 && conMotor) {
    frontal = Math.max(-ficha.marchaAtras, frontal + ficha.aceleracion * 0.6 * gas * dt);
  }
  const resistencia = (RODADURA + AIRE * frontal * frontal) * dt;
  frontal -= Math.sign(frontal) * Math.min(Math.abs(frontal), resistencia);
  lateral *= Math.exp(-ficha.agarre * agarre * agarre * dt);

  // El volante responde poco parado y se endurece a mucha velocidad.
  v.giro += (controles.volante - v.giro) * (1 - Math.exp(-8 * dt));
  const respuesta = Math.min(1, Math.abs(frontal) / 6) / (1 + Math.abs(frontal) / 22);
  v.yaw -= v.giro * Math.sign(frontal) * respuesta * ficha.giro * agarre * dt;

  v.vx = f.x * frontal + r.x * lateral;
  v.vz = f.z * frontal + r.z * lateral;
  if (conMotor && gas !== 0) v.combustible = Math.max(0, v.combustible - ficha.consumo * Math.abs(gas) * dt * 2);
  v.combustible = Math.max(0, v.combustible - Math.abs(frontal) * ficha.consumo * 0.05 * dt);
}

/** Círculos que cubren el coche a lo largo: barato y sin esquinas que se enganchen. */
export function circulos(v, ficha) {
  const f = adelante(v.yaw);
  const radio = ficha.ancho / 2;
  const extremo = ficha.largo / 2 - radio;
  return [-extremo, 0, extremo].map((d) => ({ x: v.x + f.x * d, z: v.z + f.z * d, radio }));
}

const chocaMundo = (mundo, v, ficha) => circulos(v, ficha).some((c) => mundo.choque(c.x, 0.4, c.z, c.radio, 1.2));
const chocaOtros = (v, ficha, otros) => circulos(v, ficha).some((c) => otros.some((o) => Math.hypot(c.x - o.x, c.z - o.z) < c.radio + o.radio));

/**
 * Mueve el coche y resuelve choques. `otros` son círculos de coches parados.
 * Devuelve la fuerza del golpe en m/s (0 si no hubo).
 */
export function moverVehiculo(mundo, v, ficha, otros, dt) {
  const partes = Math.max(1, Math.ceil((Math.hypot(v.vx, v.vz) * dt) / 0.4));
  const yaInvadia = chocaMundo(mundo, v, ficha) || chocaOtros(v, ficha, otros);
  let golpe = 0;
  for (let i = 0; i < partes; i++) {
    const antes = { x: v.x, z: v.z };
    const bloqueado = () => chocaMundo(mundo, v, ficha) || chocaOtros(v, ficha, otros);
    v.x += (v.vx * dt) / partes;
    if (!yaInvadia && bloqueado()) {
      v.x = antes.x;
      golpe = Math.max(golpe, Math.abs(v.vx));
      v.vx *= -0.2;
    }
    v.z += (v.vz * dt) / partes;
    if (!yaInvadia && bloqueado()) {
      v.z = antes.z;
      golpe = Math.max(golpe, Math.abs(v.vz));
      v.vz *= -0.2;
    }
  }
  if (golpe > DANO_DESDE) v.vida = Math.max(0, v.vida - (golpe - DANO_DESDE) * 1.6);
  return golpe;
}

/** Gira solo si el morro o la cola no se meten en una pared. */
export function pasoCompleto(mundo, v, controles, ficha, agarre, otros, dt) {
  const yaw = v.yaw;
  const antesLibre = !chocaMundo(mundo, v, ficha) && !chocaOtros(v, ficha, otros);
  pasoConduccion(v, controles, ficha, agarre, dt);
  if (antesLibre && (chocaMundo(mundo, v, ficha) || chocaOtros(v, ficha, otros))) v.yaw = yaw;
  return moverVehiculo(mundo, v, ficha, otros, dt);
}

/** Primer hueco libre alrededor del coche para bajarse: izquierda, derecha, detrás, delante. */
export function sitioParaBajar(mundo, v, ficha, cuerpo, otros = []) {
  const f = adelante(v.yaw);
  const r = derecha(v.yaw);
  const lado = ficha.ancho / 2 + 0.6;
  const punta = ficha.largo / 2 + 0.7;
  for (const [a, b] of [[0, -lado], [0, lado], [-punta, 0], [punta, 0], [-1.4, -lado], [-1.4, lado], [1.4, -lado], [1.4, lado]]) {
    const x = v.x + f.x * a + r.x * b;
    const z = v.z + f.z * a + r.z * b;
    const y = mundo.suelo(x, z, cuerpo.radio, 0.4);
    const pisado = otros.some((o) => Math.hypot(x - o.x, z - o.z) < cuerpo.radio + o.radio);
    if (!pisado && !mundo.choque(x, y, z, cuerpo.radio, cuerpo.alto)) return { x, y, z };
  }
  return null;
}

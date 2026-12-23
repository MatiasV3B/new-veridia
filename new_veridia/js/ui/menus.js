import { DEFINICION } from '../core/settings.js';
import { NOMBRE_ACCION, nombreTecla } from './keys.js';

const $ = (id) => document.getElementById(id);

/** Menús hechos con elementos nativos: se manejan enteros con Tab, Intro y flechas. */
export class Menus {
  constructor(settings, acciones) {
    this.settings = settings;
    this.pantallas = ['menu', 'pausa', 'ajustes', 'controles'];
    this.actual = null;
    this.volverA = 'menu';
    this.esperandoTecla = null;

    for (const boton of document.querySelectorAll('[data-accion]')) boton.addEventListener('click', () => acciones[boton.dataset.accion]());
    for (const boton of document.querySelectorAll('[data-abrir]')) {
      boton.addEventListener('click', () => {
        this.volverA = this.actual;
        this.mostrar(boton.dataset.abrir);
      });
    }
    for (const boton of document.querySelectorAll('[data-volver]')) boton.addEventListener('click', () => this.mostrar(this.volverA));
    $('restaurar').addEventListener('click', () => {
      settings.restaurarTeclas();
      this.#listarTeclas();
    });
    window.addEventListener('keydown', (e) => this.#tecla(e, acciones), true);
    this.#crearAjustes();
    this.#listarTeclas();
  }

  mostrar(id) {
    this.actual = id;
    this.esperandoTecla = null;
    for (const p of this.pantallas) $(p).hidden = p !== id;
    document.body.classList.toggle('con-menu', id !== null);
    if (id) $(id).querySelector('button:not([disabled]), input')?.focus();
  }

  permitirCargar(hay) {
    for (const boton of document.querySelectorAll('[data-accion="cargar"]')) boton.disabled = !hay;
  }

  mensaje(texto) {
    $('pausa-mensaje').textContent = texto;
  }

  #tecla(e, acciones) {
    if (this.esperandoTecla) {
      e.preventDefault();
      e.stopPropagation();
      if (e.code !== 'Escape') this.settings.cambiarTecla(this.esperandoTecla, e.code);
      const accion = this.esperandoTecla;
      this.esperandoTecla = null;
      this.#listarTeclas();
      $('lista-teclas').querySelector(`[data-tecla="${accion}"]`).focus();
      return;
    }
    if (e.code !== 'Escape' || !this.actual) return;
    if (this.actual === 'pausa') acciones.continuar();
    else if (this.actual !== 'menu') this.mostrar(this.volverA);
    e.stopPropagation();
  }

  #crearAjustes() {
    const lista = $('lista-ajustes');
    for (const [clave, d] of Object.entries(DEFINICION)) {
      const fila = document.createElement('label');
      fila.className = 'fila';
      const nombre = document.createElement('span');
      nombre.textContent = d.nombre;
      const control = document.createElement('input');
      control.id = `ajuste-${clave}`;
      const valor = document.createElement('output');
      if (typeof d.inicial === 'boolean') {
        control.type = 'checkbox';
        control.checked = this.settings.valores[clave];
        control.addEventListener('change', () => this.settings.cambiar(clave, control.checked));
      } else {
        Object.assign(control, { type: 'range', min: d.min, max: d.max, step: d.paso });
        control.value = this.settings.valores[clave];
        valor.textContent = control.value;
        control.addEventListener('input', () => {
          valor.textContent = control.value;
          this.settings.cambiar(clave, Number(control.value));
        });
      }
      fila.append(nombre, control, valor);
      lista.append(fila);
    }
  }

  #listarTeclas() {
    const lista = $('lista-teclas');
    lista.replaceChildren(...Object.entries(this.settings.teclas).map(([accion, codigo]) => {
      const fila = document.createElement('div');
      fila.className = 'fila';
      const nombre = document.createElement('span');
      nombre.textContent = NOMBRE_ACCION[accion];
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.dataset.tecla = accion;
      boton.textContent = nombreTecla(codigo);
      boton.setAttribute('aria-label', `${NOMBRE_ACCION[accion]}: ${nombreTecla(codigo)}. Cambiar tecla`);
      boton.addEventListener('click', () => {
        this.esperandoTecla = accion;
        boton.textContent = 'Pulsa una tecla';
      });
      fila.append(nombre, boton);
      return fila;
    }));
  }
}

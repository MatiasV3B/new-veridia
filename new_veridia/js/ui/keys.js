const ESPECIALES = {
  Space: 'Espacio', ShiftLeft: 'Mayús izq.', ShiftRight: 'Mayús der.', ControlLeft: 'Ctrl izq.', ControlRight: 'Ctrl der.',
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Tab: 'Tab', Enter: 'Intro', Backspace: 'Borrar',
};

export const nombreTecla = (codigo) => ESPECIALES[codigo] ?? codigo.replace(/^Key|^Digit/, '');

export const NOMBRE_ACCION = {
  adelante: 'Avanzar / acelerar', atras: 'Retroceder / marcha atrás', izquierda: 'Izquierda', derecha: 'Derecha',
  correr: 'Correr', agacharse: 'Agacharse', saltar: 'Saltar / freno', interactuar: 'Interactuar', vehiculo: 'Subir o bajar del vehículo',
  camara: 'Cambiar cámara', hombro: 'Cambiar hombro', mirarAtras: 'Mirar atrás',
  camIzquierda: 'Cámara a la izquierda', camDerecha: 'Cámara a la derecha', camArriba: 'Cámara arriba', camAbajo: 'Cámara abajo', pausa: 'Pausa',
};

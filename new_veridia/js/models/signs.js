import * as THREE from 'three';

/** Rótulo con texto: único sitio donde se usan texturas, dibujadas en un lienzo. */
export function crearRotulo(texto, ancho, alto, { fondo = '#15201d', color = '#f1d38a' } = {}) {
  const lienzo = document.createElement('canvas');
  lienzo.height = 128;
  lienzo.width = Math.round((128 * ancho) / alto);
  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, lienzo.width, 128);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, lienzo.width - 16, 112);
  ctx.fillStyle = color;
  ctx.font = '800 72px "Arial Narrow", "Roboto Condensed", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, lienzo.width / 2, 68, lienzo.width - 48);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: textura }));
}

/** Mural Morales: barrio, reloj y herramientas en formas planas. */
export function crearMural(ancho, alto) {
  const lienzo = document.createElement('canvas');
  lienzo.width = 1024;
  lienzo.height = Math.round((1024 * alto) / ancho);
  const c = lienzo.getContext('2d');
  const h = lienzo.height;
  c.fillStyle = '#d99a3f';
  c.fillRect(0, 0, 1024, h);
  c.fillStyle = '#b5452f';
  c.beginPath();
  c.arc(512, h, h * 0.86, Math.PI, 0);
  c.fill();
  c.fillStyle = '#22403b';
  [[0, 150], [120, 210], [250, 120], [700, 130], [810, 230], [930, 170]].forEach(([x, a]) => c.fillRect(x, h - a, 110, a));
  c.fillStyle = '#f0e2bd';
  c.beginPath();
  c.arc(512, h * 0.52, h * 0.3, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#22403b';
  c.lineWidth = 14;
  c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    c.beginPath();
    c.moveTo(512 + Math.cos(a) * h * 0.24, h * 0.52 + Math.sin(a) * h * 0.24);
    c.lineTo(512 + Math.cos(a) * h * 0.27, h * 0.52 + Math.sin(a) * h * 0.27);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(512, h * 0.52);
  c.lineTo(512, h * 0.32);
  c.moveTo(512, h * 0.52);
  c.lineTo(590, h * 0.6);
  c.stroke();
  c.fillStyle = '#f0e2bd';
  c.font = '800 74px "Arial Narrow", Arial, sans-serif';
  c.textAlign = 'center';
  c.fillText('MORALES', 512, h - 22);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshStandardMaterial({ map: textura, roughness: 0.95 }));
}

/** Props por código: apoyados en y=0, mirando a -Z, con las medidas de data/models.js. */
const farola = (m) => {
  m.tubo(0x3b4340, 0.09, 0.14, 5.2, 6, 0, 2.6, 0, { capa: 'metal' });
  m.tubo(0x2c3230, 0.2, 0.26, 0.4, 6, 0, 0.2, 0, { capa: 'metal' });
  m.caja(0x3b4340, 0.1, 0.1, 1.5, 0, 5.2, -0.7, { capa: 'metal' });
  m.caja(0x3b4340, 0.32, 0.14, 0.7, 0, 5.16, -1.3, { capa: 'metal' });
  m.caja(0xffcf8a, 0.24, 0.06, 0.56, 0, 5.1, -1.3, { capa: 'luz' });
};

const contenedor = (m) => {
  m.perfil(0x3f6b4c, [[-0.45, 0.18], [-0.52, 1.02], [0.52, 1.18], [0.45, 0.18]], 1.8);
  m.caja(0x2f5139, 1.9, 0.09, 1.12, 0, 1.12, 0, { rx: -0.15 });
  for (const x of [-0.6, 0, 0.6]) m.caja(0x355c41, 0.08, 0.75, 0.06, x, 0.3, -0.52);
  for (const [x, z] of [[-0.75, -0.32], [0.75, -0.32], [-0.75, 0.32], [0.75, 0.32]]) m.tubo(0x1f2221, 0.1, 0.1, 0.08, 7, x, 0.1, z, { rz: Math.PI / 2 });
};

const neon = (m) => {
  m.caja(0x1d2624, 1.4, 0.9, 0.08, 0, 0, 0.03);
  const verde = 0x63f0b0;
  const rojo = 0xff6a4d;
  for (const y of [0.06, 0.8]) m.caja(verde, 1.28, 0.05, 0.05, 0, y, -0.05, { capa: 'luz' });
  for (const x of [-0.64, 0.64]) m.caja(verde, 0.05, 0.79, 0.05, x, 0.06, -0.05, { capa: 'luz' });
  // Flecha hacia la puerta: se entiende sin texto.
  m.caja(rojo, 0.7, 0.07, 0.05, 0.08, 0.42, -0.05, { capa: 'luz' });
  m.caja(rojo, 0.32, 0.07, 0.05, -0.22, 0.52, -0.05, { capa: 'luz', rz: 0.7 });
  m.caja(rojo, 0.32, 0.07, 0.05, -0.22, 0.32, -0.05, { capa: 'luz', rz: -0.7 });
};

const toldo = (m) => {
  for (let i = 0; i < 7; i++) {
    m.en(-1.8 + i * 0.6, 0, 0, 0, () => {
      const color = i % 2 ? 0xe3d6b4 : 0xa8402e;
      m.perfil(color, [[0, 0.7], [-1.5, 0.2], [-1.5, 0.12], [0, 0.62]], 0.6);
      m.caja(color, 0.6, 0.24, 0.03, 0, -0.05, -1.5);
    });
  }
  for (const x of [-2, 2]) m.caja(0x3b4340, 0.05, 0.05, 1.5, x, 0.1, -0.75, { capa: 'metal' });
};

const puesto = (m) => {
  const frutas = [0xd9852b, 0xb8362b, 0x6c9a3a, 0xd8b93a, 0x7a3f63];
  m.caja(0x8a623e, 2.8, 0.85, 1.1, 0, 0, 0.1);
  m.caja(0x6d4a2d, 2.9, 0.08, 1.2, 0, 0.85, 0.1);
  for (let i = 0; i < 5; i++) {
    const x = -1.12 + i * 0.56;
    m.caja(0xb08a58, 0.5, 0.16, 0.8, x, 0.93, 0, { rx: 0.18 });
    for (let k = 0; k < 6; k++) m.tubo(frutas[i], 0.05, 0.1, 0.14, 5, x - 0.14 + (k % 3) * 0.14, 1.14, -0.18 + Math.floor(k / 3) * 0.28);
  }
  for (const x of [-1.38, 1.38]) for (const z of [-0.6, 0.65]) m.caja(0x54402c, 0.07, 2.2, 0.07, x, 0, z);
  for (let i = 0; i < 6; i++) {
    m.en(-1.25 + i * 0.5, 0, 0, 0, () => m.perfil(i % 2 ? 0xe3d6b4 : 0x2f7a6b, [[-0.75, 2.1], [0.1, 2.5], [0.75, 2.2], [0.75, 2.14], [0.1, 2.43], [-0.75, 2.03]], 0.5));
  }
};

const barrera = (m) => {
  m.perfil(0xb3ada0, [[-0.25, 0], [0.25, 0], [0.22, 0.2], [0.1, 0.45], [0.08, 1], [-0.08, 1], [-0.1, 0.45], [-0.22, 0.2]], 2);
  for (const x of [-0.7, 0, 0.7]) m.caja(0xd98a2b, 0.35, 0.22, 0.2, x, 0.68, 0);
};

const caja = (m) => {
  m.caja(0xb3392c, 0.72, 0.3, 0.36, 0, 0, 0, { capa: 'metal' });
  m.caja(0x8f2c22, 0.74, 0.08, 0.38, 0, 0.3, 0, { capa: 'metal' });
  m.caja(0x2a2d2d, 0.34, 0.05, 0.05, 0, 0.44, 0);
  for (const x of [-0.15, 0.15]) m.caja(0x2a2d2d, 0.04, 0.1, 0.05, x, 0.37, 0);
  for (const x of [-0.22, 0.22]) m.caja(0xd6cfa8, 0.08, 0.1, 0.03, x, 0.25, -0.18, { capa: 'metal' });
};

const banco = (m) => {
  m.caja(0x7a5636, 2.6, 0.1, 0.85, 0, 0.85, 0);
  for (const x of [-1.2, 1.2]) for (const z of [-0.34, 0.34]) m.caja(0x3d4543, 0.09, 0.85, 0.09, x, 0, z, { capa: 'metal' });
  m.caja(0x3d4543, 2.4, 0.05, 0.7, 0, 0.25, 0, { capa: 'metal' });
  for (let i = 0; i < 3; i++) m.caja([0x9b3b2e, 0x3f5f78, 0x6b6f70][i], 0.5, 0.3, 0.5, -0.8 + i * 0.75, 0.3, 0.05);
  m.caja(0x4d5a63, 0.28, 0.24, 0.3, 0.95, 0.95, -0.15, { capa: 'metal' });
  m.caja(0xa7adab, 0.4, 0.03, 0.06, -0.3, 0.95, -0.1, { capa: 'metal', ry: 0.5 });
  m.caja(0xc2452f, 0.3, 0.05, 0.05, 0.2, 0.95, 0.1, { ry: -0.6 });
};

const elevador = (m) => {
  for (const s of [-1, 1]) {
    m.caja(0x2d6a8a, 0.34, 3.4, 0.5, s * 1.7, 0, 0, { capa: 'metal' });
    m.caja(0xd6a63c, 0.7, 0.05, 1.3, s * 1.7, 0, 0);
    for (const z of [-1, 1]) m.caja(0xd6a63c, 0.9, 0.12, 0.16, s * 1.15, 1.72, z * 0.55, { capa: 'metal', ry: s * z * 0.6 });
  }
  m.caja(0x2d6a8a, 3.7, 0.22, 0.4, 0, 3.3, 0, { capa: 'metal' });
};

const lavadora = (m) => {
  m.caja(0xe4e2d8, 0.86, 1.1, 0.8, 0, 0, 0.02);
  m.caja(0x6f9489, 0.86, 0.18, 0.06, 0, 0.88, -0.4);
  m.tubo(0xb7bcb8, 0.3, 0.3, 0.07, 12, 0, 0.5, -0.4, { rx: Math.PI / 2, capa: 'metal' });
  m.tubo(0x2f474d, 0.23, 0.23, 0.09, 12, 0, 0.5, -0.41, { rx: Math.PI / 2, capa: 'vidrio' });
  m.caja(0x63f0b0, 0.1, 0.05, 0.03, 0.28, 0.95, -0.44, { capa: 'luz' });
};

export const DIBUJAR_PROP = { farola, contenedor, neon, toldo, puesto, barrera, caja, banco, elevador, lavadora };

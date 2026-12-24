// Bodegones por giro: lo que se fotografía a las 11:00. Medidas en unidades de la maqueta (≈ 1 m).
import * as THREE from '../vendor/three.module.min.js';
const M = (c, r = 0.7, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o });
const pon = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const torno = (p, seg = 56) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const caja = (w, h, d, r = 0.004) => { const s = new THREE.Shape(), x = -w / 2 + r, z = -d / 2 + r; s.moveTo(x, z); s.lineTo(-x, z); s.lineTo(-x, -z); s.lineTo(x, -z); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: h - r * 2, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3 }); g.rotateX(-Math.PI / 2); g.translate(0, r, 0); return g; };
const az = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

function taco() {
  const g = new THREE.Group(), R = 0.082, N = 28, K = 18, pos = [], idx = [], a = az(31);
  for (let i = 0; i <= N; i++) for (let j = -K; j <= K; j++) { const x = -R + 2 * R * i / N, m = Math.sqrt(Math.max(0, R * R - x * x)), b = m * j / K, u = Math.abs(b) / R, on = Math.sin(x * 60 + j) * 0.0012; pos.push(x, u * R * 0.93, Math.sign(b) * (0.007 + 0.024 * Math.sqrt(u)) + on); }
  for (let i = 0; i < N; i++) for (let j = 0; j < 2 * K; j++) { const p = i * (2 * K + 1) + j, q = p + 2 * K + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); t.setIndex(idx); t.computeVertexNormals(); pon(g, t, M('#e3b565', 0.8, { side: THREE.DoubleSide }));
  const cam = M('#f08a5d', 0.45), col = M('#eef0dc', 0.6), cil = M('#3f8a3a', 0.7), jit = M('#d8322a', 0.4);
  for (let i = 0; i < 6; i++) { const x = -0.05 + i * 0.02; pon(g, new THREE.TorusGeometry(0.0135, 0.0062, 10, 18, 4.2), cam, x, 0.058 + Math.sqrt(1 - (x / R) ** 2) * 0.017, (a() - 0.5) * 0.016, a() * 1.2, a() * 3, a() * 6); }
  for (let i = 0; i < 34; i++) { const x = (a() - 0.5) * 0.125; pon(g, new THREE.BoxGeometry(0.022, 0.0025, 0.004), i % 4 ? col : cil, x, 0.044 + Math.sqrt(Math.max(0, 1 - (x / R) ** 2)) * 0.024 + a() * 0.008, (a() - 0.5) * 0.03, a() * 2, a() * 6, a()); }
  for (let i = 0; i < 10; i++) { const x = (a() - 0.5) * 0.11; pon(g, new THREE.BoxGeometry(0.0065, 0.0065, 0.0065), jit, x, 0.062 + Math.sqrt(Math.max(0, 1 - (x / R) ** 2)) * 0.02, (a() - 0.5) * 0.026, a() * 3, a() * 3, 0); }
  return g;
}
const HACER = {
  restaurante(g) {
    const loza = M('#f7f6f3', 0.25); pon(g, torno([[0, 0.006], [0.07, 0.006], [0.085, 0.004], [0.13, 0.016], [0.158, 0.022], [0.16, 0.0245], [0.155, 0.0255], [0.125, 0.0195], [0.086, 0.0105], [0, 0.0105]], 72), loza);
    [-0.052, 0, 0.052].forEach((z, i) => { const t = taco(); t.position.set((i - 1) * 0.008, 0.011, z); t.rotation.set((i - 1) * 0.16, 0.06 * (i - 1), 0); g.add(t); });
    const lim = M('#9ccb3b', 0.4), pul = M('#dcecae', 0.5); for (const [x, z, r] of [[0.105, 0.075, 0.6], [0.12, 0.045, -0.5]]) { const q = new THREE.Group(); pon(q, new THREE.SphereGeometry(0.02, 24, 14, 0, Math.PI), lim); pon(q, new THREE.CircleGeometry(0.0184, 30), pul, 0, 0, -0.0005, 0, Math.PI); for (let i = 0; i < 8; i++) pon(q, new THREE.BoxGeometry(0.016, 0.0011, 0.0004), lim, Math.cos(i * 0.785) * 0.0085, Math.sin(i * 0.785) * 0.0085, -0.0009, 0, 0, i * 0.785); q.position.set(x, 0.03, z); q.rotation.set(0.85, r, 0, 'YXZ'); g.add(q); }
    pon(g, torno([[0, 0.003], [0.026, 0.003], [0.042, 0.018], [0.045, 0.036], [0.042, 0.036], [0.038, 0.02], [0, 0.012]]), M('#2b2b2b', 0.6), 0.2, 0, -0.1); pon(g, new THREE.CircleGeometry(0.0395, 32), M('#c2281d', 0.25), 0.2, 0.028, -0.1, -Math.PI / 2);
    pon(g, new THREE.CylinderGeometry(0.036, 0.03, 0.128, 40), M('#8e1030', 0.12), -0.17, 0.07, -0.13); pon(g, new THREE.CylinderGeometry(0.04, 0.0335, 0.16, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.05, transparent: true, opacity: 0.24, side: THREE.DoubleSide }), -0.17, 0.083, -0.13); for (const [x, z, r] of [[-0.18, -0.12, 0.5], [-0.158, -0.14, 1.1]]) pon(g, caja(0.024, 0.024, 0.024, 0.003), M('#ffffff', 0.05, { transparent: true, opacity: 0.55 }), x, 0.122, z, 0.4, r, 0.3); pon(g, new THREE.CylinderGeometry(0.0035, 0.0035, 0.2, 10), M('#111', 0.5), -0.157, 0.13, -0.122, 0.1, 0, -0.2);
  },
  barberia(g, marca) {
    pon(g, new THREE.CylinderGeometry(0.052, 0.052, 0.05, 56), M('#6b3410', 0.12), -0.02, 0.025, 0.04); pon(g, new THREE.CylinderGeometry(0.0545, 0.0545, 0.024, 56), M('#15110e', 0.3, { metalness: 0.4 }), -0.02, 0.063, 0.04); pon(g, new THREE.CylinderGeometry(0.0525, 0.0525, 0.026, 56, 1, true), marca, -0.02, 0.026, 0.04);
    const bro = new THREE.Group(); pon(bro, torno([[0, 0], [0.024, 0], [0.027, 0.006], [0.02, 0.02], [0.0125, 0.038], [0.017, 0.056], [0.019, 0.066], [0, 0.066]]), M('#111', 0.15)); pon(bro, new THREE.CylinderGeometry(0.0195, 0.0195, 0.009, 40), M('#d9b45a', 0.25, { metalness: 0.9 }), 0, 0.069, 0); pon(bro, torno([[0, 0.072], [0.0175, 0.072], [0.024, 0.1], [0.027, 0.12], [0.02, 0.132], [0, 0.136]]), M('#d9c9ad', 0.95)); bro.position.set(0.135, 0, -0.035); g.add(bro);
    const pe = new THREE.Group(), neg = M('#1a1a1a', 0.35); pon(pe, caja(0.2, 0.008, 0.013, 0.002), neg); for (let i = 0; i < 46; i++) pon(pe, new THREE.BoxGeometry(i < 23 ? 0.0024 : 0.0015, 0.005, 0.03), neg, -0.0955 + i * 0.00425, 0.004, 0.02); pe.position.set(0.02, 0.002, 0.14); pe.rotation.y = 0.28; g.add(pe);
    const na = new THREE.Group(), ac = M('#dfe3e6', 0.16, { metalness: 1 }); pon(na, caja(0.12, 0.004, 0.02, 0.0015), ac, 0.06, 0.004, 0); pon(na, caja(0.12, 0.01, 0.014, 0.003), M('#5a3218', 0.35), -0.055, 0, 0.004, 0, 0.4); pon(na, new THREE.CylinderGeometry(0.004, 0.004, 0.013, 16), M('#d9b45a', 0.2, { metalness: 1 }), 0, 0.007, 0); na.position.set(-0.16, 0, 0.12); na.rotation.y = 0.9; g.add(na);
    const to = M('#f4f2ee', 0.95); for (let i = 0; i < 3; i++) pon(g, caja(0.17, 0.022, 0.11, 0.01), to, -0.16, i * 0.022, -0.09, 0, 0.2 + i * 0.03); pon(g, caja(0.172, 0.0235, 0.022, 0.01), marca, -0.16, 0.044, -0.09, 0, 0.26);
  },
  tienda(g, marca) {
    const kr = M('#c89b67', 0.9), h = 0.2, w = 0.15, d = 0.075, bo = new THREE.Group(); pon(bo, new THREE.BoxGeometry(w, h, d, 1, 1, 1), kr, 0, h / 2, 0); pon(bo, new THREE.BoxGeometry(w - 0.006, 0.002, d - 0.006), M('#6d4e2c', 1), 0, h + 0.0005, 0); pon(bo, new THREE.CircleGeometry(0.036, 40), marca, 0, h * 0.52, d / 2 + 0.0006);
    for (const s of [-1, 1]) pon(bo, new THREE.TorusGeometry(0.032, 0.0026, 8, 30, Math.PI), M('#a77b48', 0.9), 0, h - 0.001, s * (d / 2 - 0.004)); bo.position.set(-0.11, 0, -0.07); bo.rotation.y = 0.32; g.add(bo);
    const ro = [M('#151515', 0.95), M('#f3f1ec', 0.95), marca]; for (let i = 0; i < 3; i++) { pon(g, caja(0.18, 0.024, 0.14, 0.011), ro[i], 0.11, i * 0.024, 0.02, 0, -0.2 + i * 0.04); } pon(g, new THREE.TorusGeometry(0.026, 0.004, 10, 32), M('#0a0a0a', 0.9), 0.1, 0.073, -0.03, Math.PI / 2, 0, 0);
    pon(g, caja(0.1, 0.055, 0.1, 0.002), M('#f7f7f5', 0.6), -0.03, 0, 0.13, 0, 0.5); pon(g, caja(0.105, 0.018, 0.105, 0.002), M('#ffffff', 0.6), -0.03, 0.045, 0.13, 0, 0.5); for (const r of [0.5, 0.5 + Math.PI / 2]) pon(g, new THREE.BoxGeometry(0.1062, 0.064, 0.012), marca, -0.03, 0.0315, 0.13, 0, r); for (const s of [-1, 1]) pon(g, new THREE.TorusGeometry(0.014, 0.0045, 10, 26), marca, -0.03 + s * 0.013, 0.072, 0.13 - s * 0.007, 0.3, 0.5, s * 0.7);
  },
  consultorio(g, marca) {
    pon(g, torno([[0, 0], [0.04, 0], [0.052, 0.075], [0.054, 0.08], [0.049, 0.08], [0.045, 0.068], [0, 0.068]]), M('#f5f4f1', 0.4), -0.15, 0, -0.09); const ho = M('#2f7a48', 0.5, { side: THREE.DoubleSide }), hg = new THREE.SphereGeometry(0.05, 20, 14); hg.scale(0.36, 1, 0.09); hg.translate(0, 0.05, 0); const a = az(9); for (let i = 0; i < 13; i++) pon(g, hg, ho, -0.15, 0.064, -0.09, 0.28 + a() * 0.55, 0, 0).rotation.set(0.25 + a() * 0.6, i * 0.49, 0, 'YXZ');
    pon(g, caja(0.17, 0.008, 0.23, 0.004), M('#8a5a34', 0.6), 0.075, 0, 0.03, 0, -0.18); pon(g, caja(0.152, 0.004, 0.2, 0.001), M('#ffffff', 0.7), 0.075, 0.008, 0.034, 0, -0.18); const pi = new THREE.Group(); for (let i = 0; i < 7; i++) pon(pi, new THREE.BoxGeometry(i % 3 === 2 ? 0.06 : 0.11, 0.0006, 0.0032), i ? M('#c9c9c9', 0.9) : marca, i % 3 === 2 ? -0.025 : 0, 0.0128, -0.05 + i * 0.019); pi.position.set(0.075, 0, 0.034); pi.rotation.y = -0.18; g.add(pi); pon(g, caja(0.05, 0.012, 0.018, 0.004), M('#c9ced2', 0.2, { metalness: 1 }), 0.094, 0.01, -0.076, 0, -0.18);
    pon(g, new THREE.CylinderGeometry(0.0045, 0.0045, 0.13, 14), marca, 0.155, 0.018, 0.06, Math.PI / 2, 0, 0.3); pon(g, new THREE.CylinderGeometry(0.031, 0.027, 0.075, 40), M('#cfe6f2', 0.05, { transparent: true, opacity: 0.7 }), -0.06, 0.042, 0.12); pon(g, new THREE.CylinderGeometry(0.034, 0.029, 0.115, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.04, transparent: true, opacity: 0.3, side: THREE.DoubleSide }), -0.06, 0.0585, 0.12);
  }
};
export function producto(giro, marca) { const g = new THREE.Group(); HACER[giro](g, marca); return g; }

export function equipo() {                                   // cámara en tripié y difusor
  const g = new THREE.Group(), n = M('#17181a', 0.5), me = M('#8d9196', 0.3, { metalness: 0.8 }), c = new THREE.Group();
  pon(c, caja(0.15, 0.1, 0.075, 0.012), n, 0, -0.05, 0); pon(c, caja(0.055, 0.035, 0.055, 0.008), n, 0, 0.045, 0); pon(c, new THREE.CylinderGeometry(0.036, 0.038, 0.075, 40), n, 0, 0, 0.07, Math.PI / 2); pon(c, new THREE.CylinderGeometry(0.0375, 0.0375, 0.008, 40), me, 0, 0, 0.085, Math.PI / 2); pon(c, new THREE.CylinderGeometry(0.03, 0.03, 0.004, 40), M('#0a1420', 0.03, { metalness: 0.5 }), 0, 0, 0.107, Math.PI / 2); pon(c, new THREE.CylinderGeometry(0.008, 0.008, 0.01, 16), M('#d9122e', 0.4), 0.05, 0.055, 0.01);
  g.camara = c; c.position.y = 1.14; g.add(c); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5, p = new THREE.CylinderGeometry(0.009, 0.007, 1.12, 10); p.translate(0, -0.56, 0); const m = pon(g, p, n, 0, 1.08, 0); m.rotation.set(0, a, 0.24, 'YXZ'); } pon(g, new THREE.CylinderGeometry(0.018, 0.018, 0.1, 16), me, 0, 1.06, 0);
  return g;
}

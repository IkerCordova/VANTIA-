// La cuadra: el logo de VANTIA extruido, con edificios de maqueta encima.
// Todo lo fijo se une en una sola malla y su oclusión ambiental se calcula en la GPU al cargar.
import * as THREE from '../vendor/three.module.min.js';

export const ALTO = 0.3;                       // altura de la banqueta
export const GIRO_LOCAL = 0.4737;              // la pata larga de la V respecto al eje Z
export const LOCAL = new THREE.Matrix4().makeRotationY(GIRO_LOCAL).setPosition(-5.03, 0, 0);
const DERECHA = new THREE.Matrix4().makeRotationY(-GIRO_LOCAL).setPosition(8.2, 0, -5);
const NADA = new THREE.Matrix4();
// 'vida': el material que toma el negocio cuando recibe su marca. m: 1 pintura, 2 madera, 3 planta, 4 metal
export const V = (hex, m = 1) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b, m]; }, SIN = [0, 0, 0, 0];
const MADERA = V('#a9744a', 2), OSCURA = V('#6d4630', 2), HERRERIA = V('#1b1b1d', 4), CAL = V('#f1e9dc'), HOJA = V('#5f8a4e', 3);
const px = (x, y) => [(x - 155) / 10, (y - 97.5) / 10];   // del logo (310 × 195) al mundo

export class Obra {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.dat = []; this.idx = []; this.marco = NADA; this.base = ALTO; this.demora = 0; this.tipo = 0; this.vid = []; this.viv = SIN; }
  sumar(geo, mat, color = 0.93) {
    const m = new THREE.Matrix4().multiplyMatrices(this.marco, mat || NADA), nm = new THREE.Matrix3().getNormalMatrix(m);
    const p = geo.attributes.position, n = geo.attributes.normal, v = new THREE.Vector3(), b = this.pos.length / 3;
    const c = Array.isArray(color) ? color : [color, color, color];
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m); this.pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); this.nor.push(v.x, v.y, v.z);
      this.col.push(c[0], c[1], c[2]); this.dat.push(this.base, this.demora, this.tipo); this.vid.push(...this.viv);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) this.idx.push(b + geo.index.getX(i));
    else for (let i = 0; i < p.count; i++) this.idx.push(b + i);
    geo.dispose();
  }
  caja(w, h, d, x, y, z, color, { ry = 0, rx = 0, rz = 0, paso = 0.4 } = {}) {           // y = apoyo
    const s = l => Math.max(1, Math.min(26, Math.ceil(l / paso)));
    this.sumar(new THREE.BoxGeometry(w, h, d, s(w), s(h), s(d)),
      new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y + h / 2 + this.piso, z), color);
  }
  cil(r0, r1, h, x, y, z, color, seg = 18, { rx = 0, rz = 0 } = {}) {
    this.sumar(new THREE.CylinderGeometry(r0, r1, h, seg, Math.max(1, Math.min(12, Math.ceil(h / 0.4)))),
      new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz)).setPosition(x, y + h / 2 + this.piso, z), color);
  }
  copa(r, x, y, z, color, det = 5) {                       // follaje: esfera con relieve
    const g = new THREE.IcosahedronGeometry(r, det), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), f = azar() * 9;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).divideScalar(r); const k = 1 + 0.1 * Math.sin(v.x * 7 + f) * Math.sin(v.y * 6 + f * 2) + 0.07 * Math.sin(v.z * 13 + f) * Math.cos(v.x * 11 - f) + 0.05 * Math.sin(v.y * 19 + v.z * 17 + f); p.setXYZ(i, v.x * r * k, v.y * r * k * 0.86, v.z * r * k); n.setXYZ(i, v.x, v.y, v.z); }
    const t = this.tipo; this.tipo = 4; this.sumar(g, new THREE.Matrix4().makeTranslation(x, y + this.piso, z), color); this.tipo = t;
  }
  bola(r, x, y, z, color, det = 2, sy = 1) {
    const g = new THREE.IcosahedronGeometry(r, det); g.scale(1, sy, 1); g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
    this.sumar(g, new THREE.Matrix4().makeTranslation(x, y + this.piso, z), color);
  }
  get piso() { return this.base; }
  geometria() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aD', new THREE.Float32BufferAttribute(this.dat, 3)); g.setAttribute('aV', new THREE.Float32BufferAttribute(this.vid, 4));
    g.setIndex(this.idx);
    return g;
  }
}

/* ---------- la V ---------- */
const bez = (a, b, c, d, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
const enY = (pts, y) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); } return pts[pts.length - 1][0]; };
const PIEZAS = [
  { izq: [[0, 0], [85.5, 166.8], ...bez([85.5, 166.8], [97, 188], [113, 195], [139, 195])], der: [...bez([74, 0], [100, 0], [114, 10], [124, 29]), [208.5, 195]], y0: 0, y1: 195, xs: [0, 74], xi: [139, 208.5] },
  { izq: [...bez([187, 28], [197, 8], [214, 0], [236, 0]).reverse(), [155.5, 89.8]], der: [[310, 0], [264.2, 89.8]], y0: 0, y1: 89.8, xs: [236, 310], xi: [155.5, 264.2] }
];
function losa(o, P) {
  const filas = [], H = P.y1 - P.y0, cerca = [0, 0.6, 1.6, 3, 5, 7.5, 10.5, 14];
  for (const d of cerca) { filas.push(P.y0 + d); filas.push(P.y1 - d); }
  for (let y = 18; y < H - 15; y += 3.4) filas.push(P.y0 + y);
  filas.sort((a, b) => a - b);
  const L = filas.map(y => [y === P.y0 ? P.xs[0] : y === P.y1 ? P.xi[0] : enY(P.izq, y), y]), R = filas.map(y => [y === P.y0 ? P.xs[1] : y === P.y1 ? P.xi[1] : enY(P.der, y), y]);
  // contorno en sentido horario visto desde arriba
  const cont = [...R.map((p, i) => ({ p, i, s: 'R' })), ...L.map((p, i) => ({ p, i, s: 'L' })).reverse()], N = cont.length;
  const seg = cont.map((c, i) => { const a = c.p, b = cont[(i + 1) % N].p, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l * -1, dx / l * -1]; });
  const bis = 0.55, dentro = {};
  cont.forEach((c, i) => { const n0 = seg[(i + N - 1) % N], n1 = seg[i]; let nx = n0[0] + n1[0], ny = n0[1] + n1[1]; const k = 1 + n0[0] * n1[0] + n0[1] * n1[1]; nx /= Math.max(k, 0.5); ny /= Math.max(k, 0.5); c.d = [c.p[0] - nx * bis, c.p[1] - ny * bis]; dentro[c.s + c.i] = c.d; });
  const pos = [], nor = [], idx = [], C = 40;
  filas.forEach((_, i) => { const a = dentro['L' + i], b = dentro['R' + i]; for (let j = 0; j <= C; j++) { const t = j / C, [x, z] = px(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); pos.push(x, ALTO, z); nor.push(0, 1, 0); } });
  for (let i = 0; i < filas.length - 1; i++) for (let j = 0; j < C; j++) { const a = i * (C + 1) + j; idx.push(a, a + C + 1, a + 1, a + 1, a + C + 1, a + C + 2); }
  cont.forEach((c, i) => {
    const e = cont[(i + 1) % N], suave = (m, n) => m[0] * n[0] + m[1] * n[1] > 0.85, pr = seg[(i + N - 1) % N], se = seg[i], nx = seg[(i + 1) % N];
    const n0 = suave(pr, se) ? [pr[0] + se[0], pr[1] + se[1]] : se, n1 = suave(se, nx) ? [se[0] + nx[0], se[1] + nx[1]] : se;
    const V = (p, y, n, up) => { const [x, z] = px(p[0], p[1]), l = Math.hypot(n[0], n[1], up); pos.push(x, y, z); nor.push(n[0] / l, up / l, n[1] / l); return pos.length / 3 - 1; };
    const q = (a, b, c2, d) => idx.push(a, b, c2, a, c2, d), b1 = ALTO - 0.055;
    q(V(c.d, ALTO, n0, 1), V(e.d, ALTO, n1, 1), V(e.p, b1, n1, 1), V(c.p, b1, n0, 1));
    const T = 4; for (let k = 0; k < T; k++) { const y0 = b1 * (1 - k / T), y1 = b1 * (1 - (k + 1) / T); q(V(c.p, y0, n0, 0), V(e.p, y0, n1, 0), V(e.p, y1, n1, 0), V(c.p, y1, n0, 0)); }
  });
  // orienta los triángulos según su normal
  const v = i => new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
  for (let i = 0; i < idx.length; i += 3) { const a = v(idx[i]), n = v(idx[i + 1]).sub(a).cross(v(idx[i + 2]).sub(a)); if (n.x * nor[idx[i] * 3] + n.y * nor[idx[i] * 3 + 1] + n.z * nor[idx[i] * 3 + 2] < 0) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  o.sumar(g, null, 0.95);
}

function piso(o) {
  const eje = m => { const a = [-320, -160, -90, -60, -44, -34]; for (let v = -m; v <= m + 1e-6; v += 0.42) a.push(v); return [...a, 34, 44, 60, 90, 160, 320]; };
  const X = eje(23), Z = eje(18), pos = [], nor = [], idx = [];
  for (const z of Z) for (const x of X) { pos.push(x, 0, z); nor.push(0, 1, 0); }
  for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < X.length - 1; j++) { const a = i * X.length + j, b = a + X.length; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  o.sumar(g, null, 0.9);
}

/* ---------- piezas de la cuadra ---------- */
function tinaco(o, x, y, z) {
  o.caja(0.62, 0.34, 0.62, x, y, z, 0.86, { paso: 0.3 });
  o.cil(0.27, 0.27, 0.5, x, y + 0.34, z, 0.8); o.cil(0.1, 0.27, 0.14, x, y + 0.84, z, 0.8); o.cil(0.09, 0.09, 0.05, x, y + 0.98, z, 0.78);
}
function arbol(o, x, z, e = 1, y = 0) {
  o.cil(0.36 * e, 0.36 * e, 0.05, x, y, z, 0.7, 28); o.viv = V('#6f5440', 1); o.cil(0.03 * e, 0.062 * e, 1.2 * e, x, y, z, 0.74, 10);
  for (const [rx, rz, dx, dz] of [[0.5, 0.2, 0.05, 0.16], [-0.42, -0.45, -0.13, -0.12]]) o.cil(0.014 * e, 0.026 * e, 0.6 * e, x + dx * e, y + 0.95 * e, z + dz * e, 0.74, 7, { rx, rz });
  o.viv = HOJA; for (const [dx, dy, dz, r] of [[0, 1.72, 0, 0.5], [0.34, 1.48, 0.12, 0.34], [-0.33, 1.5, -0.16, 0.36], [0.08, 2.08, -0.08, 0.36], [-0.12, 1.42, 0.34, 0.3], [0.16, 1.5, -0.36, 0.3], [-0.3, 1.86, 0.18, 0.27], [0.32, 1.86, -0.14, 0.27]]) o.copa(r * e, x + dx * e, y + dy * e, z + dz * e, 0.88, r > 0.4 ? 6 : 5);
  o.viv = SIN;
}
function silla(o, x, z, ry) {
  const m = o.marco; o.marco = new THREE.Matrix4().multiplyMatrices(m, new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z));
  o.viv = HERRERIA; for (const a of [-1, 1]) for (const b of [-1, 1]) o.cil(0.011, 0.011, b < 0 ? 0.78 : 0.42, a * 0.17, 0, b * 0.17, 0.82, 8);
  o.viv = MADERA; o.caja(0.38, 0.03, 0.38, 0, 0.42, 0, 0.88, { paso: 0.2 }); o.caja(0.36, 0.13, 0.018, 0, 0.63, -0.17, 0.88, { paso: 0.2 });
  o.viv = SIN; o.marco = m;
}
export const MESAS = { foto: [2.75, -2.35], qr: [3.05, -0.55], extra: [3.35, 3.35] };
export const ALTO_MESA = ALTO + 0.76;
function mesa(o, [x, z], sillas) {
  o.viv = HERRERIA; o.cil(0.24, 0.26, 0.03, x, 0, z, 0.8, 32); o.cil(0.025, 0.025, 0.72, x, 0.02, z, 0.8, 14); o.viv = V('#c08d5c', 2); o.cil(0.43, 0.43, 0.035, x, 0.725, z, 0.95, 64); o.viv = SIN;
  for (const a of sillas) silla(o, x + Math.sin(a) * 0.62, z + Math.cos(a) * 0.62, a + Math.PI);
}
let VID = null;
function auto(o, x, z, ry) {
  const m = o.marco, b = o.base; o.base = 0; o.marco = new THREE.Matrix4().multiplyMatrices(m, new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z));
  const s = new THREE.Shape(); s.moveTo(-1.75, 0.24); s.lineTo(-1.78, 0.62); s.quadraticCurveTo(-1.7, 0.78, -1.35, 0.8); s.lineTo(-0.95, 0.84); s.quadraticCurveTo(-0.6, 1.24, -0.25, 1.27); s.lineTo(0.55, 1.27); s.quadraticCurveTo(0.95, 1.22, 1.2, 0.88); s.quadraticCurveTo(1.72, 0.84, 1.76, 0.6); s.lineTo(1.76, 0.24); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.32, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, -0.66);
  o.sumar(g, null, 0.88);
  if (VID) { const e = VID.base, mm = VID.marco, d = VID.demora; VID.base = 0; VID.marco = o.marco; VID.demora = o.demora; for (const l of [-1, 1]) { VID.caja(0.62, 0.27, 0.02, -0.42, 0.9, l * 0.765, 0, { paso: 2 }); VID.caja(0.56, 0.27, 0.02, 0.38, 0.9, l * 0.765, 0, { paso: 2 }); } VID.caja(0.02, 0.34, 1.16, -0.86, 0.86, 0, 0, { rz: -0.72, paso: 2 }); VID.caja(0.02, 0.34, 1.16, 1.05, 0.88, 0, 0, { rz: 0.72, paso: 2 }); VID.base = e; VID.marco = mm; VID.demora = d; }
  for (const a of [-1.1, 1.08]) for (const l of [-1, 1]) o.cil(0.29, 0.29, 0.2, a, -0.1 + 0.29, l * 0.68, 0.35, 24, { rx: Math.PI / 2 });
  o.marco = m; o.base = b;
}
function poste(o, luces, x, z, dx) {
  o.cil(0.03, 0.05, 3.1, x, 0, z, 0.72, 10); o.caja(Math.abs(dx) + 0.06, 0.05, 0.07, x + dx / 2, 3.08, z, 0.72); luces.caja(0.34, 0.035, 0.15, x + dx, 3.03, z, 1, { paso: 1 });
}
export function autoGeo() { const v = VID, o = new Obra(), g = VID = new Obra(); auto(o, 0, 0, 0); VID = v; return [o.geometria(), g.geometria()]; }
// edificio con retícula de ventanas en las cuatro caras
function edificio(o, vid, { x0, x1, z0, z1, h, pisos, color = 0.92, prob = 0.6, tin = true, demora = 0.3, balcon = false }) {
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hp = h / pisos;
  o.demora = vid.demora = demora;
  o.caja(w, h, d, cx, 0, cz, color, { paso: 0.45 });
  for (const [bx, bz, bw, bd] of [[cx, z0 + 0.06, w, 0.12], [cx, z1 - 0.06, w, 0.12], [x0 + 0.06, cz, 0.12, d], [x1 - 0.06, cz, 0.12, d]]) o.caja(bw, 0.26, bd, bx, h, bz, color);
  for (let p = 1; p < pisos; p++) o.caja(w + 0.06, 0.05, d + 0.06, cx, p * hp - 0.03, cz, color - 0.03);
  const cara = (n, largo, fn) => { const c = Math.max(1, Math.round(largo / 1.05)), paso = largo / c; for (let p = 0; p < pisos; p++) for (let i = 0; i < c; i++) fn((i + 0.5) * paso - largo / 2, p * hp + hp * 0.3, hp * 0.46); };
  const pone = (x, y, z, ww, hh, dd) => { const r = azar(); vid.enc = r < prob ? 0.45 + azar() * 0.55 : 0; vid.caja(ww, hh, dd, x, y, z, vid.enc, { paso: 2 }); const lz = dd > ww, l = Math.max(ww, dd), m = color - 0.04; for (const q of [-1, 1]) o.caja(lz ? 0.075 : 0.04, hh + 0.05, lz ? 0.04 : 0.075, x + (lz ? 0 : q * (l / 2 + 0.018)), y - 0.01, z + (lz ? q * (l / 2 + 0.018) : 0), m, { paso: 1 }); o.caja(lz ? 0.085 : l + 0.1, 0.045, lz ? l + 0.1 : 0.085, x, y + hh, z, m, { paso: 1 }); o.caja(lz ? 0.045 : 0.018, hh, lz ? 0.018 : 0.045, x, y, z, m - 0.1, { paso: 1 }); if (hh > 0.5) o.caja(lz ? 0.045 : l, 0.018, lz ? l : 0.045, x, y + hh * 0.68, z, m - 0.1, { paso: 1 }); };
  for (const s of [-1, 1]) {
    const zz = s < 0 ? z0 : z1, xx = s < 0 ? x0 : x1;
    cara(0, w, (u, y, hh) => { pone(cx + u, y, zz + s * 0.012, 0.52, hh, 0.03); o.caja(0.6, 0.035, 0.09, cx + u, y - 0.05, zz + s * 0.03, color - 0.05); });
    cara(0, d, (u, y, hh) => { pone(xx + s * 0.012, y, cz + u, 0.03, hh, 0.52); o.caja(0.09, 0.035, 0.6, xx + s * 0.03, y - 0.05, cz + u, color - 0.05); if (balcon && y > hp && s < 0) { o.caja(0.42, 0.05, 0.82, xx - 0.2, y - 0.16, cz + u, color); o.caja(0.025, 0.34, 0.82, xx - 0.4, y - 0.12, cz + u, color - 0.03); } });
  }
  for (const [bx, bz, bw, bd] of [[cx, z0, w + 0.1, 0.1], [cx, z1, w + 0.1, 0.1], [x0, cz, 0.1, d + 0.1], [x1, cz, 0.1, d + 0.1]]) o.caja(bw, 0.05, bd, bx, h + 0.26, bz, color + 0.02, { paso: 0.5 });
  if (tin) tinaco(o, x0 + w * 0.28, h, z0 + d * 0.3);
  o.caja(0.5, 0.3, 0.32, x0 + w * 0.3, h, z0 + d * 0.8, 0.78, { paso: 0.2 }); o.cil(0.11, 0.11, 0.03, x0 + w * 0.3, h + 0.3, z0 + d * 0.8, 0.55, 20); o.cil(0.03, 0.03, 0.5, x0 + w * 0.88, h, z0 + d * 0.2, 0.7, 8);
  { const pz = z0 + d * 0.5; o.caja(0.06, Math.min(2, hp * 0.92), 0.92, x1 + 0.02, 0, pz, color - 0.07, { paso: 0.3 }); o.caja(0.03, Math.min(1.86, hp * 0.86), 0.76, x1 + 0.055, 0, pz, 0.5, { paso: 0.3 }); o.caja(0.46, 0.05, 1.25, x1 + 0.22, Math.min(2.1, hp * 0.96), pz, color - 0.02, { paso: 0.2 }); }
  o.caja(0.95, 0.75, 0.85, x0 + w * 0.7, h, z0 + d * 0.66, color - 0.02);
  o.demora = vid.demora = 0;
}
let semilla = 7; const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };

/* ---------- la cuadra completa ---------- */
export const ESPEC = { x: -0.5, y: ALTO + 5.75, z: 5.5, w: 4.4, h: 2.2 };          // espectacular
export const LETRERO = { x: 0.985, y: ALTO + 2.52, z: 0, w: 5.3, h: 0.62 };
export function construir() {
  semilla = 7;
  const o = new Obra(), vid = VID = new Obra(), luz = new Obra();
  o.base = 0; o.tipo = 3; piso(o); o.tipo = 2; PIEZAS.forEach(p => losa(o, p)); o.tipo = 0; o.base = ALTO;

  /* el local */
  for (const k of [o, vid, luz]) k.marco = LOCAL;
  o.demora = 0;
  const X = 0.9, F = -3.9, Z = 3;
  o.viv = V('#b48a62', 2); o.caja(X - F, 0.04, 2 * Z, (X + F) / 2, 0, 0, 0.8); o.viv = V('#e6d9c5');                                    // piso interior
  o.caja(0.16, 3.2, 2 * Z, F + 0.08, 0, 0, 0.93, { paso: 0.3 }); o.viv = CAL;
  for (const s of [-1, 1]) o.caja(X - F, 3.2, 0.16, (X + F) / 2, 0, s * (Z - 0.08), 0.93, { paso: 0.3 });
  o.caja(X - F, 0.16, 2 * Z, (X + F) / 2, 3.05, 0, 0.93, { paso: 0.35 });                  // losa
  o.viv = OSCURA; o.caja(0.16, 0.845, 2 * Z + 0.012, X - 0.066, 2.35, 0, 0.94, { paso: 0.25 }); o.viv = CAL;                     // dintel
  for (const [bx, bz, bw, bd] of [[(X + F) / 2, -Z + 0.07, X - F, 0.14], [(X + F) / 2, Z - 0.07, X - F, 0.14], [F + 0.07, 0, 0.14, 2 * Z], [X - 0.07, 0, 0.14, 2 * Z]]) o.caja(bw, 0.34, bd, bx, 3.2, bz, 0.93, { paso: 0.3 });
  o.viv = OSCURA; o.caja(0.16, 0.5, 3.6, X - 0.08, 0, -0.85, 0.94, { paso: 0.25 }); o.viv = CAL;                       // antepecho
  for (const z of [-2.82, 1.1, 2.62]) o.caja(0.16, 2.35, z < 0 ? 0.36 : z > 2 ? 0.76 : 0.3, X - 0.08, 0, z, 0.94, { paso: 0.25 });
  o.viv = HERRERIA; for (const z of [-1.72, -0.8, 0.12]) o.caja(0.05, 1.85, 0.05, X - 0.06, 0.5, z, 0.35);  // cancelería
  o.caja(0.05, 0.05, 3.6, X - 0.06, 1.72, -0.85, 0.35);
  // barra, repisas, cuadros y lámparas
  o.viv = MADERA; o.caja(0.62, 1.02, 3.2, -1.7, 0, -0.9, 0.86, { paso: 0.3 }); o.viv = V('#f3f0ea'); o.caja(0.76, 0.05, 3.34, -1.7, 1.02, -0.9, 0.96, { paso: 0.3 });
  for (const y of [1.3, 1.78, 2.26]) { o.viv = MADERA; o.caja(0.3, 0.035, 3.2, F + 0.31, y, -0.9, 0.75); for (let i = 0; i < 16; i++) { const h = 0.16 + azar() * 0.2, r = 0.04 + azar() * 0.035; o.viv = V(['#8a4b1c', '#3c5a43', '#e9dcc3', '#2c2523', '#b8793a'][Math.floor(azar() * 5)]); o.cil(r * 0.8, r, h, F + 0.31, y + 0.035, -2.35 + i * 0.193, 0.62 + azar() * 0.32, 10); } }
  o.viv = HERRERIA; for (const z of [-2, -0.9, 0.2]) { o.cil(0.006, 0.006, 0.75, -1.5, 2.3, z, 0.4, 5); luz.bola(0.1, -1.5, 2.26, z, 1, 2); }
  luz.caja(2.9, 0.03, 0.07, -1.4, 2.98, 2.2, 0.8, { paso: 3 }); luz.caja(2.9, 0.03, 0.07, -1.4, 2.98, -2.6, 0.8, { paso: 3 });
  // puerta y vidrios
  o.caja(0.05, 2.3, 0.06, X - 0.06, 0, 1.28, 0.3); o.caja(0.05, 2.3, 0.06, X - 0.06, 0, 2.22, 0.3); o.caja(0.05, 0.06, 0.95, X - 0.06, 2.27, 1.75, 0.3); o.caja(0.07, 0.5, 0.025, X, 0.95, 2.12, 0.3); o.viv = SIN;
  // azotea
  tinaco(o, -2.9, 3.2, -1.9); o.caja(0.8, 0.5, 0.6, -0.9, 3.2, 1.7, 0.84); o.cil(0.012, 0.012, 1.5, -3.4, 3.2, 2.4, 0.5, 5); o.caja(0.5, 0.01, 0.01, -3.4, 4.45, 2.4, 0.5); o.caja(0.36, 0.01, 0.01, -3.4, 4.25, 2.4, 0.5);
  // toldo: franjas con el color de la marca (tipo 1)
  const T = 14, tw = 5.7 / T;
  for (let i = 0; i < T; i++) { o.tipo = i % 2 ? 0 : 1; const z = -2.85 + tw * (i + 0.5); o.caja(1.28, 0.03, tw, X + 0.6, 2.2, z, 0.96, { rz: -0.33, paso: 0.2 }); o.caja(0.022, 0.2, tw, X + 1.205, 1.81, z, 0.96, { paso: 0.1 }); }
  o.tipo = 0; o.viv = HERRERIA; for (const z of [-2.7, 2.7]) o.caja(1.2, 0.025, 0.025, X + 0.6, 1.97, z, 0.4); o.viv = SIN;
  // terraza
  mesa(o, MESAS.foto, [2.2, 4.1]); mesa(o, MESAS.qr, [0.35, 2.75, 4.7]); mesa(o, MESAS.extra, [0.2, 2.1, 4.2]);
  for (const [x, z, l] of [[4.35, -2.6, 2.6], [4.35, 3.95, 1.6]]) { o.viv = V('#2b2b2d'); o.caja(0.34, 0.42, l, x, 0, z, 0.84, { paso: 0.25 }); o.viv = HOJA; for (let i = 0; i < l / 0.2; i++) o.copa(0.13 + azar() * 0.08, x + (azar() - 0.5) * 0.16, 0.48 + azar() * 0.16, z - l / 2 + 0.12 + i * 0.198, 0.88, 4); o.viv = SIN; }
  for (const z of [-3.2, 3.2]) { o.viv = V('#d8d2c8'); o.cil(0.22, 0.16, 0.42, 1.35, 0, z, 0.86, 30); o.viv = HOJA; for (let i = 0; i < 7; i++) o.copa(0.15 + azar() * 0.08, 1.35 + (azar() - 0.5) * 0.26, 0.58 + i * 0.09, z + (azar() - 0.5) * 0.26, 0.88, 7); o.viv = SIN; }
  for (const s of [-1, 1]) o.viv = HERRERIA, o.caja(0.5, 0.92, 0.03, 4.15, 0, 0.62 + s * 0.13, 0.32, { rx: s * -0.26, paso: 0.3 });   // pizarrón de caballete
  // focos en serie sobre la terraza
  o.viv = HERRERIA; const alto = 3.78, P = [[4.5, -4], [4.5, 4.9]]; for (const [x, z] of P) o.cil(0.025, 0.03, alto + 0.05, x, 0, z, 0.5, 8);
  const guia = (a, b, n) => { for (let i = 0; i <= n; i++) { const t = i / n, y = a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * 0.2, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t; if (i % 3 === 1) luz.bola(0.036, x, y - 0.05, z, 1, 1); if (i < n) { const u = (i + 1) / n, q = new THREE.Vector3(a[0] + (b[0] - a[0]) * u - x, a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * 0.2 - y, a[2] + (b[2] - a[2]) * u - z), g = new THREE.CylinderGeometry(0.006, 0.006, q.length(), 4, 1); o.sumar(g, new THREE.Matrix4().compose(new THREE.Vector3(x, y + ALTO, z).addScaledVector(q, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().normalize()), new THREE.Vector3(1, 1, 1)), 0.25); } } };
  guia([X + 0.02, 3.42, -2.9], [4.5, alto, -4], 24); guia([X + 0.02, 3.42, 2.9], [4.5, alto, 4.9], 26); guia([4.5, alto, -4], [4.5, alto, 4.9], 45); o.viv = SIN;

  /* vecinos en la pata larga */
  edificio(o, vid, { x0: -4.2, x1: 0.7, z0: -8.7, z1: -3.55, h: 4.7, pisos: 3, color: 0.89, demora: 0.35 });
  edificio(o, vid, { x0: -4.2, x1: -0.9, z0: -10.9, z1: -8.95, h: 2.7, pisos: 1, color: 0.93, demora: 0.5 });
  edificio(o, vid, { x0: -3.2, x1: 0.8, z0: 3.6, z1: 7.4, h: 4, pisos: 2, color: 0.9, demora: 0.45, tin: false });
  // espectacular sobre la azotea del vecino
  { const E = ESPEC, x = E.x - 0.14; o.demora = 0.62; for (const z of [-1.7, 0, 1.7]) { o.cil(0.05, 0.05, E.y + E.h / 2 - 4.05 - ALTO, x - 0.1, 4, E.z + z, 0.6, 10); o.cil(0.032, 0.032, 1.7, x - 0.62, 3.95, E.z + z, 0.6, 8, { rz: -0.62 }); } o.caja(0.14, E.h + 0.16, E.w + 0.16, x, E.y - E.h / 2 - 0.08 - ALTO, E.z, 0.8, { paso: 0.4 }); o.caja(0.42, 0.03, E.w, x + 0.26, E.y - E.h / 2 - 0.2 - ALTO, E.z, 0.6, { paso: 0.4 }); for (const z of [-1.5, -0.5, 0.5, 1.5]) { o.caja(0.6, 0.025, 0.025, x + 0.42, E.y + E.h / 2 + 0.16 - ALTO, E.z + z, 0.5); luz.caja(0.09, 0.05, 0.24, x + 0.74, E.y + E.h / 2 + 0.1 - ALTO, E.z + z, 1, { paso: 1 }); } o.demora = 0; }
  o.demora = 0.6; arbol(o, 3.4, -5.6, 1.1); arbol(o, 3.2, -8, 1.25); arbol(o, 1.9, 8.8, 1.2); arbol(o, 3.4, 10.4, 1.05); arbol(o, 0.4, 9.2, 0.9);
  o.caja(1.5, 0.07, 0.42, 2.9, 0.42, 7.2, 0.82); for (const x of [2.35, 3.45]) o.caja(0.07, 0.42, 0.36, x, 0, 7.2, 0.78);
  poste(o, luz, 4.55, -6.8, -0.8); poste(o, luz, 4.55, 6.3, -0.8);
  auto(o, 6.05, -5.2, Math.PI / 2); auto(o, 6.05, 7.6, -Math.PI / 2);

  /* la pieza derecha: donde viven los clientes */
  for (const k of [o, vid, luz]) k.marco = DERECHA;
  edificio(o, vid, { x0: -3.6, x1: -0.5, z0: -2.1, z1: 1.7, h: 5.6, pisos: 4, color: 0.92, balcon: true, demora: 0.55 });
  edificio(o, vid, { x0: 0.7, x1: 3.9, z0: -3.3, z1: 0, h: 3.6, pisos: 2, color: 0.88, demora: 0.65 });
  edificio(o, vid, { x0: 0.9, x1: 3.5, z0: 1, z1: 2.7, h: 4.7, pisos: 3, color: 0.94, tin: false, demora: 0.75 });
  o.demora = 0.7; arbol(o, -4.1, 2.9, 1); arbol(o, -1.6, 3, 0.9); arbol(o, 0.1, -2.6, 1.1); arbol(o, 0.1, 1.5, 0.75); arbol(o, -3.2, 4.1, 0.8);
  poste(o, luz, -4.3, 0.4, -0.7);
  return { obra: o.geometria(), vidrios: vid.geometria(), luces: luz.geometria() };
}

/* pausa corta que no se frena cuando la pestaña está atrás */
export const respira = () => new Promise(f => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); f(); }; c.port2.postMessage(0); });

/* ---------- cerro en curvas de nivel ---------- */
export function cerro() {
  const o = new Obra(); o.base = 0; o.tipo = 0;
  const capas = 15; semilla = 41; const f = Array.from({ length: 7 }, (_, i) => [i + 2, azar() * 6.28, (azar() * 0.5 + 0.5) / (i + 2)]);
  for (let k = 0; k < capas; k++) {
    const t = k / capas, s = new THREE.Shape(), R = 33 * Math.pow(1 - t, 1.15) + 1.2;
    for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2; let r = 1; for (const [n, p, m] of f) r += Math.sin(a * n + p + t * 1.6) * m * 0.36; const x = Math.cos(a) * R * r * 1.45 + t * 6, y = Math.sin(a) * R * r * 0.8; i ? s.lineTo(x, y) : s.moveTo(x, y); }
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.02, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, k * 1.02, 0); o.sumar(g, null, 0.9);
  }
  return o.geometria();
}

/* ---------- materiales con crecimiento y oclusión ---------- */
export const U = { uCrece: { value: 0 }, uMono: { value: 6 }, uMarca: { value: new THREE.Color('#d9122e') }, uPiso: { value: 1 }, uAO: { value: null }, uAOancho: { value: 512 }, uNoche: { value: 0 }, uLuz: { value: 0 }, uDia: { value: 1 }, uVida: { value: 0 }, uOnda: { value: new THREE.Vector4(0, 0, 0, 0) }, uCentro: { value: new THREE.Vector3(1.6, 2.2, 0).applyMatrix4(LOCAL) }, uPulso: { value: 0 }, uCorte: { value: 1 }, uPort: { value: new THREE.Vector2(1, 0) } };
// el frente que recorre el local cuando se aplica la marca; vida(p) también lo usan el letrero y el pizarrón
export const VIDA = 'uniform float uVida;uniform vec3 uCentro;float vida(vec3 p){return smoothstep(0.,.5,uVida*13.5-distance(p,uCentro));}float filo(vec3 p){float d=uVida*13.5-distance(p,uCentro)-.2;return exp(-d*d*9.)*step(.004,uVida)*step(uVida,.985);}';
const DEF = `uniform float uCrece,uMono;attribute vec3 aD;
vec3 deforma(vec3 p){if(aD.z>2.5&&aD.z<3.5)return p;if(aD.z>1.5&&aD.z<2.5){p.y*=uMono;return p;}if(uCrece<.004)return vec3(0.,-60.,0.);float g=clamp(uCrece*1.8-aD.y*.8,0.,1.);g=g*g*(3.-2.*g);p.y=aD.x+(p.y-aD.x)*g-(1.-g)*.09;return p;}
float brote(){if(aD.z>1.5&&aD.z<3.5)return uCrece;float g=clamp(uCrece*1.8-aD.y*.8,0.,1.);return g*g*(3.-2.*g);}`;
const mete = (sh, a, b) => { if (!sh.includes(a)) throw new Error('falta ' + a); return sh.replace(a, b); };
export function materiales() {
  const obra = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
  obra.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); const co = Math.cos(GIRO_LOCAL).toFixed(5), se = Math.sin(GIRO_LOCAL).toFixed(5);
    s.vertexShader = mete(mete(s.vertexShader, '#include <common>', '#include <common>\n' + DEF + 'uniform sampler2D uAO;uniform int uAOancho;attribute vec4 aV;varying float vAO,vTipo;varying vec4 vV;varying vec3 vP,vN0;'), '#include <begin_vertex>', 'vec3 transformed=deforma(position);vec4 ao=texelFetch(uAO,ivec2(gl_VertexID%uAOancho,gl_VertexID/uAOancho),0);vAO=mix(1.,ao.r/max(ao.g,.001),brote());vTipo=aD.z;vV=aV;vP=transformed;vN0=normal;');
    s.fragmentShader = mete(mete(mete(mete(mete(mete(s.fragmentShader, '#include <common>', `#include <common>
uniform vec3 uMarca;uniform vec2 uPort;uniform float uPiso,uCrece;uniform vec4 uOnda;varying float vAO,vTipo;varying vec4 vV;varying vec3 vP,vN0;${VIDA}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float junta(float x,float a){float w=fwidth(x),d=abs(fract(x-.5)-.5);return (1.-smoothstep(a,a+w*1.2,d))*(1.-smoothstep(.08,.45,w));}
float gVid;`),
      '#include <color_fragment>', `#include <color_fragment>
vec2 q0=vP.xz-vec2(-5.03,0.);vec3 lo=vec3(q0.x*${co}-q0.y*${se},vP.y,q0.x*${se}+q0.y*${co});vec3 aN=abs(vec3(vN0.x*${co}-vN0.z*${se},vN0.y,vN0.x*${se}+vN0.z*${co}));gVid=vida(vP);
if(vTipo>2.5&&vTipo<3.5){float j=max(junta(lo.x/2.4,.004),junta(lo.z/2.4,.004))*(1.-smoothstep(16.,30.,length(vP.xz)));diffuseColor.rgb*=(1.-j*.2)*uPiso;}
else if(vTipo>1.5&&vTipo<2.5){float j=max(junta(lo.x/.8,.007),junta(lo.z/.8,.007))*step(.9,aN.y);diffuseColor.rgb*=1.-(j*.26+(ru(vec3(floor(lo.x/.8),floor(lo.z/.8),1.)*7.3)-.5)*.07*step(.9,aN.y))*uCrece;}
else if(vTipo>.5&&vTipo<1.5)diffuseColor.rgb=mix(vec3(.4,.39,.37),uMarca,gVid);
else if(vV.a>.5){vec3 c=vV.rgb;
if(vV.a>1.5&&vV.a<2.5){float e=aN.x>.7?lo.z:(aN.y>.7?lo.z:lo.x),l=aN.y>.7?lo.x:lo.y,t=floor(e/.14);float v=ru(vec3(e*70.,l*3.5+t*7.,t));c*=.72+.34*h3(vec3(t,3.,floor(l*.55+h3(vec3(t,1.,2.)))))+.22*(v-.5);c*=1.-junta(e/.14,.02)*.55;}
if(vV.a>2.5&&vV.a<3.5){float v=ru(vP*13.);c=mix(c*vec3(.55,.62,.5),c*vec3(1.35,1.28,.95),v);}
diffuseColor.rgb=mix(diffuseColor.rgb,c,gVid);}`),
      '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(vV.a>3.5)roughnessFactor=mix(roughnessFactor,.38,gVid);else if(vV.a>1.5&&vV.a<2.5)roughnessFactor=mix(roughnessFactor,.58,gVid);'),
      '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{bool ho=vTipo>3.5;float fr=ho?15.:34.;vec3 pq=vP*fr;float fw=length(fwidth(pq)),am=ho?.95*(1.-smoothstep(.35,1.1,fw)):.05*(1.-smoothstep(.06,.17,fw));if(am>.004){float n0=ru(pq);vec3 gr=vec3(ru(pq+vec3(.35,0.,0.)),ru(pq+vec3(0.,.35,0.)),ru(pq+vec3(0.,0.,.35)))-n0;normal=normalize(normal-(viewMatrix*vec4(gr,0.)).xyz*am*2.2);if(ho)diffuseColor.rgb*=.72+.5*n0;}}`),
      '#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if(uPort.x>.002&&vTipo>1.5&&vTipo<2.5){float d=dot(vP.xz,vec2(.86,.5)),t=uPort.y,f=.86+.28*ru(vec3(dot(vP.xz,vec2(-.5,.86))*38.,d*.5,2.)),a=d-t,b=a+5.2;
if(vN0.y>.9){diffuseColor.rgb*=mix(1.,.34*f,uPort.x);totalEmissiveRadiance+=uPort.x*f*(vec3(.95,.97,1.)*(exp(-a*a*.09)*.34+exp(-a*a*2.2)*.5+exp(-b*b*7.)*.3)+uMarca*.05);}
else totalEmissiveRadiance+=uPort.x*mix(uMarca,vec3(1.),step(.3,vN0.y)*.35)*(1.5+step(.3,vN0.y)*.7+1.6*exp(-a*a*.05));}
totalEmissiveRadiance+=uMarca*filo(vP)*3.2;if(uOnda.y>.001){float d=distance(vP.xz,uCentro.xz),o=0.;for(int i=0;i<3;i++){float ra=uOnda.x*fract(uOnda.z+float(i)/3.);o+=exp(-pow((d-ra)*3.2,2.))*(1.-ra/uOnda.x);}float bo=1.-smoothstep(.02,.07,abs(d-uOnda.x));totalEmissiveRadiance+=uMarca*(o*.9+bo*1.1+.1*step(d,uOnda.x))*uOnda.y*step(.5,vN0.y)*step(vP.y,.6);}`),
      '#include <aomap_fragment>', 'float ao=clamp(vAO*1.06,0.,1.);ao=ao*ao*(1.6-.6*ao);reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(.62,1.,smoothstep(0.,.75,vAO));');
  };
  const sombra = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  sombra.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = mete(mete(s.vertexShader, '#include <common>', '#include <common>\n' + DEF), '#include <begin_vertex>', 'vec3 transformed=deforma(position);'); };
  const vidrio = new THREE.MeshStandardMaterial({ color: '#20262c', roughness: 0.16, metalness: 0.1, vertexColors: false });
  vidrio.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = mete(mete(s.vertexShader, '#include <common>', '#include <common>\n' + DEF + 'attribute vec3 color;varying float vE;'), '#include <begin_vertex>', 'vec3 transformed=deforma(position);vE=color.r;');
    s.fragmentShader = mete(mete(s.fragmentShader, '#include <common>', '#include <common>\nuniform float uNoche,uPulso;varying float vE;'), '#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.62,.3)*vE*uNoche*(1.5+uPulso*1.1*step(.62,vE));');
  };
  const luces = new THREE.MeshBasicMaterial({ color: '#fff' });
  luces.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = mete(mete(s.vertexShader, '#include <common>', '#include <common>\n' + DEF), '#include <begin_vertex>', 'vec3 transformed=deforma(position);');
    s.fragmentShader = mete(mete(s.fragmentShader, '#include <common>', '#include <common>\nuniform float uLuz,uDia,uPulso;'), '#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(vec3(.82)*uDia,vec3(5.6,3.7,1.9)*(1.+uPulso*.7),uLuz);');
  };
  return { obra, sombra, vidrio, luces };
}

/* ---------- oclusión ambiental: K soles repartidos en la bóveda, acumulados por vértice ---------- */
export async function hornear(r, geo, { K = 96, res = 1024 } = {}, avance = () => {}) {
  const n = geo.attributes.position.count, W = 512, H = Math.ceil(n / W);
  const tex = a => { const d = new Float32Array(W * H * 4); for (let i = 0; i < n; i++) { d[i * 4] = a.getX(i); d[i * 4 + 1] = a.getY(i); d[i * 4 + 2] = a.getZ(i); } const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
  const tp = tex(geo.attributes.position), tn = tex(geo.attributes.normal);
  const prof = new THREE.WebGLRenderTarget(res, res, { depthTexture: new THREE.DepthTexture(res, res, THREE.UnsignedIntType) });
  prof.texture.minFilter = prof.texture.magFilter = THREE.NearestFilter;
  const acum = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  const e1 = new THREE.Scene(), malla = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); malla.frustumCulled = false; e1.add(malla);
  const cam = new THREE.OrthographicCamera(-19, 19, 19, -19, 1, 90);
  const mat = new THREE.ShaderMaterial({
    uniforms: { tp: { value: tp }, tn: { value: tn }, td: { value: prof.depthTexture }, m: { value: new THREE.Matrix4() }, d: { value: new THREE.Vector3() } },
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform highp sampler2D tp,tn,td;uniform mat4 m;uniform vec3 d;
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec3 p=texelFetch(tp,q,0).xyz,n=texelFetch(tn,q,0).xyz;float w=max(dot(n,d),0.);
vec4 c=m*vec4(p+n*.035+d*.02,1.);vec3 u=c.xyz*.5+.5;float v=1.;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)v=step(u.z-.0006,texture2D(td,u.xy).r);gl_FragColor=vec4(v*w,w,0.,1.);}`,
    depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor
  });
  const e2 = new THREE.Scene(), cuadro = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); cuadro.frustumCulled = false; e2.add(cuadro);
  const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), auto = r.autoClear;
  r.setRenderTarget(acum); r.setClearColor(0, 0); r.clear();
  for (let k = 0; k < K; k++) {
    const y = 0.05 + 0.95 * (k + 0.5) / K, s = Math.sqrt(1 - y * y), a = k * 2.399963; mat.uniforms.d.value.set(Math.cos(a) * s, y, Math.sin(a) * s);
    cam.position.copy(mat.uniforms.d.value).multiplyScalar(45); cam.up.set(0, y > 0.99 ? 0 : 1, y > 0.99 ? 1 : 0); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    mat.uniforms.m.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    r.autoClear = true; r.setRenderTarget(prof); r.render(e1, cam);
    r.autoClear = false; r.setRenderTarget(acum); r.render(e2, cam2);
    if (k % 6 === 5) { avance((k + 1) / K); r.setRenderTarget(null); await respira(); }
  }
  r.autoClear = auto; r.setRenderTarget(null);
  tp.dispose(); tn.dispose(); prof.depthTexture.dispose(); prof.dispose(); mat.dispose(); malla.material.dispose(); cuadro.geometry.dispose();
  U.uAO.value = acum.texture; U.uAOancho.value = W;
  return n;
}

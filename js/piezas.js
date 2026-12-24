// Objetos que llevan la marca: bolsa, vaso, tarjetas, pin del mapa, tarjeta NFC y campaña.
import * as THREE from '../vendor/three.module.min.js';
import { rotulo, tinta, pesos } from './telefono.js';
import { GIROS } from './datos.js';

const inicial = s => (s.trim()[0] || 'V').toUpperCase();
const V = new Path2D('M0 0H74C100 0 114 10 124 29L155.5 89.8L187 28C197 8 214 0 236 0H310L264.2 89.8H155.5L208.5 195H139C113 195 97 188 85.5 166.8Z');
const torno = (p, seg = 72) => new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), seg);
const forma = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
function lamina(w, h, r, prof, tex, borde, mat = {}) {      // tarjeta con canto y cara impresa
  const g = new THREE.Group(), c = new THREE.ExtrudeGeometry(forma(w, h, r), { depth: prof, bevelEnabled: true, bevelThickness: prof * 0.2, bevelSize: prof * 0.2, bevelSegments: 2, curveSegments: 14 }); c.translate(0, 0, -prof / 2); g.add(new THREE.Mesh(c, borde));
  const f = new THREE.ShapeGeometry(forma(w, h, r), 14), p = f.attributes.position, uv = f.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); const m = new THREE.Mesh(f, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, ...mat })); m.position.z = prof * 0.71; g.add(m); g.cara = m; return g;
}

/* ---------- aplicaciones de marca (07:00) ---------- */
export function aplicaciones(r) {
  const g = new THREE.Group(), papel = new THREE.MeshStandardMaterial({ color: '#f5f1ea', roughness: 0.88 }), color = new THREE.MeshStandardMaterial({ color: '#d9122e', roughness: 0.6 }), T = [];
  const nueva = (w, h, f) => { const t = rotulo(r, w, h, f); T.push(t); return t; };
  // bolsa
  const tb = nueva(1024, 1280, (x, k, w, h, s) => { x.fillStyle = s.color; x.fillRect(0, 0, w, h); const c = tinta(s.color); k.t(inicial(s.nombre), w / 2, h * 0.53, 560, { peso: 900, c, a: 'center', ancho: 'expanded' }); k.t(s.nombre, w / 2, h * 0.7, 96, { peso: 800, c, a: 'center', max: 840, ancho: 'expanded', encoge: true }); x.globalAlpha = 0.1; x.fillStyle = '#000'; x.fillRect(0, 0, w, 70); x.globalAlpha = 1; });
  const bolsa = new THREE.Group(), bw = 0.46, bh = 0.575, bd = 0.17, cara = new THREE.MeshStandardMaterial({ map: tb, roughness: 0.62 }); const caja = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), [color, color, papel, color, cara, cara]); bolsa.add(caja);
  { const f = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.012, 0.004, bd - 0.012), new THREE.MeshStandardMaterial({ color: '#2a0a0a', roughness: 1 })); f.position.y = bh / 2 + 0.001; bolsa.add(f); }
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.09, 0, 0], [-0.085, 0.1, 0.012 * s], [0, 0.145, 0.02 * s], [0.085, 0.1, 0.012 * s], [0.09, 0, 0]].map(p => new THREE.Vector3(...p))), 40, 0.0065, 10), papel); a.position.set(0, bh / 2 - 0.004, s * (bd / 2 - 0.006)); bolsa.add(a); }
  bolsa.position.set(0.02, 0.2, -0.12); bolsa.rotation.set(0.03, -0.42, 0.02); g.add(bolsa);
  // vaso
  const tv = nueva(2048, 768, (x, k, w, h, s) => { x.fillStyle = '#f7f4ee'; x.fillRect(0, 0, w, h); x.fillStyle = s.color; x.fillRect(0, h * 0.72, w, h * 0.28); for (const p of [0.25, 0.75]) { k.t(inicial(s.nombre), w * p, h * 0.52, 330, { peso: 900, c: s.color, a: 'center', ancho: 'expanded' }); k.t(s.nombre, w * p, h * 0.9, 92, { peso: 750, c: tinta(s.color), a: 'center', max: 820, encoge: true }); } });
  const vaso = new THREE.Group(), vm = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.072, 0.3, 72, 1, true), new THREE.MeshStandardMaterial({ map: tv, roughness: 0.55 })); vaso.add(vm);
  { const n = new THREE.MeshStandardMaterial({ color: '#141415', roughness: 0.42 }), t = new THREE.Mesh(torno([[0, 0.036], [0.066, 0.036], [0.07, 0.032], [0.08, 0.034], [0.088, 0.024], [0.096, 0.012], [0.106, 0.008], [0.108, 0], [0.106, -0.008], [0.099, -0.01]]), n); t.position.y = 0.152; vaso.add(t); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.071, 0.071, 0.004, 48), papel); b.position.y = -0.149; vaso.add(b); }
  vaso.position.set(-0.29, 0.07, 0.1); vaso.rotation.set(0.05, -0.95, -0.07); g.add(vaso);
  // tarjetas de presentación
  const t1 = nueva(1024, 600, (x, k, w, h, s) => { x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, w, h); k.t(s.nombre, 70, 150, 92, { peso: 850, max: 880, ancho: 'expanded', encoge: true }); k.t(GIROS[s.giro].frase, 70, 218, 44, { c: '#555', max: 880 }); k.t(GIROS[s.giro].accion + ' por WhatsApp', 70, 470, 42, { peso: 600 }); k.t(GIROS[s.giro].n, 70, 526, 42, { c: '#555' }); x.fillStyle = s.color; x.fillRect(w - 170, h - 170, 170, 170); k.t(inicial(s.nombre), w - 85, h - 46, 112, { peso: 900, c: tinta(s.color), a: 'center', ancho: 'expanded' }); });
  const t2 = nueva(1024, 600, (x, k, w, h, s) => { x.fillStyle = s.color; x.fillRect(0, 0, w, h); k.t(inicial(s.nombre), w / 2, h * 0.72, 380, { peso: 900, c: tinta(s.color), a: 'center', ancho: 'expanded' }); });
  const a = lamina(0.34, 0.2, 0.006, 0.005, t2, color), b = lamina(0.34, 0.2, 0.006, 0.005, t1, papel); a.position.set(0.22, -0.2, 0.13); a.rotation.set(-0.3, -0.34, 0.2); b.position.set(0.03, -0.25, 0.24); b.rotation.set(-0.22, -0.16, -0.09); g.add(a, b);
  g.piezas = [bolsa, vaso, a, b]; g.bases = g.piezas.map(p => ({ p: p.position.clone(), r: p.rotation.clone() }));
  g.pintar = s => { color.color.set(s.color); T.forEach(t => t.pintar(s)); }; return g;
}

/* ---------- pin del mapa (10:30) ---------- */
export function pin(marca) {
  const g = new THREE.Group(), R = 0.95, p = []; for (let i = 0; i <= 46; i++) { const a = Math.PI * 0.5 - i / 46 * Math.PI * 0.79; p.push([Math.cos(a) * R, Math.sin(a) * R + 2.1]); } p.push([0.33, 0.72], [0.12, 0.24], [0.03, 0.04], [0, 0]);
  const c = new THREE.Mesh(torno(p.reverse(), 96), marca); c.castShadow = true; g.add(c); const an = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.05, 20, 72), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.35 })), di = new THREE.Mesh(new THREE.CircleGeometry(0.42, 60), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.4 })); for (const s of [1, -1]) { const d = di.clone(), n = an.clone(); d.position.set(0, 2.1, s * 0.9); n.position.set(0, 2.1, s * 0.89); d.rotation.y = s < 0 ? Math.PI : 0; g.add(d, n); } return g;
}

/* ---------- tarjeta NFC ---------- */
export function nfc(r) {
  const t = rotulo(r, 1024, 640, (x, k, w, h, s) => { x.fillStyle = '#0c0c0d'; x.fillRect(0, 0, w, h); x.save(); x.translate(64, 64); x.scale(0.42, 0.42); x.fillStyle = '#fff'; x.fill(V); x.restore(); k.t('Déjanos tu reseña', 64, 470, 76, { peso: 750, c: '#fff', max: 700, encoge: true }); k.t(s.nombre, 64, 548, 46, { c: '#b9b9bc', max: 680 }); x.strokeStyle = s.color; x.lineWidth = 20; x.lineCap = 'round'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(w - 250, 180, 44 + i * 46, -0.72, 0.72); x.stroke(); } });
  const g = lamina(0.54, 0.3375, 0.024, 0.009, t, new THREE.MeshStandardMaterial({ color: '#0c0c0d', roughness: 0.35 }), { roughness: 0.3 }); g.pintar = s => t.pintar(s); return g;
}

/* ---------- espectacular (13:30) ---------- */
export const campana = r => rotulo(r, 2048, 1024, (x, k, w, h, s) => {
  const g = GIROS[s.giro], c = tinta(s.color); x.fillStyle = s.color; x.fillRect(0, 0, w, h); x.save(); x.beginPath(); x.moveTo(w * 0.62, 0); x.lineTo(w, 0); x.lineTo(w, h); x.lineTo(w * 0.47, h); x.clip(); const f = s.fotos[0]; if (f) { const e = Math.max(w * 0.55 / f.width, h / f.height); x.drawImage(f, w * 0.73 - f.width * e / 2, h / 2 - f.height * e / 2, f.width * e, f.height * e); } x.restore();
  const l = k.lineas(g.campana, w * 0.46, 190, 900, 'expanded').slice(0, 3), y0 = 300; l.forEach((t, i) => k.t(t, 90, y0 + i * 176, 184, { peso: 900, c, max: w * (0.5 - i * 0.035), ancho: 'expanded', encoge: true })); k.t(s.nombre, 90, h - 150, 84, { peso: 750, c, max: w * 0.38, encoge: true }); k.t(g.items[3][0] + ', ' + pesos(g.items[3][2]), 90, h - 70, 58, { c, max: w * 0.36, encoge: true });
});

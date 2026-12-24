// Celular en 3D con pantalla dibujada en canvas a alta resolución.
import * as THREE from '../vendor/three.module.min.js';
import { GIROS } from './datos.js';

const W = 390, H = 844, F = 'Archivo, "Helvetica Neue", Arial, sans-serif';
export const pesos = n => '$' + n.toLocaleString('es-MX');
export const tinta = hex => { const c = parseInt(hex.slice(1), 16), l = ((c >> 16) * 0.299 + ((c >> 8) & 255) * 0.587 + (c & 255) * 0.114); return l > 150 ? '#0a0a0a' : '#ffffff'; };

export function kit(x) {
  const k = {
    f(size, peso = 400, ancho = 'normal') { x.font = `${peso} ${size}px ${F}`; if ('fontStretch' in x) x.fontStretch = ancho; },
    t(s, px, py, size, { peso = 400, c = '#0a0a0a', a = 'left', max = 0, ancho = 'normal', encoge = false } = {}) {
      k.f(size, peso, ancho); x.fillStyle = c; x.textAlign = a; x.textBaseline = 'alphabetic';
      if (max && x.measureText(s).width > max) {
        if (encoge) { while (size > 9 && x.measureText(s).width > max) { size -= 0.5; k.f(size, peso, ancho); } }
        if (x.measureText(s).width > max) { while (s.length > 1 && x.measureText(s + '…').width > max) s = s.slice(0, -1); s += '…'; }
      }
      x.fillText(s, px, py); return x.measureText(s).width;
    },
    r(px, py, w, h, rad, c) { x.fillStyle = c; x.beginPath(); x.roundRect(px, py, w, h, rad); x.fill(); },
    lineas(s, max, size, peso = 400, ancho = 'normal') { k.f(size, peso, ancho); const o = []; let l = ''; for (const p of s.split(' ')) { const n = l ? l + ' ' + p : p; if (l && x.measureText(n).width > max) { o.push(l); l = p; } else l = n; } if (l) o.push(l); return o; },
    foto(img, px, py, w, h, rad = 0) {
      x.save(); x.beginPath(); x.roundRect(px, py, w, h, rad); x.clip(); x.fillStyle = '#ddd'; x.fillRect(px, py, w, h);
      if (img) { const e = Math.max(w / img.width, h / img.height), iw = img.width * e, ih = img.height * e; x.drawImage(img, px + (w - iw) / 2, py + (h - ih) / 2, iw, ih); }
      x.restore();
    },
    barra(hora, c) { k.t(hora, 34, 37, 16, { peso: 650, c }); x.fillStyle = c; for (let i = 0; i < 4; i++) x.fillRect(306 + i * 5, 36 - 4 - i * 2.4, 3, 4 + i * 2.4); x.globalAlpha = 0.4; x.strokeStyle = c; x.lineWidth = 1.2; x.beginPath(); x.roundRect(334, 25.5, 24, 11.5, 3.5); x.stroke(); x.globalAlpha = 1; k.r(336, 27.5, 17, 7.5, 1.8, c); }
  };
  return k;
}
const suave = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const inicial = s => (s.trim()[0] || 'V').toUpperCase();

const estrellas = (x, px, py, r, n, c) => { for (let i = 0; i < 5; i++) { x.fillStyle = i < n ? c : '#d6d6d6'; x.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? r * 0.42 : r; x.lineTo(px + r + i * r * 2.35 + Math.cos(a) * q, py + Math.sin(a) * q); } x.fill(); } };
const quietoPulso = t => t > 90 ? 0 : Math.max(0, Math.sin(t * 3.2)) * 1.6;

const VISTAS = {
  web(x, k, s) {
    const g = GIROS[s.giro], b = suave(3.4, 6.4, s.t) * 268; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    x.save(); x.translate(0, -b);
    k.foto(s.fotos[0], 0, 104, W, 392); const gr = x.createLinearGradient(0, 260, 0, 496); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.72)'); x.fillStyle = gr; x.fillRect(0, 104, W, 392);
    const ls = k.lineas(s.nombre, 340, 40, 800, 'expanded').slice(0, 2); ls.forEach((l, i) => k.t(l, 22, 446 - (ls.length - 1 - i) * 42, 40, { peso: 800, c: '#fff', max: 346, ancho: 'expanded', encoge: true }));
    k.t(g.frase, 22, 474, 16, { c: '#fff', max: 346 });
    k.r(22, 516, 166, 50, 4, s.color); k.t(g.accion, 105, 547, 16, { peso: 650, c: tinta(s.color), a: 'center' });
    x.strokeStyle = '#0a0a0a'; x.lineWidth = 1.2; x.strokeRect(202.6, 516.6, 165, 49); k.t('Cómo llegar', 285, 547, 16, { peso: 650, a: 'center' });
    k.r(22, 590, 9, 9, 5, '#1c9a55'); k.t('Abierto ahora', 38, 599, 15, { peso: 600 }); k.t('8:00 a 22:00', 368, 599, 15, { c: '#666', a: 'right' });
    x.fillStyle = '#e4e4e4'; x.fillRect(22, 620, 346, 1); k.t(g.Lista, 22, 660, 26, { peso: 800, ancho: 'expanded' });
    g.items.forEach((it, i) => { const y = 682 + i * 104; k.foto(s.fotos[i % 4], 22, y, 88, 88, 3); k.t(it[0], 126, y + 34, 17, { peso: 650, max: 170 }); k.t(it[1], 126, y + 57, 14, { c: '#666', max: 170 }); k.t(pesos(it[2]), 368, y + 34, 17, { peso: 650, a: 'right' }); });
    x.restore();
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, 104); k.barra('9:04', '#0a0a0a'); k.r(18, 54, 354, 38, 19, '#f0f0f0'); k.t(s.nombre, 195, 78, 15, { a: 'center', max: 300, peso: 550 });
  },
  feed(x, k, s) {
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); k.barra('12:00', '#0a0a0a');
    k.t(s.nombre, 22, 86, 21, { peso: 750, max: 340 });
    k.r(22, 108, 76, 76, 38, s.color); k.t(inicial(s.nombre), 60, 159, 36, { peso: 850, c: tinta(s.color), a: 'center', ancho: 'expanded' });
    k.t(GIROS[s.giro].n, 116, 140, 16, { peso: 650 }); k.t(GIROS[s.giro].frase, 116, 163, 14.5, { c: '#666', max: 250 });
    k.r(22, 204, 168, 40, 4, s.color); k.t('Seguir', 106, 230, 15, { peso: 650, c: tinta(s.color), a: 'center' }); k.r(200, 204, 168, 40, 4, '#efefef'); k.t('Mensaje', 284, 230, 15, { peso: 650, a: 'center' });
    const c = 128.6, y0 = 262, nueva = s.tomada ? suave(0, 0.5, s.t - s.tomada) : 0;
    for (let i = 0; i < 12; i++) {
      const px = (i % 3) * (c + 2), py = y0 + Math.floor(i / 3) * (c + 2);
      if (i === 0) { k.r(px, py, c, c, 0, '#e8e8e8'); if (nueva > 0) { x.globalAlpha = nueva; k.foto(s.fotos[0], px, py, c, c); x.globalAlpha = 1; } else { x.strokeStyle = '#9a9a9a'; x.lineWidth = 1.5; x.setLineDash([5, 5]); x.strokeRect(px + 8, py + 8, c - 16, c - 16); x.setLineDash([]); k.t('Foto de hoy', px + c / 2, py + c / 2 + 5, 13, { c: '#666', a: 'center' }); } }
      else if (i % 4 === 1) { k.r(px, py, c, c, 0, s.color); k.t(inicial(s.nombre), px + c / 2, py + c / 2 + 24, 66, { peso: 900, c: tinta(s.color), a: 'center', ancho: 'expanded' }); }
      else if (i % 4 === 3) { k.r(px, py, c, c, 0, '#0a0a0a'); const it = GIROS[s.giro].items[i % 4]; k.t(pesos(it[2]), px + 12, py + c - 32, 25, { peso: 800, c: '#fff', max: c - 24, ancho: 'expanded', encoge: true }); k.t(it[0], px + 12, py + c - 13, 12.5, { c: '#cfcfcf', max: c - 22 }); }
      else { k.foto(s.fotos[(i + 1) % 4], px, py, c, c); if (i % 4 === 2) { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(px + c - 26, py + 12); x.lineTo(px + c - 11, py + 21); x.lineTo(px + c - 26, py + 30); x.fill(); } }
    }
  },
  mapa(x, k, s) {
    const g = GIROS[s.giro]; x.fillStyle = '#eef0ee'; x.fillRect(0, 0, W, H);
    // la cuadra es la V de VANTIA; alrededor, manzanas
    x.save(); x.translate(195, 262); x.rotate(-0.12); x.fillStyle = '#dfe3df'; for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) { if (Math.abs(i) < 2 && Math.abs(j) < 2) continue; x.beginPath(); x.roundRect(i * 118 - 50, j * 98 - 41, 100, 80, 5); x.fill(); }
    x.fillStyle = '#d3e4cf'; x.beginPath(); x.roundRect(-168, -139, 100, 80, 5); x.fill(); x.fillStyle = '#c9cec9'; x.save(); x.scale(0.86, 0.86); x.translate(-155, -97.5); x.fill(new Path2D('M0 0H74C100 0 114 10 124 29L155.5 89.8L187 28C197 8 214 0 236 0H310L264.2 89.8H155.5L208.5 195H139C113 195 97 188 85.5 166.8Z')); x.restore();
    const e = suave(0.7, 2.4, s.t), ruta = [[176, 208], [176, 106], [62, 106], [18, 24]], L = ruta.slice(1).map((p, i) => Math.hypot(p[0] - ruta[i][0], p[1] - ruta[i][1])); let d = e * L.reduce((a, b) => a + b); x.strokeStyle = s.color; x.lineWidth = 7; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(...ruta[0]); for (let i = 0; i < 3 && d > 0; i++) { const f = Math.min(1, d / L[i]); x.lineTo(ruta[i][0] + (ruta[i + 1][0] - ruta[i][0]) * f, ruta[i][1] + (ruta[i + 1][1] - ruta[i][1]) * f); d -= L[i]; } x.stroke();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(176, 208, 12, 0, 7); x.fill(); x.fillStyle = '#0a0a0a'; x.beginPath(); x.arc(176, 208, 7, 0, 7); x.fill(); x.restore();
    const cae = suave(0.1, 0.5, s.t), py = 246 - (1 - cae) * 60; x.globalAlpha = cae; x.fillStyle = s.color; x.beginPath(); x.moveTo(196, py); x.bezierCurveTo(192, py - 22, 166, py - 34, 166, py - 58); x.arc(196, py - 58, 30, Math.PI, 0); x.bezierCurveTo(226, py - 34, 200, py - 22, 196, py); x.fill(); k.t(inicial(s.nombre), 196, py - 47, 30, { peso: 900, c: tinta(s.color), a: 'center', ancho: 'expanded' }); x.globalAlpha = 1;
    x.fillStyle = '#eef0ee'; x.fillRect(0, 0, W, 50); k.barra('10:30', '#0a0a0a'); k.r(16, 56, 358, 50, 25, '#fff'); k.t(g.busca, 40, 87, 17, { max: 300 });
    k.r(0, 446, W, 420, 22, '#fff'); k.r(173, 456, 44, 4, 2, '#d0d0d0'); k.t(s.nombre, 22, 498, 26, { peso: 800, max: 346, ancho: 'expanded', encoge: true });
    const n = s.resenas; k.t('5.0', 22, 527, 16, { peso: 650 }); estrellas(x, 54, 521, 8, 5, s.color); k.t('(' + n + ')', 154, 527, 16, { c: '#666' }); k.t('Abierto. Cierra a las 22:00', 368, 527, 14.5, { c: '#1c7a4c', a: 'right' });
    [['Cómo llegar', 1], ['Llamar', 0], ['Sitio web', 0]].forEach(([t, l], i) => { const px = 22 + i * 117.5; k.r(px, 546, 111, 42, 21, l ? s.color : '#ededed'); k.t(t, px + 55.5, 573, 14.5, { peso: 650, a: 'center', c: l ? tinta(s.color) : '#0a0a0a' }); });
    for (let i = 0; i < 3; i++) k.foto(s.fotos[i], 22 + i * 117.5, 604, 111, 96, 5);
    const v = s.toco ? suave(0, 0.5, s.t - s.toco - 0.9) : 0; if (v > 0) { x.globalAlpha = v; k.r(22, 714 + (1 - v) * 20, 346, 112, 8, '#f4f4f3'); const y = 714 + (1 - v) * 20; k.t('Ana', 38, y + 28, 16, { peso: 700 }); estrellas(x, 74, y + 22, 7, Math.ceil(suave(0.9, 1.9, s.t - s.toco) * 5), s.color); k.t('Todo muy bien. Volvemos seguro.', 38, y + 52, 15); const w = suave(2.1, 2.6, s.t - s.toco); x.globalAlpha = v * w; x.fillStyle = s.color; x.fillRect(38, y + 66, 3, 32); k.t('Respuesta de ' + s.nombre, 52, y + 78, 13, { peso: 650, max: 300 }); k.t('Gracias, Ana. Aquí los esperamos.', 52, y + 97, 14); x.globalAlpha = 1; }
    else { k.r(22, 714, 346, 112, 8, '#f4f4f3'); k.t('Reseña nueva', 195, 766, 15.5, { peso: 650, a: 'center', c: '#666' }); k.t('Esperando el toque de la tarjeta', 195, 789, 14, { a: 'center', c: '#777' }); }
  },
  anuncio(x, k, s) {
    const g = GIROS[s.giro], e = suave(0, 6, s.t); x.fillStyle = '#0a0a0a'; x.fillRect(0, 0, W, H); const z = 1 + e * 0.12; x.save(); x.translate(W / 2, 330); x.scale(z, z); x.translate(-W / 2, -330); k.foto(s.fotos[0], -60, 0, W + 120, 660); x.restore();
    let gr = x.createLinearGradient(0, 0, 0, 170); gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, 170);
    x.fillStyle = s.color; x.fillRect(0, 548, W, H - 548); k.barra('13:30', '#fff'); for (let i = 0; i < 3; i++) { x.globalAlpha = 0.4; k.r(14 + i * 122, 54, 118, 3, 1.5, '#fff'); x.globalAlpha = 1; if (i === 1) k.r(14 + 122, 54, 118 * Math.min(1, s.t / 6), 3, 1.5, '#fff'); if (!i) k.r(14, 54, 118, 3, 1.5, '#fff'); }
    k.r(16, 70, 38, 38, 19, s.color); k.t(inicial(s.nombre), 35, 96, 19, { peso: 850, c: tinta(s.color), a: 'center', ancho: 'expanded' }); k.t(s.nombre, 64, 87, 15.5, { peso: 700, c: '#fff', max: 260 }); k.t('Publicidad', 64, 105, 13, { c: '#fff' });
    const c = tinta(s.color), ls = k.lineas(g.campana, 350, 50, 850, 'expanded'); ls.slice(0, 2).forEach((l, i) => k.t(l, 22, 614 + i * 50, 48, { peso: 850, c, max: 350, ancho: 'expanded', encoge: true })); k.t(g.items[3][0] + ', ' + pesos(g.items[3][2]), 22, 612 + Math.min(2, ls.length) * 50, 18, { c, max: 346 });
    const p = quietoPulso(s.t); k.r(22 - p * 2, 746 - p, 346 + p * 4, 54 + p * 2, 27, c === '#ffffff' ? '#fff' : '#0a0a0a'); k.t('Enviar mensaje', W / 2, 779, 17, { peso: 700, a: 'center', c: c === '#ffffff' ? '#0a0a0a' : '#fff' });
  },
  menu(x, k, s) {
    const g = GIROS[s.giro]; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    x.fillStyle = s.color; x.fillRect(0, 0, W, 196); const c = tinta(s.color); k.barra('15:00', c);
    k.t(s.nombre, 22, 122, 34, { peso: 850, c, max: 346, ancho: 'expanded', encoge: true }); k.t(g.Lista, 22, 154, 17, { c });
    g.items.forEach((it, i) => {
      const y = 218 + i * 142, p = i === 0 ? s.precio : it[2]; k.foto(s.fotos[i % 4], 22, y, 122, 122, 4);
      k.t(it[0], 160, y + 30, 19, { peso: 700, max: 208 }); k.t(it[1], 160, y + 54, 15, { c: '#666', max: 208 });
      const brillo = i === 0 ? 1 - suave(0, 1.1, s.t - (s.cambio ?? -9)) : 0; if (brillo > 0) { x.globalAlpha = brillo * 0.28; k.r(152, y + 74, 100, 40, 4, s.color); x.globalAlpha = 1; }
      k.t(pesos(p), 160, y + 103, 25, { peso: 800, ancho: 'expanded' }); if (i < 3) { x.fillStyle = '#e8e8e8'; x.fillRect(22, y + 131, 346, 1); }
    });
    x.fillStyle = '#fff'; x.fillRect(0, 786, W, 58);
  },
  chat(x, k, s) {
    const g = GIROS[s.giro]; x.fillStyle = '#f3f1ee'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.fillRect(0, 0, W, 116); k.barra('18:30', '#0a0a0a');
    k.r(20, 58, 44, 44, 22, s.color); k.t(inicial(s.nombre), 42, 88, 22, { peso: 850, c: tinta(s.color), a: 'center', ancho: 'expanded' }); k.t(s.nombre, 78, 78, 17.5, { peso: 650, max: 285 }); k.t('Respuesta automática', 78, 98, 13.5, { c: '#666' });
    let y = 140, t = 0.5;
    const alto = g.chat.map(([, m]) => k.lineas(m, 236, 16.5).length * 23 + 22);
    g.chat.forEach(([q, m], i) => {
      const dura = q === 'n' ? 1.05 : 0.9; if (s.t < t) return; const mio = q === 'n', esc = q === 'n' && s.t < t + 0.55, ls = k.lineas(m, 236, 16.5); k.f(16.5);
      const w = esc ? 66 : Math.max(...ls.map(l => x.measureText(l).width)) + 30, h = esc ? 42 : alto[i], px = mio ? W - 18 - w : 18, e = suave(0, 0.22, s.t - t);
      x.globalAlpha = e; k.r(px, y + (1 - e) * 12, w, h, 12, mio ? s.color : '#fff'); const c = mio ? tinta(s.color) : '#0a0a0a';
      if (esc) for (let d = 0; d < 3; d++) { x.globalAlpha = e * (0.45 + 0.55 * Math.max(0, Math.sin(s.t * 9 - d * 0.9))); x.fillStyle = c; x.beginPath(); x.arc(px + 20 + d * 13, y + 21, 3.8, 0, 7); x.fill(); }
      else ls.forEach((l, j) => k.t(l, px + 15, y + 27 + j * 23 + (1 - e) * 12, 16.5, { c }));
      x.globalAlpha = 1; y += h + 11; t += dura;
    });
    k.r(16, 776, 358, 46, 23, '#fff'); k.t('Mensaje', 38, 805, 16, { c: '#777' });
  },
  panel(x, k, s) {
    const [tit, filas] = GIROS[s.giro].panel; x.fillStyle = '#0d0d0e'; x.fillRect(0, 0, W, H); k.barra('21:00', '#fff');
    k.t(s.nombre, 22, 92, 16, { c: '#a9a9a9', max: 346 }); k.t(tit, 22, 130, 29, { peso: 800, c: '#fff', max: 346, ancho: 'expanded', encoge: true });
    filas.forEach((f, i) => { const e = suave(0, 0.45, s.t - 0.5 - i * 0.55); if (e <= 0) return; const y = 162 + i * 104 + (1 - e) * 24; x.globalAlpha = e; k.r(22, y, 346, 90, 6, '#1b1b1d'); k.r(22, y, 5, 90, [6, 0, 0, 6], s.color); k.t(f[0], 44, y + 38, 20, { peso: 700, c: '#fff' }); k.t(f[1], 44, y + 64, 15, { c: '#a9a9a9', max: 200 }); k.t(f[2], 352, y + 51, 18, { peso: 700, c: '#fff', a: 'right' }); x.globalAlpha = 1; });
    const e = suave(0, 0.5, s.t - 3); x.globalAlpha = e; k.t('Anotado también en su hoja de cálculo', 22, 606, 15, { c: '#a9a9a9' });
    const cx = 22, cy = 624, cw = 346, ch = 32; x.strokeStyle = '#3a3a3d'; x.lineWidth = 1; for (let r = 0; r < 5; r++) { x.strokeRect(cx, cy + r * ch, cw, ch); const f = r ? filas[r - 1] : ['Nombre', 'Detalle', '']; k.t(f[0], cx + 10, cy + r * ch + 21, 13.5, { c: r ? '#fff' : '#a9a9a9', peso: r ? 400 : 650 }); k.t(f[1], cx + 96, cy + r * ch + 21, 13.5, { c: r ? '#fff' : '#a9a9a9', max: 160, peso: r ? 400 : 650 }); k.t(f[2], cx + cw - 10, cy + r * ch + 21, 13.5, { c: '#fff', a: 'right' }); } x.globalAlpha = 1;
  },
  noche(x, k, s) {
    const g = GIROS[s.giro]; x.fillStyle = '#050506'; x.fillRect(0, 0, W, H); k.barra('23:14', '#fff');
    k.t('23:14', W / 2, 212, 96, { peso: 750, c: '#fff', a: 'center', ancho: 'expanded', max: 350, encoge: true });
    const burb = (m, y, mio, e) => { if (e <= 0) return y; const ls = k.lineas(m, 268, 18), h = ls.length * 25 + 52; x.globalAlpha = e; k.r(20, y + (1 - e) * 22, 350, h, 12, mio ? s.color : '#1d1d1f'); const c = mio ? tinta(s.color) : '#fff'; k.t(mio ? s.nombre : 'Mensaje nuevo', 38, y + 28 + (1 - e) * 22, 14, { c, peso: 700, max: 250 }); k.t(mio ? 'ahora' : 'hace 1 s', 352, y + 28 + (1 - e) * 22, 13, { c, a: 'right' }); ls.forEach((l, i) => k.t(l, 38, y + 54 + i * 25 + (1 - e) * 22, 18, { c })); x.globalAlpha = 1; return y + h + 12; };
    const y = burb(g.noche[0], 330, 0, suave(0, 0.4, s.t - 0.6)); burb(g.noche[1], y, 1, suave(0, 0.4, s.t - 2));
    x.globalAlpha = suave(0, 0.5, s.t - 3); k.t('Contestado sin despertar a nadie', W / 2, 700, 15.5, { c: '#a9a9a9', a: 'center' }); x.globalAlpha = 1;
  }
};
const FIN = { mapa: 2.6, anuncio: 6.2, web: 6.6, feed: 0.8, menu: 1.2, chat: 6.6, panel: 3.7, noche: 3.7 };

export class Telefono {
  constructor(r, escala) {
    this.e = escala; this.lienzo = document.createElement('canvas'); this.lienzo.width = W * escala; this.lienzo.height = H * escala; this.x = this.lienzo.getContext('2d'); this.k = kit(this.x);
    this.tex = new THREE.CanvasTexture(this.lienzo); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = Math.min(16, r.capabilities.getMaxAnisotropy());
    const g = this.g = new THREE.Group(), w = 0.72, h = 1.56, rad = 0.115, b = 0.014;
    const forma = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
    const cuerpo = new THREE.ExtrudeGeometry(forma(w - b * 2, h - b * 2, rad - b), { depth: 0.05, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 8, curveSegments: 32 }); cuerpo.translate(0, 0, -0.025);
    this.metal = new THREE.MeshStandardMaterial({ color: '#8d8f94', metalness: 1, roughness: 0.24 }); this.vidrio = new THREE.MeshStandardMaterial({ color: '#050505', roughness: 0.08, metalness: 0 });
    g.add(new THREE.Mesh(cuerpo, this.metal));
    const cara = new THREE.Mesh(new THREE.ShapeGeometry(forma(w - 0.012, h - 0.012, rad - 0.006), 20), this.vidrio); cara.position.z = 0.0402; g.add(cara);
    const pw = w - 0.052, ph = pw * H / W, pg = new THREE.ShapeGeometry(forma(pw, ph, 0.088), 20), uv = pg.attributes.uv, p = pg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / pw + 0.5, p.getY(i) / ph + 0.5);
    this.pant = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false })); this.pant.position.z = 0.0412; g.add(this.pant);
    // reel: lo que ve la cámara del tripié, en vivo
    this.video = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: '#fff' })); this.video.position.z = 0.0414; this.video.visible = false; g.add(this.video);
    this.rec = rotulo(r, W * 2, H * 2, (x, k, w, h, seg, s) => { x.scale(2, 2); k.barra('12:00', '#fff'); k.r(18, 62, 84, 34, 5, '#d9122e'); k.t('REC', 60, 85, 16, { peso: 750, c: '#fff', a: 'center' }); k.t('0:0' + seg, 372, 86, 18, { peso: 650, c: '#fff', a: 'right' }); const gr = x.createLinearGradient(0, 640, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.72)'); x.fillStyle = gr; x.fillRect(0, 640, W, 204); k.t(s.nombre, 22, 764, 22, { peso: 750, c: '#fff', max: 340 }); k.t(GIROS[s.giro].frase, 22, 790, 15.5, { c: '#fff', max: 340 }); });
    this.capa = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: this.rec, toneMapped: false })); this.capa.position.z = 0.0416; this.capa.visible = false; g.add(this.capa);
    const isla = new THREE.Mesh(new THREE.ShapeGeometry(forma(0.19, 0.05, 0.025), 12), new THREE.MeshBasicMaterial({ color: '#000' })); isla.position.set(0, ph / 2 - 0.06, 0.0418); g.add(isla);
    this.reflejo = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: '#000', roughness: 0.06, metalness: 0, blending: THREE.AdditiveBlending, depthWrite: false })); this.reflejo.position.z = 0.0422; g.add(this.reflejo);
    for (const [y, l, s] of [[0.3, 0.15, 1], [0.38, 0.1, -1], [0.22, 0.1, -1]]) { const bt = new THREE.Mesh(new THREE.BoxGeometry(0.012, l, 0.022), this.metal); bt.position.set(s * (w / 2 + 0.002), y, 0); g.add(bt); }
    g.traverse(o => { o.frustumCulled = false; if (o.isMesh) { o.renderOrder = 10; o.material.transparent = true; } }); g.children[0].renderOrder = 9; g.children[0].onBeforeRender = r => r.clearDepth(); this.alto = h; this.ultimo = 0; this.modo = ''; this.t0 = 0;
  }
  poner(modo, ahora, estado, quieto) {
    if (modo !== this.modo) { this.modo = modo; this.t0 = ahora; this.sucio = true; estado.cambio = undefined; }
    const t = quieto ? 99 : ahora - this.t0, vivo = !quieto && (t < FIN[modo] + 0.3 || (estado.cambio !== undefined && t - estado.cambio < 1.3) || (estado.tomada && t - estado.tomada < 0.8) || (estado.toco && t - estado.toco < 3));
    estado.t = t; if (!this.sucio && !(vivo && ahora - this.ultimo > 1 / 30)) return; this.sucio = false; this.ultimo = ahora;
    const x = this.x; x.setTransform(this.e, 0, 0, this.e, 0, 0); x.globalAlpha = 1; VISTAS[modo](x, this.k, estado); this.tex.needsUpdate = true;
  }
}

export function rotulo(r, w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(16, r.capabilities.getMaxAnisotropy());
  t.pintar = (...a) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); pinta(x, kit(x), w, h, ...a); t.needsUpdate = true; }; return t;
}

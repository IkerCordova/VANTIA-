// La página: datos del negocio, línea del día, controles, lista de servicios y música. La escena 3D vive en escena.js.
import { WA, CATALOGO, FORMULARIO, COLORES, GIROS, AREAS, MENSUALES, PAQUETES, PASOS } from './datos.js';
import { pesos, tinta } from './telefono.js';
import { Sonido } from './sonido.js';
import { arrancar, HORAS } from './escena.js';

const $ = i => document.getElementById(i), raiz = document.documentElement, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sua = t => (t = lim(t), t * t * t * (t * (t * 6 - 15) + 10));

/* ---------- negocio ---------- */
const est = { nombre: '', giro: 'restaurante', color: COLORES[0].c, precio: 129, fotos: [], t: 0, tomada: 0, toco: 0, resenas: 24, marca: 0, tocoMarca: false, alcance: 0.55, reel: -9 };
try { const g = JSON.parse(localStorage.getItem('vantia.negocio') || '{}'); if (GIROS[g.giro]) est.giro = g.giro; if (COLORES.some(c => c.c === g.color)) est.color = g.color; if (typeof g.nombre === 'string') est.nombre = g.nombre.slice(0, 28); } catch { }
const q = new URLSearchParams(location.search);
if (q.get('n')) est.nombre = q.get('n').slice(0, 28); if (GIROS[q.get('g')]) est.giro = q.get('g'); { const c = COLORES.find(c => c.id === q.get('c')); if (c) est.color = c.c; }

const precioDe = p => p ? `<em>${p[1] ? '<small>desde </small>' : ''}${pesos(p[0])}${p[2] ? `<small> ${p[2] === '/mes' ? 'al mes' : ''}</small>` : ''}</em>` : '<em class="cot">Se cotiza</em>';
$('giros').innerHTML = Object.entries(GIROS).map(([id, g]) => `<label><input type="radio" name="giro" id="g-${id}" value="${id}"><span>${g.n}</span></label>`).join('');
$('colores').innerHTML = COLORES.map(c => `<label title="${c.n}"><input type="radio" name="color" id="c-${c.id}" value="${c.c}" aria-label="${c.n}"><span style="--c:${c.c}"></span></label>`).join('');
$('indice').innerHTML = AREAS.map(a => `<a href="#area-${a.id}">${a.n}</a>`).join('');
$('rotulos').innerHTML = AREAS.map(a => `<a href="#area-${a.id}">${a.n}</a>`).join('');
const texto = h => { const m = Math.round(h * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
$('areas').innerHTML = AREAS.map(a => `<section class="area" id="area-${a.id}"><header><h3>${a.n}</h3><p>${a.d}</p><a href="#" data-ir="${a.p}">Verlo a las ${texto(HORAS[a.p])}</a><canvas class="retrato" data-p="${a.p}" width="900" height="900" aria-hidden="true"></canvas></header><ul>${a.s.map(([n, d, p], i) => `<li><label><input type="checkbox" id="s-${a.id}-${i}" data-a="${a.id}" data-i="${i}"><b>${n}</b>${precioDe(p)}<span>${d}</span></label></li>`).join('')}</ul></section>`).join('');
$('lista-paquetes').innerHTML = PAQUETES.map(([n, p, d, i]) => `<article><h3>${n}</h3><strong>${pesos(p)}</strong><p>${d}</p><ul>${i.map(x => `<li>${x}</li>`).join('')}</ul><a class="boton" data-wa="${n}" href="https://wa.me/${WA}">Pedir este paquete</a></article>`).join('');
$('lista-mensual').innerHTML = MENSUALES.map(([n, p, d]) => `<li><b>${n}</b><strong>${pesos(p)} <small>al mes</small></strong><span>${d}</span></li>`).join('');
$('lista-pasos').innerHTML = PASOS.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('');
$('nombre').value = est.nombre; $('g-' + est.giro).checked = true; $('c-' + COLORES.find(c => c.c === est.color).id).checked = true; $('b-formulario').href = FORMULARIO;

let escena = null;
const saludo = () => { const n = est.nombre.trim(), g = GIROS[est.giro].n.toLowerCase(); return n ? `Hola, VANTIA. Soy de ${n} (${g}). ` : `Hola, VANTIA. Tengo un negocio (${g}). `; };
function aplicar(que) {
  const g = GIROS[est.giro], n = est.nombre.trim();
  if (que !== 'nombre' && que !== 'color') est.precio = g.items[0][2];
  raiz.style.setProperty('--marca', est.color); raiz.style.setProperty('--sobre', tinta(est.color));
  document.querySelectorAll('[data-lista]').forEach(e => e.textContent = g.lista);
  document.querySelectorAll('[data-nombre]').forEach(e => e.textContent = n || 'su negocio');
  $('r-precio').textContent = pesos(est.precio); $('r-item').textContent = g.items[0][0];
  document.querySelectorAll('[data-wa]').forEach(a => { const t = a.dataset.wa; a.href = `https://wa.me/${WA}?text=` + encodeURIComponent(saludo() + (t === 'hola' ? 'Quiero información.' : t === 'plan' ? 'Vi el recorrido y quiero platicar de mi negocio.' : `Me interesa el paquete ${t}.`)); });
  try { localStorage.setItem('vantia.negocio', JSON.stringify({ nombre: est.nombre, giro: est.giro, color: est.color })); } catch { }
  sumar(); escena?.cambio(que);
}

/* ---------- lista de servicios ---------- */
const marcados = () => [...document.querySelectorAll('.area input:checked')].map(e => AREAS.find(a => a.id === e.dataset.a).s[+e.dataset.i]);
function sumar() {
  const m = marcados(), unico = m.filter(s => s[2] && !s[2][2]).reduce((t, s) => t + s[2][0], 0), mes = m.filter(s => s[2]?.[2]).reduce((t, s) => t + s[2][0], 0), cot = m.filter(s => !s[2]).length;
  $('lista').hidden = !m.length; if (!m.length) return;
  $('l-cuenta').textContent = m.length === 1 ? '1 servicio en su lista' : `${m.length} servicios en su lista`;
  const partes = [unico && `desde ${pesos(unico)} de pago único`, mes && `desde ${pesos(mes)} al mes`, cot && (cot === 1 ? '1 por cotizar' : `${cot} por cotizar`)].filter(Boolean); const t = partes.join(', '); $('l-suma').textContent = t[0].toUpperCase() + t.slice(1);
  $('l-enviar').href = `https://wa.me/${WA}?text=` + encodeURIComponent(saludo() + 'Me interesa:\n' + m.map(s => `- ${s[0]}${s[2] ? ` (${s[2][1] ? 'desde ' : ''}${pesos(s[2][0])}${s[2][2] ? ' al mes' : ''})` : ''}`).join('\n') + '\n¿Me mandan una cotización?');
}
$('areas').addEventListener('change', sumar);
$('l-vaciar').addEventListener('click', () => { document.querySelectorAll('.area input:checked').forEach(e => { e.checked = false; }); sumar(); });
$('areas').addEventListener('click', e => { const a = e.target.closest('[data-ir]'); if (a) { e.preventDefault(); parar(); irA(+a.dataset.ir, 1600); } });

$('nombre').addEventListener('input', e => { est.nombre = e.target.value; aplicar('nombre'); });
$('ficha').addEventListener('change', e => { if (e.target.name === 'giro') { est.giro = e.target.value; est.tomada = est.toco = 0; $('r-foto').textContent = ''; aplicar('giro'); } if (e.target.name === 'color') { est.color = e.target.value; aplicar('color'); } });
$('ficha').addEventListener('submit', e => { e.preventDefault(); document.activeElement?.blur(); musica(true); irA(1); });
$('b-callado').addEventListener('click', () => { document.activeElement?.blur(); musica(false); irA(1); });

/* ---------- línea del día ---------- */
const cuadros = [...document.querySelectorAll('.cuadro')], secciones = [...document.querySelectorAll('.hora')], N = secciones.length, U = N - 2;
let anclas = [], alto = 1;
const medir = () => { alto = innerHeight; anclas = secciones.map((s, i) => i ? s.offsetTop + (s.offsetHeight - alto) / 2 : Math.max(0, (s.offsetHeight - alto) / 2 * (s.offsetHeight > alto * 1.5 && innerWidth > innerHeight ? 0.4 : 0))); };
const leer = () => { const y = scrollY; if (y <= anclas[0]) return 0; for (let i = 0; i < N - 1; i++) if (y < anclas[i + 1]) return i + (y - anclas[i]) / (anclas[i + 1] - anclas[i]); return N - 1; };
$('paradas').innerHTML = HORAS.slice(0, N - 1).map((h, i) => `<button type="button" data-i="${i}" style="--h:${(h - HORAS[0]) / (HORAS[U] - HORAS[0]) * 100}%;--k:${i / U * 100}%" aria-label="Ir a las ${texto(h)}">${texto(h)}</button>`).join('');
let viaje = 0, auto = 0;
const irA = (i, ms) => { const y = i ? anclas[i] : 0; if (quieto) { scrollTo(0, y); return Promise.resolve(true); } ms = ms || 1500 + Math.min(2100, Math.abs(y - scrollY) / alto * 420); const y0 = scrollY, t0 = performance.now(), id = ++viaje; return new Promise(f => { const paso = t => { if (id !== viaje) return f(false); const u = lim((t - t0) / ms); scrollTo({ top: y0 + (y - y0) * sua(u), behavior: 'instant' }); u < 1 ? requestAnimationFrame(paso) : f(true); }; requestAnimationFrame(paso); }); };
$('paradas').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { parar(); irA(+b.dataset.i); } });
const parar = () => { auto++; $('b-auto').setAttribute('aria-pressed', 'false'); $('b-auto').textContent = 'Recorrido automático'; };
$('b-auto').addEventListener('click', async () => {
  if ($('b-auto').getAttribute('aria-pressed') === 'true') { viaje++; return parar(); }
  const id = ++auto; $('b-auto').setAttribute('aria-pressed', 'true'); $('b-auto').textContent = 'Detener'; if (!callado) musica(true); let i = Math.round(leer()); if (i >= N - 1) { await irA(0, 2600); i = 0; }
  const luego = (ms, f) => setTimeout(() => id === auto && f(), ms);
  while (id === auto && i < N - 1) { i++; if (!await irA(i, 3400) || id !== auto) break; if (i === 3) luego(2600, acercar); if (i === 4) { luego(900, tomar); luego(2600, grabar); } if (i === 5) for (let k = 0; k <= 40; k++) luego(1200 + k * 50, () => alcance(0.15 + 0.85 * sua(k / 40))); await new Promise(f => setTimeout(f, [0, 6600, 6200, 7400, 9600, 6800, 5600, 8600, 6400, 5600, 0][i])); }
  if (id === auto) parar();
});
for (const ev of ['wheel', 'touchstart', 'keydown']) addEventListener(ev, e => { if (ev === 'keydown' && !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Escape'].includes(e.key)) return; if (e.target.closest?.('#dia, #musica, input[type=range]')) return; viaje++; if ($('b-auto').getAttribute('aria-pressed') === 'true') parar(); }, { passive: true });
document.querySelector('.marca').addEventListener('click', e => { e.preventDefault(); irA(0); });

/* ---------- música ---------- */
const son = new Sonido(); let callado = false; const eq = [...document.querySelectorAll('.eq b')];
son.alCambiar = () => { $('b-sonido').setAttribute('aria-pressed', son.on); $('b-sonido').setAttribute('aria-label', son.on ? `Pausar la música. Suena ${son.pista[1]}` : 'Poner música'); $('pista').textContent = son.on ? son.pista[1] : 'Música'; $('b-sonido').title = son.on ? `${son.pista[1]}, de ${son.pista[2]}` : ''; $('b-sigue').hidden = !son.on; if (!son.on) eq.forEach(b => { b.style.transform = ''; }); };
const musica = si => { callado = !si; if (son.on !== si) son.prender(si); };
$('b-sonido').addEventListener('click', () => musica(!son.on)); $('b-sigue').addEventListener('click', () => son.saltar(1));
document.addEventListener('visibilitychange', () => { if (!son.act) return; if (document.hidden) son.act.e.pause(); else if (son.on) son.act.e.play().catch(() => { }); });

/* ---------- pruebas ---------- */
const vibra = p => { try { navigator.vibrate?.(p); } catch { } };
function tomar() { escena?.foto(); son.toque('foto'); vibra(35); $('r-foto').textContent = 'Lista. Ya está en su perfil.'; }
function grabar() { if (!escena?.reel()) return; son.toque('escaneo'); $('r-foto').textContent = 'Grabando desde la cámara.'; setTimeout(() => { $('r-foto').textContent = 'Listo para publicar.'; }, 6200); }
function acercar() { if (!escena?.nfc()) return; vibra([18, 60, 18]); $('r-nfc').textContent = 'Reseña recibida y contestada.'; }
$('b-foto').addEventListener('click', tomar); $('b-reel').addEventListener('click', grabar); $('b-nfc').addEventListener('click', acercar);
const precio = d => { est.precio = lim(est.precio + d, 5, 9995); $('r-precio').textContent = pesos(est.precio); escena?.precio(); son.toque('tic'); vibra(12); };
$('b-menos').addEventListener('click', () => precio(-5)); $('b-mas').addEventListener('click', () => precio(5));
const pinta = (e, v) => { e.value = v * 100; e.style.setProperty('--v', v * 100 + '%'); }, alcance = v => { est.alcance = v; pinta($('d-alcance'), v); };
$('d-marca').addEventListener('input', e => { est.tocoMarca = true; est.marca = e.target.value / 100; pinta(e.target, est.marca); }); $('d-alcance').addEventListener('input', e => alcance(e.target.value / 100)); alcance(est.alcance); pinta($('d-marca'), 0);
$('b-pantalla').addEventListener('click', async () => { try { document.fullscreenElement ? await document.exitFullscreen() : await raiz.requestFullscreen(); } catch { $('b-pantalla').hidden = true; } });
if (!document.fullscreenEnabled) $('b-pantalla').style.display = 'none';
$('b-enlace').addEventListener('click', async () => {
  const u = new URL(location.pathname, location.origin); if (est.nombre.trim()) u.searchParams.set('n', est.nombre.trim()); u.searchParams.set('g', est.giro); u.searchParams.set('c', COLORES.find(c => c.c === est.color).id);
  try { await navigator.clipboard.writeText(u.href); $('r-enlace').textContent = 'Copiado. Quien lo abra verá este nombre, giro y color.'; } catch { $('r-enlace').textContent = u.href; }
});
if (/claude|anthropic/.test(location.hostname) || location.origin === 'null') $('b-enlace').parentElement.hidden = true;

/* ---------- la barra toma el tono de lo que tiene debajo ---------- */
const bandas = [...document.querySelectorAll('.banda')], tono = { pisa: false, tinta: '', cielo: '' };
const tintar = (cielo, t) => { if (cielo !== tono.cielo) { tono.cielo = cielo; raiz.style.setProperty('--cielo', cielo); } if (t !== tono.tinta) { tono.tinta = t; raiz.dataset.tono = t; } };
function barra() {
  const y = 36, plano = raiz.classList.contains('sin3d'), b = bandas.findLast(e => e.getBoundingClientRect().top <= y), h = plano && !b ? secciones.findLast(e => e.getBoundingClientRect().top <= y) || secciones[0] : null;
  tono.pisa = !!b || plano; raiz.classList.toggle('pisa', tono.pisa); raiz.classList.toggle('fuera', bandas[0].getBoundingClientRect().top < alto * 0.75);
  if (b) { const n = b.classList.contains('negra'); tintar(n ? '#050506' : b.classList.contains('gris') ? '#f1f1ef' : '#ffffff', n ? 'noche' : 'dia'); } else if (h) tintar(h.dataset.tono === 'dia' ? '#f1f1ef' : '#050506', h.dataset.tono);
}
const sin3d = () => { raiz.classList.add('sin3d'); medir(); barra(); };
addEventListener('scroll', barra, { passive: true });
aplicar(); medir(); barra(); addEventListener('resize', () => { medir(); barra(); });

arrancar({ $, raiz, est, son, q, quieto, N, cuadros, leer, medir, tono, tintar, pinta, texto, eq, vibra, alto: () => alto }).then(e => { escena = e; if (!e) sin3d(); else window.vantia = Object.assign(e, { irA, anclas: () => anclas, leer }); }).catch(e => { console.error(e); sin3d(); });

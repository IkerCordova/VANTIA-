// La escena: once horas del día sobre la misma cuadra. Aquí viven la cámara, la luz, la gente y las pruebas en 3D.
import * as THREE from '../vendor/three.module.min.js';
import { COLORES, GIROS, QR } from './datos.js';
import { construir, cerro, materiales, hornear, autoGeo, U, VIDA, LOCAL, ALTO, ALTO_MESA, MESAS, LETRERO, ESPEC, GIRO_LOCAL, respira } from './ciudad.js';
import { Telefono, rotulo, pesos, tinta } from './telefono.js';
import { producto, equipo } from './productos.js';
import { aplicaciones, pin as hazPin, nfc as hazNfc, campana } from './piezas.js';
import { Gente, suelo } from './gente.js';
import { Cine } from './cine.js';

export const HORAS = [5.5, 7, 9, 10.5, 12, 13.5, 15, 18.5, 21, 23.233, 24.4];
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mez = (a, b, t) => a + (b - a) * t, sua = t => (t = lim(t), t * t * t * (t * (t * 6 - 15) + 10)), entre = (a, b, v) => sua((v - a) / (b - a));
const loc = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(LOCAL), C = h => new THREE.Color(h), v3 = a => new THREE.Vector3(...a);
// La gente y los objetos se programaron sobre ocho momentos; aquí se traducen a las once paradas.
const EQ = [[0, 0], [2, 1], [4, 2], [6, 3], [7, 4], [8, 5], [9, 6], [10, 7]], antes = s => { for (let i = 1; i < EQ.length; i++) if (s <= EQ[i][0]) { const [a, b] = EQ[i - 1], [c, d] = EQ[i]; return b + (s - a) / (c - a) * (d - b); } return 7; };
const TF = MESAS.foto, TQ = MESAS.qr;

/* Por parada: cámara, encuadre, luz, lente, color y lo que va frente a la cámara.
   tel: [pantalla, x, y, alto, giro, inclinación, ladeo] en unidades de pantalla (-1 a 1). ap: apertura. so/al: tinte de sombras y luces. */
const P = [
  { p: v3([-4, 58, 46]), m: v3([0, 0, 0.6]), fov: 27, sx: 0.4, sy: 0.04, msy: 0.5, mm: 2, mx: 0, sol: [-62, 27], cs: '#f2f5ff', is: 2.3, hs: '#b9bcc4', hi: 0.07, hz: '#050506', cn: '#050506', fn: 200, ff: 600, piso: 0.004, noche: 0, luz: 0, r: 21, ex: 0.86, ap: 0.02, bl: 0.5, vi: 0.3, so: [0, 0, 0.004], al: [0, 0, 0], tel: null },
  { p: loc(13.8, 2.5, 7.7), m: loc(0.9, 2.05, 0.1), fov: 27, sx: 0.1, sy: -0.05, msy: 0.36, mm: 1.42, mx: -0.2, sol: [40, 17], cs: '#ffbf8a', is: 3.6, hs: '#dbe4f7', hi: 1.0, hz: '#efdccd', cn: '#9db2d8', fn: 26, ff: 105, piso: 0.95, noche: 0.12, luz: 0.12, r: 13, ex: 0.88, ap: 0.007, bl: 0.5, vi: 0.2, so: [0, 0.002, 0.018], al: [0.02, 0.004, -0.02], tel: ['kit', 0.7, 0.03, 0.56, 0, 0, 0], mt: [0.42, 0.4, 0.36] },
  { p: loc(16.8, 3.4, 10.6), m: loc(0.9, 1.8, 0.2), fov: 26, sx: 0.13, sy: -0.06, msy: 0.36, mm: 1.42, mx: -0.2, sol: [58, 29], cs: '#ffdcb2', is: 3.7, hs: '#e6eefb', hi: 1.12, hz: '#dfe5ec', cn: '#8fb0da', fn: 28, ff: 110, piso: 0.96, noche: 0, luz: 0.25, r: 13, ex: 0.86, ap: 0.007, bl: 0.42, vi: 0.16, so: [0, 0.002, 0.01], al: [0.012, 0.004, -0.01], tel: ['web', 0.72, -0.02, 0.7, -0.42, 0.02, 0.03], mt: [0.5, 0.42, 0.42] },
  { p: loc(20.4, 9.6, 11.4), m: loc(0.8, 3.1, 0.9), fov: 27, sx: 0.12, sy: -0.02, msy: 0.36, mm: 1.36, mx: -0.2, sol: [44, 42], cs: '#fff0da', is: 3.7, hs: '#eaf1fc', hi: 1.15, hz: '#e4eaf0', cn: '#86abdc', fn: 34, ff: 120, piso: 0.97, noche: 0, luz: 0.2, r: 16, ex: 0.78, ap: 0.012, bl: 0.4, vi: 0.16, so: [0, 0.002, 0.008], al: [0.006, 0.003, -0.004], tel: ['mapa', 0.72, -0.02, 0.7, -0.4, 0.02, -0.03], mt: [0.54, 0.5, 0.345] },
  { p: loc(TF[0] + 1.95, ALTO_MESA + 0.86, TF[1] + 1.3), m: loc(TF[0] - 0.02, ALTO_MESA + 0.12, TF[1] - 0.12), fov: 25, sx: 0.14, sy: -0.1, msy: 0.4, mm: 1.35, mx: -0.12, sol: [26, 50], cs: '#fff1dd', is: 3.6, hs: '#eef3fb', hi: 1.15, hz: '#e9edf1', cn: '#9fc0e6', fn: 26, ff: 110, piso: 0.97, noche: 0, luz: 0.2, r: 7, ex: 0.8, ap: 0.075, bl: 0.4, vi: 0.18, so: [0, 0.001, 0.006], al: [0.008, 0.003, -0.006], tel: ['feed', 0.72, -0.02, 0.7, -0.5, 0.02, -0.03], mt: [0.52, 0.42, 0.42] },
  { p: loc(18.4, 8.2, 12.2), m: loc(0.4, 3.45, 5.1), fov: 29, sx: 0.1, sy: 0, msy: 0.36, mm: 1.36, mx: -0.2, sol: [4, 60], cs: '#fffaf0', is: 3.5, hs: '#f0f5fd', hi: 1.2, hz: '#eaeff4', cn: '#7fa9e0', fn: 34, ff: 125, piso: 0.98, noche: 0, luz: 0.15, r: 16, ex: 0.76, ap: 0.01, bl: 0.4, vi: 0.16, so: [0, 0.001, 0.006], al: [0.004, 0.002, 0], tel: ['anuncio', 0.73, -0.02, 0.7, -0.42, 0.02, 0.03], mt: [0.54, 0.5, 0.35] },
  { p: loc(TQ[0] + 1.75, ALTO_MESA + 0.5, TQ[1] - 0.72), m: loc(TQ[0], ALTO_MESA + 0.12, TQ[1]), fov: 24, sx: 0.1, sy: -0.06, msy: 0.4, mm: 1.35, mx: -0.4, sol: [-14, 58], cs: '#fff6ea', is: 3.5, hs: '#f3f6fb', hi: 1.22, hz: '#f1f2f3', cn: '#b3cdea', fn: 26, ff: 115, piso: 0.98, noche: 0, luz: 0.15, r: 7, ex: 0.8, ap: 0.1, bl: 0.4, vi: 0.18, so: [0, 0.001, 0.005], al: [0.008, 0.003, -0.006], tel: ['menu', 0.72, -0.02, 0.72, -0.46, 0.02, 0.04], mt: [0.53, 0.45, 0.385] },
  { p: loc(18.6, 7.4, -9.6), m: loc(2.4, 1.3, 0.2), fov: 27, sx: 0.12, sy: -0.1, msy: 0.34, mm: 1.4, mx: -0.22, sol: [34, 14], cs: '#ffa766', is: 4.7, hs: '#dccfe6', hi: 0.88, hz: '#f4cdb2', cn: '#7d90c8', fn: 30, ff: 100, piso: 0.95, noche: 0.55, luz: 0.7, r: 14, ex: 0.86, ap: 0.009, bl: 0.6, vi: 0.22, so: [0.004, -0.002, 0.022], al: [0.016, 0.001, -0.014], tel: ['chat', 0.73, -0.02, 0.72, -0.44, 0.02, -0.03], mt: [0.5, 0.42, 0.42] },
  { p: loc(14, 3.3, -6.9), m: loc(1.1, 1.7, 0.25), fov: 27, sx: 0.14, sy: -0.06, msy: 0.36, mm: 1.42, mx: -0.2, sol: [-40, 40], cs: '#93a8da', is: 0.65, hs: '#46506b', hi: 0.42, hz: '#0e1424', cn: '#060912', fn: 22, ff: 80, piso: 0.42, noche: 1, luz: 1, r: 14, ex: 0.98, ap: 0.01, bl: 0.95, vi: 0.3, so: [-0.004, 0, 0.022], al: [0.016, 0.004, -0.014], tel: ['panel', 0.73, -0.02, 0.72, -0.44, 0.02, 0.03], mt: [0.5, 0.42, 0.42] },
  { p: loc(15, 1.8, 7.4), m: loc(0.9, 2, 0.1), fov: 26, sx: 0.15, sy: -0.08, msy: 0.36, mm: 1.42, mx: -0.24, sol: [-52, 34], cs: '#93a8da', is: 0.7, hs: '#3a435c', hi: 0.34, hz: '#080b14', cn: '#040509', fn: 18, ff: 66, piso: 0.3, noche: 0.55, luz: 0.05, r: 13, ex: 0.98, ap: 0.01, bl: 0.9, vi: 0.32, so: [-0.004, 0, 0.024], al: [0.01, 0.002, -0.008], tel: ['noche', 0.73, -0.02, 0.72, -0.42, 0.02, 0.03], mt: [0.5, 0.42, 0.42] },
  { p: v3([0, 88, 0.02]), m: v3([0, 0, 0]), fov: 27, sx: 0.4, sy: 0.02, msy: 0.46, mm: 1.78, mx: 0, sol: [-40, 62], cs: '#ffffff', is: 3.1, hs: '#c8d0e0', hi: 0.42, hz: '#050506', cn: '#050506', fn: 200, ff: 600, piso: 0.008, noche: 0, luz: 0, r: 21, ex: 0.84, ap: 0, bl: 0.4, vi: 0.2, so: [0, 0, 0.004], al: [0, 0, 0], tel: null }
];
P.forEach(k => { for (const c of ['cs', 'hs', 'hz', 'cn']) k[c] = C(k[c]); k.so = v3(k.so); k.al = v3(k.al); const [a, e] = k.sol.map(THREE.MathUtils.degToRad); k.sol = new THREE.Vector3(Math.cos(e) * Math.cos(a - GIRO_LOCAL), Math.sin(e), Math.cos(e) * Math.sin(a - GIRO_LOCAL)); });
const NUM = Object.keys(P[0]).filter(k => typeof P[0][k] === 'number');

const CIELO = `uniform vec3 a,b,sd,sc;uniform float noche,nub,t,gam;varying vec3 v;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,k=.5;for(int i=0;i<5;i++){s+=n(p)*k;p=p*2.03+7.1;k*=.5;}return s;}
void main(){vec3 d=normalize(v);float e=max(d.y,0.),q=pow(clamp(e*2.1,0.,1.),.62);vec3 c=mix(a,b,q);
if(nub>.001){float s=max(dot(d,sd),0.);c+=sc*(pow(s,6.)*.1+pow(s,48.)*.28)*nub*smoothstep(-.02,.1,d.y);
vec2 u=d.xz/(d.y+.16)*vec2(1.1,1.7)+t*.006;float w=smoothstep(.5,.86,fb(u))*smoothstep(.015,.2,d.y)*nub;c=mix(c,mix(vec3(1.),sc*1.1+.35,.4)*(.5+.5*max(a.g,a.r)),w*.6);}
if(noche>.01){vec3 g=d*210.;vec3 i=floor(g);float r=h(i.xy+i.z*17.3);vec3 f=fract(g)-.5;c+=vec3(.8,.88,1.)*step(.9965,r)*smoothstep(.32,.0,length(f))*noche*smoothstep(.03,.25,d.y)*(.35+.65*h(i.yz));}
if(gam>.5)c=pow(max(c,0.),vec3(1./2.2));gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/400.,1.);}`;
const mete = (sh, a, b) => { if (!sh.includes(a)) throw new Error('falta ' + a); return sh.replace(a, a + '\n' + b); };
// el letrero, el pizarrón y los cantos cambian con el mismo frente que recorre el local
function conVida(m, vieja) {
  m.onBeforeCompile = s => {
    s.uniforms.uVida = U.uVida; s.uniforms.uCentro = U.uCentro; s.uniforms.uMarca = U.uMarca; if (vieja) s.uniforms.tV = { value: vieja };
    s.vertexShader = mete(mete(s.vertexShader, '#include <common>', 'varying vec3 vW;'), '#include <project_vertex>', 'vW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = mete(mete(mete(s.fragmentShader, '#include <common>', VIDA + 'varying vec3 vW;uniform vec3 uMarca;' + (vieja ? 'uniform sampler2D tV;' : '')), '#include <color_fragment>', `float gV=vida(vW);diffuseColor.rgb=mix(${vieja ? 'texture2D(tV,vMapUv).rgb' : 'vec3(.46,.44,.41)'},diffuseColor.rgb,gV);`), '#include <emissivemap_fragment>', 'totalEmissiveRadiance=totalEmissiveRadiance*gV+uMarca*filo(vW)*3.;');
  };
  m.customProgramCacheKey = () => 'vida' + !!vieja; return m;
}

export async function arrancar({ $, raiz, est, son, q, quieto, N, cuadros, leer, medir, tono, tintar, pinta, texto, eq, vibra, alto }) {
  const lienzo = $('lienzo'); let r; const U_ = N - 2;                         // U_: última hora con reloj
  try { if (q.has('sin3d')) return null; r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  const movil = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900, gl = r.getContext(), vertical = matchMedia('(max-aspect-ratio: 1/1)');
  const vista = () => ({ ...est, nombre: est.nombre.trim() || 'Su negocio' }), asienta = v => { const i = Math.floor(v), t = v - i; return i + sua((t - 0.2) / 0.6); };
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.92; r.shadowMap.enabled = true; r.shadowMap.type = movil ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
  const avance = (v, t) => { $('carga-b').style.transform = `scaleX(${v})`; if (t) $('carga-t').textContent = t; };
  const t0 = performance.now(), marcas = {}, hito = n => { marcas[n] = Math.round(performance.now() - t0); }; avance(0.05);
  await Promise.race([Promise.all(['800 40px Archivo', '400 16px Archivo', '650 16px Archivo'].map(f => document.fonts.load(f))).catch(() => { }), new Promise(f => setTimeout(f, 2500))]);
  avance(0.12, 'Levantando edificios'); await respira();

  /* dos capas: el mundo (con lente y revelado) y lo que va frente a la cámara (siempre nítido) */
  let cine = null; try { if (!q.has('simple') && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) cine = new Cine(r, { movil }); } catch (e) { console.warn(e); }
  const esc = new THREE.Scene(), frente = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, 0.05, 900); esc.fog = new THREE.Fog('#050506', 200, 600);
  const uC = { a: { value: C('#050506') }, b: { value: C('#050506') }, sd: { value: new THREE.Vector3(0, 1, 0) }, sc: { value: C('#fff') }, noche: { value: 0 }, nub: { value: 0 }, t: { value: 0 }, gam: { value: cine ? 0 : 1 } };
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: uC, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: CIELO }));
  cielo.renderOrder = -10; cielo.frustumCulled = false; esc.add(cielo);

  const mats = materiales(), geo = construir(); await respira();
  const malla = (g, m, sombra = true) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.castShadow = x.receiveShadow = sombra; if (sombra) x.customDepthMaterial = mats.sombra; esc.add(x); return x; };
  hito('ciudad'); avance(0.2, 'Calculando la luz');
  await hornear(r, geo.obra, movil ? { K: 60, res: 768 } : { K: 120, res: 1536 }, v => avance(0.2 + v * 0.55));
  hito('luz'); malla(geo.obra, mats.obra); malla(geo.vidrios, mats.vidrio).castShadow = false; malla(geo.luces, mats.luces, false);
  const lomas = new THREE.Mesh(cerro(), new THREE.MeshStandardMaterial({ color: '#e8e8e8', roughness: 1 })); lomas.position.copy(loc(-74, -0.4, -16)); lomas.rotation.y = 0.5; lomas.frustumCulled = false; esc.add(lomas);

  /* reflejos de estudio para vidrio, metal y productos */
  const pm = new THREE.PMREMGenerator(r), es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: '#8d949c', side: THREE.BackSide })));
  for (const [x, y, z, w, h, v] of [[0, 12, 0, 12, 12, 5], [-12, 5, 4, 5, 9, 4], [12, 4, -3, 3, 10, 6], [2, 3, 13, 9, 3, 2.4]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); }
  const env = pm.fromScene(es, 0.03).texture; mats.vidrio.envMap = env;
  const brillo = (o, v = 1) => o.traverse(n => { for (const m of [n.material].flat()) if (m?.isMeshStandardMaterial) { m.envMap = env; m.envMapIntensity = v; } });

  /* luces */
  const sol = new THREE.DirectionalLight('#fff', 3), hemi = new THREE.HemisphereLight('#fff', '#cfcac2', 1); sol.castShadow = true; sol.shadow.mapSize.setScalar(movil ? 2048 : 4096); sol.shadow.radius = 3.2; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.035; sol.shadow.camera.near = 1; sol.shadow.camera.far = 90; esc.add(sol, sol.target, hemi);
  const solF = new THREE.DirectionalLight('#fff', 2), hemiF = new THREE.HemisphereLight('#fff', '#d8d4cd', 1.4); frente.add(solF, solF.target, hemiF);
  const pl = (c, x, y, z, d) => { const l = new THREE.PointLight(c, 0, d, 1.7); l.position.copy(loc(x, y, z)); esc.add(l); return l; };
  const interior = [pl('#ffbe7d', -0.9, 2.5, -1.2, 9), pl('#ffbe7d', -1.2, 2.5, 1.7, 8)], terraza = [pl('#ffc890', 3.1, 2.8, -2.2, 7), pl('#ffc890', 3.1, 2.8, 2.6, 7)], anuncio = pl('#ff4050', 2.5, 2.2, 0, 6), posAnuncio = anuncio.position.clone(), puntos = [...interior, ...terraza, anuncio];

  const hc = document.createElement('canvas'); hc.width = hc.height = 128; { const x = hc.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.18, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const ht = new THREE.CanvasTexture(hc), mHalo = c => new THREE.SpriteMaterial({ map: ht, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }), halo = mHalo('#ffb46a'), halos = new THREE.Group(); esc.add(halos);
  for (const [x, y, z, e] of [[3.75, 3.3, -6.8, 1.8], [3.75, 3.3, 6.3, 1.8], [-1.5, 2.55, -2, 0.9], [-1.5, 2.55, -0.9, 0.9], [-1.5, 2.55, 0.2, 0.9]]) { const s = new THREE.Sprite(halo); s.position.copy(loc(x, y, z)); s.scale.setScalar(e); halos.add(s); }

  /* letrero, banderola, pizarrón y código QR */
  const puro = new THREE.MeshStandardMaterial({ color: est.color, roughness: 0.5, envMap: env, envMapIntensity: 0.5 }), marca = conVida(new THREE.MeshStandardMaterial({ color: est.color, roughness: 0.55 })), grupo = new THREE.Group(); grupo.matrixAutoUpdate = false; grupo.matrix.copy(LOCAL); esc.add(grupo);
  const lw = movil ? 2048 : 4096, tLet = rotulo(r, lw, lw * 0.1172, (x, k, w, h, s) => { x.fillStyle = s.color; x.fillRect(0, 0, w, h); k.t(s.nombre, w / 2, h * 0.715, h * 0.62, { peso: 850, c: tinta(s.color), a: 'center', max: w * 0.93, ancho: 'expanded', encoge: true }); });
  const tLet0 = rotulo(r, 2048, 240, (x, k, w, h, s) => { x.fillStyle = '#b9b2a4'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(70,60,45,${0.02 + (i * 37 % 11) / 260})`; x.fillRect(i * 73 % w, 0, 3 + i * 13 % 26, h); } k.t(s.nombre, w / 2, h * 0.66, h * 0.44, { peso: 400, c: '#5d5548', a: 'center', max: w * 0.8, encoge: true }); });
  const mLet = conVida(new THREE.MeshStandardMaterial({ map: tLet, emissiveMap: tLet, emissive: '#fff', emissiveIntensity: 0, roughness: 0.5 }), tLet0);
  const letrero = new THREE.Mesh(new THREE.BoxGeometry(LETRERO.w, LETRERO.h, 0.09), [marca, marca, marca, marca, mLet, marca]); letrero.position.set(LETRERO.x, LETRERO.y + 0.3, LETRERO.z); letrero.rotation.y = Math.PI / 2; letrero.castShadow = true; grupo.add(letrero);
  const tBan = rotulo(r, 512, 512, (x, k, w, h, s) => { x.fillStyle = s.color; x.fillRect(0, 0, w, h); k.t(s.nombre[0].toUpperCase(), w / 2, h * 0.71, h * 0.62, { peso: 900, c: tinta(s.color), a: 'center', ancho: 'expanded' }); });
  const mBan = new THREE.MeshStandardMaterial({ map: tBan, emissiveMap: tBan, emissive: '#fff', emissiveIntensity: 0, roughness: 0.5 }), ban = new THREE.Group(), aro = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 72), puro); aro.rotation.x = Math.PI / 2; aro.castShadow = true; ban.add(aro); for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.34, 72), mBan); m.position.z = s * 0.0405; m.rotation.y = s < 0 ? Math.PI : 0; ban.add(m); } ban.position.set(1.48, ALTO + 2.72, 3.12); grupo.add(ban);
  const brazo = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 0.03), new THREE.MeshStandardMaterial({ color: '#333' })); brazo.position.set(1.18, ALTO + 3.1, 3.12); grupo.add(brazo);
  const dibQR = (x, px, py, lado, c = '#0a0a0a') => { const m = lado / QR.n; x.fillStyle = c; for (let i = 0; i < QR.d.length; i++) if (QR.d[i] === '1') x.fillRect(Math.floor(px + (i % QR.n) * m), Math.floor(py + Math.floor(i / QR.n) * m), Math.ceil(m), Math.ceil(m)); };
  const tQR = rotulo(r, 1024, 1360, (x, k, w, h, s) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = s.color; x.fillRect(0, 0, w, 210); k.t(s.nombre, w / 2, 138, 92, { peso: 850, c: tinta(s.color), a: 'center', max: 900, ancho: 'expanded', encoge: true }); dibQR(x, 132, 290, 760); k.t('Escaneen para ver ' + (GIROS[s.giro].lista === 'lista de servicios' ? 'los servicios' : 'el ' + GIROS[s.giro].lista), w / 2, 1190, 58, { peso: 650, a: 'center', max: 900, encoge: true }); k.t('MesaQR, por VANTIA', w / 2, 1270, 42, { c: '#555', a: 'center' }); });
  const acr = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.12, transparent: true, opacity: 0.35, envMap: env }), tarjeta = new THREE.Group(), tw = 0.2, th = tw * 1360 / 1024;
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(tw, th), new THREE.MeshStandardMaterial({ map: tQR, roughness: 0.35 })); cara.position.set(0, th / 2 + 0.012, 0.0052); const placa = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.018, th + 0.022, 0.0096), acr); placa.position.set(0, th / 2 + 0.012, 0); placa.castShadow = true; const pata = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.018, 0.008, 0.09), acr); pata.position.set(0, 0.004, -0.02); pata.castShadow = true;
  const rayo = new THREE.Mesh(new THREE.PlaneGeometry(tw * 0.86, 0.004), new THREE.MeshBasicMaterial({ color: est.color, toneMapped: false, transparent: true })); rayo.position.z = 0.0066; tarjeta.add(cara, placa, pata, rayo); tarjeta.position.set(TQ[0] + 0.02, ALTO_MESA, TQ[1]); tarjeta.rotation.set(-0.12, 1.9, 0, 'YXZ'); grupo.add(tarjeta);
  const taza = new THREE.Group(), lo = new THREE.MeshStandardMaterial({ color: '#f6f5f2', roughness: 0.3, envMap: env, envMapIntensity: 0.5 }); { const L = (p) => new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), 64), a = new THREE.Mesh(L([[0, 0.004], [0.05, 0.004], [0.075, 0.014], [0.077, 0.017], [0.05, 0.009], [0, 0.009]]), lo), b = new THREE.Mesh(L([[0, 0.01], [0.026, 0.01], [0.038, 0.03], [0.041, 0.066], [0.0375, 0.066], [0.034, 0.032], [0, 0.02]]), lo), c = new THREE.Mesh(new THREE.CircleGeometry(0.037, 40), new THREE.MeshStandardMaterial({ color: '#3a1f10', roughness: 0.15, envMap: env })), d = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.0045, 12, 30), lo); c.rotation.x = -Math.PI / 2; c.position.y = 0.058; d.position.set(0.05, 0.04, 0); [a, b, c, d].forEach(m => { m.castShadow = m.receiveShadow = true; taza.add(m); }); } taza.position.set(TQ[0] + 0.05, ALTO_MESA, TQ[1] - 0.23); taza.rotation.y = 0.5; grupo.add(taza);
  const tPiz = rotulo(r, 640, 1100, (x, k, w, h, s) => { x.fillStyle = '#151515'; x.fillRect(0, 0, w, h); k.t(s.nombre, w / 2, 190, 90, { peso: 800, c: '#fff', a: 'center', max: 560, ancho: 'expanded', encoge: true }); GIROS[s.giro].items.slice(0, 3).forEach((it, i) => { k.t(it[0], 48, 350 + i * 170, 50, { c: '#fff', max: 544, encoge: true }); k.t(pesos(i ? it[2] : s.precio), 48, 424 + i * 170, 64, { c: '#fff', peso: 800 }); }); });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.8), new THREE.MeshStandardMaterial({ map: tPiz, roughness: 0.9 })); m.position.set(4.15, ALTO + 0.49, 0.62 + s * 0.158); m.rotation.set(s * -0.26, s < 0 ? Math.PI : 0, 0, 'YXZ'); if (s < 0) m.rotation.x = -0.26; grupo.add(m); }
  const cristal = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.86), new THREE.MeshStandardMaterial({ color: '#dfe8ee', roughness: 0.04, transparent: true, opacity: 0.13, envMap: env, envMapIntensity: 1.6, depthWrite: false })); cristal.rotation.y = Math.PI / 2; cristal.position.set(0.86, ALTO + 1.42, -0.85); grupo.add(cristal);

  /* cortina metálica */
  const cortina = new THREE.Group(), mc = new THREE.MeshStandardMaterial({ color: '#c9cacc', roughness: 0.55, metalness: 0.35, envMap: env, envMapIntensity: 0.4 }), ob = new THREE.Object3D(); for (const [z, w, h, y] of [[-0.85, 3.62, 1.87, 2.36], [1.75, 0.98, 2.3, 2.32]]) { const n = Math.round(h / 0.085), im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.044, 0.044, w, 12), mc, n), o = new THREE.Object3D(); o.rotation.x = Math.PI / 2; for (let i = 0; i < n; i++) { o.position.set(0.93, -i * 0.085, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = im.receiveShadow = true; const g = new THREE.Group(); g.add(im); g.position.y = ALTO + y; cortina.add(g); } grupo.add(cortina);

  /* sesión de fotos: los productos se fotografían de verdad y esas fotos llenan el celular y la campaña */
  const foco = equipo(); brillo(foco, 0.7); foco.position.set(TF[0] - 0.3, ALTO, TF[1] - 0.72); foco.camara.lookAt(new THREE.Vector3(TF[0], ALTO_MESA + 0.03, TF[1])); foco.traverse(n => { if (n.isMesh) n.castShadow = true; }); grupo.add(foco);
  const bodegon = new THREE.Group(); bodegon.position.set(TF[0], ALTO_MESA, TF[1]); bodegon.rotation.y = 1.05; grupo.add(bodegon);
  const estudio = new THREE.Scene(); { estudio.background = C('#e9e7e3'); const f = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshStandardMaterial({ color: '#e6e3de', roughness: 0.95 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; estudio.add(f); const l = new THREE.DirectionalLight('#fff3e2', 3.4); l.position.set(-0.9, 1.3, -0.5); l.castShadow = true; l.shadow.mapSize.setScalar(1024); Object.assign(l.shadow.camera, { left: -0.4, right: 0.4, top: 0.4, bottom: -0.4, near: 0.2, far: 3 }); l.shadow.radius = 5; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.002; estudio.add(l, new THREE.HemisphereLight('#ffffff', '#d8d0c4', 1.5)); }
  const VF = { restaurante: [[0, 0.04, 0, 0.62, 0.8], [-0.165, 0.085, -0.125, 0.52, 0.42], [0.2, 0.025, -0.1, 0.36, 0.7], [0.02, 0.02, -0.01, 0.86, 1.45]], barberia: [[0, 0.04, 0.02, 0.72, 0.62], [0.135, 0.07, -0.035, 0.44, 0.35], [-0.02, 0.04, 0.04, 0.38, 0.5], [0, 0, 0.02, 0.85, 1.45]], tienda: [[0.11, 0.04, 0.02, 0.52, 0.75], [-0.11, 0.1, -0.07, 0.62, 0.3], [-0.03, 0.04, 0.13, 0.4, 0.55], [0, 0.04, 0.02, 0.95, 1.3]], consultorio: [[0, 0.04, 0.02, 0.75, 0.7], [0.075, 0.01, 0.03, 0.55, 1.1], [-0.06, 0.05, 0.12, 0.42, 0.45], [-0.15, 0.08, -0.09, 0.5, 0.4]] };
  const cf = new THREE.PerspectiveCamera(26, 1, 0.02, 20), Q = 768;
  function fotografiar() {
    r.shadowMap.needsUpdate = true; const g = producto(est.giro, puro); brillo(g, 0.45); estudio.add(g); const pr = r.getPixelRatio(), cw = lienzo.width, ch = lienzo.height, q = Math.min(Q, cw, ch), tm = r.toneMappingExposure; r.setRenderTarget(null); r.toneMappingExposure = 0.8;
    est.fotos = VF[est.giro].map(([x, y, z, d, e], i) => { const a = [0.55, 0.75, -0.5, 0.2][i]; cf.position.set(x + Math.sin(a) * Math.cos(e) * d, y + Math.sin(e) * d, z + Math.cos(a) * Math.cos(e) * d); cf.lookAt(x, y, z); r.setViewport(0, 0, q / pr, q / pr); r.setScissor(0, 0, q / pr, q / pr); r.setScissorTest(true); r.render(estudio, cf); const c = document.createElement('canvas'); c.width = c.height = q; c.getContext('2d').drawImage(lienzo, 0, ch - q, q, q, 0, 0, q, q); return c; });
    r.setScissorTest(false); r.setViewport(0, 0, cw / pr, ch / pr); r.toneMappingExposure = tm; r.clear(); estudio.remove(g);
    bodegon.traverse(n => { if (n.geometry) n.geometry.dispose(); }); bodegon.clear(); bodegon.add(g); g.traverse(n => { if (n.isMesh) n.castShadow = n.receiveShadow = true; });
  }

  /* marca aplicada (07:00), pin y ruta (10:30), campaña (13:30) */
  const kit = aplicaciones(r); brillo(kit, 0.45); frente.add(kit); kit.visible = false;
  const pin = hazPin(puro); pin.position.set(-1.2, ALTO + 3.5, 0.1); grupo.add(pin);
  const uR = { c: { value: C(est.color) }, t: { value: 0 }, o: { value: 0 } }, ruta = (() => { const p = [[13.4, 11.6], [9.4, 9.6], [7.6, 5.4], [6.4, 2.9], [5.1, 1.95], [3.2, 1.8], [1.15, 1.75]], c = new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal').getSpacedPoints(160), pos = [], uv = [], idx = [], d = new THREE.Vector3(); c.forEach((a, i) => { d.copy(c[Math.min(160, i + 1)]).sub(c[Math.max(0, i - 1)]).normalize(); for (const s of [-1, 1]) { const x = a.x - d.z * 0.1 * s, z = a.z + d.x * 0.1 * s; pos.push(x, Math.max(suelo(x, z, ALTO), suelo(a.x, a.z, ALTO)) + 0.045, z); uv.push(i / 160, s); } if (i < 160) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: uR, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float t,o;varying vec2 u;void main(){float f=fract(u.x*30.-t*.9);float d=max(abs(u.y)-.55,0.);float x=max(abs(f-.5)-.22,0.)*2.6;float k=1.-smoothstep(.34,.45,length(vec2(d,x)));gl_FragColor=vec4(c,k*smoothstep(0.,.02,o*1.03-u.x));}' })); })(); ruta.frustumCulled = false; ruta.renderOrder = 2; grupo.add(ruta);
  const tEsp = campana(r), mEsp = new THREE.MeshStandardMaterial({ map: tEsp, emissiveMap: tEsp, emissive: '#fff', emissiveIntensity: 0, roughness: 0.6 }), gEsp = new THREE.PlaneGeometry(ESPEC.w, ESPEC.h); gEsp.translate(0, -ESPEC.h / 2, 0); const esp = new THREE.Mesh(gEsp, mEsp); esp.rotation.y = Math.PI / 2; esp.position.set(ESPEC.x - 0.14 + 0.076, ESPEC.y + ESPEC.h / 2, ESPEC.z); grupo.add(esp);

  /* gente */
  const G = [], g1 = (x, z, ry, e, de, a, sent = 0, cel = 0) => G.push({ x, z, ry, e, de, a, sent, cel });
  g1(TF[0] - 0.5, TF[1] - 1.18, 0.4, 0.98, 1.55, 2.6, 0, 2);                                                         // quien toma la foto
  for (const [t, a, de, h, c] of [['qr', 0.35, 2.6, 5.6, 1], ['qr', 2.75, 3.6, 5.6, 0], ['extra', 0.2, 2.5, 4.4, 1], ['extra', 2.1, 2.6, 5.6, 0], ['extra', 4.2, 3.5, 5.6, 0], ['foto', 2.2, 2.75, 5.6, 1], ['foto', 4.1, 2.8, 5.5, 0]]) g1(MESAS[t][0] + Math.sin(a) * 0.6, MESAS[t][1] + Math.cos(a) * 0.6, a + Math.PI, 0.97, de, h, 1, c);
  for (const [x, z, ry, de, h, c] of [[-0.6, -0.4, -1.5, 0.6, 5.6, 0], [-0.7, -1.7, -1.4, 3.3, 5.6, 0], [-0.4, 1.2, -1.2, 3.6, 5.5, 1], [-2.45, -1.2, 1.57, 0.5, 5.6, 0], [-2.45, 0.1, 1.57, 2.6, 5.6, 0], [1.9, 1.75, -1.57, 3.5, 4.6, 1], [2.35, 1.95, -1.6, 3.55, 4.6, 0], [2.85, 1.7, -1.57, 3.6, 5.5, 1], [5.2, -3.1, -0.9, 3.4, 4.55, 1], [5.3, 4.9, -2.2, 3.4, 5.4, 1], [4.1, -5.1, -0.4, 3.45, 5.4, 1], [3.6, 6.4, 2.8, 3.4, 4.6, 1], [6.9, 1.2, -1.6, 3.4, 4.6, 1]]) g1(x, z, ry, 0.95 + (G.length % 4) * 0.03, de, h, 0, c);
  const FIJOS = G.length; for (const [x, z, ry] of [[7.2, 2.1, -1.9], [8.6, 2.5, 2.2], [7.7, -3.4, -0.6], [7.9, -7.2, 2.6], [5.4, -9, 0.3], [4.1, 8.3, 2.9], [7.7, 6.6, -1.2], [8.7, 9.2, -2.6], [10.6, 7.4, 1.8], [3.9, -10.4, 0.4], [6.9, 11.4, 2.9], [10.2, 10.6, -2.2]]) g1(x, z, ry, 0.95 + (G.length % 4) * 0.03, 2.28, 2.8, 0, 1);      // zona del anuncio
  const andan = 11, nG = G.length + andan + 1, gente = new Gente([Math.ceil(nG / 2), Math.floor(nG / 2)]), par = i => [i & 1, i >> 1]; gente.mallas.forEach(m => grupo.add(m)); for (const m of gente.mallas) { m.material.envMap = env; m.material.envMapIntensity = 0.12; }
  const TELAS = ['#e6e4df', '#8e9096', '#c9c6bf', '#5b5f68', '#d9d7d2', '#a8aab0', '#74777e'].map(C), DETRAS = [0, 11, 12]; let vestida = null;
  const vestir = si => { if (vestida === si) return; vestida = si; for (let i = 0; i < nG; i++) { const suyo = i === nG - 1 || (si && DETRAS.includes(i)); gente.ropa(...par(i), suyo ? U.uMarca.value : TELAS[(i * 5 + 2) % 7], i % 3 ? 0.13 : 0.3); } };
  const aviso = new THREE.InstancedMesh(new THREE.TorusGeometry(0.15, 0.03, 14, 44), new THREE.MeshBasicMaterial({ color: est.color }), nG); aviso.frustumCulled = false; grupo.add(aviso);
  // la clienta lleva el color del negocio: x, z, giro, escala, sentada, celular
  const S6 = [TQ[0] - 0.62, TQ[1] - 0.02, 1.57, 0.97, 1, 1], CL = [[8.6, 3.2, -1.7, 0, 0, 0], [7.6, 2.7, -1.75, 1, 0, 0], [6.9, 2.3, -1.75, 1, 0, 1], [5.9, 2.2, -1.7, 1, 0, 1], [5, 1.7, -1.6, 1, 0, 0], [5.6, -0.9, 1.1, 1, 0, 1], S6, [5.6, -1.1, 1.1, 1, 0, 1], S6, [5.7, 2.9, -1.75, 1, 0, 1], [5.7, 2.9, -1.75, 0, 0, 0]];
  const mAv = new THREE.Matrix4(), qAv = new THREE.Quaternion(), pAv = new THREE.Vector3(), eAv = new THREE.Vector3(), qG = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -GIRO_LOCAL);
  function mover(s, z, t, zona, radio) {
    qAv.copy(qG).multiply(cam.quaternion);
    const pone = (i, x, y, zz, ry, e, fase, anda, sent, cel) => {
      ob.position.set(x, y, zz); ob.rotation.set(0, ry, 0); ob.scale.setScalar(Math.max(1e-4, e)); ob.updateMatrix(); gente.pose(...par(i), ob.matrix, fase, anda, sent, cel);
      const d = Math.hypot(x - 1.6, zz), v = zona > 0.01 && e > 0.3 ? zona * entre(d - 0.15, d + 0.9, radio) : 0; pAv.set(x, y + 2.08 - sent * 0.4 + (quieto ? 0 : Math.sin(t * 1.7 + i) * 0.035), zz); aviso.setMatrixAt(i, mAv.compose(pAv, qAv, eAv.setScalar(Math.max(1e-4, v))));
    };
    G.forEach((g, i) => { const v = entre(g.de, g.de + 0.16, z) * (1 - entre(g.a, g.a + 0.16, z)); pone(i, g.x, suelo(g.x, g.z, ALTO), g.z, g.ry + (quieto ? 0 : Math.sin(t * 0.5 + i * 1.7) * 0.09), g.e * v, i * 1.3 + (quieto ? 0 : Math.sin(t * 0.8 + i) * 0.12), 0.06, g.sent, g.cel); });
    for (let i = 0; i < andan; i++) {
      const v = entre(0.42 + i * 0.05, 0.62 + i * 0.05, z) * (1 - entre(i < 2 ? 6.4 : 5.2 + i * 0.06, i < 2 ? 6.6 : 5.6 + i * 0.05, z)), dir = i % 2 ? 1 : -1, ve = 0.72 + (i * 7 % 5) * 0.06, zz = (((t * ve * dir + i * 3.7) % 26) + 26) % 26 - 13, x = i % 3 === 0 ? 7.9 + i * 0.12 : 4.02 + (i % 2) * 0.42 + (i % 4) * 0.05;
      const cx = i % 3 ? x + 0.75 * sua(1 - Math.abs(zz + 2.6) / 2.6) + 0.75 * sua(1 - Math.abs(zz - 3.95) / 2) + 0.75 * sua(1 - Math.abs(zz - 0.6) / 1.4) : x;      // rodean las jardineras y el pizarrón
      pone(G.length + i, cx, suelo(cx, zz, ALTO), zz, dir > 0 ? 0 : Math.PI, v * (0.95 + (i % 3) * 0.04) * lim((13 - Math.abs(zz)) * 1.4), zz * dir * 4.3 + i, 1, 0, i % 4 === 1 ? 1 : 0);
    }
    const i0 = Math.min(N - 2, Math.floor(s)), a = CL[i0], b = CL[i0 + 1], u = s - i0, m = i => mez(a[i], b[i], u), x = m(0), zz = m(1), d = Math.hypot(b[0] - a[0], b[1] - a[1]), va = d > 0.3 ? sua(1 - Math.abs(u - 0.5) * 2.1) : 0;
    pone(nG - 1, x, suelo(x, zz, ALTO), zz, va > 0.02 ? mez(m(2), Math.atan2(b[0] - a[0], b[1] - a[1]), va) : m(2), m(3), u * d * 4.3, va, a[4] === b[4] ? a[4] : entre(0.7, 1, b[4] > a[4] ? u : 1 - u), mez(a[5], b[5], u)); gente.lista(); aviso.instanceMatrix.needsUpdate = true; aviso.visible = zona > 0.01;
  }

  /* tráfico detrás de la cuadra */
  const [gA, gV] = autoGeo(), nA = 6, autos = [new THREE.InstancedMesh(gA, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, envMap: env, envMapIntensity: 0.35 }), nA), new THREE.InstancedMesh(gV, new THREE.MeshStandardMaterial({ color: '#171b20', roughness: 0.12, envMap: env }), nA)], mF = [mHalo('#ffe6bd'), mHalo('#ff2a1c')], faros = [], oA = new THREE.Object3D(); autos.forEach(m => { m.castShadow = true; m.frustumCulled = false; grupo.add(m); }); for (let i = 0; i < nA; i++) for (const m of mF) for (const l of [-0.5, 0.5]) { const s = new THREE.Sprite(m); s.scale.setScalar(0.85); s.userData = { i, l, f: m === mF[0] ? 1 : -1 }; faros.push(s); grupo.add(s); }
  const circular = (t, e) => { for (let i = 0; i < nA; i++) { const d = i % 2 ? 1 : -1, x = -8.4 - (i % 2) * 2.1, z = (((t * (3.4 + i % 3 * 0.5) * d + i * 13.7) % 76) + 76) % 76 - 38; oA.position.set(x, 0, z); oA.rotation.y = d > 0 ? Math.PI / 2 : -Math.PI / 2; oA.scale.setScalar(Math.max(1e-4, e)); oA.updateMatrix(); autos.forEach(m => m.setMatrixAt(i, oA.matrix)); faros.forEach(f => { if (f.userData.i === i) f.position.set(x + f.userData.l, 0.62, z - d * f.userData.f * 1.95); }); } autos.forEach(m => { m.instanceMatrix.needsUpdate = true; }); };

  /* mensajes sobre la gente (18:30) y conexiones (21:00) */
  const LUG = [[5.2, -3.1], [2.1, 1.2], [5.6, -1.1], [2.75, -2.35], [6.9, 1.2], [5.3, 4.9], [3.6, 6.4]], gGlobos = new THREE.Group(); gGlobos.applyMatrix4(LOCAL); frente.add(gGlobos);
  const globos = LUG.map(([x, z], i) => { const t = rotulo(r, 768, 224, (c, k, w, h, s, hecho) => { const m = GIROS[s.giro].dudas[i]; k.f(76, 650); const an = Math.min(w - 8, c.measureText(m).width + 96), x0 = (w - an) / 2; k.r(x0, 6, an, 164, 26, hecho ? s.color : '#fff'); c.beginPath(); c.moveTo(w / 2 - 26, 166); c.lineTo(w / 2 + 26, 166); c.lineTo(w / 2, 212); c.fill(); k.t(m, w / 2, 114, 76, { peso: 650, c: hecho ? tinta(s.color) : '#0a0a0a', a: 'center', max: w - 70, encoge: true }); }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false })); s.center.set(0.5, 0); s.position.set(x, 2, z); s.renderOrder = 5; s.userData = { t, hecho: null }; gGlobos.add(s); return s; });
  const uL = { c: { value: C(est.color) }, t: { value: 0 }, o: { value: 0 } }, red = new THREE.Group(), nodos = { web: [1.0, 3.62, 0], qr: [TQ[0], ALTO_MESA + 0.2, TQ[1]], mesa: [MESAS.extra[0], ALTO_MESA + 0.1, MESAS.extra[1]], foto: [TF[0], ALTO_MESA + 0.1, TF[1]], calle: [6.9, 1.3, 3.4], barra: [-1.7, 1.45, -0.6], esp: [ESPEC.x + 0.1, ESPEC.y - 1.2, 3.6] };
  for (const [a, b, h] of [['qr', 'barra', 1.5], ['mesa', 'barra', 1.7], ['foto', 'barra', 1.4], ['calle', 'web', 1.6], ['web', 'barra', 0.5], ['qr', 'web', 1.2], ['esp', 'web', 0.4]]) { const A = v3(nodos[a]), B = v3(nodos[b]), M = A.clone().add(B).multiplyScalar(0.5); M.y = Math.max(A.y, B.y) + h; const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, M, B), 80, 0.014, 10), new THREE.ShaderMaterial({ uniforms: uL, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying float u;void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float t,o;varying float u;void main(){float p=smoothstep(.72,1.,fract(u*2.-t*.55));gl_FragColor=vec4(mix(c,vec3(1.),.25+p*.4)*(.5+p*5.),o);}' })); m.frustumCulled = false; red.add(m); }
  const mn = new THREE.MeshBasicMaterial({ color: C('#fff').multiplyScalar(2.2), transparent: true }); for (const p of Object.values(nodos)) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 24, 16), mn); m.position.set(...p); red.add(m); } grupo.add(red);

  /* celular, tarjeta NFC y cámara del reel */
  hito('piezas'); avance(0.82, 'Abriendo el local'); await respira();
  const tel = new Telefono(r, movil ? 2 : 3); brillo(tel.g, 1.1); tel.reflejo.material.envMapIntensity = 0.22; tel.reflejo.material.roughness = 0.12; tel.vidrio.envMapIntensity = 0.3; frente.add(tel.g); tel.g.visible = false;
  const nfc = hazNfc(r); brillo(nfc, 0.8); nfc.traverse(n => { n.frustumCulled = false; if (n.isMesh) { n.renderOrder = 12; n.material.transparent = true; } }); nfc.visible = false; tel.g.add(nfc);
  const rtV = new THREE.WebGLRenderTarget(movil ? 390 : 780, movil ? 844 : 1688, { type: THREE.HalfFloatType, samples: 4 }), camV = new THREE.PerspectiveCamera(34, 390 / 844, 0.03, 200); tel.video.material.map = rtV.texture; tel.video.material.needsUpdate = true;
  let cola = [], reloj = 0, destello = 0, asoma = 0, nfcT = -99, tocado = true, reelT = -99, reelS = -1, sv = leer(), marcaT = 0;
  const retratos = [...document.querySelectorAll('.retrato')], orden = [tLet, tLet0, tBan, tQR, tPiz];
  function cambio(que) {
    const s = vista(); for (const m of [marca, puro]) m.color.set(est.color); aviso.material.color.set(est.color); U.uMarca.value.set(est.color); uL.c.value.set(est.color); uR.c.value.set(est.color); rayo.material.color.set(est.color); vestida = null;
    if (que !== 'nombre') { fotografiar(); s.fotos = est.fotos; } orden.forEach(t => t.pintar(s)); tEsp.pintar(s); kit.pintar(s); nfc.pintar(s); reelS = -1; globos.forEach(g => { g.userData.hecho = null; }); tel.sucio = true; cola = [...retratos];
  }

  /* tamaño y calidad */
  let factor = 1, max = false, W = 1, H = 1, ap = 1; const tope = Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE), 7680);
  const talla = () => { W = innerWidth; H = lienzo.clientHeight || innerHeight; ap = W / H; const d = devicePixelRatio || 1; let p = max ? Math.max(d, 3840 / Math.max(W, H)) : Math.min(d, movil ? 2 : 3, Math.sqrt((movil ? 2.2e6 : 3.2e6) / (W * H))) * factor; p = Math.min(p, tope / Math.max(W, H)); r.setPixelRatio(p); r.setSize(W, H, false); cine?.talla(lienzo.width, lienzo.height); cam.aspect = ap; $('b-calidad').title = `${lienzo.width} × ${lienzo.height} píxeles`; };
  addEventListener('resize', talla); talla();
  $('b-calidad').addEventListener('click', () => { max = !max; $('b-calidad').setAttribute('aria-pressed', max); talla(); $('b-calidad').textContent = max ? `4K: ${lienzo.width} × ${lienzo.height}` : 'Calidad 4K'; });

  /* mirar alrededor: el puntero inclina, arrastrar gira */
  let mx = 0, my = 0, gx = 0, gy = 0, gir = 0, giq = 0, toma = null;
  addEventListener('pointermove', e => { if (toma && e.pointerId === toma.id) giq = lim(toma.g - (e.clientX - toma.x) / W * 2.6, -0.75, 0.75); else if (e.pointerType !== 'touch') { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; } }, { passive: true });
  $('viaje').addEventListener('pointerdown', e => { if (e.button || !e.target.classList?.contains('hora')) return; toma = { id: e.pointerId, x: e.clientX, g: giq }; raiz.classList.add('gira'); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (toma?.id === e.pointerId) { toma = null; giq = 0; raiz.classList.remove('gira'); } });
  if (movil && !quieto) addEventListener('deviceorientation', e => { if (e.gamma !== null) { mx = lim(e.gamma / 28, -1, 1); my = lim((e.beta - 42) / 34, -1, 1); } });

  const A = new THREE.Vector3(), B = new THREE.Vector3(), foc = new THREE.Vector3(), ca = C('#000'), der = new THREE.Vector3(), arr = new THREE.Vector3(), sd = new THREE.Vector3(), blanca = C('#fff'), EJE = new THREE.Vector3(0, 1, 0), qT = new THREE.Quaternion(), eT = new THREE.Euler(), mE = new THREE.Matrix4(), rev = { foco: 10, ap: 0, bloom: 0.5, ex: 0.92, vi: 0.2, t: 0, con: 0.2, som: new THREE.Vector3(), alt: new THREE.Vector3() };
  const PV = [[46, 30], [86, 80], [116, 132], [158, 176], [250, 26], [214, 70]].map(([x, y]) => new THREE.Vector3((x - 155) / 10, 1, (y - 97.5) / 10)), rot = [...$('rotulos').children]; let rotV = -1;
  let ult = performance.now(), ms = 16, nms = 0, ant = '', visto = false, act = -1, vel = '', paso2 = '', prueba = 0, lenta = 0, previoMs = 0, previo = 1, fijo = false, par2 = 0, sAnt = -1;

  let posa = null; 
  const dibuja = () => { if (cine) cine.cuadro(esc, cam, rev); else r.render(esc, cam); if (tel.g.visible || kit.visible || gGlobos.visible) { r.autoClear = false; r.clearDepth(); r.render(frente, cam); r.autoClear = true; } };
  // con la escena tapada por los servicios, el lienzo posa para el retrato de cada área
  function retrata() {
    const e = cola.shift(); if (!e) return; const pv = sv, pm = est.marca, pr = reloj, ps = $('d-marca').style.getPropertyValue('--v'); posa = +e.dataset.p; est.marca = 1; r.shadowMap.needsUpdate = true; try { cuadro(ult); } finally { posa = null; sv = pv; est.marca = pm; reloj = pr; }
    const w = lienzo.width, h = lienzo.height, v = vertical.matches, [x, y, a, b] = v ? [0, h * 0.09, w, w * 0.8] : (() => { const l = Math.min(w * 0.55, h * 0.92); return [w - l - w * 0.012, (h - l * 0.96) / 2, l, l]; })(); e.width = 900; e.height = Math.round(900 * b / a); e.getContext('2d').drawImage(lienzo, x, y, a, b, 0, 0, e.width, e.height); e.classList.add('ya');
  }
  function cuadro(ahora) {
    const calma = quieto || posa !== null;
    if (posa === null && ($('resto').getBoundingClientRect().top <= 0 || document.hidden)) { ult = ahora; if (!document.hidden && visto) retrata(); return; }
    const dt = lim((ahora - ult) / 1000, 0, 0.05), real = ahora - ult; ult = ahora; reloj += dt; const crudo = posa ?? leer(), dest = asienta(crudo);
    sv = posa !== null ? posa : calma ? Math.round(crudo) : Math.abs(dest - sv) < 0.0004 ? dest : sv + (dest - sv) * (1 - Math.exp(-dt * 7)); const s = lim(sv, 0, N - 1), z = antes(s), i = Math.min(N - 2, Math.floor(s)), u = s - i, a = P[i], b = P[i + 1], k = {}; for (const n of NUM) k[n] = mez(a[n], b[n], u);
    const angosto = vertical.matches, medio = !angosto && W <= 1000, d1 = angosto ? a.mm : 1, d2 = angosto ? b.mm : 1, lejos = i === 0 || i === N - 2;

    /* cámara: viaje en arco para no atravesar la maqueta */
    A.copy(a.p).sub(a.m).multiplyScalar(d1); B.copy(b.p).sub(b.m).multiplyScalar(d2); if (!angosto && ap < 1.5) { const f = 1 + (1.5 - ap) * 0.55; A.multiplyScalar(f * (medio && i === 0 ? 1.16 : 1)); B.multiplyScalar(f); }
    const ra = A.length(), rb = B.length(), rad = lejos ? Math.exp(mez(Math.log(ra), Math.log(rb), u)) : mez(ra, rb, u); foc.copy(a.m).lerp(b.m, u); cam.position.copy(A.normalize()).lerp(B.normalize(), u).normalize().multiplyScalar(rad); if (!lejos) cam.position.y += Math.sin(Math.PI * u) * Math.min(2.4, Math.abs(ra - rb) * 0.16 + 0.25);
    gx += (mx - gx) * (1 - Math.exp(-dt * 3)); gy += (my - gy) * (1 - Math.exp(-dt * 3)); gir += (giq - gir) * (1 - Math.exp(-dt * (toma ? 9 : 2.6))); if (calma) gx = gy = 0;
    if (Math.abs(gir) > 0.0005) cam.position.applyAxisAngle(EJE, gir); cam.position.add(foc); cam.up.set(0, 1, 0); if (i === N - 2) cam.up.set(0, 1 - u, -u).normalize(); cam.lookAt(foc); cam.updateMatrixWorld(); der.setFromMatrixColumn(cam.matrixWorld, 0); arr.setFromMatrixColumn(cam.matrixWorld, 1); const vaiven = calma ? 0 : Math.sin(reloj * 0.24) * 0.012; cam.position.addScaledVector(der, rad * (gx * 0.045 + vaiven)).addScaledVector(arr, rad * (-gy * 0.028)); if (cam.position.y < 0.5) cam.position.y = 0.5; cam.lookAt(foc);
    cam.fov = k.fov; cam.updateProjectionMatrix(); const ox = angosto ? k.mx : k.sx + (medio ? 0.09 : 0), oy = angosto ? k.msy : k.sy; cam.projectionMatrix.elements[8] -= ox; cam.projectionMatrix.elements[9] -= oy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();

    /* tiempo: luz, cielo y crecimiento de la cuadra */
    const cre = entre(0.18, 0.86, s) * (1 - entre(6.12, 6.72, z)); U.uCrece.value = cre; U.uMono.value = mez(5.2, 1, entre(0.05, 0.6, s)) + entre(6.4, 7, z) * 2; U.uPiso.value = k.piso; U.uPort.value.set(1 - entre(0.04, 0.42, s), calma ? 3 : (reloj * 3.4 + 16) % 44 - 20); U.uNoche.value = k.noche; U.uLuz.value = k.luz; U.uDia.value = lim(k.hi * 0.9);
    sd.copy(a.sol).lerp(b.sol, u).normalize(); if (i === 0 && u < 0.4 && !calma) sd.applyAxisAngle(EJE, Math.sin(reloj * 0.35) * 0.5 * (1 - u * 2.5)); rev.foco = rad; const fo = B.copy(foc).lerp(A.set(0, 0, 0), k.r > 18 ? 1 : 0); sol.target.position.copy(fo); sol.position.copy(fo).addScaledVector(sd, 45); const sc = sol.shadow.camera; sc.left = sc.bottom = -k.r; sc.right = sc.top = k.r; sc.updateProjectionMatrix(); sol.target.updateMatrixWorld();
    sol.color.copy(a.cs).lerp(b.cs, u); sol.intensity = k.is; hemi.color.copy(a.hs).lerp(b.hs, u); hemi.intensity = k.hi * 2.1; hemi.groundColor.copy(hemi.color).multiplyScalar(0.72 * Math.max(0.15, k.piso));
    ca.copy(a.hz).lerp(b.hz, u); uC.a.value.copy(ca); esc.fog.color.copy(ca); uC.b.value.copy(a.cn).lerp(b.cn, u); uC.sd.value.copy(sd); uC.sc.value.copy(sol.color); uC.nub.value = cre * entre(0.45, 0.9, k.piso); uC.noche.value = cre * entre(0.5, 1, Math.max(k.noche, z > 5 && z < 6.4 ? 1 : 0)); uC.t.value = calma ? 0 : reloj; cielo.position.copy(cam.position); esc.fog.near = lejos ? Math.exp(mez(Math.log(a.fn), Math.log(b.fn), u)) : k.fn; esc.fog.far = lejos ? Math.exp(mez(Math.log(a.ff), Math.log(b.ff), u)) : k.ff;
    destello *= Math.exp(-dt * 6); rev.ap = k.ap * (angosto ? 0.6 : 1); rev.bloom = k.bl; rev.vi = k.vi; rev.t = calma ? 0 : reloj; rev.som.copy(a.so).lerp(b.so, u); rev.alt.copy(a.al).lerp(b.al, u); rev.ex = k.ex + destello * 1.1; r.toneMappingExposure = 0.9;
    const [cr, cg, cb] = cine ? cine.revelar(ca, rev) : [ca.r, ca.g, ca.b].map(v => Math.pow(v, 1 / 2.2)), css = '#' + [cr, cg, cb].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
    const vl = (angosto ? 1 : entre(0.05, 0.6, s) * (1 - entre(6.4, 6.95, z))).toFixed(3); if (vl !== vel) { vel = vl; $('velo').style.opacity = vl; } if (!tono.pisa) tintar(css, cr * 0.3 + cg * 0.6 + cb * 0.1 > 0.48 ? 'dia' : 'noche');
    son.medir(); U.uPulso.value = son.graves * k.noche; if (son.on && son.datos && !calma) eq.forEach((e, n) => { e.style.transform = `scaleY(${(0.15 + 0.85 * lim(son.datos[[2, 7, 18, 40][n]] / 235)).toFixed(3)})`; });
    const ab = k.luz * (1 - entre(5.4, 5.8, z)), enc = Math.max(0, k.noche * 1.1 - 0.25), pul = 1 + U.uPulso.value * 0.35; interior.forEach(l => { l.intensity = 16 * ab * (0.25 + enc) * pul; }); terraza.forEach(l => { l.intensity = 9 * ab * enc * pul; });
    const let_ = entre(3.4, 4.6, z) * (1 - entre(6.05, 6.4, z)), pv = s < 0.85 || (z > 3.2 && z < 6.6); puntos.forEach(l => { l.visible = pv; }); if (s < 0.9) { const w = calma ? 0.8 : reloj * 0.42; anuncio.color.copy(blanca); anuncio.distance = 34; anuncio.position.set(Math.sin(w) * 13 + 1, 5.5, Math.cos(w * 0.7) * 8); anuncio.intensity = 100 * (1 - entre(0.1, 0.8, s)); } else { anuncio.color.copy(U.uMarca.value); anuncio.distance = 6; anuncio.position.copy(posAnuncio); anuncio.intensity = 1.5 * let_ * k.noche; }
    mLet.emissiveIntensity = mBan.emissiveIntensity = let_ * 0.95; halo.opacity = ab * enc * 0.75; halos.visible = halo.opacity > 0.01; mats.vidrio.envMapIntensity = mez(1, 0.12, k.noche); cristal.material.envMapIntensity = mez(1.5, 0.1, k.noche); lomas.visible = cre > 0.02; lomas.scale.set(1, Math.max(0.001, cre), 1);
    grupo.visible = cre > 0.02; if (grupo.visible) { grupo.matrix.copy(LOCAL).multiply(mE.makeScale(1, Math.max(0.001, sua(cre * 1.3)), 1)); grupo.matrixWorldNeedsUpdate = true; }

    /* 07:00, la marca entra al local: sola la primera vez, después manda la barra */
    if (posa === null && Math.abs(s - 1) < 0.2 && !est.tocoMarca) { marcaT += dt; const v = calma ? 1 : entre(1.1, 4.4, marcaT); if (v !== est.marca) { est.marca = v; pinta($('d-marca'), v); } }
    const v1 = est.marca < 0.85 ? est.marca / 0.85 * 0.45 : mez(0.45, 1, (est.marca - 0.85) / 0.15), vida = Math.max(entre(1.2, 1.7, s), s > 0.4 ? v1 : 0); U.uVida.value = vida; vestir(vida > 0.3); ban.visible = brazo.visible = vida > 0.12; ban.scale.setScalar(Math.max(0.001, entre(0.12, 0.34, vida)));
    const cor = Math.max(1 - entre(0.55, 0.95, z), entre(5.45, 5.95, z)); cortina.children.forEach(g => { g.scale.y = Math.max(0.03, cor); }); son.ambiente(s < 0.5 ? 0.5 : s < 1.5 ? 0.62 : mez(1, 0.5, cor * entre(5, 6, z) * (1 - entre(6.2, 6.8, z))));

    /* 10:30 pin y ruta; 13:30 campaña y zona del anuncio */
    const c3 = sua(1.15 - Math.abs(s - 3) * 2.4); pin.visible = ruta.visible = c3 > 0.01; if (pin.visible) { pin.scale.setScalar(0.86 * c3); pin.position.y = ALTO + 3.42 + (1 - c3) * 3 + (calma ? 0 : Math.abs(Math.sin(reloj * 1.5)) * 0.16); pin.rotation.y = calma ? Math.PI / 2 : Math.PI / 2 + Math.sin(reloj * 0.7) * 0.7; } uR.o.value = c3; uR.t.value = calma ? 0 : reloj;
    const c5 = sua(1.15 - Math.abs(s - 5) * 2.4), radio = mez(3.4, 17, est.alcance); U.uOnda.value.set(radio, c5 * 0.8, calma ? 0.3 : reloj * 0.16, 0); esp.scale.y = Math.max(0.001, entre(4.35, 4.95, s)); esp.visible = s > 4.35; mEsp.emissiveIntensity = k.noche * 0.55;
    mover(s, z, calma ? 0 : reloj, c5, radio); circular(calma ? 0 : reloj, cre); mF[0].opacity = mF[1].opacity = cre * enc * 0.8; faros.forEach(f => { f.visible = mF[0].opacity > 0.01; });
    foco.visible = z > 1.4 && z < 2.55; bodegon.visible = z > 1.4 && z < 4.5; tarjeta.visible = taza.visible = z > 0.6 && z < 5.8;

    /* mensajes, conexiones y escaneo */
    const c7 = 1 - lim(Math.abs(s - 7) * 3.2); gGlobos.visible = c7 > 0; if (c7 > 0) globos.forEach((g, n) => { const t7 = tel.modo === 'chat' ? (calma ? 99 : reloj - tel.t0) : 0, v = entre(0.2 + n * 0.28, 0.55 + n * 0.28, t7) * sua(c7) * (angosto ? 1 : lim((A.setFromMatrixPosition(g.matrixWorld).project(cam).x + (medio ? -0.12 : 0.15)) * 14)), h = t7 > 3 + n * 0.42; g.visible = v > 0.01; if (!g.visible) return; if (g.userData.hecho !== h) { if (h && g.userData.hecho === false) son.toque('msg'); g.userData.hecho = h; g.userData.t.pintar(vista(), h); } const e = 2.05 * v * (angosto ? 1.25 : 1); g.scale.set(e, e * 224 / 768, 1); g.position.y = suelo(...LUG[n], ALTO) + 1.95 + (calma ? 0 : Math.sin(reloj * 1.4 + n) * 0.05); });
    const c8 = sua(1 - Math.abs(s - 8) * 2.6); red.visible = c8 > 0.01; uL.o.value = c8 * (1 + U.uPulso.value); mn.opacity = c8; uL.t.value = calma ? 0.4 : reloj; const c6 = sua(1 - Math.abs(s - 6) * 4); rayo.visible = c6 > 0.02 && !calma; rayo.material.opacity = c6; rayo.position.y = 0.012 + th * (0.13 + 0.56 * (0.5 + 0.5 * Math.sin(reloj * 2.1)));

    /* frente a la cámara: marca aplicada o celular */
    const cer = Math.round(s), pt = P[cer].tel, vis = pt ? sua(1 - (Math.abs(s - cer) - 0.12) / 0.3) : 0; tel.g.visible = kit.visible = false; let graba = false;
    solF.target.position.copy(cam.position); solF.position.copy(cam.position).addScaledVector(A.copy(sd).lerp(arr, 0.35), 5); solF.color.copy(sol.color); solF.intensity = mez(sol.intensity * 0.75, 1.1, k.noche); hemiF.color.copy(hemi.color).lerp(blanca, 0.4); hemiF.intensity = Math.max(1.1, k.hi * 1.9);
    if (cre > 0.4 && vis > 0.004) {
      const [nx, ny, nh] = angosto ? P[cer].mt : [pt[1] * (medio ? 0.99 : 1), pt[2], pt[3] * (medio ? 0.9 : 1)], hh = Math.tan(THREE.MathUtils.degToRad(k.fov / 2)), px = (nx - ox) * hh * ap, sg = s < cer ? -1 : 1, py = (ny - oy - (1 - vis) * 1.5 * sg) * hh, esK = pt[0] === 'kit', o = esK ? kit : tel.g;
      o.visible = true; o.position.set(px, py, -1).applyMatrix4(cam.matrixWorld); o.quaternion.setFromRotationMatrix(cam.matrixWorld).multiply(qT.setFromEuler(eT.set(pt[5] + gy * 0.14 + (1 - vis) * 0.5, pt[4] * (angosto ? 0.75 : 1) + gx * 0.3 + (1 - vis) * -1.1 + (calma ? 0 : Math.sin(reloj * 0.6) * 0.035), pt[6]))); o.scale.setScalar(nh * 2 * hh / (esK ? 0.92 : tel.alto));
      if (esK) kit.piezas.forEach((p, n) => { const v = entre(0.16 + n * 0.09, 0.42 + n * 0.09, vida > 0.99 ? 1 : est.marca), f = kit.bases[n]; p.visible = v > 0.01; p.scale.setScalar(Math.max(0.001, v)); p.position.copy(f.p); p.position.y += (1 - v) * -0.25 + (calma ? 0 : Math.sin(reloj * 0.9 + n * 1.6) * 0.007); p.rotation.set(f.r.x, f.r.y + (1 - v) * -2.4 + (calma ? 0 : Math.sin(reloj * 0.5 + n) * 0.05), f.r.z); });
      else {
        if (tel.modo !== pt[0]) { if (est.toco) est.toco = 0.001; if (est.tomada) est.tomada = 0.001; }
        const vv = vista(); vv.cambio = est.cambio; tel.poner(pt[0], reloj, vv, calma); est.cambio = vv.cambio; if (paso2 !== pt[0]) { paso2 = pt[0]; if (pt[0] === 'menu') son.toque('escaneo'); }
        nfc.visible = pt[0] === 'mapa'; if (nfc.visible) { const t = reloj - nfcT, p = entre(0, 0.55, t) * (1 - entre(1.5, 2.3, t)); nfc.position.set(mez(-0.36, -0.12, p), mez(-0.6, -0.36, p), mez(0.3, 0.1, p)); nfc.rotation.set(mez(-0.35, -0.08, p), mez(0.42, 0.05, p), mez(0.2, -0.04, p) + (calma ? 0 : Math.sin(reloj * 0.8) * 0.03)); if (!tocado && t > 0.5) { tocado = true; est.toco = calma ? 90 : Math.max(0.001, reloj - tel.t0); est.resenas = 25; tel.sucio = true; son.toque('nfc'); } }
        const tr = reloj - reelT; graba = pt[0] === 'feed' && tr < 6.4; tel.video.visible = tel.capa.visible = graba; if (graba) { const sg2 = Math.min(6, Math.floor(tr)); if (sg2 !== reelS) { reelS = sg2; tel.rec.pintar(sg2, vista()); } }
      }
    }
    if (graba) { const t = (reloj - reelT) / 6.4, an = mez(-0.5, 1.5, sua(t)), di = mez(0.95, 0.52, sua(t * 1.1)); camV.position.copy(loc(TF[0] + Math.sin(an) * di, ALTO_MESA + mez(0.5, 0.26, t), TF[1] + Math.cos(an) * di)); camV.lookAt(loc(TF[0], ALTO_MESA + 0.05, TF[1])); const f = foco.visible; foco.visible = false; r.shadowMap.needsUpdate = false; r.setRenderTarget(rtV); r.render(esc, camV); r.setRenderTarget(null); foco.visible = f; }

    if (posa !== null) return dibuja();

    /* interfaz */
    const hv = alto(); cuadros.forEach((c, n) => { if (Math.abs(n - crudo) > 1.6) return; const b = c.getBoundingClientRect(), f = Math.max(b.top, hv - b.bottom, 0) / hv, o = (1 - entre(0.03, 0.34, f)).toFixed(3); if (c.dataset.o !== o) { c.dataset.o = o; c.firstElementChild.style.opacity = o; c.firstElementChild.style.pointerEvents = o < 0.4 ? 'none' : ''; } });
    const hi = Math.min(N - 2, Math.floor(crudo)), hora = mez(HORAS[hi], HORAS[hi + 1], 0.05 * (crudo - hi) + 0.95 * lim(s - hi)), tx = texto(hora); if (tx !== ant) { ant = tx; $('reloj').textContent = tx; $('avance').style.transform = `scaleX(${lim(angosto ? s / U_ : (hora - HORAS[0]) / (HORAS[U_] - HORAS[0]))})`; }
    if (cer !== act) { act = cer; [...$('paradas').children].forEach((b, n) => n === cer ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); raiz.classList.toggle('arriba', cer === 0 || cer === N - 1); raiz.classList.toggle('primera', cer === 0); }
    const rv = angosto ? 0 : +(entre(N - 1.22, N - 1.02, s) * (1 - lim((crudo - N + 1) * 3))).toFixed(2); if (rv || rotV) { if (rv !== rotV) { rotV = rv; $('rotulos').classList.toggle('ver', rv > 0.5); rot.forEach(e => { e.style.opacity = rv; e.tabIndex = rv > 0.5 ? 0 : -1; }); } if (rv) rot.forEach((e, n) => { A.copy(PV[n]).project(cam); e.style.transform = `translate(${((A.x + 1) / 2 * W).toFixed(1)}px,${((1 - A.y) / 2 * H).toFixed(1)}px) translate(-50%,-50%)`; }); }

    r.shadowMap.needsUpdate = ++par2 % 2 === 0 || Math.abs(s - sAnt) > 0.0005 || !visto; sAnt = s;      // la sombra de la gente alcanza con la mitad de los cuadros
    dibuja();
    if (!visto) { visto = true; raiz.classList.add('listo'); }

    /* si el equipo no alcanza: primero menos píxeles, después sin desenfoque ni sombras de contacto */
    if (max || fijo || real > 120) nms = 0; else { ms = nms ? ms + (real - ms) * 0.06 : real; if (++nms > 80) { nms = 0; if (prueba && ms > previoMs * 0.88) { factor = previo; fijo = true; talla(); } else { prueba = 0; lenta = ms > 24 ? lenta + 1 : 0; if (lenta > 1) { lenta = 0; if (factor === 1 || (factor > 0.6 && !cine?.lente)) { previoMs = ms; previo = factor; factor *= 0.78; prueba = 1; talla(); } else if (cine?.lente) cine.ligero(); else fijo = true; } } } }
  }

  cambio(); r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; hito('fotos'); avance(0.94);
  const mundo = async () => { r.setRenderTarget(cine ? cine.color : null); const p = r.compileAsync(esc, cam); r.setRenderTarget(null); await p; };
  await mundo(); await r.compileAsync(frente, cam); hito('sombreadores'); avance(1, 'Listo'); await respira(); medir(); sv = quieto ? leer() : asienta(leer());
  const bucle = t => { requestAnimationFrame(bucle); cuadro(t); };
  requestAnimationFrame(t => { ult = t; bucle(t); hito('primer'); setTimeout(() => { puntos.forEach(l => { l.visible = false; }); mundo(); puntos.forEach(l => { l.visible = true; }); }, 60); });

  return {
    cambio, precio() { est.cambio = reloj - tel.t0; tel.sucio = true; tPiz.pintar(vista()); },
    foto() { est.tomada = Math.max(0.001, reloj - tel.t0); tel.sucio = true; reelT = -99; destello = quieto ? 0 : 1; },
    reel() { if (Math.abs(sv - 4) > 0.5) return false; reelT = reloj; reelS = -1; return true; },
    nfc() { if (Math.abs(sv - 3) > 0.5) return false; nfcT = reloj; tocado = false; return true; },
    cuadro, r, esc, frente, cam, cine, P, U, est, tel, rev, marcas, get s() { return sv; }, set s(v) { sv = v; }, get ms() { return ms; }, get factor() { return factor; }
  };
}

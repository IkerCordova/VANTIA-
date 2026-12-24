// Figuras a escala con esqueleto en el sombreador: caminan, se sientan y sostienen el celular.
import * as THREE from '../vendor/three.module.min.js';

const CAD = 0.92, ROD = 0.5, HOM = 1.41, COD = 1.14;      // cadera, rodilla, hombro y codo

export function figura(larga) {
  const pos = [], nor = [], hue = [], zon = [], idx = [];
  const suma = (g, hueso, zona, m) => { if (m) g.applyMatrix4(m); const p = g.attributes.position, n = g.attributes.normal, b = pos.length / 3; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); hue.push(hueso); zon.push(zona); } if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(b + g.index.getX(i)); else for (let i = 0; i < p.count; i++) idx.push(b + i); g.dispose(); };
  const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), E = (x, y, z, a, b, c) => T(x, y, z).multiply(new THREE.Matrix4().makeScale(a, b, c));
  const torno = (p, seg = 16) => new THREE.LatheGeometry(new THREE.CatmullRomCurve3(p.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'centripetal').getPoints(Math.round(p.length * 1.9)).map(q => new THREE.Vector2(Math.max(0, q.x), q.y)), seg);
  const miembro = (y1, y0, r1, r0, x, z = 0) => { const g = torno([[0, y0 - r0 * 0.7], [r0 * 0.72, y0 - r0 * 0.45], [r0, y0], [(r0 + r1) * 0.53, (y0 + y1) / 2], [r1, y1], [r1 * 0.72, y1 + r1 * 0.45], [0, y1 + r1 * 0.7]], 11); return g.applyMatrix4(T(x, 0, z)); };
  const plano = new THREE.Matrix4().makeScale(1, 1, 0.62);
  suma(torno([[0, 0.985], [0.148, 0.99], [0.137, 1.05], [0.128, 1.11], [0.146, 1.22], [0.172, 1.33], [0.176, 1.39], [0.14, 1.445], [0.062, 1.475], [0, 1.48]], 22), 0, 2, plano);
  suma(torno(larga ? [[0, 0.72], [0.19, 0.72], [0.176, 0.8], [0.158, 0.92], [0.15, 1.0], [0, 1.02]] : [[0, 0.83], [0.1, 0.835], [0.152, 0.875], [0.156, 0.93], [0.149, 1.0], [0, 1.02]], 20), 0, 3, larga ? new THREE.Matrix4().makeScale(1, 1, 0.78) : new THREE.Matrix4().makeScale(1, 1, 0.68));
  suma(new THREE.CylinderGeometry(0.046, 0.052, 0.12, 18), 0, 0, T(0, 1.505, 0.004));
  suma(new THREE.SphereGeometry(1, 22, 16), 0, 0, E(0, 1.632, 0.012, 0.079, 0.107, 0.092));
  suma(new THREE.SphereGeometry(1, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), 0, 1, new THREE.Matrix4().makeRotationX(-0.42).premultiply(E(0, 1.643, 0.002, 0.09, 0.122, 0.106)));
  if (larga) { suma(new THREE.SphereGeometry(1, 14, 10), 0, 1, E(0, 1.55, -0.05, 0.082, 0.14, 0.05)); } else suma(new THREE.SphereGeometry(1, 12, 8), 0, 1, E(0, 1.6, -0.052, 0.074, 0.06, 0.046));
  for (const s of [-1, 1]) {
    const b = s < 0 ? 1 : 3, c = s < 0 ? 5 : 7, x = s * 0.078, h = s * 0.195;
    suma(miembro(CAD - 0.03, ROD, 0.079, 0.056, x), b, 3); suma(miembro(ROD, 0.09, 0.055, 0.037, x), b + 1, 3); suma(new THREE.SphereGeometry(1, 12, 8), b + 1, 4, E(x, 0.04, 0.045, 0.045, 0.04, 0.115));
    suma(miembro(HOM - 0.02, COD, 0.05, 0.04, h), c, 2); suma(miembro(COD, 0.9, 0.038, 0.027, h), c + 1, larga ? 0 : 2); suma(new THREE.SphereGeometry(1, 10, 8), c + 1, 0, E(h, 0.855, 0.005, 0.024, 0.046, 0.034));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(hue, 1)); g.setAttribute('aZ', new THREE.Float32BufferAttribute(zon, 1)); g.setIndex(idx); return g;
}

const DEF = `attribute float aH,aZ;attribute vec4 iPose;attribute vec4 iRopa;
vec3 gx(vec3 p,float y,float a){float c=cos(a),s=sin(a);p.y-=y;return vec3(p.x,y+p.y*c+p.z*s,p.z*c-p.y*s);}
vec3 hueso(vec3 p,float w){float f=iPose.x,A=iPose.y,S=iPose.z,C=iPose.w;float lado=(aH<2.5||(aH>4.5&&aH<6.5))?0.:3.14159;f+=lado;
if(aH<.5){p=mix(p,gx(p,${CAD}*w,-.05*A-.06*S),1.);}
else if(aH<4.5){float m=A*.52*sin(f)+S*1.46,r=-A*(.12+.85*max(0.,cos(f)))-S*1.46;if(abs(aH-2.)<.5||abs(aH-4.)<.5)p=gx(p,${ROD}*w,r);p=gx(p,${CAD}*w,m);}
else{float dos=C>1.5?1.:(lado>0.?1.:0.),k=min(C,1.)*dos;float h=mix(-A*.5*sin(f)+S*.5,.62,k),e=mix(.16+A*.3+S*1.05,1.75,k);if(abs(aH-6.)<.5||abs(aH-8.)<.5)p=gx(p,${COD}*w,e);p=gx(p,${HOM}*w,h);}
p.y+=w*(-.4*S+A*.022*abs(cos(iPose.x)));return p;}`;
const mete = (sh, a, b) => { if (!sh.includes(a)) throw new Error('falta ' + a); return sh.replace(a, b); };

export class Gente {
  constructor(n) {                                        // n: figuras por variante
    this.mallas = [0, 1].map(v => {
      const g = figura(v === 1); g.setAttribute('iPose', new THREE.InstancedBufferAttribute(new Float32Array(n[v] * 4), 4)); g.setAttribute('iRopa', new THREE.InstancedBufferAttribute(new Float32Array(n[v] * 4), 4)); g.attributes.iPose.setUsage(THREE.DynamicDrawUsage);
      const mat = new THREE.MeshStandardMaterial({ roughness: 0.82 }), som = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
      mat.onBeforeCompile = s => {
        s.vertexShader = mete(mete(mete(s.vertexShader, '#include <common>', '#include <common>\n' + DEF + 'varying vec3 vT;'), '#include <beginnormal_vertex>', 'vec3 objectNormal=hueso(normal,0.);'), '#include <begin_vertex>', 'vec3 transformed=hueso(position,1.);vT=aZ<.5?vec3(.8,.76,.72):aZ<1.5?vec3(.05,.045,.045):aZ<2.5?iRopa.rgb:aZ<3.5?vec3(iRopa.a):vec3(.06);');
        s.fragmentShader = mete(mete(s.fragmentShader, '#include <common>', '#include <common>\nvarying vec3 vT;'), '#include <color_fragment>', 'diffuseColor.rgb=vT;');
      };
      som.onBeforeCompile = s => { s.vertexShader = mete(mete(s.vertexShader, '#include <common>', '#include <common>\n' + DEF), '#include <begin_vertex>', 'vec3 transformed=hueso(position,1.);'); };
      const m = new THREE.InstancedMesh(g, mat, n[v]); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.customDepthMaterial = som; return m;
    });
  }
  ropa(v, i, c, pant) { this.mallas[v].geometry.attributes.iRopa.setXYZW(i, c.r, c.g, c.b, pant); this.mallas[v].geometry.attributes.iRopa.needsUpdate = true; }
  pose(v, i, m, fase, anda, sienta, cel) { this.mallas[v].setMatrixAt(i, m); this.mallas[v].geometry.attributes.iPose.setXYZW(i, fase, anda, sienta, cel); }
  lista() { for (const m of this.mallas) { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iPose.needsUpdate = true; } }
}

// altura del suelo en coordenadas del local: la pata larga, la punta de la pieza derecha o la calle
export function suelo(x, z, alto) {
  const s = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  if (x < 4.7) return alto; const d = x - 4.87, dentro = d > 0 ? s(-0.12, 0.12, z - (1.63 - d * 0.725)) * s(-0.12, 0.12, 1.63 + d * 0.512 - z) : 0; return alto * Math.max(1 - s(4.7, 4.86, x), dentro);
}

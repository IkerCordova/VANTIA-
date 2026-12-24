// Acabado de cámara: imagen en alto rango, sombras de contacto, desenfoque de lente, resplandor y revelado.
import * as THREE from '../vendor/three.module.min.js';

const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const Z = 'uniform float n,f;float dist(float d){return n*f/(f-d*(f-n));}';
const F = {
  // sombras de contacto a media resolución
  ao: `varying vec2 v;uniform sampler2D tZ;uniform mat4 ip;uniform vec2 px;uniform float pr,far_;
vec3 P(vec2 u){vec4 p=ip*vec4(vec3(u,texture2D(tZ,u).r)*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 p=P(v);if(-p.z>far_){gl_FragColor=vec4(1.,-p.z,0.,1.);return;}
vec3 r=P(v+vec2(px.x,0.)),l=P(v-vec2(px.x,0.)),t=P(v+vec2(0.,px.y)),b=P(v-vec2(0.,px.y));
vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b,N=normalize(cross(dx,dy));
vec2 g=floor(gl_FragCoord.xy);float a0=6.2832*fract(52.9829*fract(dot(g,vec2(.06711,.00584)))),R=.42,s=0.;
float rad=min(R*pr/-p.z,.09);
for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,a=a0+float(i)*2.39996;vec2 u=v+vec2(cos(a)*px.x/px.y,sin(a))*rad*k;vec3 d=P(u)-p;float dd=dot(d,d);s+=max(dot(d,N)-.012-.0012*-p.z,0.)/(dd+.01)*step(dd,R*R*2.);}
gl_FragColor=vec4(clamp(1.-s*.052*2.,0.,1.),-p.z,0.,1.);}`,
  suaviza: `varying vec2 v;uniform sampler2D tA;uniform vec2 px;
void main(){vec2 c=texture2D(tA,v).rg;float s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=texture2D(tA,v+(vec2(i,j)+.5)*px).rg;float k=exp(-abs(q.g-c.g)*6./(.25+c.g*.05));s+=q.r*k;w+=k;}gl_FragColor=vec4(w>.01?s/w:c.r,c.g,0.,1.);}`,
  // lente: círculo de confusión en alfa
  mitad: `varying vec2 v;uniform sampler2D tC,tZ;uniform vec2 px;uniform float foco,ap,mx;${Z}
void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i%2==0?-.5:.5,i<2?-.5:.5)*px;vec3 s=min(texture2D(tC,v+o).rgb,vec3(14.));float k=1./(1.+max(s.r,max(s.g,s.b)));c+=s*k;w+=k;}
float z=dist(texture2D(tZ,v).r);gl_FragColor=vec4(c/w,clamp(ap*(z-foco)/z,-mx,mx));}`,
  lente: `varying vec2 v;uniform sampler2D tM;uniform vec2 px;uniform float mx,paso;
void main(){vec4 c=texture2D(tM,v);float cs=abs(c.a),tot=1.,fg=0.,r=paso,a0=6.2832*fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));vec3 s=c.rgb;
for(int i=0;i<44;i++){if(r>mx)break;float a=a0+float(i)*2.39996;vec4 q=texture2D(tM,v+vec2(cos(a),sin(a))*px*r);float z=abs(q.a);if(q.a>c.a)z=min(z,cs*2.);float m=smoothstep(r-.6,r+.6,z);s+=mix(s/tot,q.rgb,m);if(q.a<c.a-.5&&q.a<0.)fg+=m;tot+=1.;r+=paso/r*paso;}
gl_FragColor=vec4(s/tot,max(smoothstep(.45,1.8,cs),clamp(fg/tot*2.4,0.,1.)));}`,
  pule: `varying vec2 v;uniform sampler2D t;uniform vec2 px;
void main(){vec4 c=vec4(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(t,v+vec2(i,j)*px)*(i==0?2.:1.)*(j==0?2.:1.);vec4 o=texture2D(t,v);gl_FragColor=mix(o,c/16.,smoothstep(.15,.7,o.a));}`,
  baja: `varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float uno;
vec3 S(float x,float y){return texture2D(t,v+vec2(x,y)*px).rgb;}
void main(){vec3 c=S(0.,0.)*.125+(S(-2.,-2.)+S(2.,-2.)+S(-2.,2.)+S(2.,2.))*.03125+(S(0.,-2.)+S(0.,2.)+S(-2.,0.)+S(2.,0.))*.0625+(S(-1.,-1.)+S(1.,-1.)+S(-1.,1.)+S(1.,1.))*.125;
if(uno>.5){float l=max(c.r,max(c.g,c.b)),k=clamp(l-1.45,0.,1.4);k=k*k/2.8;c*=max(k,l-2.15)/max(l,1e-4);c=min(max(c,0.),vec3(9.));}gl_FragColor=vec4(c,1.);}`,
  sube: `varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float k;
void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(t,v+vec2(i,j)*px).rgb*(i==0?2.:1.)*(j==0?2.:1.);gl_FragColor=vec4(c/16.*k,1.);}`,
  final: `varying vec2 v;uniform sampler2D tC,tB,tA,tD;uniform float ex,bl,ao,vi,gr,t,con,sat;uniform vec3 som,alt;uniform vec2 pd;
vec3 neutral(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float d=.24,np=1.-d*d/(p+d-.76);c*=np/p;return mix(c,vec3(np),1.-1./(.15*(p-np)+1.));}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 c=texture2D(tC,v).rgb;
#ifdef LENTE
vec4 d=.25*(texture2D(tD,v+pd*vec2(.5,.5))+texture2D(tD,v+pd*vec2(-.5,.5))+texture2D(tD,v+pd*vec2(.5,-.5))+texture2D(tD,v+pd*vec2(-.5,-.5)));c=mix(c,d.rgb,d.a);
#endif
#ifdef CONTACTO
c*=mix(1.,texture2D(tA,v).r,ao);
#endif
c+=texture2D(tB,v).rgb*bl;vec2 q=v-.5;c*=1.-vi*smoothstep(.12,.72,dot(q,q)*1.6);
c=neutral(max(c,0.)*ex);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c+=som*(1.-l)*(1.-l)*l*4.+alt*l*l;
c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.41666))-.055,step(.0031308,c));c=mix(c,c*c*(3.-2.*c),con);
c+=(h(gl_FragCoord.xy+t)-.5)*(gr*(1.-.5*l)+.004);gl_FragColor=vec4(c,1.);}`
};

export class Cine {
  constructor(r, { movil }) {
    this.r = r; this.movil = movil; this.lente = this.contacto = !movil; this.N = movil ? 5 : 6;
    this.e = new THREE.Scene(); this.c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.e.add(this.q);
    const M = (fs, u, extra = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: F[fs], uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false, toneMapped: false, ...extra }), v2 = () => new THREE.Vector2();
    this.m = {
      ao: M('ao', { tZ: null, ip: new THREE.Matrix4(), px: v2(), pr: 1, far_: 60 }), suaviza: M('suaviza', { tA: null, px: v2() }),
      mitad: M('mitad', { tC: null, tZ: null, px: v2(), foco: 10, ap: 0, mx: 8, n: 0.1, f: 100 }), lente: M('lente', { tM: null, px: v2(), mx: 8, paso: 1 }),
      pule: M('pule', { t: null, px: v2() }), baja: M('baja', { t: null, px: v2(), uno: 0 }), sube: M('sube', { t: null, px: v2(), k: 1 }, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true }),
      final: M('final', { tC: null, tB: null, tA: null, tD: null, ex: 1, bl: 0.5, ao: 0.7, vi: 0.2, gr: 0.02, t: 0, con: 0.2, sat: 1.05, som: new THREE.Vector3(), alt: new THREE.Vector3(), pd: v2() }, { defines: { ...(movil ? {} : { LENTE: 1, CONTACTO: 1 }) } })
    };
    const hd = r.getContext().getExtension('EXT_color_buffer_float') ? { type: THREE.HalfFloatType, format: THREE.RGBFormat, internalFormat: 'R11F_G11F_B10F', depthBuffer: false } : { type: THREE.HalfFloatType, depthBuffer: false }, rt = (o = hd) => { const t = new THREE.WebGLRenderTarget(4, 4, o); t.texture.generateMipmaps = false; return t; };
    this.color = rt({ ...hd, depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
    this.b = Array.from({ length: this.N }, () => rt()); if (!movil) { const rg = { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false }, ra = { type: THREE.HalfFloatType, depthBuffer: false }; this.a0 = rt(rg); this.a1 = rt(rg); this.d0 = rt(ra); this.d1 = rt(ra); }
  }
  talla(w, h) {
    this.w = w; this.h = h; this.color.setSize(w, h); const w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2); this.w2 = w2; this.h2 = h2; if (!this.movil) for (const t of [this.a0, this.a1, this.d0, this.d1]) t.setSize(w2, h2);
    let a = w2, b = h2; for (const t of this.b) { t.setSize(Math.max(2, a), Math.max(2, b)); a = Math.ceil(a / 2); b = Math.ceil(b / 2); }
  }
  pasa(m, dest, u) { for (const k in u) { const x = m.uniforms[k]; if (x.value?.isVector2 && Array.isArray(u[k])) x.value.set(...u[k]); else x.value = u[k]; } this.q.material = m; this.r.setRenderTarget(dest); this.r.render(this.e, this.c); }
  // o: { foco, ap, bloom, ex, vi, t, con, som, alt }
  cuadro(esc, cam, o) {
    const r = this.r, m = this.m, ac = r.autoClear; r.setRenderTarget(this.color); r.autoClear = true; r.render(esc, cam); r.autoClear = false; const C = this.color.texture, D = this.color.depthTexture, p2 = [1 / this.w2, 1 / this.h2];
    if (this.contacto) { m.ao.uniforms.ip.value.copy(cam.projectionMatrixInverse); this.pasa(m.ao, this.a0, { tZ: D, px: p2, pr: cam.projectionMatrix.elements[5] * 0.5 }); this.pasa(m.suaviza, this.a1, { tA: this.a0.texture, px: p2 }); }
    if (this.lente) { const mx = Math.max(2, this.h2 * 0.02); this.pasa(m.mitad, this.d0, { tC: C, tZ: D, px: [1 / this.w, 1 / this.h], foco: o.foco, ap: o.ap * this.h2, mx, n: cam.near, f: cam.far }); this.pasa(m.lente, this.d1, { tM: this.d0.texture, px: p2, mx, paso: Math.max(0.8, mx / 9) }); this.pasa(m.pule, this.d0, { t: this.d1.texture, px: p2 }); }
    let src = C, w = this.w, h = this.h; this.b.forEach((t, i) => { this.pasa(m.baja, t, { t: src, px: [1 / w, 1 / h], uno: i ? 0 : 1 }); src = t.texture; w = t.width; h = t.height; });
    for (let i = this.N - 1; i > 0; i--) { const s = this.b[i]; this.pasa(m.sube, this.b[i - 1], { t: s.texture, px: [1 / s.width, 1 / s.height], k: 0.82 }); }
    this.pasa(m.final, null, { tC: C, tB: this.b[0].texture, tA: this.a1?.texture, tD: this.d0?.texture, ex: o.ex, bl: o.bloom, vi: o.vi, t: (o.t * 60 | 0) % 977 * 1.7, con: o.con, som: o.som, alt: o.alt, pd: p2 });
    r.clearDepth(); r.autoClear = ac;
  }
  ligero() { this.lente = this.contacto = false; this.m.final.defines = {}; this.m.final.needsUpdate = true; }
  // el mismo revelado para un color plano: así el velo de la página empata con el cielo
  revelar(c, o) {
    let k = [c.r, c.g, c.b].map(x => x * o.ex); const x = Math.min(...k), of = x < 0.08 ? x - 6.25 * x * x : 0.04; k = k.map(v => v - of); const p = Math.max(...k); if (p >= 0.76) { const np = 1 - 0.0576 / (p + 0.24 - 0.76), g = 1 - 1 / (0.15 * (p - np) + 1); k = k.map(v => v * np / p).map(v => v + (np - v) * g); }
    const l = k[0] * 0.2126 + k[1] * 0.7152 + k[2] * 0.0722, S = [o.som.x, o.som.y, o.som.z], A = [o.alt.x, o.alt.y, o.alt.z];
    return k.map((v, i) => { v = l + (v - l) * 1.05 + S[i] * (1 - l) * (1 - l) * l * 4 + A[i] * l * l; v = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 0.41666) - 0.055; v = Math.min(1, Math.max(0, v)); return v + (v * v * (3 - 2 * v) - v) * o.con; });
  }
}

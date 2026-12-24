// Playlist del recorrido. La música suena "desde adentro del local": apagada con la cortina abajo, completa cuando abren.
import { PISTAS } from './datos.js';

export class Sonido {
  constructor() { this.on = false; this.i = 0; this.nivel = 0; this.graves = 0; this.corte = 1500; this.alCambiar = () => { }; }
  get pista() { return PISTAS[this.i]; }
  armar() {
    const c = this.c = new (window.AudioContext || window.webkitAudioContext)();
    this.m = c.createGain(); this.m.gain.value = 0;
    this.f = c.createBiquadFilter(); this.f.type = 'lowpass'; this.f.frequency.value = this.corte; this.f.Q.value = 0.4;
    this.a = c.createAnalyser(); this.a.fftSize = 512; this.a.smoothingTimeConstant = 0.72; this.datos = new Uint8Array(this.a.frequencyBinCount);
    this.f.connect(this.a); this.f.connect(this.m); this.m.connect(c.destination);
    this.fx = c.createGain(); this.fx.gain.value = 0.7; this.fx.connect(c.destination);
    // dos reproductores para cruzar una pista con la siguiente
    this.r = [0, 1].map(() => { const e = new Audio(); e.preload = 'none'; const g = c.createGain(); g.gain.value = 0; c.createMediaElementSource(e).connect(g).connect(this.f); e.addEventListener('timeupdate', () => { if (e === this.act?.e && e.duration && e.duration - e.currentTime < 3.2) this.saltar(1); }); e.addEventListener('error', () => { if (e === this.act?.e && e.src && this.fallas++ < PISTAS.length) this.saltar(1); }); return { e, g }; });
    this.fallas = 0; this.n = 0;
  }
  async poner() {
    const v = this.act, s = this.act = this.r[this.n ^= 1], t = this.c.currentTime, p = this.pista;
    s.e.src = `musica/${p[0]}.mp4`; s.e.volume = 1; s.g.gain.cancelScheduledValues(t); s.g.gain.setValueAtTime(0.0001, t); s.g.gain.linearRampToValueAtTime(p[3], t + (v ? 2.2 : 0.7));
    if (v) { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, 0.7); setTimeout(() => { if (this.act !== v) v.e.pause(); }, 3600); }
    this.alCambiar(); try { await s.e.play(); this.fallas = 0; } catch { }
  }
  async prender(si) {
    if (si === this.on) return this.on; if (!this.c) this.armar(); this.on = si; const t = this.c.currentTime;
    if (si) { await this.c.resume(); this.m.gain.setTargetAtTime(0.62, t, 0.35); if (!this.act) await this.poner(); else this.act.e.play().catch(() => { }); }
    else { this.m.gain.setTargetAtTime(0, t, 0.18); setTimeout(() => { if (!this.on) this.act?.e.pause(); }, 900); }
    this.alCambiar(); return this.on;
  }
  saltar(d) { this.i = (this.i + d + PISTAS.length) % PISTAS.length; if (this.c) this.poner(); else this.alCambiar(); }
  /* abierto: 0 = se oye desde la calle con la cortina abajo, 1 = completa */
  ambiente(abierto) { this.corte = 420 * Math.pow(48, Math.min(1, Math.max(0, abierto))); if (this.c) this.f.frequency.setTargetAtTime(Math.min(20000, this.corte), this.c.currentTime, 0.5); }
  medir() {
    if (!this.on || !this.a) { this.nivel *= 0.9; this.graves *= 0.9; return; }
    this.a.getByteFrequencyData(this.datos); let g = 0, n = 0; for (let i = 1; i < 5; i++) g += this.datos[i]; for (let i = 5; i < 90; i++) n += this.datos[i];
    g /= 4 * 255; n /= 85 * 255; this.media = (this.media ?? g) * 0.985 + g * 0.015; this.graves += (Math.min(1, Math.max(0, (g - this.media) * 5)) - this.graves) * 0.35; this.nivel += (n - this.nivel) * 0.3;
  }
  tono(f0, f1, t0, dur, vol, tipo = 'sine') { const c = this.c, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0; o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(this.fx); o.start(t); o.stop(t + dur + 0.02); }
  toque(tipo) {
    if (!this.on || !this.c) return;
    if (tipo === 'foto') { this.tono(1900, 300, 0, 0.05, 0.14, 'square'); this.tono(900, 200, 0.09, 0.06, 0.09, 'square'); }
    else if (tipo === 'escaneo' || tipo === 'nfc') { this.tono(880, 880, 0, 0.09, 0.08); this.tono(1320, 1320, 0.1, 0.14, 0.08); if (tipo === 'nfc') this.tono(1760, 1760, 0.22, 0.2, 0.06); }
    else if (tipo === 'msg') this.tono(620, 820, 0, 0.11, 0.05);
    else this.tono(420, 500, 0, 0.07, 0.05);
  }
}

// أصوات مولّدة بالكامل من WebAudio، بلا ملفات.
let ac, out, sea, seaF, seaG, noiseBuf; let on = true;
export const sound = { get on() { return on; }, set(v) { on = v; if (out) out.gain.setTargetAtTime(v ? 0.9 : 0, ac.currentTime, 0.05); } };
export function unlock() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C();
    const cp = ac.createDynamicsCompressor(); cp.threshold.value = -16; out = ac.createGain(); out.gain.value = on ? 0.9 : 0; out.connect(cp).connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
const T = (d = 0) => ac.currentTime + d;
function tone(f, d = 0, len = 0.3, { type = 'sine', g = 0.2, to, a = 0.006 } = {}) {
  const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, T(d)); if (to) o.frequency.exponentialRampToValueAtTime(to, T(d + len));
  v.gain.setValueAtTime(0, T(d)); v.gain.linearRampToValueAtTime(g, T(d + a)); v.gain.exponentialRampToValueAtTime(0.0001, T(d + len)); o.connect(v).connect(out); o.start(T(d)); o.stop(T(d + len + 0.05));
}
function noise(d, len, { f = 800, to, q = 1, g = 0.2, type = 'lowpass', a = 0.01 } = {}) {
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, T(d)); if (to) b.frequency.exponentialRampToValueAtTime(to, T(d + len));
  v.gain.setValueAtTime(0, T(d)); v.gain.linearRampToValueAtTime(g, T(d + a)); v.gain.exponentialRampToValueAtTime(0.0001, T(d + len)); s.connect(b).connect(v).connect(out); s.start(T(d), Math.random()); s.stop(T(d + len + 0.05));
}
const drum = (d, g = 0.5, f = 95) => { tone(f, d, 0.32, { to: 42, g }); noise(d, 0.05, { f: 1800, g: g * 0.25 }); };
const clap = (d, g = 0.18) => { for (const k of [0, 0.012, 0.026]) noise(d + k, 0.09, { type: 'bandpass', f: 1500, q: 1.2, g }); };
const pearl = (d, i = 0, g = 0.13) => { const f = [659, 784, 988, 1175, 1319, 1568, 1976][i % 7]; tone(f, d, 0.9, { g }); tone(f * 2.76, d, 0.35, { g: g * 0.35 }); };
const bub = (d, g = 0.12) => { const f = 280 + Math.random() * 420; tone(f, d, 0.11, { to: f * 2.3, g }); };
const FX = {
  tap() { tone(520, 0, 0.07, { to: 700, g: 0.09 }); },
  bubble() { for (let i = 0; i < 4; i++) bub(i * 0.06 + Math.random() * 0.03); },
  dive() { noise(0, 1.9, { f: 2600, to: 130, g: 0.34, a: 0.05 }); tone(150, 0, 1.8, { to: 46, g: 0.26 }); for (let i = 0; i < 14; i++) bub(0.15 + i * 0.1, 0.07); },
  rise() { noise(0, 1.1, { f: 240, to: 3200, g: 0.24, a: 0.3 }); noise(1, 0.7, { f: 4200, to: 700, g: 0.3 }); pearl(1.1, 2); pearl(1.22, 4); },
  open() { drum(0, 0.45); clap(0.2); pearl(0.2, 3, 0.1); },
  tick() { tone(1050, 0, 0.05, { type: 'square', g: 0.045 }); },
  lock() { drum(0, 0.6, 80); drum(0.18, 0.4, 70); },
  right(n = 3) { for (let i = 0; i < Math.min(n + 2, 8); i++) pearl(i * 0.085, i); },
  wrong() { tone(170, 0, 0.8, { to: 48, g: 0.4, type: 'triangle' }); noise(0, 0.7, { f: 500, to: 90, g: 0.3 }); for (let i = 0; i < 9; i++) bub(0.15 + i * 0.07, 0.09); },
  ink() { noise(0, 0.5, { f: 900, to: 160, q: 6, g: 0.55 }); tone(260, 0, 0.35, { to: 70, g: 0.25, type: 'sawtooth' }); },
  tool() { pearl(0, 1); pearl(0.09, 4); },
  heart(l = 1) { drum(0, 0.3 + l * 0.05, 62); drum(0.24, 0.18 + l * 0.04, 56); },
  dana() { for (let i = 0; i < 16; i++) pearl(i * 0.07, i, 0.11); for (const f of [262, 330, 392, 523]) tone(f, 0.2, 3.2, { g: 0.07, a: 0.5 }); drum(0, 0.6); drum(1.12, 0.6); },
  win() { const b = 0.2; for (let i = 0; i < 16; i++) { if (i % 4 === 0 || i % 8 === 3) drum(i * b, 0.5); if (i % 4 === 2) clap(i * b); if (i % 8 === 7) clap(i * b, 0.12); } [0, 2, 4, 3, 5, 4, 6].forEach((n, i) => pearl(i * b * 2, n, 0.15)); },
};
export function play(name, arg) { if (!on) return; try { unlock(); if (ac?.state === 'running') FX[name](arg); } catch { /* الصوت إضافة لا أكثر */ } }
/** موج فوق السطح، وكل ما نزلنا ينكتم الصوت */
export function ambience(depth, vol = 1) {
  if (!ac || ac.state !== 'running') return;
  if (!sea) { sea = ac.createBufferSource(); sea.buffer = noiseBuf; sea.loop = true; seaF = ac.createBiquadFilter(); seaF.type = 'lowpass'; seaG = ac.createGain(); seaG.gain.value = 0; const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 0.012; lfo.connect(lg).connect(seaG.gain); lfo.start(); sea.connect(seaF).connect(seaG).connect(out); sea.start(); }
  seaF.frequency.setTargetAtTime(depth > 0 ? Math.max(90, 420 - depth * 58) : 950, ac.currentTime, 0.7); seaG.gain.setTargetAtTime((depth > 0 ? 0.075 + depth * 0.008 : 0.032) * vol, ac.currentTime, 0.7);
}
export const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* آيفون لا يدعمه */ } };

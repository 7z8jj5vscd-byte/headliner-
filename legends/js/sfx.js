// Small synthesized sound effects (no audio files). Starts after the first tap, as browsers require.
let ctx = null, master = null, noiseBuf = null;
let on = true;
try { on = localStorage.getItem('legends-sound') !== 'off'; } catch (e) { /* storage blocked */ }

function init() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = .5; master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}
addEventListener('pointerdown', () => { if (on) { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); } }, { capture: true });

export const soundOn = () => on;
export function setSound(v) { on = v; try { localStorage.setItem('legends-sound', v ? 'on' : 'off'); } catch (e) { /* ignore */ } if (v) init(); }

function ready() { return on && ctx && ctx.state === 'running'; }
function tone(freq, t0, dur, { type = 'sine', vol = .25, attack = .005, glide = 0 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0); if (glide) o.frequency.exponentialRampToValueAtTime(freq * glide, t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + .05);
}
function noise(t0, dur, { vol = .3, freq = 1200, q = .7, attack = .3 } = {}) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + .05);
}

export function play(name, k = 1) {
  if (!ready()) return;
  const t = ctx.currentTime;
  switch (name) {
    case 'click': tone(880, t, .06, { type: 'triangle', vol: .08 }); break;
    case 'good': tone(660, t, .18, { vol: .14 }); tone(990, t + .09, .28, { vol: .14 }); break;
    case 'bad': tone(220, t, .3, { type: 'sawtooth', vol: .06, glide: .7 }); break;
    case 'tick': tone(1320, t, .05, { type: 'square', vol: .05 }); break;
    case 'hit': tone(784, t, .12, { vol: .16 }); tone(1175, t + .05, .2, { vol: .12 }); break;
    case 'crowd': // a cheer that swells; k = energy 0..1
      noise(t, 2.6, { vol: .18 + .25 * k, freq: 900, q: .5, attack: .5 });
      noise(t + .1, 2.2, { vol: .08 + .12 * k, freq: 2600, q: 1.2, attack: .4 });
      for (let i = 0; i < 6 * k; i++) tone(1800 + Math.random() * 1400, t + .3 + Math.random() * 1.4, .25, { vol: .03, glide: 1.3 });
      break;
    case 'whoosh': noise(t, .5, { vol: .12, freq: 500, q: .8, attack: .15 }); break;
    case 'fanfare': [523, 659, 784, 1047].forEach((f, i) => { tone(f, t + i * .12, .5, { type: 'triangle', vol: .12 }); tone(f / 2, t + i * .12, .5, { vol: .06 }); }); break;
    case 'up': [523, 659, 784].forEach((f, i) => tone(f, t + i * .07, .16, { type: 'triangle', vol: .1 })); break; // a chart climb
    case 'down': [494, 392].forEach((f, i) => tone(f, t + i * .1, .2, { type: 'triangle', vol: .07 })); break;
    case 'chime': [1568, 1976, 2349].forEach((f, i) => tone(f, t + i * .09, .7, { vol: .07 })); break; // nominations, trophies
    case 'drum': for (let i = 0; i < 10; i++) noise(t + i * .05, .06, { vol: .12 + i * .01, freq: 180, q: .9, attack: .005 }); noise(t + .55, .5, { vol: .25, freq: 120, q: .6, attack: .01 }); break; // show night
    case 'mail': tone(1046, t, .1, { vol: .1 }); tone(1318, t + .08, .14, { vol: .08 }); break;
  }
}

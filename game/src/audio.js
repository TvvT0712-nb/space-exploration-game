// Synthesised sound, no audio files: a two-oscillator engine hum whose
// pitch follows speed, a filtered-noise thrust roar, a scan ping and a
// discovery chime. Everything starts on a user gesture; M mutes.
export function makeAudio() {
  return {
    ctx: null, muted: false, started: false,
    engineOsc: null, engineOsc2: null, engineGain: null,
    thrustGain: null, thrustSrc: null,
  };
}

export function ensureAudio(audio) {
  if (audio.started) return;
  if (typeof window === 'undefined') return; // node tests: no audio
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    audio.ctx = ctx;
    const engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    engineGain.connect(ctx.destination);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth'; osc.frequency.value = 55;
    osc.connect(engineGain);
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle'; osc2.frequency.value = 110;
    const g2 = ctx.createGain(); g2.gain.value = 0.5;
    osc2.connect(g2); g2.connect(engineGain);
    osc.start(); osc2.start();
    // Thrust: looped white noise through a low-pass.
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.value = 420;
    const tg = ctx.createGain(); tg.gain.value = 0;
    src.connect(filt); filt.connect(tg); tg.connect(ctx.destination);
    src.start();
    audio.engineOsc = osc; audio.engineOsc2 = osc2; audio.engineGain = engineGain;
    audio.thrustSrc = src; audio.thrustGain = tg;
    audio.started = true;
  } catch { /* audio is optional */ }
}

export function setEngine(audio, speed, thrusting) {
  if (!audio.started || audio.muted) return;
  const t = audio.ctx.currentTime;
  const f = 50 + Math.min(1, speed / 520) * 90;
  audio.engineOsc.frequency.setTargetAtTime(f, t, 0.08);
  audio.engineOsc2.frequency.setTargetAtTime(f * 2, t, 0.08);
  audio.engineGain.gain.setTargetAtTime(thrusting ? 0.05 : 0.02, t, 0.1);
  audio.thrustGain.gain.setTargetAtTime(thrusting ? 0.09 : 0, t, 0.08);
}

function blip(audio, freq, dur, type = 'sine', vol = 0.16, when = 0) {
  if (!audio.started || audio.muted) return;
  const t = audio.ctx.currentTime + when;
  const o = audio.ctx.createOscillator();
  const g = audio.ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(audio.ctx.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

export function playScanPing(audio) { blip(audio, 880, 0.25, 'sine', 0.12); }
export function playDiscovery(audio) {
  blip(audio, 523, 0.35, 'sine', 0.18);
  blip(audio, 784, 0.4, 'sine', 0.16, 0.12);
  blip(audio, 1047, 0.55, 'sine', 0.14, 0.24);
}
export function playClick(audio) { blip(audio, 660, 0.08, 'square', 0.08); }
export function playAlarm(audio) { blip(audio, 220, 0.3, 'square', 0.1); blip(audio, 180, 0.3, 'square', 0.1, 0.18); }

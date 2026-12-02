// Sunpatch Garden — tiny synthesized sounds (WebAudio, no audio files).
// Everything is wrapped so a browser without audio, or one that has not
// heard a user gesture yet, simply plays silently.

let ctx = null;

function ensureCtx() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freqFrom, freqTo, seconds, type = 'sine', gainPeak = 0.12) {
  const ac = ensureCtx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const now = ac.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), now + seconds);
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + seconds);
  } catch {
    /* silence is fine */
  }
}

function noiseBurst(seconds, gainPeak = 0.06) {
  const ac = ensureCtx();
  if (!ac) return;
  try {
    const len = Math.floor(ac.sampleRate * seconds);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    const gain = ac.createGain();
    gain.gain.value = gainPeak;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  } catch {
    /* silence is fine */
  }
}

export const sounds = {
  plant() { tone(300, 520, 0.12, 'triangle', 0.1); },
  water() { noiseBurst(0.28, 0.09); },
  harvest() { tone(620, 940, 0.14, 'sine', 0.11); setTimeout(() => tone(830, 1240, 0.12, 'sine', 0.08), 60); },
  sell() { tone(880, 880, 0.07, 'square', 0.05); setTimeout(() => tone(1174, 1174, 0.1, 'square', 0.05), 70); },
  day() { tone(440, 660, 0.18, 'triangle', 0.08); },
  error() { tone(200, 140, 0.15, 'sawtooth', 0.05); },
  season() { tone(523, 523, 0.12, 'triangle', 0.09); setTimeout(() => tone(659, 659, 0.12, 'triangle', 0.09), 110); setTimeout(() => tone(784, 784, 0.2, 'triangle', 0.09), 220); },
};

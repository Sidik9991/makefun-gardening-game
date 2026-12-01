// Sunpatch Hollow — sounds from a WebAudio oscillator, no audio files.
// One job: a small blip for every action that answers at once.

let audioCtx = null;

function ctx() {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function blip(freq, seconds, type = 'sine', gain = 0.08) {
  const ac = ctx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds);
  } catch {
    // Sound is garnish; a silent browser still plays.
  }
}

export const sounds = {
  plant() { blip(320, 0.12, 'triangle'); },
  water() { blip(520, 0.18, 'sine'); setTimeout(() => blip(660, 0.14, 'sine'), 70); },
  harvest() { blip(660, 0.1, 'triangle'); setTimeout(() => blip(880, 0.16, 'triangle'), 80); },
  coin() { blip(990, 0.1, 'square', 0.04); setTimeout(() => blip(1320, 0.18, 'square', 0.04), 90); },
  till() { blip(180, 0.1, 'sawtooth', 0.05); },
  day() { blip(440, 0.2, 'sine'); setTimeout(() => blip(554, 0.25, 'sine'), 120); },
  goal() { blip(523, 0.12, 'triangle'); setTimeout(() => blip(784, 0.2, 'triangle'), 100); },
};

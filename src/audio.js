// All voices, percussion and effects come from Web Audio oscillators or a
// short noise buffer. Beat times follow the audio clock independently of FPS.
let audio,
  master,
  motor,
  sub,
  filter,
  rumble,
  noise,
  nextBeat = 0,
  beat = 0,
  muted = false;
export function initAudio() {
  if (audio) {
    audio.resume();
    return;
  }
  try {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    master = audio.createGain();
    master.gain.value = 0.64;
    master.connect(audio.createDynamicsCompressor()).connect(audio.destination);
    motor = audio.createOscillator();
    motor.type = 'sawtooth';
    sub = audio.createOscillator();
    sub.type = 'triangle';
    filter = audio.createBiquadFilter();
    filter.Q.value = 1.2;
    rumble = audio.createGain();
    rumble.gain.value = 0;
    motor.connect(filter);
    sub.connect(filter);
    filter.connect(rumble).connect(master);
    motor.start();
    sub.start();
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  } catch {
    audio = null;
  }
}
export function mute() {
  muted = !muted;
  if (audio) master.gain.setTargetAtTime(muted ? 0 : 0.64, audio.currentTime, 0.02);
  return muted;
}
export function suspend() {
  if (audio) audio.suspend();
}
function voice(src, amp, len, time) {
  const g = audio.createGain();
  g.gain.setValueAtTime(0, time);
  g.gain.linearRampToValueAtTime(amp, time + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, time + len);
  src.connect(g).connect(master);
}
function tone(hz, len = 0.2, amp = 0.16, wave = 'triangle', to = hz, t = audio.currentTime) {
  const o = audio.createOscillator();
  o.type = wave;
  o.frequency.setValueAtTime(hz, t);
  o.frequency.exponentialRampToValueAtTime(to, t + len);
  voice(o, amp, len, t);
  o.start(t);
  o.stop(t + len + 0.01);
}
function hiss(freq, len, amp, t = audio.currentTime) {
  const n = audio.createBufferSource(),
    f = audio.createBiquadFilter();
  n.buffer = noise;
  f.type = 'bandpass';
  f.frequency.value = freq;
  n.connect(f);
  voice(f, amp, len, t);
  n.start(t);
  n.stop(t + len);
}
function notes(seq, interval, len) {
  seq.forEach((hz, i) => tone(hz, len, 0.21, 'triangle', hz, audio.currentTime + i * interval));
}
const cues = {
  beep: () => tone(482, 0.24, 0.14, 'square'),
  go: () => notes([721, 962, 1442], 0.062, 0.45),
  item: () => notes([659, 988, 1318], 0.065, 0.24),
  pepper: () => {
    hiss(1850, 0.65, 0.42);
    tone(165, 0.54, 0.22, 'triangle', 1047);
  },
  slick: () => {
    tone(440, 0.27, 0.25, 'sine', 90);
    hiss(800, 0.3, 0.2);
  },
  bubble: () => {
    tone(310, 0.29, 0.2, 'sine', 1270);
    tone(660, 0.18, 0.1, 'sine', 1810);
  },
  bump: () => {
    tone(158, 0.16, 0.44, 'triangle', 30);
    hiss(620, 0.23, 0.54);
  },
  spin: () => {
    tone(910, 0.55, 0.15, 'triangle', 96);
    hiss(3700, 0.44, 0.28);
  },
  lap: () => notes([523, 659, 784, 1047], 0.079, 0.32),
  win: () => notes([523, 659, 784, 988, 1047, 784, 1318, 1568], 0.12, 0.62),
};
export function play(key) {
  if (audio && !muted) cues[key]?.();
}
const chords = [
  [50, 54, 57, 61],
  [45, 49, 52, 57],
  [47, 50, 54, 57],
  [43, 47, 50, 57],
  [50, 54, 57, 62],
  [49, 52, 57, 59],
  [43, 47, 50, 54],
  [45, 49, 52, 59],
];
const melody = [2, -1, 1, 2, -1, 3, 2, -1, 0, 1, -1, 2, 3, -1, 1, -1];
const pitch = (n) => 440 * 2 ** ((n - 69) / 12);
function music(t, k) {
  if (nextBeat < t) nextBeat = t + 0.02;
  while (nextBeat < t + 0.09) {
    const j = beat % 8,
      chord = chords[(beat >> 3) % 8],
      note = melody[beat % 16];
    if (j % 2 === 0) tone(135, 0.21, 0.23, 'sine', 42, nextBeat);
    if (j === 2 || j === 6) hiss(1650, 0.16, 0.15, nextBeat);
    if (j % 2) hiss(7600, 0.08, 0.08, nextBeat);
    if (j % 2 === 0 || j === 7)
      tone(pitch(chord[j === 4 ? 2 : 0] - 12), 0.3, 0.16, 'triangle', pitch(chord[0] - 12), nextBeat);
    if (note >= 0) {
      const f = pitch(chord[note] + 12);
      tone(f, 0.32, 0.092, 'triangle', f, nextBeat);
      tone(f * 2, 0.24, 0.022, 'sine', f * 2, nextBeat + 0.025);
    }
    beat++;
    nextBeat += k.lap === 3 ? 0.192 : 0.217;
  }
}
export function engineSound(k, racing) {
  if (!audio) return;
  const t = audio.currentTime,
    u = Math.abs(k.speed) / 495;
  const hz = 48 + u * 105 + 17 * ((u * 3.4) % 1) + (k.boost ? 20 : 0) + 2 * Math.sin(t * 35);
  motor.frequency.setTargetAtTime(hz, t, 0.055);
  sub.frequency.setTargetAtTime(hz * 0.497, t, 0.07);
  filter.frequency.setTargetAtTime(180 + u * 510, t, 0.1);
  rumble.gain.setTargetAtTime(racing ? 0.034 + u * 0.026 : 0, t, 0.07);
  if (racing && !muted) music(t, k);
}

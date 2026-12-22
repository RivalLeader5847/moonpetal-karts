import { createRace, step, seedRng } from './world.js';
import { render } from './render.js';
import { initAudio, engineSound, play, mute, suspend } from './audio.js';
import { shotScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const still = params.has('shot');
const stateForShot = () => shotScene(params.get('shot'), Number(params.get('seed') || 8));
let state = still ? stateForShot() : createRace(),
  mode = still ? 'race' : 'title';
let W,
  H,
  limit = 1500000,
  elapsed = 0,
  previous = 0,
  slow = 0,
  queued = false,
  mutedUI = false;
const keys = new Set(),
  pointers = new Map();
function resize() {
  W = innerWidth;
  H = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, Math.sqrt(limit / (W * H)));
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  if (still) render(ctx, state, W, H, mode);
}
function startRace() {
  initAudio();
  play('beep');
  seedRng((performance.now() * 1000) >>> 0);
  state = createRace();
  mode = 'race';
  queued = false;
  elapsed = 0;
  status.textContent = 'Three laps against seven rivals.';
}
function pause() {
  if (mode === 'race' && state.phase !== 'finished') {
    mode = 'paused';
    pointers.clear();
    queued = false;
    suspend();
  }
}
function resume() {
  initAudio();
  mode = 'race';
  previous = performance.now();
}
function keydown(e) {
  const code = e.code;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) e.preventDefault();
  if (e.repeat) return;
  keys.add(code);
  if (code === 'KeyM') {
    initAudio();
    mutedUI = mute();
    return;
  }
  if (code === 'KeyR') {
    startRace();
    return;
  }
  if (mode === 'paused') {
    resume();
    return;
  }
  if (code === 'KeyP' || code === 'Escape') {
    pause();
    return;
  }
  if (
    (mode === 'title' || state.phase === 'finished') &&
    ['Space', 'Enter', 'ArrowUp', 'KeyW'].includes(code)
  )
    startRace();
  else if (code === 'Space') queued = true;
}
function pointer(e) {
  if (e.type === 'pointerdown') {
    canvas.setPointerCapture(e.pointerId);
    if (mode === 'paused') {
      resume();
      return;
    }
    if (mode === 'title' || state.phase === 'finished') {
      startRace();
      return;
    }
    if (e.clientX > W * 0.75 && e.clientY < H * 0.3) {
      queued = true;
      return;
    }
  } else if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX / W, y: e.clientY / H });
}
function input() {
  let steer =
    Number(keys.has('ArrowRight') || keys.has('KeyD')) - Number(keys.has('ArrowLeft') || keys.has('KeyA'));
  let drift = keys.has('ShiftLeft') || keys.has('ShiftRight');
  for (const p of pointers.values()) {
    if (p.x > 0.8 && p.y > 0.66) drift = true;
    else steer = Math.min(1, Math.max(-1, (p.x - 0.5) * 4));
  }
  const throttle =
    keys.has('ArrowDown') || keys.has('KeyS')
      ? -0.7
      : keys.has('ArrowUp') || keys.has('KeyW') || pointers.size
        ? 1
        : 0;
  const useItem = queued;
  queued = false;
  return { steer, throttle, drift, useItem };
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = previous ? Math.max(0, (now - previous) / 1000) : 0;
  if ((mode === 'title' || mode === 'paused' || state.phase === 'finished') && previous && dt < 0.031)
    return;
  previous = now;
  if (mode === 'race') {
    if (state.phase !== 'finished') {
      slow = Math.max(0, slow + (dt > 0.021 ? 1 : -0.14));
      if (slow >= 14 && limit > 395000) {
        limit = Math.max(395000, Math.min(W * H, limit) * 0.73);
        resize();
        slow = 0;
      }
    }
    elapsed += Math.min(0.1, dt);
    while (elapsed >= 1 / 120) {
      step(state, input(), 1 / 120);
      elapsed -= 1 / 120;
    }
    for (const cue of state.sounds) {
      play(cue);
      if (cue === 'win') status.textContent = 'Finished in position ' + state.karts[0].place;
      if (cue === 'lap') status.textContent = state.banner;
    }
    state.sounds.length = 0;
    engineSound(state.karts[0], state.phase === 'racing');
  } else if (mode === 'title') state.countdown = 3 - now / 1000;
  render(ctx, state, W, H, mode, mutedUI);
}
resize();
window.addEventListener('resize', resize);
if (!still) {
  window.addEventListener('keydown', keydown);
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => {
    keys.clear();
    pause();
  });
  canvas.addEventListener('pointerdown', pointer);
  canvas.addEventListener('pointermove', pointer);
  canvas.addEventListener('lostpointercapture', (e) => pointers.delete(e.pointerId));
  requestAnimationFrame(frame);
}

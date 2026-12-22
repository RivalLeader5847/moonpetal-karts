// Arcade handling in track coordinates. s measures distance along the
// circuit and x is displacement to the right of the racing line.
import { LENGTH, TRACK_WIDTH, LAPS, bend, clamp, mod } from './track.js';

export const RACERS = [
  ['You', '#ff4586', '#a61a61', 'bunny'],
  ['Momo', '#be82ff', '#632698', 'cat'],
  ['Pico', '#41dfff', '#1758be', 'bear'],
  ['Suki', '#59ed9e', '#00796d', 'frog'],
  ['Bram', '#ff7851', '#b23141', 'fox'],
  ['Lulu', '#ff8adc', '#941c89', 'bear'],
  ['Taro', '#ffca32', '#d46415', 'cat'],
  ['Nix', '#6989ff', '#4026a1', 'bunny'],
];
export const ITEM_LABEL = { pepper: 'Star Pepper', bubble: 'Bubble Shot', slick: 'Oil Slick' };
const half = TRACK_WIDTH / 2;
let seed = 1;
export function seedRng(n) {
  seed = n >>> 0;
}
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
export function createRace() {
  const karts = RACERS.map(([name, color, shade, animal], i) => ({
    id: i,
    name,
    color,
    shade,
    animal,
    x: i % 2 ? 40 : -40,
    s: -245 + Math.floor(i / 2) * 61 + (i % 2) * 18,
    speed: 0,
    vx: 0,
    turn: 0,
    bank: 0,
    surge: 0,
    drift: 0,
    charge: 0,
    boost: 0,
    spin: 0,
    shield: 0,
    hit: 0,
    lap: 1,
    place: 8 - i,
    item: null,
    wait: 0,
    finish: 0,
    skid: [],
    offset: rand() * 90 - 45,
    skill: 0.842 + rand() * 0.122,
    reaction: i ? 0.05 + rand() * 0.38 : 0,
  }));
  const boxes = [];
  for (const s of [355, 1320, 2210, 3180, 4140, 5130])
    for (const x of [-60, 0, 60]) boxes.push({ s, x, wait: 0 });
  return {
    phase: 'countdown',
    countdown: 3,
    time: 0,
    karts,
    boxes,
    order: karts.slice().reverse(),
    bubbles: [],
    slicks: [],
    particles: [],
    sounds: [],
    banner: '',
    bannerTimer: 0,
    shake: 0,
    finishAge: 0,
  };
}
export function ordinal(n) {
  return n + (['th', 'st', 'nd', 'rd'][n] || 'th');
}
const delta = (s, ref) => mod(s - ref + LENGTH / 2, LENGTH) - LENGTH / 2;
function burst(st, k, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const a = rand() * 6.283,
      v = rand() * 85 + 35;
    st.particles.push({
      x: k.x + Math.cos(a) * 13,
      s: k.s + Math.sin(a) * 9,
      h: 10,
      vx: Math.cos(a) * v,
      vs: Math.sin(a) * v + k.speed * 0.7,
      vh: rand() * 90,
      life: 0.32 + rand() * 0.28,
      color,
    });
  }
}
function cue(st, k, key) {
  if (!k.id) st.sounds.push(key);
}
function hit(st, k, power) {
  if (k.hit > 0) return;
  k.hit = 0.26;
  if (!k.id) st.shake = power;
  cue(st, k, 'bump');
  burst(st, k, '#ffb643', 9);
}
function spin(st, k) {
  k.spin = 0.56;
  k.shield = 2.8;
  k.speed *= 0.68;
  k.boost = 0;
  k.drift = k.charge = 0;
  if (!k.id) st.shake = 10;
  cue(st, k, 'spin');
  burst(st, k, '#84f7ff', 22);
}
function use(st, k) {
  const kind = k.item;
  if (!kind || k.spin > 0 || k.finish) return;
  cue(st, k, kind);
  k.item = null;
  if (kind === 'pepper') {
    k.boost = Math.max(1.55, k.boost);
    burst(st, k, '#ffe555');
  } else if (kind === 'bubble') st.bubbles.push({ x: k.x, s: k.s + 24, life: 3, owner: k.id });
  else st.slicks.push({ x: k.x, s: k.s - 32, life: 10, owner: k.id });
}
export function aiInput(st, k) {
  const curve = bend(k.s + 10, 140);
  let aim = k.offset * 0.72 + 22 * Math.sin(k.s * 0.004 + k.id * 4) + clamp(curve * 65, -40, 40);
  let near = 280;
  for (const b of st.boxes) {
    const d = delta(b.s, k.s);
    if (!k.item && b.wait <= 0 && d > 0 && d < near + 1) {
      if (d < near - 1 || Math.abs(k.x - b.x) < Math.abs(k.x - aim)) {
        aim = b.x;
        near = d;
      }
    }
  }
  for (const o of st.karts) {
    if (o.s > k.s && o.s - k.s < 84 && Math.abs(o.x - k.x) < 37)
      aim = o.x + (o.x > 36 || (o.x > -36 && k.x < o.x) ? -49 : 49);
  }
  for (const o of st.slicks) {
    const d = delta(o.s, k.s);
    if (d > 0 && d < 140 && Math.abs(o.x - aim) < 26) aim = o.x + (o.x > 0 ? -45 : 45);
  }
  const steer = clamp((clamp(aim, -72, 72) - k.x - k.vx * 0.12) / 34 + curve * 0.63, -1, 1);
  return {
    steer,
    throttle: st.time < k.reaction ? 0 : 1,
    drift: Math.abs(curve) > 0.56 && steer * curve > 0.08,
    useItem: k.wait <= 0 && (k.item !== 'bubble' || k.place > 1),
  };
}
function drive(st, k, input, dt) {
  for (const key of ['hit', 'shield', 'boost', 'spin', 'wait']) k[key] = Math.max(0, k[key] - dt);
  if (input.useItem) use(st, k);
  const curve = bend(k.s - 20, 110),
    speed = clamp(k.speed / 360, 0, 1.35);
  const steer = k.spin ? 0 : input.steer;
  k.turn += (steer - k.turn) * (1 - Math.exp(-dt * (steer ? 13 : 19)));
  if (input.drift && speed > 0.44 && !k.spin && (k.drift || Math.abs(steer) > 0.15)) {
    if (!k.drift) k.drift = Math.sign(steer);
    k.charge = Math.min(1.5, k.charge + dt * (0.24 + 0.76 * Math.max(0, steer * k.drift)));
  } else if (k.drift) {
    if (k.charge > 0.42) {
      k.boost = Math.max(k.boost, k.charge > 1 ? 0.99 : 0.56);
      burst(st, k, '#76faff');
      cue(st, k, 'pepper');
    }
    k.drift = k.charge = 0;
  }
  // Ease the chase camera in and out independently of steering response.
  if (!k.id) {
    k.bank += ((k.boost ? 0.052 : k.drift ? 0.042 : 0) * k.turn - k.bank) * (1 - Math.exp(-11 * dt));
    k.surge += ((k.boost ? 1 : 0) - k.surge) * (1 - Math.exp(-14 * dt));
  }
  const force = clamp(curve * 1.38, -1.1, 1.1) * speed * speed;
  const target =
    (k.turn * (k.drift ? 224 : 196) + k.drift * 25) * Math.min(1, Math.abs(k.speed) / 105) - force * 121;
  k.vx += (target - k.vx) * (1 - Math.exp(-dt * (k.drift ? 6 : 11)));
  k.x += k.vx * dt;
  const edge = half - 15;
  if (Math.abs(k.x) > edge) {
    const sign = Math.sign(k.x);
    if (Math.abs(k.vx) > 35) {
      hit(st, k, 6);
      k.speed *= 0.88;
    }
    k.x = sign * edge;
    k.vx = -sign * Math.max(24, Math.abs(k.vx) * 0.43);
  }
  const off = Math.abs(k.x) > half - 23;
  // Bounded catch-up affects only engine power, never position or finish time.
  const gap = st.karts[0].s - k.s;
  const skill = k.id ? k.skill + clamp(gap * 0.00018, -0.095, 0.085) : 1;
  let cap = (off ? 245 : k.boost ? 494 : 365) * skill;
  if (!k.boost) cap *= 1 - Math.abs(curve) * (k.drift ? 0.07 : 0.23);
  if (k.spin) cap = 125;
  const goal = input.throttle > 0 ? cap : input.throttle < 0 ? -90 : 0;
  const rate =
    goal < k.speed ? (input.throttle < 0 ? 590 : input.throttle === 0 ? 176 : 380) : k.boost ? 570 : 252;
  k.speed += clamp(goal - k.speed, -rate * dt, rate * dt);
  k.s += dt * k.speed;
  if (k.drift && (!k.skid.length || k.s - k.skid.at(-1).s > 5))
    k.skid.push({ s: k.s, x: k.x, t: st.time });
  while (k.skid.length && st.time - k.skid[0].t > 1.3) k.skid.shift();
  if (k.s >= LENGTH * LAPS && !k.finish) {
    k.finish = st.time - clamp((k.s - LENGTH * LAPS) / Math.max(k.speed, 1), 0, dt);
    if (!k.id) {
      st.phase = 'finished';
      st.sounds.push('win');
    }
  }
  if (k.finish) return;
  if (k.s >= LENGTH * k.lap && k.lap < LAPS) {
    k.lap++;
    if (!k.id) {
      st.banner = k.lap === LAPS ? 'FINAL LAP' : 'LAP ' + k.lap;
      st.bannerTimer = 1.65;
      cue(st, k, 'lap');
    }
  }
  if (!k.item && !k.spin)
    for (const b of st.boxes) {
      if (b.wait <= 0 && Math.abs(delta(b.s, k.s)) < 16 && Math.abs(k.x - b.x) < 26) {
        const pool =
          k.place >= 5
            ? ['bubble', 'pepper', 'pepper']
            : k.place === 1
              ? ['pepper', 'slick', 'slick']
              : ['bubble', 'slick', 'pepper'];
        k.item = pool[Math.floor(rand() * pool.length)];
        k.wait = 0.65 + rand() * 1.25;
        b.wait = 1.08;
        cue(st, k, 'item');
        burst(st, k, '#ffeb74');
        break;
      }
    }
}
export function step(st, input, dt) {
  if (st.phase === 'countdown') {
    const n = Math.ceil(st.countdown);
    st.countdown -= dt;
    if (st.countdown <= 0) {
      st.phase = 'racing';
      st.banner = 'GO!';
      st.bannerTimer = 0.83;
      st.sounds.push('go');
    } else if (Math.ceil(st.countdown) < n) st.sounds.push('beep');
    return;
  }
  if (st.phase === 'finished') {
    st.finishAge += dt;
    if (st.order.every((k) => k.finish)) return;
  }
  st.time += dt;
  st.shake = Math.max(0, st.shake - dt * 32);
  st.bannerTimer = Math.max(0, st.bannerTimer - dt);
  for (const b of st.boxes) b.wait -= dt;
  for (const k of st.karts) {
    if (!k.finish) drive(st, k, k.id ? aiInput(st, k) : input, dt);
  }
  for (const a of st.karts)
    for (const b of st.karts) {
      if (a.id >= b.id || a.finish || b.finish) continue;
      const dx = b.x - a.x,
        dz = delta(b.s, a.s),
        r = dx * dx + dz * dz;
      if (r >= 40 * 40) continue;
      const dist = Math.sqrt(r) || 0.01,
        nx = dx / dist,
        nz = dz / dist;
      const impulse = (a.vx - b.vx) * nx + (a.speed - b.speed) * nz;
      const push = (40 - dist) * 0.5;
      a.x -= nx * push;
      b.x += nx * push;
      a.s -= nz * push;
      b.s += nz * push;
      if (impulse > 0) {
        const j = impulse * 0.63;
        a.vx -= nx * j;
        b.vx += nx * j;
        a.speed -= nz * j;
        b.speed += nz * j;
        if (impulse > 92) {
          hit(st, a, 4);
          hit(st, b, 4);
        }
      }
    }
  for (const b of st.bubbles) {
    b.s += dt * 590;
    b.life -= dt;
    let closest = 310,
      aim = 0;
    for (const k of st.karts) {
      if (k.id === b.owner || k.finish || k.shield) continue;
      const d = delta(k.s, b.s);
      if (Math.abs(d) < 20 && Math.abs(k.x - b.x) < 25) {
        spin(st, k);
        b.life = 0;
        break;
      }
      if (d > 0 && d < closest) {
        closest = d;
        aim = k.x;
      }
    }
    b.x += clamp(aim - b.x, -205 * dt, 205 * dt);
  }
  for (const b of st.slicks) {
    b.life -= dt;
    for (const k of st.karts) {
      if (
        k.id !== b.owner &&
        !k.finish &&
        !k.shield &&
        Math.abs(delta(k.s, b.s)) < 16 &&
        Math.abs(k.x - b.x) < 22
      ) {
        spin(st, k);
        b.life = 0;
        break;
      }
    }
  }
  st.bubbles = st.bubbles.filter((b) => b.life > 0);
  st.slicks = st.slicks.filter((b) => b.life > 0);
  for (const p of st.particles) {
    p.x += dt * p.vx;
    p.s += dt * p.vs;
    p.h += dt * p.vh;
    p.vh -= dt * 285;
    p.life -= dt;
  }
  st.particles = st.particles.filter((p) => p.life > 0);
  st.order.sort((a, b) =>
    a.finish && b.finish ? a.finish - b.finish : a.finish ? -1 : b.finish ? 1 : b.s - a.s,
  );
  st.order.forEach((k, i) => (k.place = i + 1));
}

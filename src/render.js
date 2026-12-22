import { TRACK_WIDTH, LENGTH, bend, road, clamp, mod } from './track.js';
import {
  bind,
  c,
  ink,
  cream,
  gold,
  pink,
  at,
  end,
  oval,
  rect,
  line,
  path,
  star,
  flower,
  grad,
  glow,
  sprite,
  rng,
  label,
} from './paint.js';
import { panorama, object } from './festival.js';
import { kart } from './kart.js';
import { hud, results, title } from './hud.js';

const far = 1100;
const distance = (s, p) => mod(s - p + LENGTH / 2, LENGTH) - LENGTH / 2;
// Project cross sections by integrating the course's heading relative
// to the camera. All moving objects use this same centerline.
function camera(k, w) {
  const center = [],
    heading = road(k.s).heading;
  let x = 0;
  for (let i = 0; i < far + 50; i += 25) {
    center.push(x);
    x += Math.sin(road(k.s + i + 12).heading - heading) * 18.5;
  }
  const f = clamp(w * 0.54, 510, 640) - k.surge * 36;
  const height = (64 * 640) / f;
  return function project(z) {
    const l = f / (133 + z),
      i = Math.floor(z / 25);
    const dx = z > 0 ? center[i] + (center[i + 1] - center[i]) * (z / 25 - i) : 0;
    return { x: w / 2 + (dx - k.x * 0.87) * l, y: 266 + height * l, l };
  };
}
function strip(a, b, left, right, color) {
  path(
    [
      a.x + a.l * left,
      a.y,
      a.x + a.l * right,
      a.y,
      b.x + b.l * right,
      b.y + 1.6,
      b.x + b.l * left,
      b.y + 1.6,
    ],
    color,
  );
}
function surface(k, project, night, low) {
  const base = Math.floor(k.s / 20) * 20,
    offset = base - k.s;
  const half = TRACK_WIDTH / 2;
  const asphalt = grad(
    282,
    734,
    ...(night
      ? ['#a974bf', '#56477d', '#443863', '#312b53']
      : ['#c68fb1', '#796695', '#524d74', '#393853']),
  );
  const shore = grad(
    280,
    700,
    ...(night ? ['#582676', '#297973', '#384669'] : ['#3c978f', '#85da68', '#16aa93']),
  );
  // Paint connected ribbons. Adjacent polygons leave bright one-pixel
  // seams on software renderers, especially at the vanishing point.
  const row = [];
  for (let i = far; i >= -60; i -= i > 380 ? 60 : 20) row.push({ ...project(offset + i), z: i });
  function ribbon(left, right, f, top = 0, bottom = 0) {
    c.fillStyle = f;
    c.beginPath();
    for (const p of row) c.lineTo(p.x + p.l * left, p.y - p.l * top);
    for (let i = row.length - 1; i >= 0; i--) {
      const p = row[i];
      c.lineTo(p.x + p.l * right, p.y - p.l * bottom);
    }
    c.closePath();
    c.fill();
  }
  ribbon(-142, 142, shore);
  ribbon(-half, half, asphalt);
  // A soft sheen along the sunward edge of the road.
  const light = project(70);
  if (!low)
    ribbon(-half, half, glow(light.x + 46 * light.l, light.y, 290, night ? '#f465f433' : '#ffc99a30'));
  for (let d of [-1, 1]) {
    ribbon(d * 106, d * 98, cream);
    ribbon(d * 98, d * 87, '#30234455');
    ribbon(d * 96, d * 95, '#fff2dc');
    ribbon(d * 97, d * 89, grad(305, 710, night ? '#fa6cff77' : '#ffab7666', '#ff576522', '#b4316300'));
    ribbon(d * 75, d * 65, '#30254222');
    ribbon(d * 38, d * 29, '#30254217');
  }
  for (let j = 1; j < row.length; j++) {
    const a = row[j - 1],
      b = row[j],
      s = base + b.z;
    for (let d of [-1, 1]) {
      if (s % 40 === 0) strip(a, b, d * 106, d * 98, '#ff4666');
      if (s % 80 === 0) strip(a, b, d * 32, d * 33.1, '#fffae073');
    }
    if (b.z < 300) {
      const r = rng(mod(s, 5987) * 41);
      for (let j = 0; j < (low ? 7 : 15); j++) {
        const f = r(),
          l = (b.l - a.l) * f + a.l;
        const x = a.x + (b.x - a.x) * f + (r() * 186 - 93) * l,
          y = a.y + (b.y - a.y) * f;
        rect(x, y, l * (0.4 + r() * 2), 0.2 + l * 0.16, j % 2 ? '#ffffff22' : '#23152e44');
        if (j === 0 && b.z < 170) oval(x, y, l * 1.05, l * 0.41, '#ffa0c999', null, 0, Math.sin(s) * 0.42);
      }
    }
  }
  const start = distance(0, k.s);
  if (start < far - 32 && start > -110) {
    for (let i = 0; i < 3; i++) {
      const a = project(start + 8 * i),
        b = project(start + 8 * i - 8);
      for (let j = -12; j < 12; j++) strip(a, b, 8 * j, 8 * j + 8, (i + j) % 2 ? ink : cream);
    }
    for (let j = 0; j < 8; j++) {
      const z = start - 245 + Math.floor(j / 2) * 61 + (j % 2) * 18;
      if (z < -55) continue;
      const x = j % 2 ? 40 : -40,
        a = project(z + 25),
        b = project(z + 22),
        d = project(z - 6);
      strip(a, b, x - 26, x + 26, '#fffaceb5');
      strip(b, d, x - 26, x - 24, '#fffaceb5');
      strip(b, d, x + 24, x + 26, '#fffaceb5');
    }
  }
  // Sunlit streaks and shadows from each row of trees.
  for (let d of [-1, 1]) {
    for (let s = Math.ceil((k.s - 40) / 170) * 170; s < k.s + 640; s += 170) {
      const z = s - k.s,
        a = project(z),
        b = project(z + 52);
      const x = a.x + a.l * d * 98;
      path(
        [x, a.y, x - d * 95 * a.l, a.y - 13 * a.l, b.x + d * b.l * 58, b.y, b.x + d * b.l * 98, b.y],
        '#251b4736',
      );
      for (let j = 0; j < (low ? 4 : 10); j++)
        oval(
          x - d * a.l * (20 + Math.sin(j * 35) * 25 + 32),
          a.y - a.l * (7 + j * 1.1),
          (8 + (j % 3) * 3) * a.l,
          3 * a.l,
          '#251b4729',
        );
    }
  }
  // Segmented crash barriers with illuminated trim.
  for (let d of [-1, 1]) {
    const edge = d * 121;
    ribbon(edge, edge, '#422556', 10, 0);
    ribbon(edge, edge, '#ffa886', 11, 9.3);
    ribbon(edge, edge, '#ffa9cb', 3.3, 2.8);
    for (let j = 1; j < row.length; j++) {
      const a = row[j - 1],
        b = row[j],
        s = base + b.z;
      const x = a.x + edge * a.l,
        y = b.x + edge * b.l;
      if (s % 80 === 0) {
        path([x, a.y, y, b.y, y, b.y - 10 * b.l, x, a.y - 10 * a.l], '#fa436e');
        line([x, a.y - 10 * a.l, y, b.y - 10 * b.l], cream, 1.8 * a.l);
      }
      if (b.z < 360) oval(x, a.y - 7 * a.l, 0.78 * a.l, 0.66 * a.l, gold);
    }
  }
}
function box(x, y, l, t) {
  at(x, y - 20 * l + Math.sin(t * 4 + x * 0.009) * l * 3, l, Math.sin(t * 2 + x) * 0.1);
  const img = sprite(
    'loot',
    84,
    84,
    () => {
      c.translate(42, 42);
      oval(0, 0, 42, 42, glow(0, 0, 42, '#55fcffcc'));
      at(0, 0, 1, 0.785);
      rect(-15, -15, 30, 30, grad(-15, 15, '#fe94ff', '#9046ed', '#319dff', '#3ffff6'), 6, cream, 2);
      rect(-12, -12, 24, 24, null, 4, '#c7ffff', 1);
      end();
      label('?', -1, 2, 26, cream, 'center', 3, '#562294');
      star(-14, -10, 6, 'white');
      star(13, 10, 5, 'white');
    },
    3,
  );
  c.drawImage(img, -42, -42, 84, 84);
  end();
}
function trails(low, k, x, y, l, t) {
  const color = k.charge > 1 ? '#ffb621' : k.charge > 0.42 ? '#49edff' : '#ffb864';
  const r = rng(332 + k.id);
  for (let d of [-1, 1]) {
    for (let j = 0; j < (low ? 10 : 21); j++) {
      const u = mod(r() + t * 2.7, 1),
        w = l * (1 - u) * 2;
      const dx = d * (16 + u * r() * 28),
        dy = u * (r() * 44 - 14);
      line(
        [x + l * dx, y + l * dy - l * 5, x + l * (dx + u * 6 * d), y + l * (dy - 5 + u * 9)],
        j % 3 ? color : cream,
        w + 0.1,
      );
      if (j % 5 === 0) star(x + l * dx, y + l * dy - l * 5, w * 2.5, cream);
    }
  }
}
function scene(st, w, t, low) {
  const k = st.karts[0],
    project = camera(k, w),
    night = k.lap === 3;
  const objs = [];
  const add = (z, type, v, side = 0) => {
    if (z >= -52 && z < (low ? 820 : far)) objs.push({ z, type, v, side });
  };
  panorama(k.lap, road(k.s).heading, t, w, low);
  surface(k, project, night, low);
  const start = distance(0, k.s);
  add(start, 'gate', 0);
  // Regular spacing on the closed circuit prevents scenery popping at the line.
  for (let d of [-1, 1]) {
    for (let j = 0; j < 60; j++) {
      const s = (j * LENGTH) / 60,
        z = distance(s, k.s);
      if (z < -60 || z > far + 100) continue;
      const lake =
        (j >= 7 && j <= 17 && d === -1) ||
        (j >= 27 && j < 38 && d === 1) ||
        (j > 42 && j <= 53 && d === -1);
      if (!lake && (!low || z < 320 || j % 2 === 0)) {
        add(z, 'tree', 134 + 27 * Math.sin(j * 3 + d), d * (195 + 16 * Math.sin(j)));
        if (!low && j % 3 === 2) add(z + 49, 'tree', 102 + 26 * Math.sin(j * 7), d * 248);
      }
      if (j % 9 === 5) add(z, 'shrine', 196, d * 295);
      if (j < 3 || j >= 57) add(z, 'stand', 57, d * 170);
      if (j % 2 === 0) add(z - 31, 'lamp', 85, d * 130);
      if (j % 2 === 1 && -d * bend(s - 100, 160) > 0.46) add(z, 'sign', 26, d * 124);
    }
  }
  for (const b of st.boxes) if (b.wait <= 0) add(distance(b.s, k.s), 'box', b, b.x);
  for (const b of st.bubbles) add(distance(b.s, k.s), 'bubble', b, b.x);
  for (const b of st.slicks) add(distance(b.s, k.s), 'slick', b, b.x);
  for (const o of st.karts) {
    if (o.finish && o.id) continue;
    const z = distance(o.s, k.s);
    if (z >= -18) add(z, 'kart', o, o.x);
    for (let j = 1; j < o.skid.length; j++) {
      const p = o.skid[j - 1],
        q = o.skid[j],
        a = distance(p.s, k.s),
        b = distance(q.s, k.s);
      if (a < -55 || a > 430 || b - a > 12) continue;
      const u = project(a),
        v = project(b);
      for (let d of [-15, 15])
        line([u.x + (p.x + d) * u.l, u.y, v.x + (q.x + d) * v.l, v.y], '#19163188', 3 * u.l);
    }
  }
  objs.sort((a, b) => b.z - a.z);
  for (const { z, type, v, side } of objs) {
    const p = project(z),
      l = p.l,
      y = p.y,
      x = p.x + side * l;
    if (type === 'tree' && (x < -v * l * 0.54 || x > w + v * l * 0.54)) continue;
    if (x < -l * 182 || x > w + l * 182) continue;
    switch (type) {
      case 'tree':
        object(Math.floor(v * 0.16) % 3, x, y, l * v, side < 0, night);
        break;
      case 'stand': {
        // Angle the grandstands along the verge.
        at(x, y);
        c.transform(0.83, side < 0 ? -0.3 : 0.3, 0, 1, 0, 0);
        object(type, 0, 0, l * v, false, night);
        end();
        break;
      }
      case 'shrine':
        object(type, x, y, l * v, false, night);
        break;
      case 'lamp':
        object(type, x, y, l * v, side < 0, night);
        break;
      case 'sign':
        object(type, x, y - 10 * l, l * v, side > 0, night);
        break;
      case 'gate':
        object(type, x, y, 138 * l, false, night);
        break;
      case 'box':
        oval(x, y, l * 15, l * 3, '#29204d88');
        box(x, y, l, t);
        break;
      case 'slick':
        oval(x, y, l * 20, l * 6, ink, '#cf64fb', l);
        oval(x - l * 4, y - l, l * 8, l, '#aa76dd');
        break;
      case 'bubble':
        oval(
          x,
          y - 14 * l,
          14 * l,
          14 * l,
          grad(y - 28 * l, y, '#bfffff', '#56e3fc99', '#bf6cff'),
          cream,
          1.3 * l,
        );
        star(x - l * 5, y - l * 18, 5 * l, cream);
        break;
      case 'kart': {
        oval(x, y, 24 * l, 5 * l, '#170e2f66');
        oval(x, y, 20 * l, 3 * l, '#170e2faa');
        if (v.drift || v.boost) trails(low, v, x, y, l, t);
        if (v.shield > 0 && v.spin === 0) c.globalAlpha = 0.72 + 0.23 * Math.cos(t * 36);
        kart(v, x, y, l * 0.197, t);
        c.globalAlpha = 1;
        break;
      }
    }
  }
  for (const o of st.particles) {
    const z = distance(o.s, k.s);
    if (z < -50 || z > (low ? 270 : 600) || o.h < 0 || o.life > 0.45) continue;
    const p = project(z);
    star(p.x + p.l * o.x, p.y - o.h * p.l, p.l * Math.min(3, o.life * 15), o.color);
  }
  const fast = k.boost > 0;
  if (fast) {
    const r = rng(239);
    for (let j = 0; j < 56; j++) {
      const a = j * 3.883,
        v = 0.34 + mod(r() + t * 1.1, 1) * 0.52;
      const dx = Math.cos(a) * w * 0.77,
        dy = Math.sin(a) * 520;
      const x = w / 2 + dx * v,
        y = 307 + dy * v;
      path(
        [x, y, x + dx * 0.42 - 3, y + dy * 0.42 + 3, x + dx * 0.42 + 3, y + dy * 0.42 - 3],
        j % 4 ? '#ffffff66' : '#ffed8999',
      );
    }
  }
  const r = rng(453);
  for (let i = 0; i < (low ? 40 : 78); i++) {
    const u = mod(r() + t * (0.09 + r() * 0.13), 1),
      v = mod(r() + 0.03 * t, 1);
    const x = (v - 0.5) * w * (0.8 + u) + w / 2,
      y = u * 720;
    if (fast && Math.abs(x - w / 2) > w * 0.21)
      line(
        [x, y, x + (x - w / 2) * u * 0.42, y + (y - 290) * u * 0.42],
        i % 3 ? '#fff9dd98' : '#ffad88',
        u * 5,
      );
    if (i % 6 === 0) star(x, y, 3 + u * 7, cream);
    else oval(x, y, 1 + u * 9, 1 + u * 3, i % 3 ? '#ffafcc' : '#fff3de', null, 1, t * 3 + i);
  }
}
export function render(ctx, st, W, H, mode, muted) {
  bind(ctx);
  const scale = Math.min(H / 720, W / 880),
    w = W / scale,
    h = H / scale;
  const t =
    st.phase === 'countdown'
      ? 3 - st.countdown
      : st.phase === 'finished'
        ? st.karts[0].finish + st.finishAge
        : st.time;
  at(0, 0, scale);
  rect(0, 0, w, h, ink);
  const y = (h - 720) * 0.5;
  at(0, y);
  c.beginPath();
  c.rect(0, 0, w, 720);
  c.clip();
  const shake = st.shake * Math.sin(t * 154);
  at(0, 0);
  c.translate(shake, shake * 0.5);
  const k = st.karts[0];
  const roll = Math.abs(k.bank) > 0.001 ? k.bank : 0;
  if (roll || shake) {
    c.translate(w / 2, 360);
    if (ctx.canvas.width >= 960) c.rotate(-roll);
    const zoom = 1 + (Math.abs(roll) * w) / 710 + st.shake * 0.003;
    c.scale(zoom, zoom);
    c.translate(-w / 2, -360);
  }
  scene(st, w, t, ctx.canvas.width < 960);
  end();
  if (st.phase === 'finished') results(st, w, t);
  else if (mode === 'title') title(w, t);
  else hud(st, w, t);
  if (mode === 'paused') {
    rect(0, 0, w, 720, '#180e31be');
    label('PAUSED', w / 2, 322, 76, gold, 'center', 10);
    label('PRESS ANY KEY TO RESUME', w / 2, 408, 25, cream, 'center', 6);
  }
  if (muted) label('MUTED', w - 81, 157, 15, cream, 'center', 4);
  end();
  end();
}

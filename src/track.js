// The circuit: a closed Catmull-Rom spline through hand-placed control points,
// sampled into a polyline with tangents. Everything (physics, AI, minimap,
// rendering) reads the same samples, so the racing line and the painted road
// can never disagree.

export const TRACK_WIDTH = 208;
export const LAPS = 3;

// "Moonpetal Circuit" — a flowing loop with a hairpin, an S-bend and a
// fast sweep past the lake. Coordinates are world pixels.
const CONTROL = [
  [0, -760],
  [520, -700],
  [880, -420],
  [900, -60],
  [640, 180],
  [700, 520],
  [420, 800],
  [40, 760],
  [-260, 900],
  [-640, 760],
  [-560, 380],
  [-880, 220],
  [-920, -180],
  [-620, -420],
  [-420, -700],
];

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t,
    t3 = t2 * t;
  return [
    0.5 *
      (2 * p1[0] +
        (-p0[0] + p2[0]) * t +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 *
      (2 * p1[1] +
        (-p0[1] + p2[1]) * t +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
  ];
}

export function buildTrack() {
  const pts = [];
  const per = 48;
  for (let i = 0; i < CONTROL.length; i++) {
    const p0 = CONTROL[(i - 1 + CONTROL.length) % CONTROL.length];
    const p1 = CONTROL[i];
    const p2 = CONTROL[(i + 1) % CONTROL.length];
    const p3 = CONTROL[(i + 2) % CONTROL.length];
    for (let j = 0; j < per; j++) pts.push(catmull(p0, p1, p2, p3, j / per));
  }
  const n = pts.length;
  const samples = pts.map((p, i) => {
    const q = pts[(i + 1) % n],
      r = pts[(i - 1 + n) % n];
    let tx = q[0] - r[0],
      ty = q[1] - r[1];
    const len = Math.hypot(tx, ty) || 1;
    tx /= len;
    ty /= len;
    return { x: p[0], y: p[1], tx, ty, nx: -ty, ny: tx };
  });
  // Cumulative length for progress maths.
  let total = 0;
  for (let i = 0; i < n; i++) {
    const a = samples[i],
      b = samples[(i + 1) % n];
    a.seg = Math.hypot(b.x - a.x, b.y - a.y);
    a.dist = total;
    total += a.seg;
  }
  return { samples, length: total, count: n };
}

export const TRACK = buildTrack();

// Arc length is the longitudinal coordinate. Interpolate between samples
// to keep the horizon and roadside objects steady across sample boundaries.
export const LENGTH = TRACK.length;
export const mod = (x, n) => ((x % n) + n) % n;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function road(s) {
  const d = mod(s, LENGTH),
    a = TRACK.samples;
  let l = 0,
    r = a.length;
  while (l + 1 < r) {
    const m = (l + r) >> 1;
    if (a[m].dist > d) r = m;
    else l = m;
  }
  const p = a[l],
    q = a[r % a.length],
    f = (d - p.dist) / p.seg;
  return {
    x: p.x + (q.x - p.x) * f,
    y: p.y + (q.y - p.y) * f,
    heading: Math.atan2(p.ty + (q.ty - p.ty) * f, p.tx + (q.tx - p.tx) * f),
  };
}
export function bend(s, span = 100) {
  const d = road(s + span).heading - road(s).heading;
  return Math.atan2(Math.sin(d), Math.cos(d));
}

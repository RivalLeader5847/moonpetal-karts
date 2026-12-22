// Vector primitives shared by the world, sprite painter and interface.
export let c;
export const ink = '#201736',
  cream = '#fff8e6',
  gold = '#ffdb51',
  pink = '#ff4383';
export function bind(ctx) {
  c = ctx;
  c.lineJoin = c.lineCap = 'round';
}
export const tau = Math.PI * 2;
export function at(x = 0, y = 0, s = 1, a = 0, sy = s) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, sy);
}
export function end() {
  c.restore();
}
function fill(f, b, w) {
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (b) {
    c.strokeStyle = b;
    c.lineWidth = w;
    c.stroke();
  }
}
export function rect(x, y, w, h, f, r = 0, b = null, l = 1) {
  if (!r && !b) {
    c.fillStyle = f;
    c.fillRect(x, y, w, h);
    return;
  }
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  fill(f, b, l);
}
export function oval(x, y, w, h, f, b = null, l = 1, a = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, a, 0, tau);
  fill(f, b, l);
}
export function path(p, f, b = null, w = 1) {
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  if (f) c.closePath();
  fill(f, b, w);
}
export function line(p, b, w = 1) {
  path(p, null, b, w);
}
export function shape(d, f, b = null, w = 1) {
  const p = new Path2D(d);
  if (f) {
    c.fillStyle = f;
    c.fill(p);
  }
  if (b) {
    c.strokeStyle = b;
    c.lineWidth = w;
    c.stroke(p);
  }
}
function stops(g, colors) {
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
export function grad(y, h, ...colors) {
  return stops(c.createLinearGradient(0, y, 0, h), colors);
}
export function glow(x, y, r, col) {
  return stops(c.createRadialGradient(x, y, 0, x, y, r), [col, col.slice(0, 7) + '00']);
}
export function star(x, y, r, f, n = 4, ratio = 0.31, b = null, w = 1) {
  let p = [];
  for (let i = 0; i < n * 2; i++) {
    let a = (Math.PI * i) / n,
      d = i % 2 ? r * ratio : r;
    p.push(x + Math.sin(a) * d, y - Math.cos(a) * d);
  }
  path(p, f, b, w);
}
export function flower(x, y, r, f, mid = gold) {
  for (let i = 0; i < 5; i++) {
    let a = (tau * i) / 5;
    oval(x + Math.sin(a) * r * 0.55, y - Math.cos(a) * r * 0.55, r * 0.38, r * 0.51, f, null, 0, a);
  }
  oval(x, y, r * 0.28, r * 0.28, mid);
}
export function label(
  t,
  x,
  y,
  size,
  f = cream,
  align = 'center',
  border = 0,
  b = ink,
  italic = true,
  weight = 900,
) {
  at(x, y);
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.font = weight + ' ' + size + 'px "DejaVu Sans",Arial,sans-serif';
  if (italic) c.transform(1, 0, -0.17, 1, 0, 0);
  if (border) {
    c.lineWidth = border;
    c.strokeStyle = b;
    c.strokeText(t, 0, 0);
  }
  c.fillStyle = f;
  c.fillText(t, 0, 0);
  end();
}
export function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const cache = new Map();
export function sprite(key, w, h, paint, scale = 1) {
  if (cache.has(key)) return cache.get(key);
  const old = c,
    canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  bind(canvas.getContext('2d'));
  c.scale(scale, scale);
  paint();
  bind(old);
  cache.set(key, canvas);
  return canvas;
}

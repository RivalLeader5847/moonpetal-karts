import {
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
  shape,
  star,
  flower,
  grad,
  glow,
  sprite,
  rng,
  label,
} from './paint.js';

// One panorama per lap. Mountain and cloud layers are baked once.
const skies = [
  [
    '#5752c9',
    '#ee83be',
    '#ffcc98',
    '#fff1ad',
    '#bd78ae',
    '#814e97',
    '#644b93',
    '#ffadd7',
    '#fff6b8',
    '#ffb9ab',
    '#57bfc9',
    '#2778ad',
  ],
  [
    '#1867d9',
    '#43cffa',
    '#99f5fc',
    '#fffac7',
    '#77bdcd',
    '#528bb6',
    '#34668f',
    '#ffe4f2',
    '#fffdef',
    '#ecffff',
    '#44e0e0',
    '#1683bf',
  ],
  [
    '#17164d',
    '#4b36b2',
    '#aa60e0',
    '#ff99be',
    '#854bae',
    '#482a81',
    '#302462',
    '#e997e8',
    '#ffe6f4',
    '#ff83ce',
    '#5c56c9',
    '#222877',
  ],
];
function pagoda(x, y, s, dark) {
  at(x, y, s);
  const wood = dark ? '#3f235b' : '#973458';
  line([0, -108, 0, -169], wood, 2);
  for (let i = 0; i < 5; i++) oval(0, -153 + i * 5, 1.7 + i * 0.7, 2, gold);
  for (let i = 4; i >= 0; i--) {
    at(0, -i * 24, 1 - i * 0.11, 0, 1);
    rect(-32, -32, 64, 33, wood);
    rect(-28, -26, 56, 19, '#ffb156');
    for (let j = -3; j <= 3; j++) rect(j * 8 - 2, -26, 4, 19, wood);
    rect(-39, -6, 78, 5, wood);
    shape(
      'M-51 -40 Q-36 -30 0 -59 Q37 -30 51 -40 Q40 -24 0 -25 Q-40 -24 -51 -40',
      dark ? '#302154' : '#483667',
    );
    shape('M-51 -40 Q-40 -30 0 -31 Q40 -30 51 -40', null, '#ffc980', 2);
    for (let j of [-44, 44]) oval(j, -25, 3, 5, '#ff6452');
    end();
  }
  end();
}
function clouds(r, p) {
  for (let j = 0; j < 20; j++) {
    const x = r() * 2048,
      y = 60 + r() * 166,
      s = 0.33 + r() * 0.72;
    at(x, y, s);
    const dots = [];
    for (let i = 0; i < 18; i++) {
      const dx = r() * 330 - 165,
        h = 1 - Math.abs(dx) / 180;
      dots.push([dx, -r() * 44 * h, 10 + r() * 42 * h]);
    }
    for (const [dx, dy, v] of dots) oval(dx, dy, v * 1.6, v, p[8]);
    const g = grad(-83, 12, p[7], p[4]);
    for (const [dx, dy, v] of dots) oval(dx - 5, dy + 5, v * 1.6, v, g);
    oval(-9, 12, 190, 10, p[4]);
    for (let i = 0; i < 7; i++) oval(r() * 380 - 190, 7 + r() * 28, r() * 130, 1 + r() * 3, p[7]);
    end();
  }
}
function sky(lap) {
  const p = skies[lap - 1],
    r = rng(245);
  rect(0, 0, 2048, 284, grad(0, 278, ...p.slice(0, 4)));
  for (let i = 0; i < 400; i++) {
    const x = r() * 2048,
      y = r() * 210;
    if (i % 11 === 0) star(x, y, 2 + r() * 5, cream);
    else oval(x, y, r() * 1.7, 1.3, '#ffffffaa');
  }
  clouds(r, p);
  for (let layer = 0; layer < 3; layer++) {
    const peaks = [0, 285];
    for (let x = 0; x <= 2060; x += 8) {
      const h =
        14 * Math.sin(x * 0.027 + layer * 7) +
        12 * Math.cos(x * 0.054) +
        r() * 7 +
        18 * Math.cos(x * 0.012 + layer * 20);
      peaks.push(x, 190 + layer * 33 + h * (1.15 - layer * 0.29));
    }
    peaks.push(2060, 285);
    path(peaks, grad(160 + layer * 36, 288, p[layer + 4], p[layer + 4], p[7]));
    if (layer === 1) for (let x = 0; x < 2050; x += 165) pagoda(x, 269, 0.23 + r() * 0.44, true);
  }
  rect(0, 280, 2048, 445, grad(280, 480, ...p.slice(9)));
  for (let i = 0; i < 1600; i++) {
    const y = 281 + r() * 440;
    oval(r() * 2048, y, r() * 30, (y - 270) * 0.009, r() < 0.5 ? '#fff7dd88' : '#4838aa36');
  }
}
export function panorama(lap, heading, t, width, low) {
  const bg = sprite('sky' + lap, 2048, 724, () => {
    sky(lap);
    c.globalCompositeOperation = 'destination-in';
    const fade = c.createLinearGradient(0, 0, 131, 0);
    fade.addColorStop(0, '#0000');
    fade.addColorStop(1, '#000');
    rect(0, 0, 2048, 724, fade);
    c.globalCompositeOperation = 'source-over';
  });
  const dx = width / 2 - 1024 - (1917 / 6.283185307) * heading;
  for (let x = dx - 1917; x < width; x += 1917) if (x > -2048) c.drawImage(bg, Math.round(x), 0);
  const mx = width / 2 + Math.cos(heading - 0.28) * 224,
    my = 115 + Math.sin(heading) * 18;
  const moon = sprite('moon' + lap, 300, 300, () => {
    c.translate(150 - mx, 150 - my);
    oval(mx, my, 150, 150, glow(mx, my, 150, '#fffbc597'));
    at(mx, my, 1, -0.38);
    if (lap === 2) oval(0, 0, 47, 47, '#ffffe4');
    else shape('M25 -55 A61 61 0 1 0 57 21 A55 55 0 0 1 25 -55', '#fffcc7');
    star(24, -11, 15, cream);
    star(48, -23, 6, cream);
    end();
  });
  c.drawImage(moon, mx - 150, my - 150);
  for (let j = 0; j < 28; j++) {
    const y = 282 + j * 4;
    oval(mx + 36 * Math.sin(j * 8 + t), y, 6 + Math.sin(j * 36) * 5 + j * 1.5, 1.7, '#fffbab98');
  }
  // Fire lanterns and striped festival balloons.
  for (let j = -8; j < 9; j++) {
    const x = width / 2 + j * 148 - 47 - Math.sin(heading) * 148,
      y = 62 + ((j * 179 + 2614) % 146) + Math.sin(t + j) * 8;
    if (x < -60 || x > width + 60 || Math.hypot(x - mx, y - my) < 90) continue;
    at(x, y, (j % 3 === 0 ? 0.85 : 0.37) + 0.15 * Math.sin(j * 17), 0.09 * Math.sin(t + j));
    const col = j % 2 ? '#ff477a' : '#fe863a';
    const img = sprite('balloon' + col, 74, 108, () => {
      c.translate(37, 40);
      line([-21, 15, -8, 50, 8, 50, 21, 15], '#703069', 2);
      oval(0, 0, 32, 36, col, '#fff8c0', 2);
      oval(0, 0, 23, 36, cream);
      oval(0, 0, 11, 36, col);
      rect(-10, 47, 20, 13, '#883461', 3);
      rect(-12, 46, 24, 4, gold);
    });
    c.drawImage(img, -37, -40);
    end();
  }
}
function tree(id, night) {
  const r = rng(3423 + id * 209);
  const colors =
    id === 2
      ? ['#174264', '#136476', '#239782', '#64cca2', '#bcf287']
      : night
        ? ['#431d62', '#91258b', '#cb4fa1', '#ff85c3', '#ffc7de']
        : ['#652658', '#ae376f', '#e74e86', '#ff8eb2', '#ffd2d4'];
  shape(
    'M133 296 Q153 239 122 182 L63 136 L135 169 L169 89 L157 167 L224 137 L168 196 Q152 238 172 296Z',
    '#46234a',
  );
  line([163, 290, 152, 221, 160, 197, 206, 152], '#8c4059', 5);
  for (let j = 0; j < 12; j++) {
    const x = 45 + r() * 210,
      y = 200 - Math.sin((j / 11) * Math.PI) * 110 - r() * 18;
    line([150, 225, x, y - 36], '#58294a', 7);
  }
  for (const [x, y, size] of [
    [83, 146, 69],
    [201, 154, 70],
    [234, 117, 64],
    [64, 100, 58],
    [139, 121, 73],
    [184, 75, 60],
    [118, 64, 56],
  ]) {
    for (let a = 0; a < 5; a++) {
      const radius = size * (1 - a * 0.117);
      const cx = x + a * 1.5,
        cy = y - a * 10 + 12;
      oval(cx, cy, radius, radius * 0.73, colors[a]);
      for (let j = 0; j < 48; j++) {
        const angle = r() * 6.28,
          rad = radius * (0.75 + r() * 0.25),
          b = r() * 12 + 3;
        oval(cx + rad * Math.cos(angle), cy + rad * 0.7 * Math.sin(angle), b, b * 0.8, colors[a]);
      }
    }
    for (let j = 0; j < 100; j++) {
      const a = r() * 6.28,
        v = r() * size;
      const dx = x + Math.sin(a) * v,
        dy = y - 12 + Math.cos(a) * v * 0.82;
      const f = r() < 0.42 ? '#fff3d4aa' : colors[2] + '99';
      if (j % 8) oval(dx, dy, 2 + r() * 3, 2, f, null, 0, a);
      else flower(dx, dy, 5, f, '#ffffff88');
    }
  }
}
function lamp() {
  rect(53, 0, 8, 217, '#502147');
  rect(53, 0, 2, 217, '#ffbb77');
  rect(1, 8, 69, 7, '#612853');
  rect(4, 8, 62, 2, gold);
  rect(47, 183, 19, 34, '#c74450', 2);
  rect(45, 180, 23, 5, '#ffcd70');
  line([20, 13, 20, 103], '#c64548', 3);
  rect(6, 23, 28, 47, grad(23, 70, '#e83a54', '#ff9d47', '#ff3868'), 13, '#88203c', 2);
  rect(11, 21, 18, 5, ink);
  rect(11, 68, 18, 5, ink);
  for (let j = 0; j < 5; j++) line([7, 33 + j * 7, 33, 33 + j * 7], '#ae3447', 1);
  oval(20, 46, 40, 40, glow(20, 46, 40, '#ffec5988'));
  flower(20, 46, 9, cream);
  rect(16, 75, 8, 20, gold);
}
function stand() {
  const r = rng(732);
  rect(0, 35, 300, 155, '#492353');
  for (let i = 5; i < 300; i += 45) rect(i, 16, 6, 171, '#b0395e');
  for (let j = 0; j < 5; j++) {
    rect(0, 74 + j * 22, 300, 11, '#211634');
    for (let x = 10; x < 296; x += 19) {
      const y = 69 + j * 22 + r() * 6;
      const f = ['#fff2d6', '#fdb078', '#8aeaf6', '#ff98b8', '#b775fc'][Math.floor(r() * 5)];
      oval(x - 6, y - 8, 3, 6, f);
      oval(x + 6, y - 8, 3, 6, f);
      oval(x, y, 9, 9, f);
      oval(x - 3, y, 1, 2, ink);
      oval(x + 3, y, 1, 2, ink);
      if (r() < 0.2) line([x + 8, y, x + 10, y - 20], gold, 3);
    }
  }
  for (let j = 0; j < 12; j++) {
    const f = j % 2 ? '#ff416c' : cream;
    rect(j * 25, 1, 25, 32, f);
    oval(j * 25 + 12.5, 33, 12.5, 11, f);
  }
  rect(0, 171, 300, 39, pink);
  label('MOONPETAL', 150, 192, 27, cream, 'center', 3, '#a82866');
}
function gate() {
  for (const x of [20, 580]) {
    rect(x - 17, 80, 34, 217, '#6f2449', 4, ink, 3);
    rect(x - 9, 94, 16, 203, '#ee454c');
    for (const y of [83, 122, 245, 273]) rect(x - 23, y, 46, 13, gold, 2, ink, 2);
    at(x - 78, 99, 0.63);
    lamp();
    end();
  }
  shape('M4 13 Q100 32 300 7 Q500 32 596 13 L565 54 H35Z', '#402047', ink, 4);
  shape('M4 13 Q100 32 300 7 Q500 32 596 13', null, gold, 6);
  rect(2, 39, 596, 77, '#8e2355', 8, ink, 5);
  rect(6, 38, 588, 69, grad(38, 107, '#ff7487', '#ff395d', '#d92363'), 7, gold, 4);
  for (let i of [25, 500])
    for (let x = 0; x < 5; x++)
      for (let y = 0; y < 4; y++) rect(i + x * 15, 43 + y * 15, 15, 15, (x + y) % 2 ? ink : cream);
  label('MOONPETAL', 298, 76, 51, cream, 'center', 8, '#741440');
  for (let i of [111, 487]) flower(i, 72, 16, cream);
}
export function object(type, x, y, h, flip, night) {
  let w = 320,
    H = 300,
    fn;
  if (type === 'lamp') {
    w = 76;
    H = 220;
    fn = lamp;
  } else if (type === 'gate') {
    w = 600;
    fn = gate;
  } else if (type === 'stand') {
    w = 300;
    H = 210;
    fn = stand;
  } else if (type === 'shrine') {
    w = 110;
    H = 174;
    fn = () => pagoda(55, 174, 1, night);
  } else if (type === 'sign') {
    w = 220;
    H = 100;
    fn = () => {
      rect(6, 12, 208, 74, '#38174c', 10, '#ffde81', 4);
      for (let i = 0; i < 3; i++) {
        let a = 27 + i * 61;
        path([a, 20, a + 22, 20, a + 51, 49, a + 22, 78, a, 78, a + 29, 49], gold);
      }
      for (let a of [23, 185]) rect(a, 87, 10, 13, ink);
    };
  } else fn = () => tree(type, night);
  const img = sprite(
    type + '-' + night,
    w,
    H,
    fn,
    type === 'lamp' ? 3 : type === 'gate' || type === 'stand' ? 2 : 1,
  );
  const ww = (w * h) / H;
  if (type === 'shrine' || typeof type === 'number') {
    const a = type === 'shrine' ? ww * 0.62 : ww * 0.31;
    const island = sprite('bank' + night, 240, 94, () => {
      const r = rng(54);
      const x = 120,
        y = 43,
        a = 116,
        h = 305;
      oval(x, y, a, 0.11 * h, '#19265666');
      oval(x, y, a, 0.058 * h, '#27537a');
      oval(x, y - 0.025 * h, a, 0.053 * h, night ? '#417088' : '#61b88e');
      oval(x, y - 0.02 * h, a * 0.48, 0.02 * h, '#19366299');
      for (let i = 0; i < 38; i++) {
        const dx = 16 + 89 * r(),
          size = 3 + r() * 8;
        const xx = x + dx * (i % 2 ? 1 : -1),
          yy = y - 8 + r() * 4;
        oval(xx, yy, size, size, night ? '#204379' : '#087478');
        oval(xx, yy - 3, size * 0.82, size * 0.83, night ? '#3e798f' : '#65d887');
        if (i % 3 === 0) flower(xx, yy - 5, size * 0.55, i % 2 ? cream : pink);
      }
      for (let i = 0; i < 12; i++) {
        rect(10 + r() * 180, 56 + r() * 28, r() * 34 + 5, 1 + r() * 2, '#88faffaa');
      }
    });
    c.drawImage(island, x - a, y - 0.141 * h, a * 2, 0.308 * h);
  }
  if (flip) {
    at(x, y, -1, 0, 1);
    c.drawImage(img, -ww / 2, -h, ww, h);
    end();
  } else c.drawImage(img, x - ww / 2, y - h, ww, h);
}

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
} from './paint.js';

const chrome = ['#fff', '#c8d8ff', '#605584', '#312445'];
function pilot(k, front) {
  const { color, shade, animal } = k,
    bunny = animal === 'bunny';
  const fur = bunny
    ? '#fff9ed'
    : animal === 'fox'
      ? '#ff9b4e'
      : animal === 'cat'
        ? '#494570'
        : animal === 'frog'
          ? '#99fa8b'
          : '#b96d50';
  const shadow = bunny ? '#edb5c3' : animal === 'frog' ? '#55a973' : '#6d354f';
  for (let i of [-1, 1]) {
    at(i * 33, -169, i, i * 0.23, 1);
    if (bunny) {
      oval(0, -29, 17, 47, grad(-76, -1, cream, '#fff6ed', '#ffbfd2'), ink, 4);
      oval(0, -30, 9, 34, grad(-64, -4, '#ff709d', '#ffc6be'));
      oval(-9, -54, 2, 8, '#fff');
    } else if (animal === 'fox' || animal === 'cat') {
      path([-19, 0, 7, -46, 24, -29, 22, 12], fur, ink, 4);
      path([-8, -5, 9, -35, 16, 2], '#ff8b93');
    } else {
      oval(0, -11, 19, 21, fur, ink, 4);
      oval(0, -11, 11, 13, animal === 'frog' ? '#fff' : '#ffb398');
      if (animal === 'frog') oval(0, -13, 7, 9, ink);
    }
    end();
  }
  oval(0, -92, 51, 37, shade, ink, 5);
  oval(0, -133, 65, 57, grad(-166, -76, fur, fur, shadow), ink, 4);
  if (front) {
    oval(0, -120, 56, 41, '#fff8e9');
    for (let i of [-1, 1]) {
      oval(i * 38, -115, 11, 6, '#ff99ae');
      if (i < 0) {
        oval(-26, -130, 7, 11, ink);
        oval(-28, -135, 2.4, 3, 'white');
      } else shape('M18 -127 Q25 -137 35 -129', null, ink, 5);
    }
    shape('M-10 -119 Q0 -112 11 -119 Q7 -97 0 -99 Q-9 -100 -10 -119', '#ff6282', ink, 3);
    oval(0, -124, 4, 3, '#a94762');
  }
  const y = front ? -172 : -138;
  at(0, y);
  shape('M-66 -10 Q0 2 66 -10 L66 13 Q0 26 -66 13Z', grad(-10, 18, shade, color, shade), ink, 3);
  shape('M-66 -6 Q0 6 66 -6', null, '#ffffffaa', 3);
  if (front) {
    for (let i of [-1, 1]) {
      oval(i * 27, 0, 25, 17, gold, ink, 4);
      oval(i * 27, 0, 20, 13, grad(-11, 13, '#fff', '#66e8f4', '#31417f'), shade, 2);
      line([i * 27 - 7, 5, i * 27 + 2, -6], '#fff', 4);
    }
  } else {
    rect(-22, -7, 44, 27, grad(-9, 20, ...chrome), 6, ink, 3);
    rect(-16, -1, 32, 14, ink, 4);
    star(0, 5, 11, gold, 5, 0.54);
  }
  end();
  for (let i of [-1, 1]) {
    at(61 * i, -133, i, 0, 1);
    oval(0, 0, 16, 26, shade, ink, 4);
    oval(2, -2, 13, 21, color);
    if (!k.id) flower(3, -2, 12, cream, '#ffb718');
    else star(3, -2, 10, cream, 5, 0.5);
    end();
  }
  oval(-25, -176, 14, 4, '#ffffff9a', null, 1, -0.28);
  shape('M-48 -96 Q0 -75 48 -96 L43 -77 Q0 -59 -43 -77Z', grad(-87, -70, '#ffdf55', '#ff763d'), ink, 3);
}
function machine(k, front) {
  const { color, shade } = k;
  for (let i of [-1, 1]) {
    at(i * 91, -33, i, 0, 1);
    rect(-25, -36, 51, 69, grad(-36, 33, '#544c70', '#28203e', '#100f23'), 13, '#120e24', 5);
    for (let j = -1; j < 2; j++) line([j * 13, -30, j * 13, 26], '#120e2466', 4);
    line([-16, -24, 15, -24], '#9c91b088', 3);
    rect(19, -17, 6, 36, shade, 3);
    rect(20, -12, 5, 25, color, 3);
    end();
  }
  rect(-78, -62, 156, 53, grad(-60, -9, '#453a68', '#151029'), 15, ink, 5);
  shape('M-93 -59 L-67 -86 H67 L93 -59 L77 -28 H-77Z', grad(-80, -28, color, shade), ink, 4);
  if (front) {
    shape(
      'M-81 -32 L-50 -78 Q0 -94 50 -78 L81 -32 L45 -14 H-45Z',
      grad(-84, -16, '#fff', color, shade),
      ink,
      4,
    );
    for (let i of [-1, 1]) {
      at(0, 0, i, 0, 1);
      path([29, -41, 67, -57, 75, -40, 41, -32], cream, ink, 3);
      end();
    }
    flower(0, -55, 19, cream);
    rect(-89, -23, 178, 15, grad(-23, -8, ...chrome), 6, ink, 3);
    return;
  }
  shape('M-69 -52 H69 L58 -17 H-58Z', grad(-50, -18, '#18112d', '#494361'), ink, 3);
  rect(-31, -49, 62, 32, ink, 5);
  for (let y = -43; y <= -25; y += 6) rect(-25, y, 50, 2, '#696288', 1);
  for (let i of [-1, 1]) {
    at(0, 0, i, 0, 1);
    line([43, -46, 56, -82], '#160e28', 10);
    line([43, -46, 56, -82], '#9591ae', 3);
    oval(51, -35, 18, 17, grad(-53, -17, ...chrome), ink, 3);
    oval(51, -34, 13, 12, '#230f2e', gold, 2);
    oval(51, -33, 10, 9, grad(-41, -24, '#7b113c', '#ff4844', '#ffcb64'));
    path([62, -68, 88, -75, 84, -58, 61, -55], '#ff473b', ink, 3);
    line([67, -63, 81, -66], '#fffaaf', 4);
    end();
  }
  path(
    [-97, -94, -65, -92, -25, -86, 25, -86, 65, -92, 97, -94, 91, -73, 28, -66, -28, -66, -91, -73],
    grad(-93, -66, '#fff6d5', color, shade),
    ink,
    4,
  );
  line([-88, -86, -27, -79, 27, -79, 88, -86], '#fff4d7', 4);
  for (let i of [-1, 1]) {
    at(0, 0, i, 0, 1);
    path([87, -99, 101, -102, 96, -71, 86, -70], color, ink, 3);
    path([58, -89, 67, -90, 57, -71, 47, -70], gold);
    end();
  }
  oval(0, -76, 24, 21, shade, ink, 3);
  oval(0, -78, 21, 18, color, gold, 3);
  flower(0, -78, 14, cream, '#ffaf10');
  line([-62, -18, -29, -10, 29, -10, 62, -18], ink, 9);
  line([-62, -20, -29, -12, 29, -12, 62, -20], color, 4);
}
export function kart(k, x, y, scale, t, front = false) {
  const lean = front ? 0 : k.turn * 0.1 + k.drift * 0.115;
  const bob = 1.5 * Math.sin(t * 21 + k.id) + Math.sin(t * 11);
  const angle = front ? 0 : (k.spin * 2 * Math.PI) / 0.56;
  const facing = Math.cos(angle);
  if (facing < 0) front = true;
  const sx = scale * (0.55 + 0.45 * Math.abs(facing));
  at(x, y, sx, 0, scale);
  c.transform(1, 0, -lean * 0.48 + 0.36 * Math.sin(angle), 1, 0, 0);
  at(0, -96 + bob, 1, lean);
  // Scarf flicks out opposite the steering direction.
  if (!front) {
    at(-38, 9, 1, Math.sin(t * 16) * 0.12 + lean);
    shape('M0 4 Q-32 -19 -59 -6 L-79 -12 L-69 1 L-79 9 Q-48 18 -34 9 L1 21Z', '#ffb823', ink, 3);
    line([-62, -4, -57, 10], cream, 4);
    end();
  }
  const key = k.id + '-' + front;
  const head = sprite(
    'pilot' + key,
    200,
    212,
    () => {
      c.translate(100, 256);
      pilot(k, front);
    },
    k.id ? 1 : 2,
  );
  c.drawImage(head, -100, -160, 200, 212);
  end();
  const body = sprite(
    'machine' + key,
    250,
    116,
    () => {
      c.translate(125, 110);
      machine(k, front);
    },
    k.id ? 1 : 2,
  );
  c.drawImage(body, -125, -110, 250, 116);
  if (!front && !k.id && k.speed > 75) {
    // Luminous wheel highlights and reflected exhaust light.
    for (let i of [-1, 1]) {
      const spin = (k.s * 0.42) % 16;
      for (let j = -1; j < 2; j++) {
        const yy = -36 + spin + 16 * j;
        line([i * 76, yy, i * 90, yy + 4, i * 105, yy], '#ddd9fc42', 2.4);
      }
    }
  }
  if (k.boost && !front) {
    for (let i of [-1, 1]) {
      at(i * 51, -34, i, -0.19 * i, 1);
      const h = 113 + 19 * Math.sin(t * 44 + i * 4);
      oval(0, 12, 68, 70, glow(0, 12, 68, '#ff6c24cc'));
      path(
        [-14, -4, 14, -4, 22, 55, 11, 40, 2, h, -12, 44, -20, 61],
        grad(0, h, '#fff', '#ffcf22', '#ff376a00'),
      );
      path([-9, 2, 9, 2, 2, h * 0.67], '#ffffac');
      oval(0, 3, 11, 13, 'white');
      star(0, 5, 23, '#fff6af');
      end();
    }
  }
  end();
}

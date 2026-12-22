import { TRACK, road, clamp } from './track.js';
import { ordinal, ITEM_LABEL } from './world.js';
import { kart } from './kart.js';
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

function clock(time) {
  const n = Math.floor(time * 100);
  return [Math.floor(n / 6000), Math.floor(n / 100) % 60, n % 100]
    .map((v) => String(v).padStart(2, '0'))
    .join(' ')
    .replace(' ', ':')
    .replace(' ', '.');
}
function plate(x, y, w, h, f = '#251938ed', b = cream) {
  at(x, y);
  const pts = [12, 0, w, 0, w - 12, h, 0, h];
  path(pts, f, ink, 8);
  path(pts, f, b, 3);
  end();
}
function raceText(t, x, y, size, color = gold, align = 'center') {
  const f = grad(-size * 0.47, size * 0.44, '#ffffff', color, color, color === gold ? '#ff8b28' : color);
  label(t, x, y + 5, size, '#621c52', align, 12, ink);
  label(t, x, y, size, f, align, 7, ink);
}
function position(k, t) {
  at(26, 21);
  plate(61, 14, 173, 45);
  label('LAP', 136, 38, 19, '#ffb9cf');
  label(k.lap + ' / 3', 189, 38, 21);
  plate(44, 63, 169, 32, pink);
  label(clock(t), 131, 80, 20, cream, 'center', 0, ink, false);
  const rank = sprite('rank' + k.place, 136, 124, () => {
    c.translate(18, 9);
    raceText(k.place, 31, 53, 92);
    raceText(ordinal(k.place).slice(1).toUpperCase(), 83, 36, 26);
  });
  c.drawImage(rank, -18, -9);
  end();
}
function minimap(st) {
  at(122, 613);
  const img = sprite(
    'map',
    220,
    204,
    () => {
      c.translate(110, 102);
      const pts = TRACK.samples.flatMap((p) => [p.x * 0.087, p.y * 0.087]);
      pts.push(pts[0], pts[1]);
      line(pts, '#1d103cd9', 19);
      line(pts, '#ffecdb', 12);
      line(pts, '#a780b0', 6);
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j < 2; j++) rect(-2 + i * 6, -70 + j * 6, 6, 6, (i + j) % 2 ? cream : ink);
    },
    1.5,
  );
  c.drawImage(img, -110, -102, 220, 204);
  for (let i = 7; i >= 0; i--) {
    const k = st.karts[i],
      p = road(k.s),
      x = p.x * 0.087,
      y = p.y * 0.087;
    if (i) oval(x, y, 6, 6, k.color, ink, 2);
    else {
      at(x, y, 1, p.heading);
      path([15, 0, -12, -11, -7, 0, -12, 11], gold, ink, 7);
      path([15, 0, -12, -11, -7, 0, -12, 11], gold, cream, 2);
      end();
    }
  }
  end();
}
function icon(kind) {
  if (kind === 'pepper') {
    shape(
      'M7 -17 Q32 -17 23 5 Q15 27 -26 22 Q-4 9 -6 -6 Q-5 -18 7 -17Z',
      grad(-17, 22, '#ffad38', '#ff3760', '#cb1652'),
      ink,
      3,
    );
    star(10, -16, 13, '#9bfa5c', 5, 0.54, ink, 2);
    line([10, -17, 13, -26, 20, -28], '#81de58', 5);
    star(-8, 9, 10, gold, 5, 0.5);
    oval(13, 0, 5, 3, cream, null, 1, -0.8);
  } else if (kind === 'bubble') {
    oval(-3, 1, 23, 23, grad(-23, 24, '#fff', '#43e7ff', '#548cff', '#ffa5e6'), cream, 2);
    oval(-11, -9, 8, 4, cream, null, 0, -0.6);
    star(16, -14, 10, cream);
    star(0, 9, 5, cream);
    oval(19, 15, 8, 8, '#5ff1ff', cream, 2);
  } else if (kind === 'slick') {
    shape(
      'M0 -27 Q8 -13 18 -1 A21 21 0 1 1 -18 -1Z',
      grad(-25, 25, '#fe70c2', '#682385', '#211539'),
      cream,
      3,
    );
    oval(-10, 1, 4, 7, '#ffc4fe', null, 0, 0.4);
    line([-8, 10, -3, 13], '#ddf853', 4);
    line([9, 10, 4, 13], '#ddf853', 4);
  } else label('?', -2, 3, 49, '#af9bbf');
}
function inventory(k, w, t) {
  at(w - 81, 72);
  if (k.item) {
    plate(-207, -22, 204, 46);
    label(ITEM_LABEL[k.item], -128, 3, 17);
    oval(0, 0, 78, 78, glow(0, 0, 78, '#ffd13c99'));
  }
  oval(0, 0, 52, 52, ink, ink, 6);
  oval(0, 0, 50, 50, grad(-50, 50, cream, k.item ? gold : pink, pink), cream, 2);
  oval(0, 0, 42, 42, grad(-42, 42, '#251636', '#55336b'), ink, 3);
  at(0, -2, k.item ? 1.13 : 1, k.item ? Math.sin(t * 5) * 0.11 : 0);
  icon(k.item);
  end();
  if (k.item) {
    star(-37, -34, 11, cream);
    star(41, 17, 7, cream);
  }
  plate(-44, 36, 88, 24, k.item ? gold : ink);
  label(k.item ? 'SPACE' : 'ITEM', 0, 49, 14, k.item ? ink : cream);
  end();
}
function meter(k, w) {
  at(w - 122, 628);
  const angle = (i) => -3.52 + i * 0.151;
  const n = Math.round(Math.abs(k.speed) * 0.054);
  const panel = sprite(
    'dial',
    246,
    190,
    () => {
      c.translate(123, 112);
      c.beginPath();
      c.arc(0, 0, 99, -3.52, 0.38);
      c.lineTo(72, 59);
      c.lineTo(-72, 59);
      c.closePath();
      c.fillStyle = '#201634e6';
      c.fill();
      c.strokeStyle = cream;
      c.lineWidth = 3;
      c.stroke();
      for (let i = 0; i < 26; i++) {
        at(0, 0, 1, angle(i) + 0.03);
        path([75, 0, 92, 0, 91, 10, 74, 8], '#68507c');
        end();
      }
    },
    1.5,
  );
  c.drawImage(panel, -123, -112, 246, 190);
  for (let i = 0; i < Math.min(n, 26); i++) {
    at(0, 0, 1, angle(i) + 0.03);
    path([75, 0, 92, 0, 91, 10, 74, 8], i > 19 ? pink : i > 14 ? gold : '#5bf5fa');
    end();
  }
  raceText(Math.round(Math.abs(k.speed) * 0.43), -2, -10, 62, k.boost ? gold : cream);
  label('KM/H', 0, 36, 18, '#ffadce');
  end();
}
function countdown(st, w) {
  at(w / 2, 80);
  const n = Math.ceil(st.countdown);
  plate(-139, -34, 278, 68);
  for (const d of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const x = (66 + i * 44) * d,
        on = n <= i + 2;
      oval(x, 0, 19, 19, on ? '#fb2242' : '#591e42', '#0f0b22', 4);
      if (on) {
        oval(x, 0, 33, 33, glow(x, 0, 33, '#ff643cdd'));
        oval(x, -2, 13, 13, '#ff5635');
        oval(x - 3, -8, 7, 4, '#fff6b8');
      }
    }
  at(0, 0, 1 + 0.12 * (st.countdown % 1) ** 5);
  raceText(n, 0, 5, 110);
  end();
  end();
}
function banner(text, w, y, color = gold) {
  at(w / 2, y);
  for (const d of [-1, 1]) {
    at(0, 0, d, 0, 1);
    for (let i = 0; i < 3; i++)
      path(
        [125 + i * 26, -14, 158 + i * 24, -14, 149 + i * 24, 16, 115 + i * 26, 16],
        i % 2 ? pink : cream,
        ink,
        3,
      );
    end();
  }
  plate(-154, -34, 308, 68, '#ed3167', gold);
  raceText(text, -1, 2, text.length > 7 ? 43 : 53, color);
  end();
}
export function hud(st, w, t) {
  const k = st.karts[0];
  position(k, st.time);
  inventory(k, w, t);
  minimap(st);
  meter(k, w);
  if (st.phase === 'countdown') countdown(st, w);
  else if (st.bannerTimer > 0) {
    at(w / 2, 91, Math.min(w / 1040, 1));
    banner(st.banner, 0, 0);
    end();
  }
  if (k.drift || k.boost || k.spin) {
    at(w / 2, 653);
    plate(-105, -17, 210, 34, k.spin ? pink : '#251737');
    label(
      k.spin ? 'SPIN OUT' : k.boost ? 'BOOST!' : k.charge > 0.42 ? 'RELEASE SHIFT' : 'DRIFT',
      0,
      2,
      20,
      k.boost ? gold : cream,
    );
    rect(-92, 23, 184, 9, ink, 4);
    rect(
      -90,
      25,
      180 * clamp(k.boost ? k.boost / 1.55 : k.charge / 1.5, 0, 1),
      5,
      k.boost ? gold : '#49faff',
      3,
    );
    end();
  }
}
function confetti(w, t) {
  const r = rng(33);
  for (let i = 0; i < 180; i++) {
    const x = r() * w + Math.cos(t * 2 + i) * 58,
      y = (r() * 720 + t * (70 + 50 * r())) % 720;
    const f = [cream, pink, gold, '#72fff1', '#cb7cff'][i % 5];
    if (i % 6 === 0) star(x, y, 4 + 8 * r(), f);
    else {
      at(x, y, 1, t * 3 + i);
      rect(-4, -7, 4 + 4 * Math.sin(t + i), 13, f);
      end();
    }
  }
}
function podium(k, x, y, t, s) {
  at(x, y, s);
  oval(0, -195, 322, 322, glow(0, -195, 322, '#ffb246cc'));
  for (let j = 0; j < 20; j++) {
    at(0, -204, 1, j * 0.314 + t * 0.085);
    path([0, 0, -46, -460, 24, -460], grad(0, -460, '#ffec8788', '#ffed7900'));
    end();
  }
  oval(0, 18, 269, 64, '#702159', ink, 6);
  oval(0, 0, 269, 64, grad(-52, 64, '#fff8c4', '#ff9346'), gold, 6);
  oval(0, -3, 249, 51, pink, ink, 3);
  oval(0, -4, 217, 35, '#792250');
  kart(k, 0, 0, 1.66, t, true);
  if (k.place === 1) {
    at(0, -368 + Math.sin(t * 3) * 4, 1, -0.09);
    path(
      [-30, 22, -42, -19, -17, -3, 0, -34, 17, -3, 42, -19, 30, 22],
      grad(-24, 22, '#fffec7', gold, '#ff9348'),
      ink,
      5,
    );
    for (let i of [-1, 0, 1]) oval(i * 42, i ? -19 : -34, 6, 6, gold, ink, 3);
    rect(-33, 13, 66, 12, gold, 5, ink, 4);
    flower(0, 0, 11, pink, cream);
    star(28, -14, 11, cream);
    end();
  }
  for (let j = 0; j < 12; j++)
    star(Math.cos(j * 2.7) * 222, -211 + Math.sin(j * 2.7) * 180, 12 + Math.sin(t * 4 + j) * 6, cream);
  end();
}
export function results(st, w, t) {
  const k = st.karts[0],
    x = w * 0.265;
  rect(0, 0, w, 720, '#23103ec4');
  confetti(w, t);
  podium(k, x, 579, t, Math.min(w / 1230, 1));
  at(x, 95, Math.min(1, w / 1210));
  raceText(k.place === 1 ? 'VICTORY!' : 'FINISH!', 0, 0, 99);
  end();
  at(x, 607);
  plate(-167, -33, 334, 66, pink, gold);
  raceText(ordinal(k.place).toUpperCase(), -92, 1, 45);
  label(clock(k.finish), 51, 2, 30, cream, 'center', 4, ink);
  end();
  const panelW = Math.min(560, w * 0.46);
  at(w * 0.745, 51, panelW / 560, 0, 1);
  rect(-280, 0, 560, 606, '#201433f7', 29, ink, 10);
  rect(-280, 0, 560, 606, '#201433f7', 29, '#ffe9b6', 3);
  plate(-248, 24, 496, 65, pink);
  raceText('RACE RESULTS', 0, 59, 48, cream);
  label('MOONPETAL CIRCUIT    /    3 LAPS', 0, 116, 17, '#fac1dd');
  st.order.forEach((v, i) => {
    const y = 164 + i * 55;
    const f = v.id ? cream : ink;
    rect(
      -252,
      y - 24,
      504,
      48,
      v.id ? (i % 2 ? '#48305e' : '#39254e') : grad(y - 24, y + 24, '#fff3ad', gold),
      10,
    );
    label(ordinal(i + 1).toUpperCase(), -209, y + 2, 21, v.id ? (i < 3 ? gold : '#c6a9da') : ink);
    oval(-143, y, 16, 16, v.color, ink, 2);
    flower(-143, y, 10, cream, gold);
    label(v.name, -108, y + 1, 26, f, 'left');
    label(v.finish ? clock(v.finish) : 'Racing', 225, y + 1, 24, f, 'right', 0, ink, false);
  });
  end();
  label('R   /   RACE AGAIN', w * 0.745, 688, 22, cream, 'center', 6, ink);
}
export function title(w, t) {
  rect(0, 0, w, 720, '#22103788');
  at(w / 2, 145, Math.min(w / 1270, 1));
  raceText('MOONPETAL', 0, -43, 116, cream);
  raceText('KARTS', 0, 60, 130);
  for (let d of [-1, 1]) flower(d * 307, 65, 41, pink, cream);
  end();
  banner('START', w, 575 + 4 * Math.sin(t * 3));
  label('ENTER   /   CLICK TO RACE', w / 2, 644, 20, cream, 'center', 6);
  label(
    'WASD  DRIVE     SHIFT  DRIFT     SPACE  ITEM     P  PAUSE     M  SOUND',
    w / 2,
    688,
    17,
    cream,
    'center',
    5,
  );
}

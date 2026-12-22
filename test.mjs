import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { LENGTH, LAPS } from './src/track.js';
import { createRace, step } from './src/world.js';
import { shotScene } from './src/shots.js';

const dt = 1 / 120;
const input = { steer: 0, throttle: 1, drift: false, useItem: false };
const run = (state, frames, controls = input) => {
  for (let i = 0; i < frames; i++) step(state, controls, dt);
};
const heat = createRace();
const player = heat.karts[0];
run(heat, 240);
assert.equal(heat.phase, 'countdown');
assert.equal(player.s, -245);
run(heat, 126);
assert.equal(heat.phase, 'racing');
assert.ok(player.s > -245);
run(heat, 108);
run(heat, 58, { ...input, steer: 1, drift: true });
assert.ok(player.charge > 0.42);
run(heat, 1);
assert.ok(player.boost > 0);
assert.equal(player.drift, 0);

for (const item of ['pepper', 'slick', 'bubble']) {
  const st = createRace();
  st.phase = 'racing';
  const k = st.karts[0];
  k.item = item;
  run(st, 1, { ...input, useItem: true });
  assert.equal(k.item, null);
  if (item === 'pepper') assert.ok(k.boost > 1);
  if (item === 'bubble') assert.equal(st.bubbles.length, 1);
  if (item === 'slick') assert.equal(st.slicks.length, 1);
  assert.ok(st.sounds.includes(item));
}
const results = shotScene('finish');
assert.equal(results.phase, 'finished');
for (const [i, k] of results.order.entries()) {
  assert.ok(k.finish > 0 && k.s >= LENGTH * LAPS);
  assert.equal(k.place, i + 1);
  assert.equal(k.lap, LAPS);
  if (i) assert.ok(k.finish >= results.order[i - 1].finish);
}
assert.deepEqual(results, shotScene('finish'));
assert.equal(shotScene('grid').phase, 'countdown');
const race = shotScene('race').karts[0];
assert.ok(race.item && race.boost > 0);
const lap = shotScene('lap');
assert.ok(lap.karts[0].lap === 2 && lap.bannerTimer > 0);
assert.equal(lap.banner, 'LAP 2');
assert.deepEqual(readdirSync('game'), ['index.html']);
const html = readFileSync('game/index.html', 'utf8');
assert.doesNotMatch(
  html,
  /https?:|@font-face|\b(?:fetch|WebSocket|XMLHttpRequest|sendBeacon)\b|\b(?:src|href)\s*=|\bimport\s/,
);
for (const [file, original] of [
  ['main.ts', '69a7521e4d78754c63c1e233162957ec4117842b847ec32dcdb48c78815b598a'],
  ['vendor/makefun-game.ts', 'dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129'],
])
  assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'), original);
const shots = JSON.parse(readFileSync('shots.json', 'utf8'));
assert.equal(shots.length, 4);
assert.deepEqual(
  readdirSync('screenshots').sort(),
  shots.map((s) => s.name),
);
for (const { name } of shots) {
  const jpg = readFileSync('screenshots/' + name);
  assert.equal(jpg.readUInt16BE(0), 0xffd8);
  assert.ok(jpg.length < 256000);
}
console.log(
  'Passed handling, items, deterministic replays, standings, offline bundle, original hand-in files and screenshot checks.',
);

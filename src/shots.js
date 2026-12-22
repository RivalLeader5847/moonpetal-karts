// Fixed timestep, same input and physics as a human race. Only the driver
// and the decision of when to stop the clock are automated.
import { createRace, step, seedRng, aiInput } from './world.js';
export function shotScene(name, seed = 8) {
  seedRng(seed * 7919 + 13);
  const st = createRace(),
    k = st.karts[0];
  let lapStart = 0;
  for (let i = 0; i < 18000; i++) {
    const input = aiInput(st, k);
    step(st, input, 1 / 120);
    st.sounds.length = 0;
    if (name === 'grid' && i + 1 === 78) break;
    if (name === 'race' && i + 1 >= 1656 && k.item && !k.spin) break;
    if (!lapStart && k.lap === 2) lapStart = i;
    if (name === 'lap' && lapStart && i === lapStart + 110) break;
    if (st.phase === 'finished' && st.finishAge > 1.8 && st.order.every((o) => o.finish)) break;
  }
  return st;
}

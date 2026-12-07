// npx tsx scripts/rival30.ts [skill]: a BotDriver of that skill in a maxed Apex races level 30 against APEX ZERO, 40 seeds.
import { LocalRaceSession, SIM_DT, LEVELS, levelRaceConfig, BotDriver, createInput } from '../shared/src/index.js';
const def = LEVELS[29]!;
const skill = Number(process.argv[2] ?? 1);
let wins = 0, n = 0, gapSum = 0;
for (let seed = 1; seed <= 40; seed++) {
  const cfg = levelRaceConfig(def, { name: 'You', carId: 'apex', color: 0x2d8cf0 }, seed);
  const s = new LocalRaceSession(cfg);
  const hi = s.racers.findIndex((r) => r.config.kind === 'human');
  const ri = s.racers.findIndex((r) => r.config.boss);
  const drv = new BotDriver(skill, seed * 13);
  const inp = createInput();
  let t = 0;
  while (!s.over && t++ < 60 * 600) {
    const r = s.racers[hi]!;
    drv.update(r.car, s.track, r.stats, SIM_DT, inp);
    s.setInput(hi, inp);
    s.tick(SIM_DT);
    s.drainEvents();
  }
  const me = s.racers[hi]!, rv = s.racers[ri]!;
  n++; if (me.finishTime < rv.finishTime) wins++; gapSum += me.finishTime - rv.finishTime;
}
console.log(`level 30 (${def.trackId}, ${def.laps} laps): player skill ${skill} beats ${'APEX ZERO'} ${wins}/${n}, mean gap ${(gapSum / n).toFixed(2)} s (negative = player ahead)`);

import { LocalRaceSession, SIM_DT, CarEvent, type CarId } from '../shared/src/index.js';
for (const trackId of ['skyline', 'neon', 'sunset', 'downtown', 'frostpeak']) for (const reversed of [false, true]) for (const skill of [0.2, 0.6, 1]) {
  const s = new LocalRaceSession({ mode: 'quick', trackId, reversed, laps: 1, timeOfDay: 'day', hazardDensity: 0.6, seed: 7, rubberBand: 0, coins: false,
    racers: ['rookie', 'drifter', 'apex'].map((c, i) => ({ id: 'b' + i, name: c, carId: c as CarId, color: 1, kind: 'bot' as const, skill })) });
  const walls = [0, 0, 0], resets = [0, 0, 0], haz = [0, 0, 0];
  let g = 0;
  while (!s.over && g++ < 60 * 300) { s.tick(SIM_DT); s.racers.forEach((r, i) => { if (r.car.events & CarEvent.WALL) walls[i]++; if (r.car.events & CarEvent.HAZARD) haz[i]++; }); for (const e of s.drainEvents()) if (e.type === 'reset') resets[e.racer]++; }
  console.log(trackId, reversed ? 'R' : 'F', 'skill', skill, s.racers.map((r, i) => `${r.config.name}:${r.finishTime.toFixed(1)}${r.estimated ? '*' : ''} w${walls[i]} h${haz[i]} r${resets[i]}`).join('  '));
}

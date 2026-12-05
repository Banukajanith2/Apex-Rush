// Campaign economy check: how many coins does a player earn per level and over the campaign,
// and at which level can they afford each car? Run: npx tsx scripts/economy.ts
import { TRACKS } from '../shared/src/tracks/index.js';
import { buildTrack } from '../shared/src/track/track.js';
import { LEVELS } from '../shared/src/campaign.js';
import { CARS } from '../shared/src/cars.js';
import { PLACEMENT_BONUS, STAR_BONUS } from '../shared/src/economy.js';

const coinsPerLap: Record<string, number> = {};
for (const def of TRACKS) coinsPerLap[def.id] = buildTrack(def, { hazardDensity: 0 }).coins.length;
console.log('coins per lap', coinsPerLap);

// Profiles: share of track coins picked up, finishing place, stars earned on the first pass.
const profiles = [
  { name: 'casual', pick: 0.45, place: 2, stars: [true, false, true] },
  { name: 'normal', pick: 0.65, place: 2, stars: [true, false, true] },
  { name: 'good', pick: 0.8, place: 1, stars: [true, true, true] },
];
const prices = CARS.filter((c) => c.price > 0).map((c) => ({ id: c.id, price: c.price }));
const cumPrice = prices.reduce<number[]>((a, c) => [...a, (a.at(-1) ?? 0) + c.price], []);

for (const p of profiles) {
  let total = 0;
  const unlockAt: string[] = [];
  let next = 0;
  const rows: string[] = [];
  for (const lv of LEVELS) {
    const onTrack = coinsPerLap[lv.trackId]! * lv.laps;
    const picked = Math.round(onTrack * p.pick);
    let stars = 0;
    p.stars.forEach((s, i) => { if (s) stars += STAR_BONUS[i]!; });
    const gain = picked + PLACEMENT_BONUS[p.place - 1]! + stars;
    total += gain;
    while (next < prices.length && total >= cumPrice[next]!) { unlockAt.push(`${prices[next]!.id}@L${lv.level}`); next++; }
    rows.push(`L${lv.level}:${gain}`);
  }
  console.log(`\n[${p.name}] total ${total} vs roster ${cumPrice.at(-1)} (buying in price order)`);
  console.log(' ', rows.join(' '));
  console.log('  unlocks:', unlockAt.join(', ') || 'none');
}

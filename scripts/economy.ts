// Campaign economy check: how many coins does a player earn per level and over the campaign,
// and at which level can they afford each car? Run: npx tsx scripts/economy.ts
import { TRACKS } from '../shared/src/tracks/index.js';
import { buildTrack } from '../shared/src/track/track.js';
import { LEVELS } from '../shared/src/campaign.js';
import { CARS, STAT_KEYS, totalUpgradeCost, upgradeCost, upgradeSteps } from '../shared/src/cars.js';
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
for (const c of CARS) {
  const steps = STAT_KEYS.map((k) => `${k} ${c.rating[k] - upgradeSteps(c.id, k)}->${c.rating[k]}`).join(', ');
  console.log(`${c.name.padEnd(9)} price ${String(c.price).padStart(5)}  upgrades ${String(totalUpgradeCost(c.id)).padStart(5)} (first engine star ${upgradeCost(c.id, 'engine', 0)})  ${steps}`);
}
const allUpg = CARS.reduce((t, c) => t + totalUpgradeCost(c.id), 0);
console.log('roster', CARS.reduce((t, c) => t + c.price, 0), '+ all upgrades', allUpg);
// A replayed race (quick race, 3 laps, normal player: 65% of coins, 2nd place) pays roughly:
const replay = Math.round(coinsPerLap.skyline! * 3 * 0.65) + PLACEMENT_BONUS[1];
console.log('quick race (3 laps Skyline, 2nd, 65% coins) ~', replay);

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

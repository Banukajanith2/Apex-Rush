/**
 * Audits every item placed on the tracks for overlaps: coins, nitro bottles, mystery boxes, barrels, roadblock
 * rows, side kickers, full kickers, boost pads, gaps and loops, on every track, both ways round, a few seeds.
 * Run after changing any placement: npx tsx scripts/track-items.ts [--list]
 * The same rules run as a unit test (shared/src/trackItems.test.ts) through `itemClashes`.
 */
import { buildTrack } from '../shared/src/track/track.js';
import { itemClashes } from '../shared/src/track/items.js';
import { TRACKS } from '../shared/src/tracks/index.js';

const list = process.argv.includes('--list');
let total = 0;
for (const def of TRACKS) {
  for (const reversed of [false, true]) {
    for (const seed of [1, 7, 42]) {
      const t = buildTrack(def, { reversed, hazardDensity: 1, seed });
      const clashes = itemClashes(t);
      total += clashes.length;
      const counts = `coins ${t.coins.length}, bottles ${t.bottles.length}, boxes ${t.boxes.length}, barrels ${t.hazards.length}, roadblocks ${t.roadblocks.length}, kickers ${t.jumps.length}, pads ${t.boosts.length}`;
      console.log(`${def.id.padEnd(8)} ${reversed ? 'R' : 'F'} seed ${String(seed).padEnd(2)}  ${counts}  -> ${clashes.length} clashes`);
      if (list) for (const c of clashes) console.log('    ' + c);
    }
  }
}
console.log(total ? `${total} clashes` : 'no clashes');

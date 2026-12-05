import { TRACKS } from '../shared/src/tracks/index.js';
import { buildTrack } from '../shared/src/track/track.js';
import { runLayout } from '../shared/src/track/builder.js';
for (const def of TRACKS) {
  try {
    const b = runLayout(def.layout);
    const t = buildTrack(def, { hazardDensity: 1 });
    const r = buildTrack(def, { reversed: true, hazardDensity: 1 });
    let minY = 1e9, maxY = -1e9;
    for (let i = 0; i < t.count; i++) { const y = t.data[i * 15 + 1]!; minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    console.log(def.id, 'len', t.length.toFixed(0), 'rev', r.length.toFixed(0), 'pts', b.points.length, 'y', minY.toFixed(1), maxY.toFixed(1),
      'jumps', t.jumps.length, 'gaps', t.gaps.length, 'loops', t.loops.length, 'boosts', t.boosts.length, 'coins', t.coins.length, 'haz', t.hazards.length, 'cps', t.checkpoints.map(c=>c.toFixed(0)).join(','));
  } catch (e) { console.log(def.id, 'ERROR', (e as Error).message); }
}

import { NEON } from '../shared/src/tracks/index.js';
import { buildTrack, createSample, sampleTrack, TrackFlag } from '../shared/src/track/track.js';
const t = buildTrack(NEON); const S = createSample();
console.log('loop', t.loops);
for (let s = 0; s < t.length; s += 1) { sampleTrack(t, s, S); if (!(S.flags & TrackFlag.LOOP) && S.uy < 0.9) console.log(s, S.uy.toFixed(3), 'ty', S.ty.toFixed(3), 'ry', S.ry.toFixed(3)); }

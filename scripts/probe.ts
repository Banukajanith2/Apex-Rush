import { TRACKS } from '../shared/src/tracks/index.js';
import { TrackBuilder } from '../shared/src/track/builder.js';
for (const def of TRACKS) {
  const b = new TrackBuilder();
  def.layout(b);
  const [y1, y2] = b.flexYaws.map((y) => y);
  const h1x = Math.cos(y1!), h1z = Math.sin(y1!), h2x = Math.cos(y2!), h2z = Math.sin(y2!);
  const det = h1x * h2z - h1z * h2x;
  const a = (-b.x * h2z + b.z * h2x) / det, bb = (-h1x * b.z + h1z * b.x) / det;
  console.log(def.id, 'end', b.x.toFixed(0), b.z.toFixed(0), 'base len', b.dist.toFixed(0), 'flex yaw', (y1! * 180 / Math.PI).toFixed(0), (y2! * 180 / Math.PI).toFixed(0), 'a,b', a.toFixed(0), bb.toFixed(0));
}

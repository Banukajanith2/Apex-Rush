/**
 * Body graphics (vinyls) laid over the paint. Index 0 is the car's own factory livery (always owned); the rest
 * replace it and are unlocked per car with coins (expensive on purpose: they are long-term goals).
 * The client draws them (render/vinyls.ts); this list is shared so saves, configs and the lobby can check them.
 * Keep the order: saves and the lobby store indices.
 */
export const VINYLS = [
  { id: 'factory', name: 'Factory livery', price: 0 },
  { id: 'stripes', name: 'Le Mans stripes', price: 1500 },
  { id: 'tribal', name: 'Tribal', price: 2800 },
  { id: 'flames', name: 'Inferno', price: 3200 },
  { id: 'shards', name: 'Shards', price: 2500 },
  { id: 'comet', name: 'Comet', price: 2000 },
  { id: 'circuit', name: 'Circuit', price: 2400 },
  { id: 'camo', name: 'Pixel camo', price: 3000 },
  { id: 'wings', name: 'Phoenix', price: 4000 },
  { id: 'checker', name: 'Checkered', price: 1800 },
  { id: 'lightning', name: 'Lightning', price: 2600 },
  { id: 'waves', name: 'Great wave', price: 3400 },
  { id: 'splatter', name: 'Splatter', price: 2200 },
  { id: 'hex', name: 'Hex grid', price: 2400 },
  { id: 'retro', name: 'Retro wave', price: 3500 },
  { id: 'endurance', name: 'Endurance', price: 3000 },
] as const;

/** A valid vinyl index (anything else is the factory livery). */
export function cleanVinyl(v: unknown): number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < VINYLS.length ? v : 0;
}

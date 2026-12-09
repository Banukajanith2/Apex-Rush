/**
 * Downtown districts (step 8 of the Downtown overhaul): the lap passes through places with their own buildings,
 * pavements, shop density and street lights, instead of one shuffled mix. Picked by track distance (the reversed
 * track uses the same distances for the same places). Neighbouring districts blend over BLEND metres at each border.
 *
 * Forward lap: the start/finish straight among glass towers, the shopping street through the first bends, the
 * warehouses along the long kicker straight, the stone civic block over the tunnel, the old town through the winding
 * middle (heritage lanterns, cafes), and modern flats on the run back to the start.
 */
import { FACADES } from './cityFacades';

export type PaveKind = 'pave' | 'pave2' | 'pave3';

export interface District {
  name: string;
  /** Start of the district (forward track distance); it runs to the next one's start. */
  s0: number;
  /** Facade designs (FACADES names) this district builds with. */
  designs: string[];
  /** Share of street buildings with a shop ground floor. */
  shops: number;
  pave: PaveKind;
  /** Heritage lanterns instead of modern street lights (user: only in the old town). */
  heritage: boolean;
}

export const DISTRICTS: District[] = ([
  {
    name: 'financial',
    s0: 3250,
    designs: ['tower, gold mullions', 'tower, dark grid', 'black glass curtain wall', 'grey tower', 'slab block', 'stone office, ribbon windows', 'brick and glass office'],
    shops: 0.3,
    pave: 'pave',
    heritage: false,
  },
  {
    name: 'shopping',
    s0: 520,
    designs: ['tiled modern flats', 'concrete panel block', 'beige flats with balconies', 'clad offices', 'brick office, punched windows', 'brick and glass office', 'white stucco flats'],
    shops: 0.8,
    pave: 'pave2',
    heritage: false,
  },
  {
    name: 'warehouses',
    s0: 1080,
    designs: ['brick warehouse, arched windows', 'brick factory', 'whitewashed workshop', 'concrete panel block', 'clad offices'],
    shops: 0.1,
    pave: 'pave',
    heritage: false,
  },
  {
    name: 'civic',
    s0: 1640,
    designs: ['stone bank', 'sandstone terrace', 'stone office, ribbon windows', 'brick office, punched windows', 'ochre plaster house'],
    shops: 0.45,
    pave: 'pave2',
    heritage: false,
  },
  {
    name: 'old town',
    s0: 2180,
    designs: ['red brick flats', 'yellow brick tenement', 'ochre plaster house', 'white stucco flats', 'sandstone terrace', 'beige flats with balconies'],
    shops: 0.65,
    pave: 'pave3',
    heritage: true,
  },
  {
    name: 'residential',
    s0: 2950,
    designs: ['tiled modern flats', 'concrete panel block', 'beige flats with balconies', 'clad offices', 'white stucco flats'],
    shops: 0.4,
    pave: 'pave',
    heritage: false,
  },
] satisfies District[]).sort((a, b) => a.s0 - b.s0);

/** Border blend width (m): within half of it either side, buildings come from both districts. */
export const BLEND = 60;

const DESIGNS = DISTRICTS.map((d) =>
  d.designs.map((n) => {
    const i = FACADES.findIndex((f) => f.name === n);
    if (i < 0) throw new Error(`district ${d.name}: no facade "${n}"`);
    return i;
  }),
);

/** The district at forward distance s on a lap of length L (Downtown is 3650 m; other lengths scale). */
export function districtAt(s: number, L: number): number {
  const u = ((((s / L) * 3650) % 3650) + 3650) % 3650;
  let k = DISTRICTS.length - 1;
  for (let i = 0; i < DISTRICTS.length; i++) if (DISTRICTS[i]!.s0 <= u) k = i;
  return k;
}

/**
 * District for a building at s, with the border blend: near a border the neighbour wins with a probability that
 * rises linearly across the band (`r` in 0..1 is the caller's random number).
 */
export function districtBlend(s: number, L: number, r: number): number {
  const k = districtAt(s, L);
  const u = ((((s / L) * 3650) % 3650) + 3650) % 3650;
  const n = DISTRICTS.length;
  const start = DISTRICTS[k]!.s0;
  const end = DISTRICTS[(k + 1) % n]!.s0;
  const into = (u - start + 3650) % 3650;
  const left = (end - u + 3650) % 3650;
  if (into < BLEND / 2 && r < 0.5 - into / BLEND) return (k + n - 1) % n;
  if (left < BLEND / 2 && r < 0.5 - left / BLEND) return (k + 1) % n;
  return k;
}

export const districtDesigns = (k: number): readonly number[] => DESIGNS[k]!;

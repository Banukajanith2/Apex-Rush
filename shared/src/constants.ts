/** Simulation constants shared by every client (and the Phase 2 host). */
export const SIM_HZ = 60;
export const SIM_DT = 1 / SIM_HZ;

/** Arcade gravity, m/s^2. Higher than real for snappy jumps. */
export const GRAVITY = 24;

export const CAR_HALF_WIDTH = 1.05;
export const CAR_LENGTH = 4.4;


export const BRAKE_DECEL = 32;
export const REVERSE_MAX = 9;
export const COAST_DRAG = 2.2;

export const NITRO_SPEED = 13;
export const NITRO_ACCEL = 14;
export const BOOST_SPEED = 11;
export const BOOST_ACCEL = 20;
export const BOOST_PAD_TIME = 1.6;

export const DRIFT_MIN_SPEED = 18;
export const DRIFT_NITRO_PER_S = 15;
export const AIR_NITRO_PER_S = 12;
export const BOOST_PAD_NITRO = 8;
export const COIN_NITRO = 3;
export const TRICK_NITRO = 25;
export const TRICK_DURATION = 0.72;

export const LOOP_MIN_SPEED_FACTOR = 1.25;
/** Wall-ride tube (track/tube.ts): up on a wall a car is held to it, but not below this speed (m/s). */
export const TUBE_MIN_SPEED = 22;
/** Gravity's pull down a tube wall, turning the heading towards the floor (m/s^2 across the car's path). */
export const TUBE_PULL = 24;
/** Nitro for riding a tube wall over the crown. */
export const TUBE_ROLL_NITRO = 35;
export const RESPAWN_BLINK = 1.4;
export const FALL_RESPAWN_TIME = 1.3;

export const COUNTDOWN_TIME = 3.6;
export const LAUNCH_WINDOW = 0.45;

export const MAX_NITRO = 100;

// ---- Slipstream -------------------------------------------------------------------------------
// A car close behind another, roughly in its lane, gains top speed and some nitro. Pulling out of
// the slipstream after drafting fires a short slingshot. Same rule for every car, bots included.
/** Draft zone behind a car: from nose-to-tail contact out to this distance, metres. */
export const DRAFT_RANGE = 26;
/** Centre-line offset at which the draft fades to nothing, metres (a car is 2.1 m wide). */
export const DRAFT_LATERAL = 1.9;
/** Both cars must be at least this fast, m/s. */
export const DRAFT_MIN_SPEED = 20;
/**
 * Top speed gained at full draft, m/s, the same for every car (a percentage would favour the faster cars, which
 * gain more from every draft and slingshot). On top of towing: in a full draft a car is pulled up to the speed of
 * the car it follows, so a slower car can hang on to a faster one and slingshot past.
 */
export const DRAFT_SPEED = 3.2;
/** Towing is capped at this fraction over the car's own top speed. */
export const DRAFT_TOW_MAX = 0.15;
/**
 * A car with a higher top speed than the speed of the car it follows already catches it on its own: its draft
 * (and the slingshot that follows) shrinks to DRAFT_FASTER_MIN once it is DRAFT_FASTER_SPAN m/s faster. Without
 * this the slipstream mostly helps faster cars, which are the ones closing in on straights (bot duels: a skilled
 * Rookie against an equally quick Bruiser won 10/24 without slipstream and 5/24 with the full one on both).
 */
export const DRAFT_FASTER_SPAN = 3;
export const DRAFT_FASTER_MIN = 0.25;
/** Extra acceleration at full draft, m/s^2, so the gain shows within a straight. */
export const DRAFT_ACCEL = 6;
/** Seconds to build up to full draft. */
export const DRAFT_BUILD = 1.0;
/**
 * Nitro rewards are in seconds of nitro, not tank units, so they are worth the same to every car (a big tank
 * burns slower: the same units would last the Bruiser 40% longer than the Rookie). Rookie: 1 s = 24 units.
 * Seconds of nitro earned per second at full draft.
 */
export const DRAFT_NITRO_PER_S = 0.25;
/** Pulling out after at least half a draft: top speed bonus that fades over this many seconds. */
export const SLINGSHOT_TIME = 1.5;
/** Slingshot top speed bonus at its start, m/s (fades to 0). */
export const SLINGSHOT_SPEED = 4.5;

// ---- Nitro for attacking ---------------------------------------------------------------------
/** Passing a car: seconds of nitro (about +10 on the Rookie's gauge). */
export const OVERTAKE_NITRO = 0.42;
/** Passing a car with less than NEAR_MISS_GAP metres between the cars' sides (about +15). */
export const CLOSE_PASS_NITRO = 0.63;
export const NEAR_MISS_GAP = 0.9;
/** Bumping into the car ahead, closing speed over BUMP_NITRO_MIN_DV m/s (about +5). */
export const BUMP_NITRO = 0.21;
export const BUMP_NITRO_MIN_DV = 2;
/** The same pair of cars can earn a pass or bump bonus once per this many seconds (no farming swaps). */
export const PASS_COOLDOWN = 4;

/** Speedometer scale: m/s to the displayed km/h (arcade exaggeration). */
export const SPEEDO_SCALE = 4.4;

/** Hitting a wall steeper than this heading (sin of angle) above OVER_RAIL_SPEED sends the car over the rail. */
export const OVER_RAIL_ANGLE = 0.3;
export const OVER_RAIL_SPEED = 24;

// Side routes and catch-up items (nitro in seconds of boost; tank units depend on the car).
/** One nitro bottle (side kickers, inside of tight bends, gap-kicker edges). */
export const BOTTLE_NITRO = 0.6;
/** Mystery box (catch-up items): the race leader gets the minimum, a car CATCHUP_GAP metres or more behind the maximum. */
export const CATCHUP_MIN = 0.25;
export const CATCHUP_MAX = 2.2;
export const CATCHUP_GAP = 300;

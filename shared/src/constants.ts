/** Simulation constants shared by every client (and the Phase 2 host). */
export const SIM_HZ = 60;
export const SIM_DT = 1 / SIM_HZ;

/** Arcade gravity, m/s^2. Higher than real for snappy jumps. */
export const GRAVITY = 24;

export const CAR_HALF_WIDTH = 1.05;
export const CAR_LENGTH = 4.4;

/** Fraction of v^2 * curvature that pushes the car outward in bends. */
export const CENTRIFUGAL_K = 0.5;
/** Banked surface: how strongly gravity pulls the car toward the low side. */
export const BANK_GRAVITY_K = 0.6;
/** Lateral grip (damping of sideways velocity), 1/s. */
export const LATERAL_GRIP = 4.2;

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
export const RESPAWN_BLINK = 1.4;
export const FALL_RESPAWN_TIME = 1.3;

export const COUNTDOWN_TIME = 3.6;
export const LAUNCH_WINDOW = 0.45;

export const MAX_NITRO = 100;

/** Speedometer scale: m/s to the displayed km/h (arcade exaggeration). */
export const SPEEDO_SCALE = 4.4;

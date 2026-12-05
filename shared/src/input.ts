/** The single control surface shared by humans, bots, ghosts and (Phase 2) remote players. */
export interface Input {
  /** -1 (left) .. 1 (right). */
  steer: number;
  /** 0..1 */
  throttle: number;
  /** 0..1 */
  brake: number;
  drift: boolean;
  nitro: boolean;
  trick: boolean;
  /** Back to the last checkpoint. Part of the input stream so ghosts replay resets exactly. */
  reset: boolean;
}

export function createInput(): Input {
  return { steer: 0, throttle: 0, brake: 0, drift: false, nitro: false, trick: false, reset: false };
}

export function copyInput(o: Input, a: Input): Input {
  o.steer = a.steer;
  o.throttle = a.throttle;
  o.brake = a.brake;
  o.drift = a.drift;
  o.nitro = a.nitro;
  o.trick = a.trick;
  o.reset = a.reset;
  return o;
}

/** Snap an input to what a ghost frame can store, so recording and replay are bit-identical. */
export function quantizeInput(i: Input): Input {
  i.steer = Math.round(Math.max(-1, Math.min(1, i.steer)) * 127) / 127;
  i.throttle = i.throttle > 0.5 ? 1 : 0;
  i.brake = i.brake > 0.5 ? 1 : 0;
  return i;
}

const F_THROTTLE = 1, F_BRAKE = 2, F_DRIFT = 4, F_NITRO = 8, F_TRICK = 16, F_RESET = 32;

/** Two bytes per frame: int8 steer, flag bits. */
export function encodeFrame(i: Input, buf: Uint8Array, offset: number): void {
  buf[offset] = (Math.round(i.steer * 127) + 256) & 0xff;
  buf[offset + 1] =
    (i.throttle > 0.5 ? F_THROTTLE : 0) |
    (i.brake > 0.5 ? F_BRAKE : 0) |
    (i.drift ? F_DRIFT : 0) |
    (i.nitro ? F_NITRO : 0) |
    (i.trick ? F_TRICK : 0) |
    (i.reset ? F_RESET : 0);
}

export function decodeFrame(buf: Uint8Array, offset: number, o: Input): Input {
  const raw = buf[offset]!;
  o.steer = (raw > 127 ? raw - 256 : raw) / 127;
  const f = buf[offset + 1]!;
  o.throttle = f & F_THROTTLE ? 1 : 0;
  o.brake = f & F_BRAKE ? 1 : 0;
  o.drift = !!(f & F_DRIFT);
  o.nitro = !!(f & F_NITRO);
  o.trick = !!(f & F_TRICK);
  o.reset = !!(f & F_RESET);
  return o;
}

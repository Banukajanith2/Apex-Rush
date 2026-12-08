import { createInput, type Input } from '@apex/shared';

/** Tracks held keys and one-shot presses. */
export class Keyboard {
  private readonly down = new Set<string>();
  private readonly pressed = new Set<string>();

  constructor(target: Window = window) {
    target.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.down.add(e.code);
      this.pressed.add(e.code);
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code) && !isTyping(e)) e.preventDefault();
    });
    target.addEventListener('keyup', (e) => this.down.delete(e.code));
    target.addEventListener('blur', () => this.down.clear());
  }

  held(...codes: string[]): boolean {
    return codes.some((c) => this.down.has(c));
  }

  /** True once per physical press. */
  consume(code: string): boolean {
    const had = this.pressed.has(code);
    this.pressed.delete(code);
    return had;
  }

  clearPressed(): void {
    this.pressed.clear();
  }
}

function isTyping(e: KeyboardEvent): boolean {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');
}

/** Turns keys into the shared Input, with smoothed digital steering. */
export class HumanController {
  readonly input: Input = createInput();
  private steer = 0;
  autoAccelerate = false;

  constructor(private readonly kb: Keyboard) {}

  update(dt: number): Input {
    const kb = this.kb;
    const left = kb.held('KeyA', 'ArrowLeft');
    const right = kb.held('KeyD', 'ArrowRight');
    const target = (right ? 1 : 0) - (left ? 1 : 0);
    const rate = target === 0 ? 9 : Math.sign(target) !== Math.sign(this.steer) && this.steer !== 0 ? 14 : 6;
    const delta = target - this.steer;
    this.steer += Math.sign(delta) * Math.min(Math.abs(delta), rate * dt);
    const i = this.input;
    i.steer = this.steer;
    const brake = kb.held('KeyS', 'ArrowDown');
    i.throttle = kb.held('KeyW', 'ArrowUp') || (this.autoAccelerate && !brake) ? 1 : 0;
    i.brake = brake ? 1 : 0;
    i.drift = kb.held('Space');
    i.nitro = kb.held('ShiftLeft', 'ShiftRight');
    i.trick = kb.held('KeyT');
    // No reset key (user): an R pressed by accident online jumped you back to a checkpoint, sometimes behind the
    // others. Falls already respawn on their own. The input bit stays (ghost replays keep their format).
    i.reset = false;
    return i;
  }

  reset(): void {
    this.steer = 0;
  }
}

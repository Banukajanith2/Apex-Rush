import type { Quality } from './renderer';

const ORDER: Quality[] = ['low', 'medium', 'high'];
/** Ignore frames right after a (re)build: shader compiles and uploads are not representative. */
const WARMUP_S = 1.5;
const SAMPLES = 150;
/** Median frame time above this (under ~52 fps) means the preset is too heavy for this GPU. */
const SLOW_MS = 19;

/**
 * Picks the graphics preset on first launch: times the menu's 3D scene and steps down from High
 * until the median frame fits a 60 Hz budget. A weak integrated GPU ran High at ~26 fps
 * (4x MSAA on a half-float buffer is most of it) and Low at 60. Runs only while the player
 * has not chosen a preset themselves.
 */
export class AutoQuality {
  private warm = 0;
  private dts: number[] = [];
  private done = false;

  constructor(private readonly onStepDown: (q: Quality) => void) {}

  /** Measure again from scratch (after a rebuild, or when the player picks Auto). */
  restart(): void {
    this.warm = 0;
    this.dts.length = 0;
    this.done = false;
  }

  /** Feed one frame's real duration (ms) while the menu scene is on screen. */
  sample(dtMs: number, current: Quality): void {
    if (this.done || document.visibilityState !== 'visible') return;
    if (this.warm < WARMUP_S) {
      this.warm += dtMs / 1000;
      return;
    }
    // Tab switches and debugger pauses produce huge gaps; they say nothing about the GPU.
    if (dtMs > 250) return;
    this.dts.push(dtMs);
    if (this.dts.length < SAMPLES) return;
    const sorted = [...this.dts].sort((a, b) => a - b);
    const median = sorted[sorted.length >> 1]!;
    const i = ORDER.indexOf(current);
    if (median > SLOW_MS && i > 0) {
      this.restart();
      this.onStepDown(ORDER[i - 1]!);
    } else {
      this.done = true;
    }
  }
}

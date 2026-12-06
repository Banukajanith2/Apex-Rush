import { PAINT_COST, type CarId } from '@apex/shared';
import type { AudioEngine } from '../audio/audio';
import type { SaveData } from '../save/saveStore';

/**
 * Paint a car. A car you own pays PAINT_COST per change; a car you don't own yet just picks the paint it comes
 * in. Returns false (with the error sound) when the coins don't cover it; picking the current paint is free.
 */
export function repaint(save: SaveData, audio: AudioEngine, id: CarId, paint: number): boolean {
  if ((save.carColors[id] ?? 0) === paint) return true;
  const owned = save.ownedCars.includes(id);
  if (owned) {
    if (save.coins < PAINT_COST) {
      audio.error();
      return false;
    }
    save.coins -= PAINT_COST;
    audio.purchase();
  } else audio.click();
  save.carColors[id] = paint;
  return true;
}

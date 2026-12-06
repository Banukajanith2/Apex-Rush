import { PAINT_COST, VINYLS, type CarId } from '@apex/shared';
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

/** The car has this design (the factory livery always counts). */
export function ownsVinyl(save: SaveData, id: CarId, vinyl: number): boolean {
  return vinyl === 0 || (save.vinylsOwned[id] ?? []).includes(vinyl);
}

/** Puts an unlocked design on the car (free). */
export function wearVinyl(save: SaveData, id: CarId, vinyl: number): void {
  if (!ownsVinyl(save, id, vinyl)) return;
  if (vinyl > 0) save.carVinyls[id] = vinyl;
  else delete save.carVinyls[id];
}

/**
 * Unlocks a design for a car you own and puts it on. Returns false (with the error sound) when the coins don't
 * cover it or you don't own the car.
 */
export function unlockVinyl(save: SaveData, audio: AudioEngine, id: CarId, vinyl: number): boolean {
  const price = VINYLS[vinyl]?.price ?? 0;
  if (!save.ownedCars.includes(id) || save.coins < price) {
    audio.error();
    return false;
  }
  save.coins -= price;
  save.vinylsOwned[id] = [...(save.vinylsOwned[id] ?? []), vinyl];
  wearVinyl(save, id, vinyl);
  audio.purchase();
  return true;
}

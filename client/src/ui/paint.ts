import { NITRO_COST, PAINT_COST, WHEEL_COSTS, cleanWheels, isFactoryWheels, type WheelKey, VINYLS, rankSkinOpen, vinylRank, type CarId } from '@apex/shared';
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

/**
 * Changes a car's nitro colour. A car you own pays NITRO_COST per change; a car you don't own yet just picks the
 * colour it comes with. Returns false (with the error sound) when the coins don't cover it.
 */
export function renitro(save: SaveData, audio: AudioEngine, id: CarId, nitro: number): boolean {
  if ((save.carNitro[id] ?? 0) === nitro) return true;
  if (save.ownedCars.includes(id)) {
    if (save.coins < NITRO_COST) {
      audio.error();
      return false;
    }
    save.coins -= NITRO_COST;
    audio.purchase();
  } else audio.click();
  if (nitro > 0) save.carNitro[id] = nitro;
  else delete save.carNitro[id];
  return true;
}

/** The car has this design (the factory livery always counts). */
export function ownsVinyl(save: SaveData, id: CarId, vinyl: number): boolean {
  if (vinyl === 0) return true;
  // Rank skins follow the current multiplayer rank: they lock again when it drops.
  if (vinylRank(vinyl)) return rankSkinOpen(vinyl, id, save.mp.stats.points);
  return (save.vinylsOwned[id] ?? []).includes(vinyl);
}

/** The design a car actually wears: its saved choice if still unlocked, else the factory livery. */
export function wornVinyl(save: SaveData, id: CarId): number {
  const v = save.carVinyls[id] ?? 0;
  return ownsVinyl(save, id, v) ? v : 0;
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
  if (vinylRank(vinyl) || !save.ownedCars.includes(id) || save.coins < price) {
    audio.error();
    return false;
  }
  save.coins -= price;
  save.vinylsOwned[id] = [...(save.vinylsOwned[id] ?? []), vinyl];
  wearVinyl(save, id, vinyl);
  audio.purchase();
  return true;
}

/**
 * Changes one wheel option (rim style, rim colour, caliper colour, tyre smoke). A car you own pays its
 * WHEEL_COSTS price per change; a car you don't own yet just picks what it comes with. Returns false (with the
 * error sound) when the coins don't cover it.
 */
export function rewheel(save: SaveData, audio: AudioEngine, id: CarId, key: WheelKey, value: number): boolean {
  const cur = cleanWheels(save.carWheels[id]);
  if (cur[key] === value) return true;
  if (save.ownedCars.includes(id)) {
    const cost = WHEEL_COSTS[key];
    if (save.coins < cost) {
      audio.error();
      return false;
    }
    save.coins -= cost;
    audio.purchase();
  } else audio.click();
  cur[key] = value;
  if (isFactoryWheels(cur)) delete save.carWheels[id];
  else save.carWheels[id] = cur;
  return true;
}

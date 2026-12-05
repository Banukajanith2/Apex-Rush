# Phase 1 report: the singleplayer game

Status on 2026-12-05: complete and live at https://banukajanith2.github.io/Apex-Rush/.

## What exists

- **Modes:** a 30-level campaign (2 bots per race, 6 rival races, stars, track unlocks), Quick Race (any track, laps, difficulty,
  time of day, reversed layouts), Time Trial against a ghost of your best lap, and a garage with 6 cars to buy and paint.
- **Driving:** free-heading spline-rail model with drifting, nitro, jumps with air tricks, loops with boost pads, gaps you can fall
  into, wall scrapes, going over the rail, car-to-car collisions, R to return to the checkpoint.
- **Tracks:** Skyline Run (day), Neon (night), Sunset (dusk), each forward and reversed, with day/dusk/night skies.
- **Presentation:** procedural cars, sky and clouds, post-processing grade, menu/HUD design, music playlist and sound effects
  balanced by measured loudness, title screen with a real loading bar.
- **Economy:** checked with `npx tsx scripts/economy.ts`. A typical player (65% of track coins, 2nd place) can afford all 6
  cars (4,400 coins) by level 26, a strong player by level 21. Failed attempts and replays also pay.
- **Performance:** `node client/e2e/perf.mjs high` (needs the dev server) measures real frame times. RTX 3050 laptop: 144 fps
  (display cap) on High, about 550 fps uncapped. Intel UHD: about 60 fps on Low; Auto quality picks that by itself. Race-start
  shader compiles happen while loading, so there are no mid-race stalls.
- **Tooling:** 57 Vitest tests (`npm test`), a Playwright smoke test (`npm run e2e`), lint and typecheck clean, the F3 dev
  panel for test races, and `npm run deploy` to GitHub Pages.

## Known issues

- Skill-1 bots scrape walls on Neon (`npx tsx scripts/botsim.ts` shows it).
- Neon at night is dark away from street lights; headlights help but light only 30-40 m ahead.
- A single ~100 ms stall can happen on the first frame of a countdown (post-processing shaders compiling). The car is not moving yet.
- On a dual-GPU Windows laptop the browser picks the GPU, usually the integrated one. The game shows how to change it but
  cannot do it itself.
- The headless smoke test ends the race with `forceFinish()`: software rendering is too slow to drive a full race.

## How Phase 2 plugs in

The Phase 1 code was shaped for this:

- **`RaceSession` interface** (`shared/src/race.ts`): phase, countdown, race time, racers, `setInput`, `tick`, `standings`,
  `drainEvents`. The client's `RaceController`/`RaceScreen` only talk to this interface.
- **Host:** runs the existing `LocalRaceSession`. Other players are racers of kind `'remote'`; the session already skips
  simulating them, accepts their state from outside, and never resolves collisions between two remote cars.
- **Guests:** a new `NetworkRaceSession` implements the same interface from the host's broadcasts (phase, countdown, laps,
  ranking), simulates only the local car, and shows remote cars from interpolated snapshots.
- **Network layer:** Trystero rooms behind a small transport interface, so tests can use an in-memory transport.
- **Bots** fill empty slots so every race has 3 cars, using the existing `BotDriver` on the host.
- **Saves:** coins stay per player through the existing `SaveStore`; a multiplayer finish pays like a quick race.
- **Contact:** the host's hard collisions are switched off for multiplayer and replaced by a soft nudge each client applies to
  its own car.

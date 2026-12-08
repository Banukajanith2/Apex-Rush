# Design decisions

Why Apex Rush is built the way it is. Each entry: what was chosen, what it replaced, and why.

## Simulation

### Spline-rail car model instead of raycast-vehicle physics
A car is a point on the track spline: distance `s`, lateral offset `d`, height `y` and a heading relative to the road
(`yawOffset`). `stepCar` in `shared/src/car.ts` is a pure function of (state, input, track, dt) at a fixed 60 Hz.

- **Robust:** a car cannot tunnel through a barrier, flip on a kerb or get stuck in geometry. Loops, jumps and gaps are track
  features with known entry and exit, not collision puzzles.
- **Easy to network:** the state is a handful of numbers. A remote car is `{ s, d, v, y, yawOffset, flags }`, small enough to send
  at 20 Hz, and two clients simulating the same inputs get the same result (no physics engine, seeded RNG only).
- **Cost:** no emergent physics (a car can't tumble). Falling off the track is a scripted fall with a respawn.

### Free heading instead of a car that follows the road
The first version pulled the car along the road, which players read as "the car steers itself". Steering now sets a yaw rate,
the road's curvature turns the heading relative to the road, and a car with no input goes straight and runs wide. Bots steer the
same way (road-rate feed-forward plus a heading controller).

### Respawn at the fall point
Falling off respawns the car where it fell, standing still (moved back if that spot is a gap, loop or kicker). R still goes back to
the last checkpoint. Sending a player back to the checkpoint on every fall felt too harsh.

### Car-to-car collisions in singleplayer
The original spec said there would be none. Players asked for them: side swipes push cars apart and kick headings, rear-end hits trade speed
weighted by mass. In **multiplayer** this is replaced by a soft sideways nudge that each client applies to its own car only (see
below), because a hard hit between two players' cars can't be resolved the same way on both screens at network latency.

### Slipstream and nitro for attacking
With identical cars and identical pickups, the car behind had no way to gain on a straight, so a gap stayed a gap.
Now a car within 26 m behind another, roughly in its lane, builds up a draft over a second: +3.2 m/s top speed and
some nitro. In the wake of a faster car it is towed up to that car's speed, at most 15% over its own top speed.
Pulling out after a strong tow fires a slingshot (+4.5 m/s, fading over 1.5 s). Overtakes, close passes and bumps
into the car ahead pay nitro, once per pair of cars per 4 s.
- **Fixed m/s, not percentages.** A percentage of top speed gave faster cars more from every draft.
- **Nitro in seconds, not tank units.** The Bruiser burns its tank 40% slower, so the same units were worth more to it.
- **Less tow for a car already faster than the one it follows** (down to 25% at 3 m/s faster). Skill gains time in
  corners and speed gains it on straights, so the car closing in on a straight is usually the faster one.
  Without this rule, the slipstream mostly helped faster cars.
- **Bots use the same rule** and pull out to pass instead of running into the car ahead.

Measured with bots: lead changes between equal cars went from 2.4 to 3.8 per race. In a duel between a skilled
Rookie and an equally quick average Bruiser, the Rookie won 20 of 72 races with the slipstream and 24 of 72
without, which is within the noise. The slipstream makes close racing closer, but it does not make a slower car
beat a faster one. That needs balanced car stats.

### Side routes, roadblocks, balanced cars and catch-up items
- **Side routes are generated, not hand placed.** `placeSideRoutes` reads the finished track (curvature, flags, hazards), so
  every track and both directions get them, and they can't overlap gaps, loops, kickers, landing zones or barrels:
  two narrow side kickers against the wall on straights (with nitro bottles along the arc), bottles on the inside edge
  at the three tightest apexes, and bottles on both edges of each gap kicker. A bottle is worth 0.6 s of nitro: three in
  a bend beat an overtake (0.42 s), and the price is a wall or a fall.
- **A side kicker's flank is a wall** for a car down on the road (`rampFlank`): climbing the ramp from the side would
  teleport the car up 1.8 m. A car that rides off the side of the deck simply launches.
- **Roadblocks are solid.** A head-on hit puts the car back at the face with 18% of its speed; slower pushes only stop
  the forward motion so the car can steer out (otherwise every tick counted as a new crash and bots got stuck).
  Rows close one side from the wall to 1.6 m short of the centre line, staggered 40 m apart: weave through, or thread the
  3.2 m gap straight down the middle. They come with hazards (hazard density above 0).
- **Balanced cars** pull every rating and the mass 72% of the way to the roster average (`BALANCE_KEEP = 0.28`), which leaves
  5.2% top speed between Rookie and Apex while each car keeps its character (the stat order is unchanged). Multiplayer
  only, on by default: the slipstream alone could not make skill beat a faster car. Singleplayer keeps full stats.
- **Catch-up items** are off by default. Each of the three box rows per lap is one pick per lap; nitro scales linearly
  from 0.25 s for the leader to 2.2 s at 300 m behind. Every client computes the gap from what it sees, so no new messages.
- The lobby settings changed shape, so `PROTOCOL_VERSION` is 2: a player on an older page gets "version mismatch" instead
  of a race with different rules.

## Rendering

### Procedural cars instead of glTF models
Cars are lofted from cross-sections in code (`client/src/render/carFactory.ts`), with liveries drawn on a canvas. No model files to
license or download, about 10 draw calls per car, and each car's look is tunable in code.

### Auto graphics quality
Measured in December 2026: an RTX 3050 laptop GPU holds 144 fps on High, but the same laptop's Intel UHD runs High at ~26 fps
(4x MSAA on the half-float buffer is most of the cost) and Low at 60. "Auto" (the default) times the menu scene and steps down
until it fits 60 fps. A page cannot choose the GPU: Chrome and Edge on Windows ignore `powerPreference`, so Settings shows the
GPU in use and how to switch the browser to the dedicated GPU in Windows.

## Audio

### Loudness gains applied at playback, files untouched
The supplied music and effects varied by about 30 LU. Rather than re-encoding (no ffmpeg in the toolchain, and re-encoding loses
quality), `client/e2e/loudness.mjs` measures each file's integrated loudness in Chromium and writes per-file gains to
`client/src/audio/gains.json`, which the audio engine applies.

## Hosting

### GitHub Pages from a `gh-pages` branch
`npm run deploy` builds with `vite build --mode pages` (base path `/Apex-Rush/`) and publishes `client/dist` to the `gh-pages`
branch. Free static hosting, no CI setup. The base path is chosen by Vite mode, not an environment variable, because Git Bash on
Windows rewrites `/Apex-Rush/` into a Windows path.

## Multiplayer (Phase 2)

### Host browser as authority, no game server
The player who creates a room runs the authoritative `LocalRaceSession` (countdown, checkpoints, laps, ranking). Guests run a
`NetworkRaceSession` with the same `RaceSession` interface. Each player simulates their own car and sends its state; the host
checks it and relays it. Hosting stays free: the whole game is static files.

### No Quick Match
A public matchmaker that pairs strangers needs a server to hold the queue. Players join by a 4-letter room code or an invite link
instead.

### Cheating is accepted
The host decides results and every player reports their own car, so a modified client can cheat. This is a game for friends, and
preventing it would need a trusted server.

### Soft contact only in multiplayer
See "Car-to-car collisions" above. A contact fires once when it starts (one bump, one sound, one camera kick), then the cars ease
apart by at most 0.15 m per tick. Firing the effects on every tick of overlap made touching cars look like they were glitching.

### Firebase signaling by default
Trystero's default, the public Nostr relays, needs no setup, but the relays are run by volunteers and some are down at any time
(a dead one also logs errors in the console). A free Firebase Realtime Database is more dependable and still costs nothing.
Its rules allow reads and writes only under `__trystero__/<room>`. Nostr stays available with `?signaling=nostr`.

### Star traffic through the host
Trystero connects every player to every other (full mesh), but race traffic goes only between the host and each guest: guests
send their car to the host, and the host broadcasts everything 20 times a second. A guest-to-guest link that fails to form
therefore costs nothing but the ping shown beside that player's name.

### Guests rejoin when the host never answers
In testing (three browsers on one machine, Trystero 0.27), about one connection in five between two peers was dropped right
after it opened. Both sides dial each other at once, and Trystero's identity handshake starts while one side's connection is
still mid-negotiation without a remote description. Its fingerprint check then fails ("DTLS fingerprint missing") and the pair
never retries. Relaxing that check inside the library would weaken its protection against a tampering signaling server, so the
game first worked around it: a guest that hasn't heard from the host after 6 s leaves and rejoins with a new peer id, up to
3 times. The room counts as "not found" 26 s after the first attempt.

Measured later, the missing remote description always arrives 50-70 ms after the handshake starts, on the same connection.
So Trystero is patched (`patches/@trystero-p2p+core+0.27.0.patch`, applied by `patch-package` on every `npm install`) to
wait up to 3 s for both fingerprints before checking them. The checks themselves are unchanged: a fingerprint that never
arrives, a closed connection or a mismatched fingerprint is still rejected. The rejoin stays as a backup. When a Trystero
release fixes this upstream, drop the patch (patch-package warns when the installed version no longer matches it).

### Disconnects
A player who leaves mid-race stops, fades off the track and ranks last (DNF). The host also drops a player it hasn't heard
from for 10 s. Guests treat 8 s without a message from the host as a lost connection, so a crashed or frozen host doesn't
leave them racing alone. A host leaving ends the race for everyone with a message.

### Online races keep running in a background tab
Browsers stop animation frames in hidden tabs, and the host simulates the bots and decides the results, so a host switching
tabs would freeze the race for everyone. During an online race a timer steps the simulation (without drawing) whenever frames
stop for more than 250 ms, catching up on the real time that passed, since timers in hidden tabs may run only once a second.
Online races also run on real time: a slow frame catches up instead of capping its time step as solo races do.

### Multiplayer pays like a quick race
Coins stay personal (each player's own save), so they need no syncing. A multiplayer finish pays the same as a quick race on that
track for the same place.

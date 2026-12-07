# Apex Rush

An arcade street racer on elevated highways in the sky, built for the browser with Three.js.

**▶ Play it: [banukajanith2.github.io/Apex-Rush](https://banukajanith2.github.io/Apex-Rush/)**

![Main menu](docs/screenshots/main-menu.png)

## Features

- **Campaign** of 30 levels with stars, rivals and unlocks
- **Quick Race** against bots on 3 tracks: any lap count, difficulty, time of day, forward or reverse
- **Time Trial** against a ghost of your best lap
- **Garage** with 6 cars to buy and paint, each with its own stats
- **Multiplayer** for 3 players, peer to peer in the browser: share a 4-letter room code or an invite link, bots fill empty places
- Drifting, nitro, jumps, air tricks, wall scrapes, falling off the track and car-to-car collisions
- Slipstream: tuck in behind a car to tow along and fill your nitro, then pull out for a slingshot. Overtakes, close passes and bumps earn nitro too
- Risky side routes: narrow side kickers against the wall and nitro bottles on the inside of tight bends and the edges of gap jumps
- Concrete roadblocks: staggered lane closures to weave through (or thread down the middle), with blinking lamps after dark
- Multiplayer lobby options: **Balanced cars** (about 5% top speed between the slowest and fastest car, on by default) and
  **Catch-up items** (mystery boxes that give more nitro the further behind you are, off by default)
- Music and sound effects

![Race](docs/screenshots/race.png)

| Quick Race | Time Trial |
| --- | --- |
| ![Quick Race](docs/screenshots/quick-race.png) | ![Time Trial](docs/screenshots/time-trial.png) |

![Garage](docs/screenshots/garage.png)

## Controls

| Key | Action |
| --- | --- |
| W / ↑ | Accelerate |
| S / ↓ | Brake / reverse |
| A D / ← → | Steer |
| Space | Drift |
| Shift | Nitro |
| T | Trick in the air |
| R | Back to checkpoint |
| C | Camera |
| Esc | Pause |

## Run it locally

Requires Node 20.19+ (or 22.12+).

```bash
npm install
npm run dev      # http://localhost:5180
npm test         # simulation tests
npm run deploy   # build and publish to GitHub Pages (gh-pages branch)
npm run e2e      # browser smoke test (title screen to race results)
npm run e2e:mp   # 3-player multiplayer test (needs the internet and a GPU)
```

## Multiplayer

Races run peer to peer over WebRTC with [Trystero](https://github.com/dmotz/trystero); there is no game server. The player who
creates a room is the host: their browser runs the authoritative race (countdown, bots, results) and the others send it their
own car's state 20 times a second. A server is only needed for *signaling*, the short exchange that lets browsers find each
other. After that the race is direct between the players.

### Signaling

Two signaling strategies are built in:

| Strategy | What it uses | Notes |
| --- | --- | --- |
| `firebase` (default) | A Firebase Realtime Database | Free tier is plenty; the default points at this project's database |
| `nostr` | Public Nostr relays | Nothing to set up, but relays are volunteer-run and some are often down |

Pick one per page load with `?signaling=nostr` (or `firebase`) in the URL, or at build time with `VITE_SIGNALING` (see below).
Everyone in a room must use the same strategy, or they never meet. Invite links carry the `?signaling=` choice along.

### Your own Firebase database

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com/) (no billing needed).
2. **Build › Realtime Database › Create database**, any location, start in locked mode.
3. In **Rules**, allow only the signaling rooms and publish:

   ```json
   {
     "rules": {
       ".read": false,
       ".write": false,
       "__trystero__": {
         ".read": false,
         ".write": false,
         "$room_id": {
           ".read": true,
           ".write": true
         }
       }
     }
   }
   ```

4. Copy the database URL (shown at the top of the Data tab) into `client/.env.local` as `VITE_FIREBASE_URL`.

The database URL is not a secret: every player's browser needs it, and the rules above are what protect the database.

### Player records (wins, places, ranks)

Online races with at least two players are ranked: 1st place gets +1 point and coins, 2nd gets coins and −1 point, 3rd
gets −1 point and no coins (points never drop below 0). Ranks: Bronze 0, Silver 10, Gold 20, Platinum 50, Apex 100. The
Multiplayer screen shows the record, recent form, a points chart, recent matches, per-car and per-track stats, and
head-to-head records; lobby seats show each player's rank and win streak.

The counts (races, 1st/2nd/3rd, points, streaks) are stored in the same Firebase project under `players/<uid>`. Every
player gets a lasting id through Firebase **Anonymous Auth** (no account, no sign-up). The match history and the per-car,
per-track and rival totals stay in the browser. Without an API key, records are kept in the browser only.

1. **Build › Authentication › Get started › Sign-in method**: turn on **Anonymous**.
2. **Project settings › General › Your apps**: add a **Web** app and copy its `apiKey` into `client/.env.local` as
   `VITE_FIREBASE_API_KEY` (or into `DEFAULT_FIREBASE_API_KEY` in `client/src/net/config.ts`). Like the database URL, it is
   not a secret: it only names the project.
3. **Realtime Database › Rules**: publish [`firebase/database.rules.json`](firebase/database.rules.json). Besides the
   signaling rooms, it lets a signed-in player write only their own record, and only one valid race step at a time
   (one counter +1, points +1 for a win or −1 otherwise, streaks consistent) at most once every 45 seconds, so nobody can
   type in a rank. It also lets a signed-in player read and write only their own cloud save (`saves/<uid>`).

### Google sign-in and cloud saves (optional)

On the Profile screen (and in Settings) a player can **Sign in with Google**. Google is linked to the anonymous account
they already have, so the id and the ranked record stay; the game progress (coins, cars, upgrades, designs, campaign,
profile, match history) is then kept in `saves/<uid>` and follows them to any device. Settings, ghosts and best laps stay
per device. A player can use the Google account's picture as their profile picture. Without signing in nothing changes.

1. **Authentication › Sign-in method**: turn on **Google**.
2. **Authentication › Settings › Authorized domains**: add the site's domain (for GitHub Pages, `<user>.github.io`).
3. If the API key has website restrictions (Google Cloud › Credentials), add `https://<project>.firebaseapp.com/*`:
   the sign-in popup runs there.
4. **Google Cloud › OAuth consent screen**: app name and support email, publishing status **In production**.

### TURN (optional)

Most players connect directly. Some networks (strict corporate or mobile carrier NATs) block peer-to-peer connections; those
players see "Could not reach that room". A TURN server relays their traffic. Set it in `client/.env.local`:

```bash
VITE_TURN_URLS=turn:turn.example.com:3478,turns:turn.example.com:5349
VITE_TURN_USERNAME=user
VITE_TURN_CREDENTIAL=secret
```

Unlike the database URL, TURN credentials end up in the built JavaScript where anyone can read them, so use a TURN service with
short-lived or usage-limited credentials. `client/.env.example` lists every setting.

## Built with

TypeScript, [Three.js](https://threejs.org/), [postprocessing](https://github.com/pmndrs/postprocessing) and [Vite](https://vite.dev/).
The cars, tracks and most scenery are generated in code. The Skyline valley uses free CC0 ground textures and rocks from
[Poly Haven](https://polyhaven.com/) and trees baked with [EZ-Tree](https://github.com/dgreenheck/ez-tree); ambient occlusion
is [N8AO](https://github.com/N8python/n8ao).

## Credits

Race music from [Pixabay](https://pixabay.com/music/). See [CREDITS.md](CREDITS.md) for the full list.

A game by [Banuka Janith](https://banukajanith2.github.io/Portfolio/).

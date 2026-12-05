# Apex Rush

An arcade street racer on elevated highways in the sky, built for the browser with Three.js.

**▶ Play it: [banukajanith2.github.io/Apex-Rush](https://banukajanith2.github.io/Apex-Rush/)**

![Main menu](docs/screenshots/main-menu.png)

## Features

- **Campaign** of 30 levels with stars, rivals and unlocks
- **Quick Race** against bots on 3 tracks: any lap count, difficulty, time of day, forward or reverse
- **Time Trial** against a ghost of your best lap
- **Garage** with 6 cars to buy and paint, each with its own stats
- Drifting, nitro, jumps, air tricks, wall scrapes, falling off the track and car-to-car collisions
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
```

## Built with

TypeScript, [Three.js](https://threejs.org/), [postprocessing](https://github.com/pmndrs/postprocessing) and [Vite](https://vite.dev/).
The cars, tracks and scenery are all generated in code; there are no 3D model files.

## Credits

Race music from [Pixabay](https://pixabay.com/music/). See [CREDITS.md](CREDITS.md) for the full list.

A game by [Banuka Janith](https://banukajanith2.github.io/Portfolio/).

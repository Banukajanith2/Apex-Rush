# Credits

Apex Rush is a personal, non-commercial project.

## Music
- `client/public/audio/music/race-01.mp3` … `race-15.mp3`: race tracks from [Pixabay](https://pixabay.com/music/),
  used under the Pixabay Content License (free to use, no attribution required). The files were renamed and are otherwise unchanged.
- `client/public/audio/music/menu-theme.mp3`: menu, opening and garage theme, supplied by the project owner.

## Sound effects
- `client/public/audio/sfx/ui/*` and `client/public/audio/sfx/race/*`: supplied by the project owner, renamed and otherwise unchanged.
- Engines, drift screech, nitro whoosh, wind and the smaller one-shots are synthesised at runtime with Web Audio.

Loudness differences are evened out at playback: `client/e2e/loudness.mjs` measures each file and writes a per-file gain to
`client/src/audio/gains.json`.

## Environment (Skyline valley)
Files in `client/public/env/`, made by `client/tools/envbake.ts` (run with `node client/e2e/envbake.mjs <asset folder>`).
- Ground textures from [Poly Haven](https://polyhaven.com/), CC0 (public domain): Aerial Grass Rock, Brown Mud Leaves 01 and
  Coast Sand 01 by Rob Tuytel; Cliff Side by James Ray Cock, Jenelle van Heerden and Dario Barresi. Re-encoded at 1024 px.
- Rock models from Poly Haven, CC0: Rock Moss Set 01 by Kless Gyzen and Rock Face 01 by Dario Barresi, simplified to a
  few hundred triangles each, with their 1k textures.
- Road and concrete detail (`detail-*.jpg`) from Poly Haven, CC0: Asphalt Pit Lane and Rough Concrete by Dimitrios
  Savva; Concrete Wall 008 by Dario Barresi and Charlotte Baglioni. Turned into grey detail maps plus their normal
  maps (1024 px for the asphalt, 512 px for the concrete).
- Day and dusk skies (`sky-day.jpg`, `sky-dusk.jpg`) from Poly Haven HDRIs, CC0: Kloofendal 48d Partly Cloudy (Pure Sky)
  and Qwantani Sunset (Pure Sky) by Greg Zaal and Jarod Guest. The upper half (down to 8 deg under the horizon) is
  tone-scaled into an 8-bit jpg.
- Trees generated with [EZ-Tree](https://github.com/dgreenheck/ez-tree) by Daniel Greenheck (MIT licence, notice below),
  including its bark and leaf textures. The trees are baked to plain geometry; the library is not part of the game build.

EZ-Tree licence:

```
MIT License

Copyright (c) 2024 Daniel Greenheck

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Fonts
- Barlow and Barlow Condensed by Jeremy Tribby, SIL Open Font License 1.1 (via @fontsource).

## Libraries
- three.js (MIT), postprocessing (Zlib), Vite (MIT), N8AO ambient occlusion by N8python (ISC).

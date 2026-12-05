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

## Fonts
- Barlow and Barlow Condensed by Jeremy Tribby, SIL Open Font License 1.1 (via @fontsource).

## Libraries
- three.js (MIT), postprocessing (Zlib), Vite (MIT).

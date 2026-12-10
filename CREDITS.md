# Credits

Apex Rush is a personal, non-commercial project.

## Music
- `client/public/audio/music/race-01.mp3` … `race-10.mp3`: race tracks from [Pixabay](https://pixabay.com/music/),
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
- Concrete detail (`detail-*.jpg`) from Poly Haven, CC0: Rough Concrete by Dimitrios Savva; Concrete Wall 008 by
  Dario Barresi and Charlotte Baglioni. Turned into grey detail maps (512 px).
- Day and dusk skies (`sky-day.jpg`, `sky-dusk.jpg`) from Poly Haven HDRIs, CC0: Kloofendal 48d Partly Cloudy (Pure Sky)
  and Qwantani Sunset (Pure Sky) by Greg Zaal and Jarod Guest. The upper half (down to 8 deg under the horizon) is
  tone-scaled into an 8-bit jpg.
- Trees generated with [EZ-Tree](https://github.com/dgreenheck/ez-tree) by Daniel Greenheck (MIT licence, notice below),
  including its bark and leaf textures. The trees are baked to plain geometry; the library is not part of the game build.

## Environment (Sunset desert canyon)
Files in `client/public/env/canyon/`, made by `client/tools/canyonbake.ts` (run with `node client/e2e/canyonbake.mjs <asset folder>`).
Poly Haven and ambientCG assets are CC0 (public domain); the tree models are CC-BY 4.0 (credit below).
- Ground textures: Red Laterite Soil Stones by Amal Kumar; Sandy Gravel 02 by Dario Barresi; Red Sand by Rohit Seervi;
  Mud Cracked Dry Riverbed 002 and Rock Boulder Cracked by Dario Barresi and Dimitrios Savva; Rock 06 by Rob Tuytel.
  Re-encoded at 1024 px (sand normal map 512 px).
- Rock models: Namaqualand Cliff 01 by Jenelle van Heerden and Rico Cilliers; Namaqualand Cliff 02 by Dario Barresi and
  Rico Cilliers; Namaqualand Boulder 02 by Greg Zaal and Rico Cilliers; Namaqualand Boulder 03 and 05 by Jenelle van
  Heerden and Dario Barresi; Namaqualand Boulder 04 by Jenelle van Heerden; Namaqualand Boulder 06 by Greg Zaal and
  Jenelle van Heerden. Simplified to 300-2000 triangles, with 512 px textures (cliffs 1024 px).
- Dead wood: Dead Tree Trunk and Tree Stump 02 by Rob Tuytel; Dead Tree Trunk 02 by Jenelle van Heerden and Rico
  Cilliers; Dead Quiver Trunk by James Ray Cock, Dario Barresi and Rico Cilliers; Dry Branches Medium 01 by Rico Cilliers.
- Plants (rendered to billboards in `plants.webp`): Quiver Tree 01 by James Ray Cock, Dario Barresi and Rico Cilliers;
  Quiver Tree 02 by Dario Barresi and Rico Cilliers; Searsia Burchellii, Searsia Lucida and Wild Rooibos Bush by James
  Ray Cock and Jenelle van Heerden.
- Day and dusk skies (`sky-day.jpg`, `sky-dusk.jpg`) from HDRIs: Syferfontein 18d Clear (Pure Sky) by Greg Zaal and
  Industrial Sunset 02 (Pure Sky) by Sergej Majboroda, prepared like the valley's skies.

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

## Effects

- Smoke puffs (`img/fx/smoke.webp`): smoke_04, 05, 07 and 08 from the [Particle Pack](https://kenney.nl/assets/particle-pack)
  by Kenney (www.kenney.nl), CC0 (public domain); packed into one atlas with the brightness turned into alpha.
- Kicker ramps (`env/kicker/`): [Diamond Plate 008 C](https://ambientcg.com/view?id=DiamondPlate008C) (deck) and
  [Painted Metal 004](https://ambientcg.com/view?id=PaintedMetal004) (truss frame) from ambientCG, CC0 (public domain);
  resized to 512 px.

## Road (all tracks)

- Asphalt (`env/road/`): [Asphalt 031](https://ambientcg.com/view?id=Asphalt031) (colour, normal, roughness) and
  [Asphalt 022](https://ambientcg.com/view?id=Asphalt022) (large worn patches, as a grey map) from ambientCG, CC0
  (public domain).

## Downtown (city streets)

Baked by `client/tools/citytex.py` into `client/public/env/city/`.
- Pavements: [Concrete Pavement 02](https://polyhaven.com/a/concrete_pavement_02) by Charlotte Baglioni;
  [Square Concrete Pavers](https://polyhaven.com/a/square_concrete_pavers) and
  [Patterned Concrete Pavers](https://polyhaven.com/a/patterned_concrete_pavers) by Amal Kumar; from Poly Haven, CC0
  (public domain).
- Kerbs, tactile paving, drain grates and manhole covers: [Concrete 034](https://ambientcg.com/view?id=Concrete034),
  [Tactile Paving 003](https://ambientcg.com/view?id=TactilePaving003), [Grate 002](https://ambientcg.com/view?id=Grate002)
  and [Manhole Cover 011](https://ambientcg.com/view?id=ManholeCover011) from ambientCG, CC0 (public domain).
- Building facades (baked by `client/tools/citybake.ts` + `client/e2e/citybake.mjs` and `citytex.py`): office facades
  [Facade 018](https://ambientcg.com/view?id=Facade018) to [Facade 025](https://ambientcg.com/view?id=Facade025)
  (A colour, B lit windows) from ambientCG, CC0; window and door modules rendered from
  [Modular Urban Apartments Facade](https://polyhaven.com/a/modular_urban_apartments_facade) and
  [Modular Factory Facade](https://polyhaven.com/a/modular_factory_facade) by James Ray Cock; wall and roof scans
  [Red Brick](https://polyhaven.com/a/red_brick), [Yellow Bricks](https://polyhaven.com/a/yellow_bricks),
  [White Bricks](https://polyhaven.com/a/white_bricks), [White Sandstone Bricks](https://polyhaven.com/a/white_sandstone_bricks),
  [Yellow Plaster 02](https://polyhaven.com/a/yellow_plaster_02), [Large Sandstone Blocks 01](https://polyhaven.com/a/large_sandstone_blocks_01)
  and [Bitumen](https://polyhaven.com/a/bitumen) by Rob Tuytel; [White Stucco](https://polyhaven.com/a/white_stucco) by Amal Kumar;
  [Beige Wall 001](https://polyhaven.com/a/beige_wall_001) by Dimitrios Savva and Rico Cilliers;
  [Concrete Tile Facade](https://polyhaven.com/a/concrete_tile_facade), [Rectangular Facade Tiles](https://polyhaven.com/a/rectangular_facade_tiles)
  and [Exterior Wall Cladding 03](https://polyhaven.com/a/exterior_wall_cladding_03) by Charlotte Baglioni;
  [Corrugated Iron](https://polyhaven.com/a/corrugated_iron) by Jenelle van Heerden and Dimitrios Savva; all Poly Haven, CC0.
- Shopfronts (painted at load time by `client/src/render/cityShops.ts`; interiors baked by `client/tools/roomtex.py`):
  interior HDRIs [Comfy Café](https://polyhaven.com/a/comfy_cafe), [Decor Shop](https://polyhaven.com/a/decor_shop),
  [Gym Entrance](https://polyhaven.com/a/gym_entrance) and [Unfinished Office](https://polyhaven.com/a/unfinished_office)
  by Sergej Majboroda; [Warm Restaurant](https://polyhaven.com/a/warm_restaurant) and [Warm Bar](https://polyhaven.com/a/warm_bar)
  by Greg Zaal and Jarod Guest; [Bush Restaurant](https://polyhaven.com/a/bush_restaurant) by Greg Zaal;
  [Gear Store](https://polyhaven.com/a/gear_store) by Dimitrios Savva and Jarod Guest;
  [Witsand Woolshop](https://polyhaven.com/a/witsand_woolshop) by Jenelle van Heerden;
  [St. Fagans Interior](https://polyhaven.com/a/st_fagans_interior) by Morgan Evans; materials
  [Granite Tile 04](https://polyhaven.com/a/granite_tile_04) by Amal Kumar and
  [Painted Metal Shutter](https://polyhaven.com/a/painted_metal_shutter) by Dario Barresi, Rico Cilliers and Charlotte
  Baglioni (Poly Haven, CC0); [Metal 032](https://ambientcg.com/view?id=Metal032), [Tiles 036](https://ambientcg.com/view?id=Tiles036)
  and [Graffiti Set 001](https://ambientcg.com/view?id=GraffitiSet001) (ambientCG, CC0). Shop names are made up.
- Facade dressing (meshes simplified by `client/tools/citydress.ts` + `client/e2e/citydress.mjs`, textures packed by
  `citytex.py`; the aircon unit is a box with a rendered picture of the model on its front):
  [Exterior Aircon Unit](https://polyhaven.com/a/exterior_aircon_unit) by Monsta3D,
  [Modular Metal Gutter](https://polyhaven.com/a/modular_metal_gutter) by Maxim Domnin,
  [Modular Fire Escape](https://polyhaven.com/a/modular_fire_escape) by Juniix,
  [Security Camera 01](https://polyhaven.com/a/security_camera_01) by Alexander Otterbeck and Yann Kervran,
  [Security Light](https://polyhaven.com/a/security_light) by Maximilian Schuster,
  [Utility Box 01](https://polyhaven.com/a/utility_box_01) and [Utility Box 02](https://polyhaven.com/a/utility_box_02)
  by James Ray Cock; all Poly Haven, CC0.
- Street furniture (same bake as the dressing; street lights, signals, bollards, litter bins, planters and the bench
  frames are our own shapes with the materials below): [Fire Hydrant](https://polyhaven.com/a/fire_hydrant) by Gonçalo
  Felício, the bench slats of [Modular Street Seating](https://polyhaven.com/a/modular_street_seating) by Stuart
  Attenborrow, [Metal Trash Can](https://polyhaven.com/a/metal_trash_can) by GurJas Studios,
  [Outdoor Table Chair Set 01](https://polyhaven.com/a/outdoor_table_chair_set_01) by James Ray Cock and
  [Potted Plant 02](https://polyhaven.com/a/potted_plant_02) by Rico Cilliers (Poly Haven, CC0); materials
  [Painted Metal 012](https://ambientcg.com/view?id=PaintedMetal012) (repainted dark and green),
  [Metal 032](https://ambientcg.com/view?id=Metal032), [Rust 009](https://ambientcg.com/view?id=Rust009) and
  [Concrete 034](https://ambientcg.com/view?id=Concrete034) (ambientCG, CC0).
- Downtown tunnel (lamps simplified by the same bake; tiles, lining and portal textures packed by `citytex.py`; cable
  trays, jet fans and exit signs are our own shapes): [Caged Hanging Light](https://polyhaven.com/a/caged_hanging_light)
  by Ulan Cabanilla, [Industrial Wall Lamp](https://polyhaven.com/a/industrial_wall_lamp) by Kuutti Siitonen and
  [Ribbed Concrete Wall](https://polyhaven.com/a/ribbed_concrete_wall) by Charlotte Baglioni (Poly Haven, CC0);
  [Tiles 036](https://ambientcg.com/view?id=Tiles036), [Leaking 012 A](https://ambientcg.com/view?id=Leaking012A) and
  [Concrete 034](https://ambientcg.com/view?id=Concrete034) (ambientCG, CC0).
- Downtown old town: heritage lanterns from [Street Lamp 01](https://polyhaven.com/a/street_lamp_01) by Josh Dean
  (Poly Haven, CC0; simplified by the same bake, the bulb dropped).
- Street trees (trunks simplified and leaf-cluster pictures rendered from the scans by the same bake):
  [Tree Small 02](https://polyhaven.com/a/tree_small_02) by Rico Cilliers and
  [Jacaranda Tree](https://polyhaven.com/a/jacaranda_tree) by Rob Tuytel and Rico Cilliers (Poly Haven, CC0); the
  jacaranda's branch bark is the bark on both trunks.

## Frostpeak Pass

All from [Poly Haven](https://polyhaven.com/), CC0 (public domain).

- Skies (`winter/sky-day.jpg`, `sky-dusk.jpg`, `sky-night.jpg`, the upper half re-graded by `client/tools/skybake.py`):
  [Pizzo Pernice (Pure Sky)](https://polyhaven.com/a/pizzo_pernice_puresky) by Andreas Mischok and Jarod Guest;
  [Qwantani Dusk 1 (Pure Sky)](https://polyhaven.com/a/qwantani_dusk_1_puresky) and
  [Qwantani Night (Pure Sky)](https://polyhaven.com/a/qwantani_night_puresky) by Greg Zaal and Jarod Guest.
- Snow ground (`winter/ground-snow*.jpg`, `ground-slush*.jpg`, resized by `client/tools/wintertex.py`):
  [Snow 02](https://polyhaven.com/a/snow_02) and [Snow 03](https://polyhaven.com/a/snow_03) by Rob Tuytel.
- Frozen lake ice (`public/env/winter/ice*.jpg`): [Ice 002](https://ambientcg.com/a/Ice002) and [Ice 003](https://ambientcg.com/a/Ice003) from ambientCG, CC0.
- Trees (`winter/trees.webp`, `trees-glow.webp`: billboard pictures rendered from the models by
  `client/tools/winterbake.ts`, snow added to the firs of the pack, the scan tinted), all
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
  [Realistic fir trees pack (LODS, gameready)](https://sketchfab.com/3d-models/realistic-fir-trees-pack-lods-gameready-f58e8b6d733e4b0586e5b7db847b89e7) by LOLIPOP (lolipop_1707);
  [Christmas Tree](https://sketchfab.com/3d-models/christmas-tree-037e1ac7f30543d1b0f2635b1d1e2e1a) by Marc Sawyer (whitewashstudio);
  the pines with and without their bulbs from [Snow House](https://sketchfab.com/3d-models/snow-house-2e9f8449db05493c984ad95f3b950fa0) by kayacutt.
- Yard Christmas trees (`winter/v-xtree-*`, the medium fir of LOLIPOP's pack above, LOD1, baked into the village pack;
  the snow, baubles, bulbs and star are drawn in the game): [Realistic fir trees pack (LODS, gameready)](https://sketchfab.com/3d-models/realistic-fir-trees-pack-lods-gameready-f58e8b6d733e4b0586e5b7db847b89e7)
  by LOLIPOP (lolipop_1707), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Falling snow crystals (`winter/flakes.png`: the three snowflake pictures cut out of the model's texture into a 2x2
  sprite atlas; the gold glowing dots that fall with them are drawn in the game, after the same model):
  [Snow House](https://sketchfab.com/3d-models/snow-house-2e9f8449db05493c984ad95f3b950fa0) by kayacutt,
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Village houses (`winter/village.json/.bin`, `v-house-*.jpg`: simplified and re-textured by `client/tools/villagebake.ts`,
  snow added on the roofs in the game), all by iGauravRajput, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
  [Old House with Rusty Roof](https://sketchfab.com/3d-models/old-house-with-rusty-roof-3d-model-free-d3fc5d0de4964c2986dac7a5a8a44d83),
  [Rusty Roof Wooden House 1](https://sketchfab.com/3d-models/rusty-roof-wooden-house-1-3d-model-free-ba768313ebf84f18b08956611adbd41f),
  [Wood House with Rusty Roof](https://sketchfab.com/3d-models/wood-house-with-rusty-roof-3d-model-free-e3536acf819f457fac69d2caa8bfed96),
  [Rusty Roof House](https://sketchfab.com/3d-models/rusty-roof-house-3d-model-free-2bc2a0e65d074ed587d9a67b53ec95a8),
  [Wooden House with Rusty Roof](https://sketchfab.com/3d-models/wooden-house-with-rusty-roof-3d-model-free-c87dd29882b2444589da5598573f7938).
- Village fences and gates (`winter/village.json/.bin`, `v-fence-*.jpg`, the gate leaves cut from the Chitts fence),
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
  [Fence (Wood)](https://sketchfab.com/3d-models/fence-wood-e530c55db10348a3a547ef92149bdd10) and
  [Fence and Gate (Wood)](https://sketchfab.com/3d-models/fence-and-gate-wood-20e6b190adaa47aa883c93b490bda791) by trentspi;
  [Fence](https://sketchfab.com/3d-models/fence-4b0b440c232e4b7b8c410a79c776f34a) by Chitts.
- Village street lamps (in `winter/village.json`, `v-lamp*.jpg`: the lamp post, its glass and its wreath; the
  mailbox and the ground are not used), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
  [Small winter scene](https://sketchfab.com/3d-models/small-winter-scene-4596d5fb12124d949984ead1d53ef6eb) by danatomashevych.
- Snowmen (in `winter/village.json`, `v-snowman*.jpg`; the top hat cut off at the brim so some can wear a Santa hat),
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
  [Snowman](https://sketchfab.com/3d-models/snowman-7d683ce4a9c54f158cc73d65a16a9a29) by alixor22; their Santa hats
  (`v-santa-*.jpg`): [Santa Hat](https://sketchfab.com/3d-models/santa-hat-73e47e8d858f4d5992508da5987951b2) by 3d-Pauer.
- Village yard things (in `winter/village.json`), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
  the swing set (`v-swing*.jpg`) from
  [Recreational place Play Children Seesaw](https://sketchfab.com/3d-models/recreational-place-play-children-seesaw-159f3bf2bc1f472da8a94d0dc5c8aa3f)
  by Mehdi Shahsavan; the picnic table (`v-picnic*.jpg`) from
  [Low-Poly Wooden Bench](https://sketchfab.com/3d-models/low-poly-wooden-bench-0d2edaf4b2ce4194b6b1af3e6385931b) by Memorie;
  the bench (`v-bench*.jpg`) from
  [Bench 5 USSR (Game ready)](https://sketchfab.com/3d-models/bench-5-ussr-game-ready-1ff1e215c1744192bb4ef2df9454927e)
  by Nikita Filimonov; the well (`v-well-*.jpg`) from
  [Old Well](https://sketchfab.com/3d-models/old-well-8c972a0bbf584228ace9bcf6371ff4a2) by Jose Garcia; the gifts
  (`v-gifts*.jpg`) from
  [Game Ready | Free Christmas Gifts](https://sketchfab.com/3d-models/game-ready-free-christmas-gifts-ad99e7faf07c45d9b57324b4a0e94c53)
  by Saritasa.
- Village ground lanterns (in `winter/village.json`, `v-lantern*.jpg`), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
  [Lantern](https://sketchfab.com/3d-models/lantern-cda18f4050cb4bd68d63abe7c77a771e) by Boy Best.
- Christmas lights on the barriers and village fences (in `winter/village.json`: one bulb and its cap, instanced along
  our own wire), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
  [Christmas Lights](https://sketchfab.com/3d-models/christmas-lights-6413f8ee17ed46199feca4ca4efe761b) by tronk.
- Wreaths on the barriers (in `winter/village.json`, plain colours), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
  [Christmas Wreath | Crafted by jerovdl](https://sketchfab.com/3d-models/christmas-wreath-crafted-by-jerovdl-b4f80bd5266342ea8588557b0ca79dc0) by Jerovdl.
- Gallery entrance billboard (`winter/billboard.json`, `billboard-*.jpg`: only the board, its top rail and the three
  lamps, without the base; the logo on the face was painted out and replaced with our own lettering),
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
  [Solo Billboard](https://sketchfab.com/3d-models/solo-billboard-63b1958e83da4221952a609064be3ad6) by Sivert K.

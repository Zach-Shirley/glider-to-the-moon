# Glider to the Moon

A launch-and-upgrade game. Throw a homemade glider off a hill, steer it, come back with coins, build a better one, and relight seven beacons from an orchard to the moon.

**Play it now:** https://zach-shirley.github.io/glider-to-the-moon/

![Flying over Lantern Lakes](docs/pictures/lakes.png)

**Status:** finished first version, 23 December 2026. Tested with scripts and simulated players at desktop and phone sizes. Not yet tested on a real phone, in Safari or Firefox, or by a person playing it through.

## How to play
- **Mouse:** point where the nose should go. Hold to pull back at launch, let go on the green, and hold to fire the rocket. The gauge fills more slowly until three launches have gone well.
- **Keys:** Up and Down steer, Space launches and burns, R ends the flight, Esc pauses, M mutes.
- **Touch:** drag anywhere to steer, hold the Rocket button to burn.

Dive for speed, climb to float. Warm air lifts you, wreaths push you, flying low pays, and close calls pay more. Each beacon you pass stays lit and becomes a place to launch from. After the ending, try the Long Flight: orchard to moon without landing.

## Run it
No build step. `node tools/serve.js`, then open http://localhost:8391.

## How it is made
| Folder | What it holds |
| --- | --- |
| `src/engine` | Flight, runs, shop, pretend players. Knows nothing about this theme, so another launch game can reuse it |
| `src/theme` | Regions, craft, prices, story: everything that makes it this game |
| `src/ui` | Drawing, input, workshop, sound |
| `tools/bake` | Makes the pictures: scenes drawn in code and craft modelled in Blender, then both redrawn as brush strokes |
| `tests`, `tools/sim.js`, `tools/browser.mjs`, `tools/pause.mjs`, `tools/launch.mjs` | Rule tests, simulated campaigns, real-browser play, pausing when you leave the window, and launch messages |

To make another game of this kind, write a new `src/theme` with the same fields and paint a new `art` folder.

## Balance
`node tools/sim.js 4` plays whole campaigns as a careless, a normal and a skilled player. See `STATUS.md` for the latest numbers. Two helpers keep anyone from getting stuck, and the game says when they are active: prices fall when a flight leaves you unable to buy anything, and a tailwind builds after ten tries at the same beacon.

## Credits
Idea and direction by Zach. Built with Claude. All art, words, music and sound are original to this game. Lettering is Averia Serif Libre by Dan Sayers (SIL Open Font License, in `fonts/OFL.txt`). The kind of game was made popular by web games of around 2010; none of their names, art, story or levels are used.

All rights reserved; the source is public to read.

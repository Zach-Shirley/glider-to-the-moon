# Contract for the 3D sources (Blender -> PNG -> paint pass)

Output raw PNG, transparent, to `.tmp/raw/` (ignored by git). Scripts live in `tools/bake/blender/`.
Look: warm hand-painted storybook. Simple confident shapes, rounded edges, slightly exaggerated, real materials (planks, cloth folds, rivets). Warm key light from upper left-front, cool fill, soft shadowing. No photo-realism. A brush-stroke pass is applied afterwards by `tools/bake/paint.mjs`, so avoid fine noise.

**Craft.** Flies to the RIGHT (+x). Orthographic camera from the side, about 18 degrees above and 14 degrees toward the front, so both wings read. Same camera for every part. Canvas 1024x640, craft centre of gravity at the image centre, 100 px per metre, craft about 7 to 8 m long. Parts are stacked by the game in this order, each a separate PNG:
`s{1-5}_farwing_{even|broad|swept}_{1-3}`, `s{n}_tail_{1-3}`, `s{n}_engine_{steady|burst}_{1-3}`, `s{n}_body_{1-2}` (2 = polished and decorated; includes Juniper seated: small, goggles, orange scarf stub), `s{n}_nearwing_{shape}_{1-3}`, then gadgets that sit on any craft: `g_magnet, g_springs, g_scoop, g_sail, g_rod, g_chain, g_ram, g_secondwind`.
Level 1-3 differences must read at 90 px wide in play: bigger, more pieces, richer trim. Flame exits at the rear of the engine; record nozzle position per engine and scarf anchor per body in `art/craft.json` (pixels from centre).

**Launcher.** `launch_{1-5}`: slingshot of two apple trees -> wooden ramp and counterweight -> spring rail -> steam catapult -> star-glass cannon rail. 1024x640, launch point (craft centre at rest) at the image centre, ground line at y=520.

**Scenery props** at 60 px/m unless noted, base centre at bottom centre, trimmed: `beacon_{1-7}_{off|on}` (tall, about 24 m, each in its region's style, clear lamp at top; 40 px/m), `ferry` (the Marigold: airship ferry with warm windows, 30 m long, 32 px/m, facing left and centred), `windmill`, `farmhouse`, `cottage`, `stilthouse`, `jetty`, `sailboat`, `ropebridge`, `canyonhut`, `lightship`, `buoy`, `chalet`, `watchtower`, `skychapel`, `moonhut`, `telescope`.

**Hangar.** `hangar_{1-5}`: 1920x1080 opaque, a cosy workshop interior looking out through big open doors at the right onto sky, with a clear lit space in the middle for the craft (the game draws it there, about 900 px wide, centre at 50%, 52%). Same room, better equipped each stage. Doors' view may be plain warm sky.

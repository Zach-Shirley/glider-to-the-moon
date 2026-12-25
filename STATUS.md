# Status

Updated 2026-12-25. Live at https://zach-shirley.github.io/glider-to-the-moon/

**Works:** the whole game from first launch to ending: seven regions, five craft, seven upgrade tracks, eight gadgets, three wing shapes, two rockets, 21 keepsakes, 16 badges, and the Long Flight after the ending.

**Checked on 2026-12-23:** 16 rule tests; three flights each with mouse, keyboard and touch in real Chrome; saves (reload, export, import, damaged); the ending and the Long Flight; screens from 390x844 to 1366x768, sideways phone included; keyboard focus and labels; nothing fetched from outside.

**Pausing, checked on 2026-12-25:** a flight pauses when the window loses focus or leaves full screen, and one press on Keep flying resumes it (`node tools/pause.mjs`, or `node tools/pause.mjs touch`). F11 is handled but was not tested.

**Launch messages, checked on 2026-12-25:** a launch let go clearly too early or too late says so beside the glider, until three launches have gone well (`node tools/launch.mjs`: mouse, touch and keyboard at three screen sizes).

**Not checked:** a real phone, Safari or Firefox, the sound by ear (only measured), and how it feels to a person.

**Run it:** `node tools/serve.js`, then http://localhost:8391

## Simulated campaigns (2026-12-23)
| Player | Finished | Flights | Hours, with 20 to 28 s in the workshop each time | Longest run of flights with nothing to buy |
| --- | --- | --- | --- | --- |
| Careless | 1 of 1 | 111 | 2.0 | 2 |
| Normal | 3 of 3 | 83 | 1.6 | 2 |
| Skilled | 2 of 2 | 48 | 1.1 | 1 |

Pretend players are steadier than people, so expect a person to take longer.

Those are the final settings. Eight earlier normal runs averaged 75 flights and also all finished.

// All the words of the story.
export const INTRO = [
  { scene: 'orchard', text: 'The sky ferries used to steer by seven beacons, from our orchard all the way to the moon.' },
  { scene: 'peaks', text: 'One autumn night they went dark, the moon first. The last ferry, the Marigold, never came home. Grandfather was her captain.' },
  { scene: 'orchard', text: 'Gran says a ferry with no lights to follow just waits. So Juniper took two apple crates and a bedsheet, and started building.' },
];
// Shown in the workshop after each beacon is lit.
export const LIT = [
  { title: 'The orchard beacon is burning', text: 'Half the village came out in slippers to look at it. From the top you can see the lakes, and a second tower, dark.' },
  { title: 'Light over the lakes', text: 'The lantern makers rowed out to say the Marigold passed low that night, ringing her bell. She was heading for the canyons.' },
  { title: 'The canyon beacon is burning', text: 'A goat herder kept something for you: a page of the ferry log. "Lights out ahead. Going on by the stars." Past here is the storm.' },
  { title: 'A light on the Storm Sea', text: 'The lightship crew had not seen the shore for weeks. They cheered so loudly you heard it over the thunder.' },
  { title: 'The mountain beacon is burning', text: 'The watchman swears he hears a ferry bell on clear nights. He always points up.' },
  { title: 'Light above the clouds', text: 'Someone moored here, not long ago. The rope is Marigold yellow. Only one beacon left, and it is on the moon.' },
  { title: 'First Light', text: 'The oldest beacon wakes. One after another, seven lights line up across the dark.' },
];
export const KEEPS = {
  orchard: [['A captain’s glove', 'Left one. He always lost the left one.'], ['A paper bag of dried apple', 'Gran’s handwriting: "For the crossing."'], ['A ticket stub', 'Orchard to Moon, one way, punched twice by mistake.']],
  lakes: [['A blue lantern', 'Still warm, the lantern makers say. They say that about all of them.'], ['A child’s kite tail', 'Tied in a bow, the way you wrap a present.'], ['A tin whistle', 'It knows half of one song.']],
  canyon: [['A folded chart', 'Seven circles in pencil. The last is only a question mark.'], ['A pocket mirror', 'For signalling. The back is scratched from use.'], ['A page of the log', '"Passengers in good spirits. Soup low."']],
  storm: [['A brass button', 'Marigold on the front, a dent on the back.'], ['A cork float', 'Someone wrote "still here" on it.'], ['A rubber boot', 'Size nine. Grandfather is a ten. A mystery.']],
  peaks: [['A knitted hat', 'It has room for very large ears.'], ['A frozen postcard', '"The view is excellent. Please turn on the lights."'], ['A deck of cards', 'Every seven is missing.']],
  islands: [['A mooring rope', 'Yellow. Cut clean, not torn.'], ['A jar of cloud', 'The label says "do not open indoors".'], ['A small bell', 'The spare. So the big one is still aboard.']],
  moon: [['A teacup', 'Set down carefully, right way up.'], ['A garden stake', 'Labelled "marigolds, second try".'], ['The other glove', 'The left one was his favourite after all.']],
};
export const ENDING = [
  'Seven lights in a row, from the moon to the orchard.',
  'Behind the far ridge, a bell answers.',
  'The Marigold had found the only safe place in the dark, and waited there. They had planted a garden.',
  'She follows the lights down. Every one of them is yours.',
  'Grandfather asks who built the glider. Then he asks if he can have a go.',
];
// After a clearly mistimed launch.
export const TIPS = { early: 'Let go too early\nWait for the green', late: 'Held too long\nLet go on the green' };
export const HINTS = {
  aim: { mouse: 'Aim with the mouse. Hold the button to pull back. Let go on the green.', key: 'Hold Space to pull back. Let go on the green. Up and Down aim.', touch: 'Hold anywhere to pull back. Slide to aim. Let go on the green.' },
  steer: { mouse: 'Point where you want the nose to go.', key: 'Up climbs, Down dives.', touch: 'Drag up or down to steer.' },
  burn: { mouse: 'Hold the mouse button to fire the rocket.', key: 'Hold Space to fire the rocket.', touch: 'Hold Rocket to go faster.' },
};

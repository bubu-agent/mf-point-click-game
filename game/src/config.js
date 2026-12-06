// The fixed stage and the palette for Pip & the Moonlight Bakery.
// Everything is drawn on one 1280x720 canvas; the page scales it to the window.
export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 720;
export const FLOOR_Y = 560;
export const PIP_FLOOR_Y = 600;

// Warm night-bakery palette: deep blue night against golden oven light.
export const PALETTE = {
  wallTop: '#232c52',
  wallBottom: '#3a2f52',
  floorTop: '#6b4426',
  floorBottom: '#4a2d18',
  woodDark: '#5d3a1e',
  woodLight: '#8a5a30',
  brick: '#8a4a32',
  brickDark: '#6e3826',
  gold: '#ffb347',
  goldSoft: '#ffd98a',
  moon: '#f6ecd2',
  night: '#141a2e',
  cream: '#f7ead0',
  pipTeal: '#2e7f7a',
  marlaPurple: '#6b4a7a',
};

// Every clickable place in the bakery: its label, its painted rectangle, and
// where Pip stands (on the floor) to use it.
export const HOTSPOTS = [
  { id: 'window', label: 'Window', hint: 'Look out the window', x: 60, y: 70, w: 200, h: 230, standX: 170 },
  { id: 'pantry', label: 'Pantry door', hint: 'Open the pantry', x: 320, y: 200, w: 150, h: 360, standX: 395 },
  { id: 'table', label: 'Dough table', hint: 'Knead the dough', x: 520, y: 430, w: 290, h: 130, standX: 660 },
  { id: 'marla', label: 'Marla', hint: 'Talk to Marla', x: 600, y: 290, w: 140, h: 190, standX: 660 },
  { id: 'oven', label: 'Oven', hint: 'Look at the oven', x: 880, y: 180, w: 340, h: 380, standX: 1030 },
];

// The two things Pip carries. The strip always holds exactly two objects:
// the key hangs back on its hook once the pantry is open, and the empty
// bottle stays after the oil is poured, so the strip never drops below two.
export const ITEMS = {
  'brass-key': { name: 'Brass Key', blurb: 'The pantry key, warm from your pocket.' },
  'moonlight-jar': { name: 'Moonlight Jar', blurb: 'An empty jam jar, clean as a whistle.' },
  'sunseed-oil': { name: 'Sunseed Oil', blurb: 'Golden oil. It only catches moonlight.' },
  'glowing-jar': { name: 'Glowing Jar', blurb: 'Moonlight, caught and humming.' },
  'empty-bottle': { name: 'Empty Bottle', blurb: 'The oil bottle, drained to the last drop.' },
  'empty-jar': { name: 'Empty Jar', blurb: 'The jar, its moonlight spent.' },
};

// How fast Pip walks, and how long a typed line takes to appear.
export const WALK_SPEED = 260;
export const TYPEWRITER_MS_PER_CHAR = 18;
export const DIALOGUE_MIN_MS = 2600;

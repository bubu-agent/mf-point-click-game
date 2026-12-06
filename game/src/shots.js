// Screenshot scenes and the self-test, behind ?shot= and ?selftest=.
// Each scene sets a real game state — the same state a player reaches by
// playing — and the real renderer paints it, so a screenshot is a frame of
// the game itself. Nothing here is shown to a player who just opens the page.
import { createGameState, say } from './state.js';
import { hotspotById, talkToMarla, useOnHotspot } from './story.js';

/**
 * Set `state` to the named scene and return the screen to draw:
 * cover — the opening, Marla mid-speech, both pockets full;
 * pantry — the pantry open, oil taken, key back on its hook;
 * moonlight — the jar full of moonlight at the window;
 * win — the oven roaring, Marla celebrating.
 */
export function stageShot(name, state) {
  const fresh = createGameState();
  Object.assign(state, fresh);
  state.screen = 'play';
  if (name === 'pantry') {
    state.pipX = 395;
    state.pipFacing = -1;
    useOnHotspot(state, 'pantry', 'brass-key');
    state.dialogueShownAt = performance.now();
    state.typedChars = state.dialogue ? state.dialogue.text.length : 0;
    return;
  }
  if (name === 'moonlight') {
    state.pipX = 170;
    useOnHotspot(state, 'pantry', 'brass-key');
    useOnHotspot(state, 'window', 'moonlight-jar');
    state.dialogueShownAt = performance.now();
    state.typedChars = state.dialogue ? state.dialogue.text.length : 0;
    return;
  }
  if (name === 'win') {
    state.pipX = 1030;
    useOnHotspot(state, 'pantry', 'brass-key');
    useOnHotspot(state, 'oven', 'sunseed-oil');
    useOnHotspot(state, 'window', 'moonlight-jar');
    useOnHotspot(state, 'oven', 'glowing-jar');
    state.ovenGlow = 1;
    state.dialogueShownAt = performance.now();
    state.typedChars = state.dialogue ? state.dialogue.text.length : 0;
    return;
  }
  // cover (and anything else): the opening moment, Pip on the open floor
  // where the dialogue bar never hides him.
  state.pipX = 300;
  state.pipFacing = 1;
  state.hoveredHotspot = 'oven';
  talkToMarla(state);
  state.typedChars = state.dialogue ? state.dialogue.text.length : 0;
}

/**
 * Play the whole puzzle through the same handlers a player's clicks call,
 * and report PASS or FAIL into the page. Run with ?selftest=1 and read
 * document.title or the #selftest element.
 */
export function runSelfTest(state, log) {
  const checks = [];
  const check = (name, ok) => checks.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  const fresh = createGameState();
  Object.assign(state, fresh);
  state.screen = 'play';

  check('starts with two items', state.inventory.length === 2);
  check('starts with brass key', state.inventory.includes('brass-key'));
  check('starts with moonlight jar', state.inventory.includes('moonlight-jar'));

  talkToMarla(state);
  check('marla talks', state.dialogue !== null && state.dialogue.speaker === 'Marla');
  check('marla remembers first talk', state.talkedToMarla === true);

  useOnHotspot(state, 'oven', null);
  check('cold oven refuses to light', state.ovenLit === false);

  useOnHotspot(state, 'window', 'moonlight-jar');
  check('jar fills at window', state.inventory.includes('glowing-jar'));

  useOnHotspot(state, 'oven', 'glowing-jar');
  check('moonlight without oil does not light', state.ovenLit === false);

  // Fresh run, in the story's order.
  Object.assign(state, createGameState());
  state.screen = 'play';
  useOnHotspot(state, 'pantry', 'brass-key');
  check('pantry opens with key', state.pantryOpen === true);
  check('oil replaces key in strip', state.inventory.includes('sunseed-oil') && !state.inventory.includes('brass-key'));
  check('strip still holds two', state.inventory.length === 2);
  useOnHotspot(state, 'oven', 'sunseed-oil');
  check('oil pours into oven', state.oilInOven === true);
  check('bottle stays in strip', state.inventory.includes('empty-bottle'));
  useOnHotspot(state, 'window', 'moonlight-jar');
  check('jar glows after window', state.inventory.includes('glowing-jar'));
  useOnHotspot(state, 'oven', 'glowing-jar');
  check('oven lights with moonlight and oil', state.ovenLit === true);
  check('win screen shows', state.screen === 'win');
  check('strip still holds two at win', state.inventory.length === 2);
  check('steps were counted', state.steps >= 4);

  talkToMarla(state);
  check('marla remembers the win', state.dialogue !== null && /You did it/.test(state.dialogue.text));

  const failed = checks.filter((c) => c.startsWith('FAIL')).length;
  const result = failed === 0 ? 'SELFTEST PASS' : `SELFTEST FAIL (${failed})`;
  log(`${result}\n${checks.join('\n')}`);
  return failed === 0;
}

/** The hotspot Pip stands at, for the self-test's walk checks. */
export function standXFor(hotspotId) {
  const spot = hotspotById(hotspotId);
  return spot ? spot.standX : 0;
}

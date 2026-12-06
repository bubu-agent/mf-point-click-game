// The story: what happens when Pip talks, looks, or uses an object on a
// hotspot. The puzzle is solved from the story, not by combining everything
// with everything: Marla tells you the order — key, oil, moonlight — and
// each step only works where the story says it should.
import { countStep, hasItem, replaceItem, say } from './state.js';
import { HOTSPOTS } from './config.js';

/** Where Pip stands to use a hotspot. */
export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id);
}

/**
 * Marla talks. She remembers what Pip has already done, so her line changes
 * as the night goes on — she never repeats the opening speech once the
 * pantry is open, and she names what is still missing.
 */
export function talkToMarla(state) {
  countStep(state);
  if (state.ovenLit) {
    say(state, 'Marla', 'You did it, Pip! Key, oil, moonlight — just as I taught you. The festival loaf is saved, and dawn hasn\'t even broken yet.');
    return;
  }
  if (state.jarFilled) {
    say(state, 'Marla', 'That\'s it — moonlight in a jar! Now to the oven, quick, before it fades!');
    return;
  }
  if (state.oilInOven) {
    say(state, 'Marla', 'The oil waits in the oven. Now the window — catch the moonlight in your jar, and bring it back glowing.');
    return;
  }
  if (state.pantryOpen) {
    say(state, 'Marla', 'Oil in the oven first, then moonlight in the jar. In that order, mind — pour the oil before you catch the light, or the moonlight fades.');
    return;
  }
  if (!state.talkedToMarla) {
    state.talkedToMarla = true;
    say(state, 'Marla', 'Pip! The oven\'s gone cold and dawn is coming. The festival loaf must bake! The kindling and sunseed oil are locked in the pantry — the brass key is in your pocket. And listen: only moonlight will catch sunseed oil. Catch some in your jar at the window.');
    return;
  }
  say(state, 'Marla', 'The pantry, Pip — your key opens it. Oil in the oven, moonlight in the jar. That\'s the whole recipe.');
}

/**
 * Use the selected inventory item (or nothing) on a hotspot. Returns the
 * sound to play: 'use' for a puzzle step, 'pickup' for a take, 'talk' for
 * Marla, 'thud' for a wrong idea, 'none' for a plain look.
 */
export function useOnHotspot(state, hotspotId, itemId) {
  switch (hotspotId) {
    case 'marla':
      talkToMarla(state);
      return 'talk';
    case 'pantry':
      return useOnPantry(state, itemId);
    case 'oven':
      return useOnOven(state, itemId);
    case 'window':
      return useOnWindow(state, itemId);
    case 'table':
      return useOnTable(state, itemId);
    default:
      return 'none';
  }
}

function useOnPantry(state, itemId) {
  if (state.pantryOpen) {
    countStep(state);
    say(state, 'Pip', 'The pantry stands open. Jars of jam, sacks of flour — and the key hangs back on its hook, where Marla likes it.');
    return 'none';
  }
  if (itemId === 'brass-key') {
    countStep(state);
    state.pantryOpen = true;
    // The key goes back on its hook; the oil takes its place in the strip.
    replaceItem(state, 'brass-key', 'sunseed-oil');
    say(state, 'Pip', 'The pantry swings open! Sunseed oil, golden as sunrise. Marla will want the key back on its hook — done.', [
      { speaker: 'Marla', text: 'There\'s my oil! Now pour it in the oven, Pip. Then the window, for the moonlight.' },
    ]);
    return 'pickup';
  }
  countStep(state);
  say(state, 'Pip', 'Locked tight. Marla keeps the pantry key... wait — it\'s in my pocket. The brass key!');
  return 'thud';
}

function useOnOven(state, itemId) {
  if (state.ovenLit) {
    countStep(state);
    say(state, 'Pip', 'The oven hums warm and golden. The festival loaf is rising nicely in there.');
    return 'none';
  }
  if (itemId === 'glowing-jar') {
    if (!state.oilInOven) {
      countStep(state);
      say(state, 'Pip', 'Moonlight, but nothing to catch it. The oven needs the sunseed oil first — Marla said so.');
      return 'thud';
    }
    countStep(state);
    state.ovenLit = true;
    replaceItem(state, 'glowing-jar', 'empty-jar');
    state.screen = 'win';
    say(state, 'Marla', 'Look at it burn! Moonlight caught the oil — the oven\'s alive again!', [
      { speaker: 'Pip', text: 'The festival loaf is saved. Dawn can come now — we\'re ready for it.' },
    ]);
    return 'win';
  }
  if (itemId === 'sunseed-oil') {
    countStep(state);
    state.oilInOven = true;
    replaceItem(state, 'sunseed-oil', 'empty-bottle');
    say(state, 'Pip', 'The oil glugs into the oven, golden and slow. It waits there, cold — it needs a spark only moonlight can give.');
    return 'use';
  }
  if (itemId === 'moonlight-jar') {
    countStep(state);
    say(state, 'Pip', 'The jar is empty. An empty jar lights nothing — it needs moonlight first, from the window.');
    return 'thud';
  }
  if (itemId === 'brass-key') {
    countStep(state);
    say(state, 'Pip', 'The oven has no keyhole. Keys open pantries, not ovens.');
    return 'thud';
  }
  countStep(state);
  if (state.oilInOven) {
    say(state, 'Pip', 'Cold as a winter pond, even with the oil in it. Only moonlight will light sunseed oil.');
  } else {
    say(state, 'Pip', 'The oven is stone cold. The last ember died hours ago — it needs oil, and a spark of moonlight.');
  }
  return 'none';
}

function useOnWindow(state, itemId) {
  if (itemId === 'moonlight-jar') {
    countStep(state);
    state.jarFilled = true;
    replaceItem(state, 'moonlight-jar', 'glowing-jar');
    say(state, 'Pip', 'The jar fills with moonlight — it hums in my hand, pale and bright. A moon-moth taps the glass, jealous.');
    return 'pickup';
  }
  if (itemId === 'glowing-jar') {
    countStep(state);
    say(state, 'Pip', 'The jar is already full of moonlight. Best not spill a drop — it\'s for the oven.');
    return 'none';
  }
  countStep(state);
  say(state, 'Pip', 'Moonlight pours through the window, fat and bright. A moon-moth flutters against the glass, drawn to the light.');
  return 'none';
}

function useOnTable(state, itemId) {
  if (itemId) {
    countStep(state);
    say(state, 'Pip', 'Not on the dough. The dough only wants flour, hands, and a warm oven.');
    return 'thud';
  }
  countStep(state);
  if (!state.doughKneaded) {
    state.doughKneaded = true;
    say(state, 'Pip', 'I knead the dough — push, fold, turn. It sighs under my hands, soft as a cloud. It just needs the oven\'s warmth now.');
  } else if (state.ovenLit) {
    say(state, 'Pip', 'The dough is rising beautifully in the oven\'s warmth. It smells like morning already.');
  } else {
    say(state, 'Pip', 'The dough waits, patient as ever. It needs a warm oven — and the oven needs oil and moonlight.');
  }
  return 'none';
}

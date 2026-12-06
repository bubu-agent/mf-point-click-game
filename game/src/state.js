// The game's memory: what Pip carries, what has happened, and what Marla
// remembers. Everything the story branches on lives here, in one place.
import { ITEMS, PIP_FLOOR_Y } from './config.js';

/** A fresh game: Pip by the door, key and empty jar in his pockets. */
export function createGameState() {
  return {
    screen: 'title', // title | play | win
    pipX: 300,
    pipY: PIP_FLOOR_Y,
    pipFacing: 1,
    walkingTo: null, // { x, then } — a walk with something to do on arrival
    walkPhase: 0,
    inventory: ['brass-key', 'moonlight-jar'],
    selectedItem: null,
    talkedToMarla: false,
    pantryOpen: false,
    oilInOven: false,
    jarFilled: false,
    ovenLit: false,
    doughKneaded: false,
    steps: 0,
    dialogue: null, // { speaker, text, queue }
    dialogueShownAt: 0,
    typedChars: 0,
    queuedErrand: null, // { hotspotId, itemId, standX } — the next errand, while Pip walks
    hoveredHotspot: null,
    hoveredItem: null,
    moth: 0, // the moon-moth's flutter, 0..1 around the window
    ovenGlow: 0, // 0 cold, 1 roaring — eases toward its target
  };
}

/** The two objects in the strip, by id. The strip always holds two. */
export function inventoryItems(state) {
  return state.inventory.map((id) => ({ id, ...ITEMS[id] }));
}

/** Swap one carried object for another, keeping the strip at two. */
export function replaceItem(state, oldId, newId) {
  const at = state.inventory.indexOf(oldId);
  if (at === -1) return false;
  state.inventory[at] = newId;
  if (state.selectedItem === oldId) state.selectedItem = null;
  return true;
}

/** Take an object out of the strip (only used when another goes in). */
export function removeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at === -1) return false;
  state.inventory.splice(at, 1);
  if (state.selectedItem === id) state.selectedItem = null;
  return true;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** One meaningful action happened: the win screen counts these. */
export function countStep(state) {
  state.steps += 1;
}

/** Show a line in the dialogue bar, with more lines queued behind it. */
export function say(state, speaker, text, queue) {
  state.dialogue = { speaker, text, queue: queue ?? [] };
  state.dialogueShownAt = performance.now();
  state.typedChars = 0;
}

/** Advance the dialogue: finish typing, then the next queued line, then close. */
export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d) return false;
  if (state.typedChars < d.text.length) {
    state.typedChars = d.text.length;
    return true;
  }
  if (d.queue.length > 0) {
    const next = d.queue.shift();
    state.dialogue = { speaker: next.speaker, text: next.text, queue: d.queue };
    state.dialogueShownAt = performance.now();
    state.typedChars = 0;
    return true;
  }
  state.dialogue = null;
  return true;
}

/** The line as typed so far (typewriter effect). */
export function visibleDialogueText(state, now) {
  const d = state.dialogue;
  if (!d) return '';
  return d.text.slice(0, state.typedChars);
}

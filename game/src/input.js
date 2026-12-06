// Clicks, hovers and keys: the pointer answers at once — a hovered hotspot
// gets a label and a pointer cursor, a selected object waits to be used, and
// Pip walks to what was clicked before the action fires.
import { HOTSPOTS, STAGE_HEIGHT, STAGE_WIDTH } from './config.js';
import { advanceDialogue } from './state.js';
import { hotspotById, useOnHotspot } from './story.js';
import { inventorySlotRect } from './render.js';
import { walkPipTo } from './walk.js';

/**
 * Wire the canvas up. `hooks` is what the game does with a click:
 * onHotspot(id, selectedItem) walks Pip there and acts on arrival,
 * onSelectItem(id) picks an inventory object up or puts it down,
 * onAdvance() moves the dialogue on, onStart() leaves the title screen,
 * onRestart() starts a fresh game from the win screen.
 */
export function createInput(canvas, state, hooks, playSound) {
  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * STAGE_HEIGHT,
    };
  }

  function hotspotAt(x, y) {
    for (const h of HOTSPOTS) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function inventoryIndexAt(x, y) {
    for (let i = 0; i < state.inventory.length; i += 1) {
      const r = inventorySlotRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  }

  function inDialogueBar(x, y) {
    return state.dialogue !== null && x >= 90 && x <= STAGE_WIDTH - 90 && y >= 12 && y <= 116;
  }

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toStage(event);
    const hotspot = state.screen === 'play' ? hotspotAt(x, y) : null;
    state.hoveredHotspot = hotspot ? hotspot.id : null;
    const itemIndex = inventoryIndexAt(x, y);
    state.hoveredItem = itemIndex === -1 ? null : state.inventory[itemIndex];
    canvas.style.cursor = hotspot || itemIndex !== -1 ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    state.hoveredHotspot = null;
    state.hoveredItem = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toStage(event);
    if (state.screen === 'title') {
      hooks.onStart();
      return;
    }
    if (state.screen === 'win') {
      if (state.dialogue) advanceDialogue(state);
      return;
    }
    // An open line never swallows an inventory click: picking an object up
    // dismisses the line and selects the object in the same click.
    const itemIndex = inventoryIndexAt(x, y);
    if (itemIndex !== -1) {
      const id = state.inventory[itemIndex];
      if (state.dialogue) advanceDialogue(state);
      hooks.onSelectItem(id);
      return;
    }
    if (state.dialogue && (inDialogueBar(x, y) || !hotspotAt(x, y))) {
      advanceDialogue(state);
      return;
    }
    const hotspot = hotspotAt(x, y);
    if (!hotspot) return;
    const itemId = state.selectedItem;
    const spot = hotspotById(hotspot.id);
    // Pip is already on his way: remember this errand for when he arrives,
    // instead of dropping it — the latest click wins the queue.
    if (state.walkingTo) {
      state.queuedErrand = { hotspotId: hotspot.id, itemId, standX: spot.standX };
      return;
    }
    runErrand(hotspot.id, itemId, spot.standX);
  });

  /** Walk Pip to a hotspot and do the thing there, then run any queued errand. */
  function runErrand(hotspotId, itemId, standX) {
    walkPipTo(state, standX, () => {
      const sound = useOnHotspot(state, hotspotId, itemId);
      playSound(sound);
      hooks.onAction();
      const next = state.queuedErrand;
      state.queuedErrand = null;
      if (next) runErrand(next.hotspotId, next.itemId, next.standX);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      state.selectedItem = null;
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (state.screen === 'title') hooks.onStart();
      else if (state.dialogue) advanceDialogue(state);
      else if (state.screen === 'win') hooks.onRestart();
      return;
    }
    if ((event.key === 'r' || event.key === 'R') && state.screen === 'win') {
      hooks.onRestart();
      return;
    }
    if (event.key === '1' || event.key === '2') {
      const index = Number(event.key) - 1;
      if (state.inventory[index]) hooks.onSelectItem(state.inventory[index]);
    }
  });

  return { toStage, hotspotAt, inventoryIndexAt };
}

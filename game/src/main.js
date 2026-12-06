// Boot and the one loop: the world advances in fixed 1/60 s steps, Pip
// walks, the moth flutters, the oven's glow eases toward its target, and the
// renderer paints what is there. The game moves between three screens:
// title, play and win.
//
// ?shot=cover|pantry|moonlight|win stages that scene instead of running the
// loop, paints it twice and sets window.__shotReady for a screenshot.
// ?selftest=1 plays the whole puzzle through the click handlers and writes
// PASS or FAIL into the page.
import { STAGE_HEIGHT, STAGE_WIDTH, TYPEWRITER_MS_PER_CHAR } from './config.js';
import { advanceDialogue, createGameState } from './state.js';
import { stepWalk } from './walk.js';
import { createInput } from './input.js';
import { playSound } from './audio.js';
import { drawGame } from './render.js';
import { runSelfTest, stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT);
  canvas.width = STAGE_WIDTH;
  canvas.height = STAGE_HEIGHT;
  canvas.style.width = `${Math.floor(STAGE_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(STAGE_HEIGHT * scale)}px`;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const state = createGameState();
// Test hook: the CDP playtest reads the live state through this.
window.__gameState = state;

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  stageShot(name, state);
  let painted = 0;
  function paint() {
    drawGame(ctx, state, performance.now());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runSelfTestMode() {
  const pre = document.createElement('pre');
  pre.id = 'selftest';
  pre.style.cssText = 'position:fixed;left:0;top:0;color:#fff;background:#000;font:14px monospace;white-space:pre-wrap;';
  document.body.appendChild(pre);
  const ok = runSelfTest(state, (text) => {
    pre.textContent = text;
    document.title = text.split('\n')[0];
  });
  drawGame(ctx, state, performance.now());
  window.__shotReady = true;
  return ok;
}

function runGame() {
  createInput(canvas, state, {
    onStart() {
      state.screen = 'play';
      playSound('talk');
      announce('Playing. Click the oven, the pantry, the window, the dough table or Marla.');
    },
    onSelectItem(id) {
      state.selectedItem = state.selectedItem === id ? null : id;
      if (state.selectedItem) announce(`Holding ${id}. Click a hotspot to use it.`);
    },
    onAction() {
      if (state.screen === 'win') announce(`The oven is lit! Solved in ${state.steps} steps. Press R to play again.`);
      else if (state.dialogue) announce(`${state.dialogue.speaker}: ${state.dialogue.text}`);
    },
    onRestart() {
      const fresh = createGameState();
      Object.assign(state, fresh);
      state.screen = 'play';
      announce('Playing again.');
    },
  }, playSound);

  let accumulator = 0;
  let last = performance.now();

  function step(now) {
    // Typewriter: reveal the dialogue line a character at a time.
    if (state.dialogue) {
      const elapsed = now - state.dialogueShownAt;
      state.typedChars = Math.min(
        state.dialogue.text.length,
        Math.floor(elapsed / TYPEWRITER_MS_PER_CHAR),
      );
    }
    stepWalk(state, STEP);
    // Ambient motion: the moth, the oven glow easing toward lit or cold.
    state.moth = (state.moth + STEP / 6) % 1;
    const targetGlow = state.ovenLit ? 1 : 0;
    state.ovenGlow += (targetGlow - state.ovenGlow) * Math.min(1, STEP * 2);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      step(now);
      accumulator -= STEP;
    }
    drawGame(ctx, state, now);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });

  announce('Pip and the Moonlight Bakery. Click anywhere to begin.');
  requestAnimationFrame(frame);
}

if (selftest) runSelfTestMode();
else if (shot) runShot(shot);
else runGame();

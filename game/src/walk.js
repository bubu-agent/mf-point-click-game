// Pip's walk: he ambles to the hotspot he was sent to, with a little bob,
// and only then does the thing he was sent to do — walking and using answer
// at once, the way a point and click game should feel.
import { PIP_FLOOR_Y, WALK_SPEED } from './config.js';

/** Send Pip walking to `x`; when he arrives, run `then` and clear the walk. */
export function walkPipTo(state, x, then) {
  state.walkingTo = { x, then };
  state.pipFacing = x >= state.pipX ? 1 : -1;
}

/** Advance the walk by `dt` seconds. Returns true while still walking. */
export function stepWalk(state, dt) {
  const walk = state.walkingTo;
  if (!walk) return false;
  const distance = walk.x - state.pipX;
  const stride = WALK_SPEED * dt;
  if (Math.abs(distance) <= stride) {
    state.pipX = walk.x;
    state.walkingTo = null;
    state.walkPhase = 0;
    const then = walk.then;
    if (then) then();
    return false;
  }
  state.pipX += Math.sign(distance) * stride;
  state.pipFacing = Math.sign(distance);
  state.walkPhase += dt * 10;
  return true;
}

/** True while Pip is on his way somewhere. */
export function isWalking(state) {
  return state.walkingTo !== null;
}

/** The little bob while he walks; 0 when he stands still. */
export function walkBob(state) {
  if (!state.walkingTo) return 0;
  return Math.abs(Math.sin(state.walkPhase)) * -5;
}

/** Pip's feet stay on the floor line. */
export function pipFeetY(state) {
  return PIP_FLOOR_Y + walkBob(state);
}

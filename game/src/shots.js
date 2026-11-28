// Gobble Escape — the screenshot scenes behind ?shot=start|play|end. Each one
// plays the real rules forward from a fresh world for a fixed number of steps,
// steered by a simple autopilot (jump the obstacle ahead, slide under a low
// knife, chase corn), so the frame is what a short game really looks like and
// the same seed always gives the same frame.

import { STEP } from './config.js';
import { EVENT_OVER, KIND_KNIFE_FALL, KIND_KNIFE_LOW } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 30;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** The next obstacle the turkey is about to meet, if any. */
function nextThreat(state) {
  const turkey = state.turkey;
  let best = null;
  for (const obstacle of state.obstacles) {
    if (obstacle.x + obstacle.width < turkey.x - 10) continue;
    if (best === null || obstacle.x < best.x) best = obstacle;
  }
  return best;
}

/**
 * Steer the turkey: jump when a jumpable obstacle is close, slide under a low
 * knife, stay put otherwise. `skill` 1 plays well; 0 never jumps, so the
 * turkey is caught and the end screen shows.
 */
function autopilot(state, skill) {
  if (skill === 0) return { left: false, right: false, jump: false, slide: false };
  const turkey = state.turkey;
  const threat = nextThreat(state);
  const command = { left: false, right: false, jump: false, slide: false };
  if (threat === null) return command;
  const gap = threat.x - (turkey.x + 40);
  const speed = state.speed;
  // Jump late, not early: the turkey is only high enough to clear an
  // obstacle during the middle of its jump, so it jumps about 0.15 s before
  // the obstacle reaches it (gap ≈ 12 + speed * 0.15). Jumping sooner lands
  // the turkey on top of the obstacle as it passes underneath.
  const jumpLead = 12 + speed * 0.15;
  if (threat.kind === KIND_KNIFE_LOW) {
    // Slide late, not early: the slide lasts 0.8 s and the knife needs about
    // 0.77 s to pass once it is 120 px away, so sliding sooner stands the
    // turkey back up while the blade is still overhead.
    command.slide = gap < 120 && gap > -20;
    return command;
  }
  if (threat.kind === KIND_KNIFE_FALL) {
    if (threat.y < 200) {
      // Still falling above us: step back out from under it.
      command.left = threat.x > turkey.x - 20 && threat.x < turkey.x + 90;
      return command;
    }
    // It has landed and sticks in the ground: jump it like a fence.
    command.jump = turkey.grounded && gap < jumpLead && gap > -10;
    return command;
  }
  // Jumpable obstacle: jump when the gap matches the jump's reach.
  command.jump = turkey.grounded && gap < jumpLead && gap > -10;
  return command;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, { left: false, right: false, jump: false, slide: false });
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const clumsy = name === 'end';
  const limit = clumsy ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const skill = clumsy ? 0 : 1;
  for (let index = 0; index < limit / STEP; index += 1) {
    if (world.step(STEP, autopilot(world.state, skill)) & EVENT_OVER) break;
  }
  const over = world.state.over !== null;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}

export { SAMPLE };

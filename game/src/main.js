// Gobble Escape — bootstrap: canvas scaling, the title / play / over screens,
// the game loop and the deterministic screenshot scenes (?shot=start|play|end).

import { STEP, VIEW } from './config.js';
import { GobbleWorld, EVENT_CORN, EVENT_GOLDEN, EVENT_HIT, EVENT_OVER, EVENT_SPOTTED } from './world.js';
import { createSoundBank } from './audio.js';
import { createInput } from './input.js';
import { drawGame, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

const world = new GobbleWorld(seed);
const sounds = createSoundBank();
const input = createInput(canvas);

let screen = SCREEN_TITLE;
let best = 0;
let paused = false;
let buttons = {};
let lastAnnounce = '';
let shotStaged = false;

function announce(text) {
  if (text === lastAnnounce) return;
  lastAnnounce = text;
  status.textContent = text;
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

function commandFromInput() {
  const command = {
    left: input.held('ArrowLeft') || input.held('KeyA'),
    right: input.held('ArrowRight') || input.held('KeyD'),
    jump: input.wasPressed('Space') || input.wasPressed('ArrowUp') || input.wasPressed('KeyW'),
    slide: input.held('ArrowDown') || input.held('KeyS'),
  };
  // A click anywhere on the canvas jumps; holding the lower half slides.
  if (input.pointerPressed()) {
    const position = input.pointerPosition();
    if (position !== null) {
      if (position.y > VIEW.height * 0.72) command.slide = true;
      else command.jump = true;
    }
  }
  return command;
}

function pointInButton(position, box) {
  return (
    position !== null &&
    box !== undefined &&
    position.x >= box.x &&
    position.x <= box.x + box.width &&
    position.y >= box.y &&
    position.y <= box.y + box.height
  );
}

function handleButtons() {
  const position = input.pointerPosition();
  if (position === null) return false;
  if (screen === SCREEN_TITLE && pointInButton(position, buttons.start)) {
    startRun();
    return true;
  }
  if (screen === SCREEN_OVER && pointInButton(position, buttons.restart)) {
    startRun();
    return true;
  }
  return false;
}

function startRun() {
  world.reset();
  screen = SCREEN_PLAY;
  paused = false;
  sounds.unlock();
  sounds.click();
  announce('Run started. Jump the fences and ovens, slide under the knives.');
}

function endRun() {
  screen = SCREEN_OVER;
  best = Math.max(best, world.state.score);
  if (world.state.over === 'escaped') sounds.escaped();
  else sounds.caught();
  announce(
    world.state.over === 'escaped'
      ? `Escaped! Score ${world.state.score}. Press R to run again.`
      : `Caught! Score ${world.state.score}. Press R to run again.`,
  );
}

function playEvents(events) {
  if (events & EVENT_CORN) sounds.corn();
  if (events & EVENT_GOLDEN) sounds.golden();
  if (events & EVENT_HIT) sounds.hit();
  if (events & EVENT_SPOTTED) sounds.spotted();
  if (events & EVENT_OVER) endRun();
}

function frame() {
  const command = commandFromInput();

  if (input.wasPressed('KeyM')) {
    const muted = sounds.toggleMute();
    announce(muted ? 'Sound muted.' : 'Sound on.');
  }
  if (input.wasPressed('KeyR') && screen !== SCREEN_TITLE) startRun();
  if (input.wasPressed('KeyP') && screen === SCREEN_PLAY) {
    paused = !paused;
    announce(paused ? 'Paused.' : 'Resumed.');
  }

  if (screen === SCREEN_TITLE) {
    // The title scene idles: the world strolls behind the menu.
    world.step(STEP, { left: false, right: false, jump: false, slide: false });
    if (input.wasPressed('Space') || input.wasPressed('Enter')) {
      startRun();
    } else {
      handleButtons();
    }
  } else if (screen === SCREEN_PLAY) {
    if (!paused) {
      const events = world.step(STEP, command);
      playEvents(events);
    }
  } else if (screen === SCREEN_OVER) {
    if (input.wasPressed('Space') || input.wasPressed('Enter')) {
      startRun();
    } else {
      handleButtons();
    }
  }

  buttons = drawGame(ctx, screen, world.state, best) || {};
  input.endFrame();
  requestAnimationFrame(frame);
}

function stageScreenshot() {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = staged.best;
  if (screen === SCREEN_OVER) best = Math.max(best, world.state.score);
  buttons = drawGame(ctx, screen, world.state, best) || {};
  announce(
    screen === SCREEN_TITLE
      ? 'Gobble Escape title screen.'
      : screen === SCREEN_OVER
        ? 'Gobble Escape end screen.'
        : 'Gobble Escape in play.',
  );
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

if (shotName !== null) {
  // Screenshot mode: stage one deterministic frame and stop. No loop, no
  // sound, no input — the same seed always renders the same picture.
  stageScreenshot();
  shotStaged = true;
} else {
  requestAnimationFrame(frame);
}

export { shotStaged };

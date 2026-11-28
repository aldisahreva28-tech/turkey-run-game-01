// Gobble Escape — keyboard and mouse input. The canvas reports logical
// coordinates (960x540) so clicks work at any window size.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let pointer = null;
  let pointerDown = false;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 960 / rect.width;
    const scaleY = 540 / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function onKeyDown(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    keys.add(event.code);
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function onPointerDown(event) {
    pointerDown = true;
    pointer = toLogical(event);
    event.preventDefault();
  }

  function onPointerUp(event) {
    pointerDown = false;
    pointer = toLogical(event);
  }

  function onPointerMove(event) {
    if (pointerDown) pointer = toLogical(event);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointermove', onPointerMove);

  return {
    held(code) {
      return keys.has(code);
    },
    /** True once for each fresh key press; consumed at the end of a frame. */
    wasPressed(code) {
      return pressed.has(code);
    },
    /** True once for a fresh pointer press on the canvas. */
    pointerPressed() {
      const value = pointerDown && pointer !== null;
      return value;
    },
    pointerPosition() {
      return pointer;
    },
    pointerIsDown() {
      return pointerDown;
    },
    /** Clear one-shot presses after the frame consumed them. */
    endFrame() {
      pressed.clear();
      pointer = null;
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointermove', onPointerMove);
    },
  };
}

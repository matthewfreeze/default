/**
 * input.js
 * Centralised keyboard and mouse/touch input tracking.
 * Other modules read from the exported `Input` object each frame.
 */

const Input = {
  keys: {},        // currently held keys by KeyboardEvent.code
  justPressed: {}, // keys pressed this frame (cleared each update)
  mouseClicked: false,

  _pendingClick: false,
};

function initInput() {
  window.addEventListener('keydown', (e) => {
    if (!Input.keys[e.code]) {
      Input.justPressed[e.code] = true;
    }
    Input.keys[e.code] = true;
    // Prevent arrow keys scrolling the page
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code)) {
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', (e) => {
    Input.keys[e.code] = false;
  });

  window.addEventListener('click', () => {
    Input._pendingClick = true;
  });

  // Touch support
  window.addEventListener('touchstart', () => {
    Input._pendingClick = true;
  }, { passive: true });
}

/**
 * Called at the start of each frame to flush per-frame state.
 */
function updateInput() {
  Input.justPressed = {};
  Input.mouseClicked = Input._pendingClick;
  Input._pendingClick = false;
}

/** Convenience helpers */
const isDown  = (code) => !!Input.keys[code];
const wasPressed = (code) => !!Input.justPressed[code];

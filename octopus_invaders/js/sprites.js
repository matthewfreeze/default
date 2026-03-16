/**
 * sprites.js
 * Pixel-art sprite definitions and drawing routines for all octopus types
 * and the player ship. Sprites are defined as 2D arrays of 0/1 values
 * and rendered as colored rectangles scaled to the desired size.
 */

// ─── Pixel art data (11×9 grid, 1 = filled, 0 = empty) ──────────────────────

/**
 * Small octopus — tightly bunched, 2 curly tentacles each side.
 * Frame A / Frame B for animation.
 */
const SPRITE_SMALL_A = [
  [0,0,0,1,1,1,1,0,0,0],
  [0,0,1,1,1,1,1,1,0,0],
  [0,1,0,1,0,0,1,0,1,0],
  [0,1,1,1,1,1,1,1,1,0],
  [0,0,1,0,1,1,0,1,0,0],
  [0,0,0,1,0,0,1,0,0,0],
  [0,0,1,0,0,0,0,1,0,0],
  [0,1,0,0,0,0,0,0,1,0],
  [0,0,0,0,0,0,0,0,0,0],
];
const SPRITE_SMALL_B = [
  [0,0,0,1,1,1,1,0,0,0],
  [0,0,1,1,1,1,1,1,0,0],
  [0,1,0,1,0,0,1,0,1,0],
  [0,1,1,1,1,1,1,1,1,0],
  [0,0,1,0,1,1,0,1,0,0],
  [0,0,1,0,0,0,0,1,0,0],
  [0,1,0,0,0,0,0,0,1,0],
  [0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0],
];

/**
 * Medium octopus — wider head, 3 tentacle tips each side.
 */
const SPRITE_MEDIUM_A = [
  [0,0,1,1,1,1,1,1,0,0],
  [0,1,1,1,1,1,1,1,1,0],
  [1,1,0,1,0,0,1,0,1,1],
  [1,1,1,1,1,1,1,1,1,1],
  [0,1,1,0,1,1,0,1,1,0],
  [0,0,1,0,0,0,0,1,0,0],
  [0,1,0,1,0,0,1,0,1,0],
  [1,0,0,0,0,0,0,0,0,1],
  [0,0,0,0,0,0,0,0,0,0],
];
const SPRITE_MEDIUM_B = [
  [0,0,1,1,1,1,1,1,0,0],
  [0,1,1,1,1,1,1,1,1,0],
  [1,1,0,1,0,0,1,0,1,1],
  [1,1,1,1,1,1,1,1,1,1],
  [0,1,1,0,1,1,0,1,1,0],
  [0,1,0,0,0,0,0,0,1,0],
  [1,0,1,0,0,0,0,1,0,1],
  [0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0],
];

/**
 * Large octopus — bulbous dome, long dangling tentacles.
 */
const SPRITE_LARGE_A = [
  [0,0,0,1,1,1,1,0,0,0],
  [0,0,1,1,1,1,1,1,0,0],
  [0,1,1,1,1,1,1,1,1,0],
  [1,1,0,1,0,0,1,0,1,1],
  [1,1,1,1,1,1,1,1,1,1],
  [1,0,1,1,0,0,1,1,0,1],
  [1,0,0,1,0,0,1,0,0,1],
  [0,1,0,0,0,0,0,0,1,0],
  [1,0,0,0,0,0,0,0,0,1],
];
const SPRITE_LARGE_B = [
  [0,0,0,1,1,1,1,0,0,0],
  [0,0,1,1,1,1,1,1,0,0],
  [0,1,1,1,1,1,1,1,1,0],
  [1,1,0,1,0,0,1,0,1,1],
  [1,1,1,1,1,1,1,1,1,1],
  [1,0,1,1,0,0,1,1,0,1],
  [0,1,0,1,0,0,1,0,1,0],
  [1,0,0,0,0,0,0,0,0,1],
  [0,1,0,0,0,0,0,0,1,0],
];

/**
 * Boss octopus — crown-like spikes, menacing eyes, 8 tentacles.
 */
const SPRITE_BOSS_A = [
  [0,1,0,1,0,0,1,0,1,0],
  [0,1,1,1,1,1,1,1,1,0],
  [1,1,1,1,1,1,1,1,1,1],
  [1,1,0,1,0,0,1,0,1,1],
  [1,1,1,1,1,1,1,1,1,1],
  [1,0,1,0,1,1,0,1,0,1],
  [1,0,0,1,0,0,1,0,0,1],
  [0,1,0,0,1,1,0,0,1,0],
  [1,0,1,0,0,0,0,1,0,1],
];
const SPRITE_BOSS_B = [
  [0,1,0,1,0,0,1,0,1,0],
  [0,1,1,1,1,1,1,1,1,0],
  [1,1,1,1,1,1,1,1,1,1],
  [1,1,0,1,0,0,1,0,1,1],
  [1,1,1,1,1,1,1,1,1,1],
  [0,1,0,1,1,1,1,0,1,0],
  [1,0,1,0,0,0,0,1,0,1],
  [0,1,0,1,0,0,1,0,1,0],
  [1,0,0,0,0,0,0,0,0,1],
];

/**
 * Player ship — arrow pointing upward.
 */
const SPRITE_PLAYER = [
  [0,0,0,0,1,0,0,0,0],
  [0,0,0,1,1,1,0,0,0],
  [0,0,0,1,1,1,0,0,0],
  [0,0,1,1,1,1,1,0,0],
  [0,1,1,1,1,1,1,1,0],
  [1,1,1,1,1,1,1,1,1],
  [1,1,0,1,1,1,0,1,1],
  [1,0,0,1,1,1,0,0,1],
];

// ─── Sprite registry ─────────────────────────────────────────────────────────

const SPRITES = {
  small:  [SPRITE_SMALL_A,  SPRITE_SMALL_B],
  medium: [SPRITE_MEDIUM_A, SPRITE_MEDIUM_B],
  large:  [SPRITE_LARGE_A,  SPRITE_LARGE_B],
  boss:   [SPRITE_BOSS_A,   SPRITE_BOSS_B],
  player: [SPRITE_PLAYER],
};

/**
 * Draws a pixel-art sprite centered at (cx, cy).
 * @param {CanvasRenderingContext2D} ctx
 * @param {number[][]} grid  - 2D array of 0/1 values
 * @param {number} cx        - center x
 * @param {number} cy        - center y
 * @param {number} pixelSize - size of each "pixel" in canvas units
 * @param {string} color     - fill color
 * @param {number} [alpha]   - optional alpha (0–1)
 */
function drawSprite(ctx, grid, cx, cy, pixelSize, color, alpha = 1) {
  const rows = grid.length;
  const cols = grid[0].length;
  const totalW = cols * pixelSize;
  const totalH = rows * pixelSize;
  const ox = cx - totalW / 2;
  const oy = cy - totalH / 2;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c]) {
        ctx.fillRect(
          Math.round(ox + c * pixelSize),
          Math.round(oy + r * pixelSize),
          pixelSize,
          pixelSize
        );
      }
    }
  }
  ctx.restore();
}

/**
 * Draws a sprite with a glow/bloom effect using shadow blur.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number[][]} grid
 * @param {number} cx
 * @param {number} cy
 * @param {number} pixelSize
 * @param {string} color
 * @param {number} glowBlur   - shadow blur amount
 * @param {string} [glowColor]
 */
function drawSpriteGlow(ctx, grid, cx, cy, pixelSize, color, glowBlur, glowColor) {
  ctx.save();
  ctx.shadowBlur = glowBlur;
  ctx.shadowColor = glowColor || color;
  drawSprite(ctx, grid, cx, cy, pixelSize, color);
  ctx.restore();
}

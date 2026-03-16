/**
 * config.js
 * Central configuration for Octopus Invaders.
 * Tune gameplay, visuals, and difficulty here without touching game logic.
 */

const CONFIG = {

  // ─── Canvas ───────────────────────────────────────────────────────────────
  CANVAS: {
    WIDTH: 800,
    HEIGHT: 600,
    BG_COLOR: '#000010',
  },

  // ─── Player ───────────────────────────────────────────────────────────────
  PLAYER: {
    WIDTH: 40,
    HEIGHT: 24,
    SPEED: 280,           // px/sec
    SHOOT_COOLDOWN: 0.25, // seconds between shots
    START_HEALTH: 5,
    MAX_HEALTH: 5,
    BULLET_SPEED: 500,    // px/sec
    COLOR: '#00ffcc',
    BULLET_COLOR: '#00ffcc',
    SPAWN_Y_OFFSET: 60,   // distance from bottom
    INVINCIBLE_DURATION: 1.5, // seconds after being hit
  },

  // ─── Enemies ──────────────────────────────────────────────────────────────
  ENEMIES: {
    COLS: 10,
    ROWS: 4,
    COL_GAP: 60,          // horizontal spacing between enemies
    ROW_GAP: 50,          // vertical spacing between rows
    START_X: 80,          // left edge of formation
    START_Y: 100,         // top edge of formation
    BASE_SPEED: 40,       // px/sec horizontal
    SPEED_INCREMENT: 5,   // extra speed per level
    DROP_AMOUNT: 20,      // px to drop when hitting wall
    SHOOT_INTERVAL_MIN: 0.5, // min seconds between enemy shots
    SHOOT_INTERVAL_MAX: 2.5, // max seconds between enemy shots
    BULLET_SPEED: 220,    // px/sec downward
    BULLET_COLOR: '#ff4444',

    // Type definitions — row index maps to type
    TYPES: [
      {
        id: 'small',
        label: 'Small Octo',
        points: 10,
        color: '#88aaff',
        size: 32,       // sprite scale (pixels)
        health: 1,
        shootWeight: 1, // relative probability of shooting
      },
      {
        id: 'medium',
        label: 'Medium Octo',
        points: 20,
        color: '#cc88ff',
        size: 36,
        health: 1,
        shootWeight: 1.5,
      },
      {
        id: 'large',
        label: 'Large Octo',
        points: 30,
        color: '#ff8844',
        size: 40,
        health: 2,
        shootWeight: 2,
      },
      {
        id: 'boss',
        label: 'Boss Octo',
        points: 50,
        color: '#ff2255',
        size: 44,
        health: 3,
        shootWeight: 3,
      },
    ],
  },

  // ─── Combo ────────────────────────────────────────────────────────────────
  COMBO: {
    DECAY_SECONDS: 3.0,   // seconds before combo resets after last kill
    MULTIPLIER_STEP: 0.5, // extra score multiplier per combo count
  },

  // ─── Unleash Meter ────────────────────────────────────────────────────────
  UNLEASH: {
    MAX: 100,
    GAIN_PER_KILL: 8,
    GAIN_PER_COMBO: 3,    // extra gain per combo count on kill
    DURATION: 5.0,        // seconds the unleash lasts
    BULLET_COLOR: '#ffff00',
    BULLET_SPEED: 700,
    SHOOT_COOLDOWN: 0.08, // rapid fire during unleash
    SCORE_MULTIPLIER: 3,
  },

  // ─── HUD ──────────────────────────────────────────────────────────────────
  HUD: {
    Y: 40,
    FONT_SIZE: 20,
    FONT: '20px monospace',
    COLOR: '#ffffff',
    DIM_COLOR: '#888888',
    HEALTH_BAR: {
      X: 20,
      Y_OFFSET: 24, // distance from bottom
      WIDTH: 200,
      HEIGHT: 14,
      BG_COLOR: '#333333',
      FILL_COLOR: '#00ff88',
      DANGER_COLOR: '#ff3300',
      DANGER_THRESHOLD: 0.3, // fraction below which bar turns red
    },
    UNLEASH_BAR: {
      X: 580,
      Y_OFFSET: 24,
      WIDTH: 200,
      HEIGHT: 14,
      BG_COLOR: '#333333',
      FILL_COLOR: '#ffdd00',
      ACTIVE_COLOR: '#ff8800',
    },
  },

  // ─── Screens ──────────────────────────────────────────────────────────────
  SCREENS: {
    TITLE_FONT: 'bold 52px monospace',
    TITLE_COLOR: '#00ffcc',
    TITLE_GLOW_COLOR: '#00ffcc',
    TITLE_GLOW_BLUR_MAX: 40,
    TITLE_GLOW_SPEED: 2.0, // pulse cycles per second
    SUBTITLE_FONT: '22px monospace',
    CLICK_FONT: '24px monospace',
    CLICK_BLINK_SPEED: 1.2,
    OVERLAY_COLOR: 'rgba(0,0,16,0.88)',
    GAMEOVER_SHAKE_INTENSITY: 12,
    GAMEOVER_SHAKE_DURATION: 0.8,
    PREVIEW_Y: 240,     // y center for octopus type preview row
    PREVIEW_SCALE: 2.5, // multiplier for sprite size in preview
    PREVIEW_GAP: 140,   // horizontal spacing between previews
  },

  // ─── Stars (background) ───────────────────────────────────────────────────
  STARS: {
    COUNT: 120,
    MIN_SPEED: 10,
    MAX_SPEED: 60,
    MIN_SIZE: 1,
    MAX_SIZE: 2.5,
  },

  // ─── Level Progression ────────────────────────────────────────────────────
  LEVEL: {
    CLEAR_BONUS: 500,   // bonus points for clearing a wave
  },
};

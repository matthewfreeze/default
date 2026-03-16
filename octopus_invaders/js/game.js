/**
 * game.js
 * Main game loop, state machine, and collision wiring.
 * States: 'start' | 'playing' | 'paused' | 'gameover'
 */

// ─── State machine ────────────────────────────────────────────────────────────

const GameState = {
  START:    'start',
  PLAYING:  'playing',
  PAUSED:   'paused',
  GAMEOVER: 'gameover',
};

// ─── Game ─────────────────────────────────────────────────────────────────────

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx    = canvas.getContext('2d');

    this.state   = GameState.START;
    this.score   = 0;
    this.level   = 1;
    this.kills   = 0;
    this.combo   = 1;
    this.comboTimer = 0;

    this.bullets  = [];
    this.player   = new Player();
    this.enemies  = new EnemyFormation();
    this.stars    = new StarField();
    this.hud      = new HUD();
    this.screens  = new ScreenManager();

    this.lastTime = 0;

    // Bind loop
    this._loop = this._loop.bind(this);
  }

  start() {
    initInput();
    requestAnimationFrame(this._loop);
  }

  _loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05); // cap at 50ms
    this.lastTime = timestamp;

    updateInput();
    this.screens.update(dt);
    this.stars.update(dt);

    switch (this.state) {
      case GameState.START:    this._updateStart(dt);    break;
      case GameState.PLAYING:  this._updatePlaying(dt);  break;
      case GameState.PAUSED:   this._updatePaused(dt);   break;
      case GameState.GAMEOVER: this._updateGameOver(dt); break;
    }

    this._draw();
    requestAnimationFrame(this._loop);
  }

  // ─── State: START ─────────────────────────────────────────────────────────

  _updateStart(dt) {
    if (Input.mouseClicked || wasPressed('Space') || wasPressed('Enter')) {
      this._beginGame();
    }
  }

  _beginGame() {
    this.score  = 0;
    this.level  = 1;
    this.kills  = 0;
    this.combo  = 1;
    this.comboTimer = 0;
    this.bullets = [];
    this.player.reset();
    this.hud.displayScore = 0;
    this.enemies.spawnWave(this.level);
    this.state = GameState.PLAYING;
  }

  // ─── State: PLAYING ───────────────────────────────────────────────────────

  _updatePlaying(dt) {
    // Pause toggle
    if (wasPressed('Escape')) {
      this.state = GameState.PAUSED;
      return;
    }

    // Unleash activation
    if (wasPressed('KeyU')) {
      this.player.tryUnleash();
    }

    // Update player
    this.player.update(dt, this.bullets);

    // Update bullets
    updateBullets(this.bullets, dt);

    // Update enemies
    this.enemies.update(dt, this.bullets);

    // Combo decay
    this.comboTimer -= dt;
    if (this.comboTimer <= 0 && this.combo > 1) {
      this.combo = 1;
    }

    // HUD score scroll
    this.hud.update(this.score, dt);

    // ── Collision: player bullets → enemies
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      if (!b.fromPlayer) continue;

      const result = this.enemies.checkBulletHit(b);
      if (result.hit) {
        this.bullets.splice(i, 1);
        if (result.points > 0) {
          // Award points with combo multiplier
          const multiplier = 1 + (this.combo - 1) * CONFIG.COMBO.MULTIPLIER_STEP;
          const points = Math.round(result.points * multiplier *
            (this.player.unleashActive ? CONFIG.UNLEASH.SCORE_MULTIPLIER : 1));
          this.score += points;
          this.kills++;

          // Combo boost
          this.combo++;
          this.comboTimer = CONFIG.COMBO.DECAY_SECONDS;

          // Unleash meter fill
          const unleashGain = CONFIG.UNLEASH.GAIN_PER_KILL +
            CONFIG.UNLEASH.GAIN_PER_COMBO * (this.combo - 1);
          this.player.gainUnleash(unleashGain);
        }
      }
    }

    // ── Collision: enemy bullets → player
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      if (b.fromPlayer) continue;
      if (bulletHitsRect(b, this.player.x, this.player.y, this.player.w, this.player.h)) {
        this.bullets.splice(i, 1);
        if (this.player.hit()) {
          this._triggerGameOver();
          return;
        }
        // Getting hit resets combo
        this.combo = 1;
        this.comboTimer = 0;
      }
    }

    // ── Wave cleared
    if (this.enemies.isEmpty) {
      this.score += CONFIG.LEVEL.CLEAR_BONUS;
      this.level++;
      this.bullets = this.bullets.filter(b => b.fromPlayer); // clear enemy bullets
      this.enemies.spawnWave(this.level);
    }

    // ── Enemies reached the bottom — instant death
    if (this.enemies.hasReachedBottom(this.player.y)) {
      this._triggerGameOver();
    }
  }

  _triggerGameOver() {
    this.screens.triggerShake();
    this.state = GameState.GAMEOVER;
  }

  // ─── State: PAUSED ────────────────────────────────────────────────────────

  _updatePaused(dt) {
    if (wasPressed('Escape')) {
      this.state = GameState.PLAYING;
    }
  }

  // ─── State: GAME OVER ─────────────────────────────────────────────────────

  _updateGameOver(dt) {
    if (Input.mouseClicked || wasPressed('Space') || wasPressed('Enter')) {
      this._beginGame();
    }
  }

  // ─── Draw ─────────────────────────────────────────────────────────────────

  _draw() {
    const ctx = this.ctx;
    const W = CONFIG.CANVAS.WIDTH;
    const H = CONFIG.CANVAS.HEIGHT;

    // Background
    ctx.fillStyle = CONFIG.CANVAS.BG_COLOR;
    ctx.fillRect(0, 0, W, H);

    // Stars (always visible)
    this.stars.draw(ctx);

    // Screen-specific overlays / gameplay
    switch (this.state) {
      case GameState.START:
        this.screens.drawStart(ctx);
        break;

      case GameState.PLAYING:
      case GameState.PAUSED:
        this.enemies.draw(ctx);
        drawBullets(ctx, this.bullets);
        this.player.draw(ctx);
        this.hud.draw(ctx, {
          score: this.score,
          level: this.level,
          combo: this.combo,
          player: this.player,
        });
        if (this.state === GameState.PAUSED) {
          this.screens.drawPause(ctx);
        }
        break;

      case GameState.GAMEOVER:
        // Draw frozen game world underneath
        this.enemies.draw(ctx);
        drawBullets(ctx, this.bullets);
        this.player.draw(ctx);
        this.screens.drawGameOver(ctx, {
          score: this.score,
          level: this.level,
          kills: this.kills,
        });
        break;
    }
  }
}

// ─── Bootstrap ────────────────────────────────────────────────────────────────

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  canvas.width  = CONFIG.CANVAS.WIDTH;
  canvas.height = CONFIG.CANVAS.HEIGHT;
  const game = new Game(canvas);
  game.start();
});

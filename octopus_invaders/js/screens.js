/**
 * screens.js
 * Renders the start screen, game-over screen, and pause overlay.
 * Each screen is stateless except for the time-driven animations
 * tracked inside the ScreenManager instance.
 */

class ScreenManager {
  constructor() {
    this.time = 0;           // accumulated time for animations
    this.shakeTimer = 0;     // game-over screen shake countdown
    this.shakeIntensity = 0;
  }

  /** Called every frame regardless of game state to advance animation clocks. */
  update(dt) {
    this.time += dt;
    if (this.shakeTimer > 0) this.shakeTimer -= dt;
  }

  triggerShake() {
    this.shakeTimer = CONFIG.SCREENS.GAMEOVER_SHAKE_DURATION;
    this.shakeIntensity = CONFIG.SCREENS.GAMEOVER_SHAKE_INTENSITY;
  }

  // ─── START SCREEN ──────────────────────────────────────────────────────────

  drawStart(ctx) {
    const scfg = CONFIG.SCREENS;
    const W = CONFIG.CANVAS.WIDTH;
    const H = CONFIG.CANVAS.HEIGHT;

    // Dark overlay
    ctx.fillStyle = scfg.OVERLAY_COLOR;
    ctx.fillRect(0, 0, W, H);

    // Pulsing title glow
    const pulse = 0.5 + 0.5 * Math.sin(this.time * Math.PI * 2 * scfg.TITLE_GLOW_SPEED);
    const glowBlur = pulse * scfg.TITLE_GLOW_BLUR_MAX;

    ctx.save();
    ctx.font = scfg.TITLE_FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowBlur = glowBlur;
    ctx.shadowColor = scfg.TITLE_GLOW_COLOR;
    ctx.fillStyle = scfg.TITLE_COLOR;
    ctx.fillText('OCTOPUS INVADERS', W / 2, 110);
    ctx.restore();

    // Decorative divider
    ctx.strokeStyle = '#00ffcc44';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, 148);
    ctx.lineTo(W - 60, 148);
    ctx.stroke();

    // Preview: all 4 octopus types
    this._drawPreviewRow(ctx);

    // Type labels under each preview
    this._drawPreviewLabels(ctx);

    // "CLICK TO START" blinking
    const blink = Math.sin(this.time * Math.PI * 2 * scfg.CLICK_BLINK_SPEED) > 0;
    if (blink) {
      ctx.save();
      ctx.font = scfg.CLICK_FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 14;
      ctx.shadowColor = '#ffffff';
      ctx.fillText('CLICK TO START', W / 2, H - 90);
      ctx.restore();
    }

    // Controls hint
    ctx.font = '15px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#888888';
    ctx.fillText('← → / A D  Move    SPACE / Z  Shoot    U  Unleash    ESC  Pause', W / 2, H - 50);
  }

  _drawPreviewRow(ctx) {
    const scfg = CONFIG.SCREENS;
    const W = CONFIG.CANVAS.WIDTH;
    const types = CONFIG.ENEMIES.TYPES;
    const totalW = (types.length - 1) * scfg.PREVIEW_GAP;
    const startX = W / 2 - totalW / 2;
    const y = scfg.PREVIEW_Y;

    for (let i = 0; i < types.length; i++) {
      const type = types[i];
      const cx = startX + i * scfg.PREVIEW_GAP;
      const spriteFrames = SPRITES[type.id];
      // Alternate frame based on time for animation
      const frameIdx = Math.floor(this.time * 2) % spriteFrames.length;
      const grid = spriteFrames[frameIdx];
      const pixelSize = Math.round((type.size * scfg.PREVIEW_SCALE) / grid[0].length);

      ctx.save();
      ctx.shadowBlur = 14 + 8 * Math.sin(this.time * 3 + i);
      ctx.shadowColor = type.color;
      drawSprite(ctx, grid, cx, y, pixelSize, type.color);
      ctx.restore();

      // Points label
      ctx.font = '14px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = type.color;
      ctx.fillText(`${type.points} PTS`, cx, y + type.size * scfg.PREVIEW_SCALE / 2 + 18);
    }
  }

  _drawPreviewLabels(ctx) {
    const scfg = CONFIG.SCREENS;
    const W = CONFIG.CANVAS.WIDTH;
    const types = CONFIG.ENEMIES.TYPES;
    const totalW = (types.length - 1) * scfg.PREVIEW_GAP;
    const startX = W / 2 - totalW / 2;
    const y = scfg.PREVIEW_Y;

    for (let i = 0; i < types.length; i++) {
      const type = types[i];
      const cx = startX + i * scfg.PREVIEW_GAP;
      ctx.font = '13px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#aaaaaa';
      ctx.fillText(type.label.toUpperCase(), cx, y + type.size * scfg.PREVIEW_SCALE / 2 + 38);
    }
  }

  // ─── PAUSE SCREEN ──────────────────────────────────────────────────────────

  drawPause(ctx) {
    const W = CONFIG.CANVAS.WIDTH;
    const H = CONFIG.CANVAS.HEIGHT;
    const scfg = CONFIG.SCREENS;

    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.font = 'bold 44px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ffffff';
    ctx.fillText('PAUSED', W / 2, H / 2 - 30);
    ctx.restore();

    ctx.font = '20px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#aaaaaa';
    ctx.fillText('Press ESC to resume', W / 2, H / 2 + 20);
  }

  // ─── GAME OVER SCREEN ──────────────────────────────────────────────────────

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ score, level, kills }} stats
   */
  drawGameOver(ctx, stats) {
    const W = CONFIG.CANVAS.WIDTH;
    const H = CONFIG.CANVAS.HEIGHT;
    const scfg = CONFIG.SCREENS;

    // Screen shake offset
    let ox = 0, oy = 0;
    if (this.shakeTimer > 0) {
      const t = this.shakeTimer / scfg.GAMEOVER_SHAKE_DURATION;
      ox = (Math.random() * 2 - 1) * this.shakeIntensity * t;
      oy = (Math.random() * 2 - 1) * this.shakeIntensity * t;
    }

    ctx.save();
    ctx.translate(ox, oy);

    // Dark overlay
    ctx.fillStyle = 'rgba(0,0,12,0.90)';
    ctx.fillRect(-Math.abs(ox) - 10, -Math.abs(oy) - 10, W + 20, H + 20);

    // Title
    ctx.font = 'bold 54px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ff2244';
    ctx.shadowBlur = 30;
    ctx.shadowColor = '#ff2244';
    ctx.fillText('GAME OVER', W / 2, 130);
    ctx.shadowBlur = 0;

    // Stats box
    const boxW = 380, boxH = 180;
    const boxX = W / 2 - boxW / 2;
    const boxY = 200;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.strokeStyle = '#444444';
    ctx.lineWidth = 1;
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.font = '22px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 0;

    const lines = [
      [`FINAL SCORE`, `${stats.score}`],
      [`LEVEL REACHED`, `${stats.level}`],
      [`ENEMIES KILLED`, `${stats.kills}`],
    ];
    lines.forEach(([label, value], i) => {
      const ly = boxY + 36 + i * 50;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#888888';
      ctx.fillText(label, boxX + 24, ly);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(value, boxX + boxW - 24, ly);
    });

    // "CLICK TO RESTART" blinking
    const blink = Math.sin(this.time * Math.PI * 2 * scfg.CLICK_BLINK_SPEED) > 0;
    if (blink) {
      ctx.save();
      ctx.font = '26px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 14;
      ctx.shadowColor = '#ffffff';
      ctx.fillText('CLICK TO RESTART', W / 2, H - 90);
      ctx.restore();
    }

    ctx.restore();
  }
}

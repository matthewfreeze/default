/**
 * hud.js
 * Heads-up display: score, level, combo counter, health bar,
 * and the unleash power meter.
 */

class HUD {
  constructor() {
    this.displayScore = 0; // animated score that catches up to real score
  }

  /**
   * Smoothly scroll display score toward actual score.
   * @param {number} actualScore
   * @param {number} dt
   */
  update(actualScore, dt) {
    const diff = actualScore - this.displayScore;
    if (diff > 0) {
      this.displayScore += Math.min(diff, Math.max(1, diff * 8) * dt);
    } else {
      this.displayScore = actualScore;
    }
  }

  /**
   * Draw all HUD elements.
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ score, level, combo, player }} state
   */
  draw(ctx, state) {
    const hcfg = CONFIG.HUD;
    const W = CONFIG.CANVAS.WIDTH;
    const H = CONFIG.CANVAS.HEIGHT;

    // ── Top bar ─────────────────────────────────────────────────────────────
    ctx.font = hcfg.FONT;
    ctx.textBaseline = 'middle';

    // Score — top left
    ctx.fillStyle = hcfg.COLOR;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(this.displayScore)}`, 20, hcfg.Y);

    // Level — top center
    ctx.textAlign = 'center';
    ctx.fillText(`LEVEL ${state.level}`, W / 2, hcfg.Y);

    // Combo — top right
    ctx.textAlign = 'right';
    if (state.combo >= 2) {
      const pulse = 0.7 + 0.3 * Math.sin(Date.now() / 120);
      ctx.fillStyle = `rgba(255,220,0,${pulse})`;
      ctx.fillText(`×${state.combo} COMBO`, W - 20, hcfg.Y);
    } else {
      ctx.fillStyle = hcfg.DIM_COLOR;
      ctx.fillText(`×1`, W - 20, hcfg.Y);
    }

    // ── Health bar — bottom left ─────────────────────────────────────────────
    const hb = hcfg.HEALTH_BAR;
    const hbY = H - hb.Y_OFFSET - hb.HEIGHT;
    const fraction = Math.max(0, state.player.health / state.player.maxHealth);
    const fillColor = fraction <= hb.DANGER_THRESHOLD ? hb.DANGER_COLOR : hb.FILL_COLOR;

    // Label
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = hcfg.COLOR;
    ctx.fillText('HP', hb.X, hbY - 10);

    // Background
    ctx.fillStyle = hb.BG_COLOR;
    ctx.fillRect(hb.X, hbY, hb.WIDTH, hb.HEIGHT);

    // Fill
    ctx.fillStyle = fillColor;
    ctx.shadowBlur = fraction <= hb.DANGER_THRESHOLD ? 8 : 4;
    ctx.shadowColor = fillColor;
    ctx.fillRect(hb.X, hbY, Math.floor(hb.WIDTH * fraction), hb.HEIGHT);
    ctx.shadowBlur = 0;

    // Border
    ctx.strokeStyle = '#555555';
    ctx.lineWidth = 1;
    ctx.strokeRect(hb.X, hbY, hb.WIDTH, hb.HEIGHT);

    // Individual pip markers
    for (let i = 1; i < state.player.maxHealth; i++) {
      const pipX = hb.X + (hb.WIDTH / state.player.maxHealth) * i;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pipX, hbY);
      ctx.lineTo(pipX, hbY + hb.HEIGHT);
      ctx.stroke();
    }

    // ── Unleash bar — bottom right ───────────────────────────────────────────
    const ub = hcfg.UNLEASH_BAR;
    const ubY = H - ub.Y_OFFSET - ub.HEIGHT;
    const unleashFrac = Math.min(1, state.player.unleash / CONFIG.UNLEASH.MAX);
    const ubColor = state.player.unleashActive ? ub.ACTIVE_COLOR : ub.FILL_COLOR;

    // Label
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = state.player.unleashActive
      ? ubColor
      : (unleashFrac >= 1 ? ubColor : hcfg.COLOR);

    const unleashLabel = state.player.unleashActive
      ? 'UNLEASHED!'
      : (unleashFrac >= 1 ? 'UNLEASH [U]' : 'UNLEASH');
    ctx.fillText(unleashLabel, ub.X, ubY - 10);

    // Background
    ctx.fillStyle = ub.BG_COLOR;
    ctx.fillRect(ub.X, ubY, ub.WIDTH, ub.HEIGHT);

    // Fill with glow when full or active
    if (unleashFrac > 0) {
      ctx.fillStyle = ubColor;
      if (state.player.unleashActive || unleashFrac >= 1) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = ubColor;
      }
      ctx.fillRect(ub.X, ubY, Math.floor(ub.WIDTH * unleashFrac), ub.HEIGHT);
      ctx.shadowBlur = 0;
    }

    // Border
    ctx.strokeStyle = '#555555';
    ctx.lineWidth = 1;
    ctx.strokeRect(ub.X, ubY, ub.WIDTH, ub.HEIGHT);

    // Reset
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.font = '10px monospace';
  }
}

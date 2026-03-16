/**
 * stars.js
 * Scrolling parallax starfield background renderer.
 */

class StarField {
  constructor() {
    this.stars = [];
    this._init();
  }

  _init() {
    const cfg = CONFIG.STARS;
    for (let i = 0; i < cfg.COUNT; i++) {
      this.stars.push(this._make(true));
    }
  }

  _make(randomY = false) {
    const cfg = CONFIG.STARS;
    const speed = cfg.MIN_SPEED + Math.random() * (cfg.MAX_SPEED - cfg.MIN_SPEED);
    return {
      x: Math.random() * CONFIG.CANVAS.WIDTH,
      y: randomY ? Math.random() * CONFIG.CANVAS.HEIGHT : -2,
      size: cfg.MIN_SIZE + Math.random() * (cfg.MAX_SIZE - cfg.MIN_SIZE),
      speed,
      alpha: 0.3 + (speed / cfg.MAX_SPEED) * 0.7,
    };
  }

  update(dt) {
    for (const s of this.stars) {
      s.y += s.speed * dt;
      if (s.y > CONFIG.CANVAS.HEIGHT + 4) {
        Object.assign(s, this._make(false));
      }
    }
  }

  draw(ctx) {
    for (const s of this.stars) {
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(s.x, s.y, s.size, s.size);
      ctx.restore();
    }
  }
}

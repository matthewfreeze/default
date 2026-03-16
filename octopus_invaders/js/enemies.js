/**
 * enemies.js
 * Enemy formation management: spawning, movement, shooting AI,
 * hit detection, and per-enemy animation state.
 */

class EnemyFormation {
  constructor() {
    this.enemies = [];
    this.dx = 1; // horizontal direction
    this.speed = 0;
    this.shootTimer = 0;
    this.animFrame = 0;
    this.animTimer = 0;
    this.ANIM_INTERVAL = 0.5; // seconds between sprite frame flips
  }

  /**
   * Spawn a full wave.
   * @param {number} level - current level (1-based)
   */
  spawnWave(level) {
    const cfg = CONFIG.ENEMIES;
    this.enemies = [];
    this.dx = 1;
    this.speed = cfg.BASE_SPEED + (level - 1) * cfg.SPEED_INCREMENT;

    for (let row = 0; row < cfg.ROWS; row++) {
      const typeIdx = Math.min(row, cfg.TYPES.length - 1);
      const type = cfg.TYPES[typeIdx];
      for (let col = 0; col < cfg.COLS; col++) {
        this.enemies.push({
          x: cfg.START_X + col * cfg.COL_GAP,
          y: cfg.START_Y + row * cfg.ROW_GAP,
          typeIdx,
          type,
          health: type.health,
          alive: true,
          frame: 0,
          // slight per-enemy random shoot offset
          shootOffset: Math.random(),
        });
      }
    }
    this._resetShootTimer();
  }

  get aliveEnemies() {
    return this.enemies.filter(e => e.alive);
  }

  get isEmpty() {
    return this.aliveEnemies.length === 0;
  }

  _resetShootTimer() {
    const cfg = CONFIG.ENEMIES;
    this.shootTimer = cfg.SHOOT_INTERVAL_MIN +
      Math.random() * (cfg.SHOOT_INTERVAL_MAX - cfg.SHOOT_INTERVAL_MIN);
  }

  update(dt, bullets) {
    const cfg = CONFIG.ENEMIES;
    const alive = this.aliveEnemies;
    if (alive.length === 0) return;

    // Speed scales up as enemies are thinned out
    const fraction = alive.length / (cfg.ROWS * cfg.COLS);
    const currentSpeed = this.speed * (1 + (1 - fraction) * 1.5);

    // Animate sprites
    this.animTimer += dt;
    if (this.animTimer >= this.ANIM_INTERVAL) {
      this.animTimer = 0;
      this.animFrame = 1 - this.animFrame;
      for (const e of this.enemies) e.frame = this.animFrame;
    }

    // Move formation
    let hitWall = false;
    for (const e of alive) {
      e.x += this.dx * currentSpeed * dt;
    }

    // Check wall collision
    const leftEdge  = Math.min(...alive.map(e => e.x - e.type.size / 2));
    const rightEdge = Math.max(...alive.map(e => e.x + e.type.size / 2));

    if (rightEdge >= CONFIG.CANVAS.WIDTH || leftEdge <= 0) {
      this.dx *= -1;
      for (const e of alive) e.y += cfg.DROP_AMOUNT;
      hitWall = true;
    }

    // Enemy shooting
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this._fireShot(alive, bullets);
      this._resetShootTimer();
    }

    return hitWall;
  }

  /** Pick a shooter weighted by type and bottom row preference */
  _fireShot(alive, bullets) {
    const cfg = CONFIG.ENEMIES;
    // Build column bottom map — only bottom-most in each column shoots
    const colMap = {};
    for (const e of alive) {
      const col = e.x; // use x as column key (enemies aligned)
      if (!colMap[col] || e.y > colMap[col].y) {
        colMap[col] = e;
      }
    }
    const shooters = Object.values(colMap);
    if (shooters.length === 0) return;

    // Weighted random selection
    const totalWeight = shooters.reduce((s, e) => s + e.type.shootWeight, 0);
    let r = Math.random() * totalWeight;
    let shooter = shooters[0];
    for (const e of shooters) {
      r -= e.type.shootWeight;
      if (r <= 0) { shooter = e; break; }
    }

    bullets.push({
      x: shooter.x, y: shooter.y + shooter.type.size / 2,
      vx: 0, vy: cfg.BULLET_SPEED,
      w: 4, h: 12,
      color: cfg.BULLET_COLOR,
      fromPlayer: false,
    });
  }

  /**
   * Check collision of a bullet against enemies.
   * @returns {{ hit: boolean, enemy: object|null, points: number }}
   */
  checkBulletHit(bullet) {
    for (const e of this.aliveEnemies) {
      const hs = e.type.size / 2;
      if (
        bullet.x > e.x - hs && bullet.x < e.x + hs &&
        bullet.y > e.y - hs && bullet.y < e.y + hs
      ) {
        e.health -= (bullet.damage || 1);
        if (e.health <= 0) {
          e.alive = false;
          return { hit: true, enemy: e, points: e.type.points };
        }
        return { hit: true, enemy: e, points: 0 }; // hit but not killed
      }
    }
    return { hit: false, enemy: null, points: 0 };
  }

  /** Check if any enemy has reached the player's y level */
  hasReachedBottom(playerY) {
    return this.aliveEnemies.some(e => e.y + e.type.size / 2 >= playerY - 20);
  }

  draw(ctx) {
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const type = e.type;
      const spriteFrames = SPRITES[type.id];
      const grid = spriteFrames[e.frame % spriteFrames.length];
      const pixelSize = Math.max(1, Math.floor(type.size / grid[0].length));
      drawSpriteGlow(ctx, grid, e.x, e.y, pixelSize, type.color, 4, type.color);
    }
  }
}

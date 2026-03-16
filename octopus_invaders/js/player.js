/**
 * player.js
 * Player ship — movement, shooting, health, invincibility frames,
 * and the unleash power meter.
 */

class Player {
  constructor() {
    this.reset();
  }

  reset() {
    const cfg = CONFIG.PLAYER;
    const canvasCfg = CONFIG.CANVAS;
    this.x = canvasCfg.WIDTH / 2;
    this.y = canvasCfg.HEIGHT - cfg.SPAWN_Y_OFFSET;
    this.w = cfg.WIDTH;
    this.h = cfg.HEIGHT;
    this.health = cfg.START_HEALTH;
    this.maxHealth = cfg.MAX_HEALTH;
    this.shootTimer = 0;
    this.invincibleTimer = 0;

    // Unleash meter
    this.unleash = 0;
    this.unleashActive = false;
    this.unleashTimer = 0;
  }

  /** @returns {boolean} true if a bullet was fired */
  update(dt, bullets) {
    const cfg = CONFIG.PLAYER;
    const unleashCfg = CONFIG.UNLEASH;

    // Movement
    let dx = 0;
    if (isDown('ArrowLeft')  || isDown('KeyA')) dx -= 1;
    if (isDown('ArrowRight') || isDown('KeyD')) dx += 1;
    this.x += dx * cfg.SPEED * dt;
    this.x = Math.max(this.w / 2, Math.min(CONFIG.CANVAS.WIDTH - this.w / 2, this.x));

    // Invincibility countdown
    if (this.invincibleTimer > 0) this.invincibleTimer -= dt;

    // Unleash active countdown
    if (this.unleashActive) {
      this.unleashTimer -= dt;
      if (this.unleashTimer <= 0) {
        this.unleashActive = false;
        this.unleash = 0;
      }
    }

    // Shooting
    this.shootTimer -= dt;
    const shooting = isDown('Space') || isDown('KeyZ') || isDown('ArrowUp');
    const cooldown = this.unleashActive ? unleashCfg.SHOOT_COOLDOWN : cfg.SHOOT_COOLDOWN;
    if (shooting && this.shootTimer <= 0) {
      this.shootTimer = cooldown;
      const speed  = this.unleashActive ? unleashCfg.BULLET_SPEED : cfg.BULLET_SPEED;
      const color  = this.unleashActive ? unleashCfg.BULLET_COLOR : cfg.BULLET_COLOR;
      const damage = this.unleashActive ? unleashCfg.SCORE_MULTIPLIER : 1;
      bullets.push({
        x: this.x, y: this.y - this.h / 2,
        vy: -speed, vx: 0,
        w: 4, h: 12,
        color, fromPlayer: true, damage,
      });
      return true;
    }
    return false;
  }

  /** Try to activate unleash if meter is full */
  tryUnleash() {
    if (this.unleash >= CONFIG.UNLEASH.MAX && !this.unleashActive) {
      this.unleashActive = true;
      this.unleashTimer = CONFIG.UNLEASH.DURATION;
      return true;
    }
    return false;
  }

  gainUnleash(amount) {
    if (!this.unleashActive) {
      this.unleash = Math.min(CONFIG.UNLEASH.MAX, this.unleash + amount);
    }
  }

  /** Apply damage; returns true if player died */
  hit() {
    if (this.invincibleTimer > 0) return false;
    this.health -= 1;
    this.invincibleTimer = CONFIG.PLAYER.INVINCIBLE_DURATION;
    return this.health <= 0;
  }

  get isInvincible() {
    return this.invincibleTimer > 0;
  }

  draw(ctx) {
    const cfg = CONFIG.PLAYER;
    // Blink during invincibility
    if (this.isInvincible && Math.floor(this.invincibleTimer * 8) % 2 === 0) return;

    const pixelSize = Math.floor(this.w / SPRITES.player[0][0].length);
    const color = this.unleashActive ? CONFIG.UNLEASH.BULLET_COLOR : cfg.COLOR;
    const glow  = this.unleashActive ? 20 : 6;
    drawSpriteGlow(ctx, SPRITES.player[0], this.x, this.y, pixelSize, color, glow, color);
  }
}

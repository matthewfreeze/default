/**
 * bullets.js
 * Bullet pool management and rendering.
 * Both player and enemy bullets live in the same array to simplify iteration.
 */

/**
 * Move all bullets and cull those that have left the canvas.
 * @param {object[]} bullets - mutable bullet array
 * @param {number} dt
 */
function updateBullets(bullets, dt) {
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y < -20 || b.y > CONFIG.CANVAS.HEIGHT + 20 ||
        b.x < -20 || b.x > CONFIG.CANVAS.WIDTH  + 20) {
      bullets.splice(i, 1);
    }
  }
}

/**
 * Draw all bullets.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object[]} bullets
 */
function drawBullets(ctx, bullets) {
  for (const b of bullets) {
    ctx.save();
    ctx.fillStyle = b.color;
    if (b.fromPlayer) {
      // Player bullets get a glow
      ctx.shadowBlur = 10;
      ctx.shadowColor = b.color;
    }
    ctx.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);
    ctx.restore();
  }
}

/**
 * AABB collision test between a bullet and a rect (cx, cy, w, h).
 */
function bulletHitsRect(bullet, cx, cy, w, h) {
  return (
    bullet.x + bullet.w / 2 > cx - w / 2 &&
    bullet.x - bullet.w / 2 < cx + w / 2 &&
    bullet.y + bullet.h / 2 > cy - h / 2 &&
    bullet.y - bullet.h / 2 < cy + h / 2
  );
}

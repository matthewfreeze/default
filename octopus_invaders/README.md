# OCTOPUS INVADERS

A retro-style space invaders game featuring four distinct pixel-art octopus enemy types, a combo system, and an unleash power meter. Built with vanilla HTML5 Canvas and JavaScript — no dependencies.

---

## How to Run

```bash
cd octopus_invaders
python3 -m http.server 3001
```

Then open **http://localhost:3001** in your browser.

---

## Controls

| Key | Action |
|-----|--------|
| ← / A | Move left |
| → / D | Move right |
| Space / Z / ↑ | Shoot |
| U | Activate Unleash (when meter is full) |
| ESC | Pause / Unpause |
| Click / Touch | Start / Restart |

---

## Gameplay

- Defeat all enemies in a wave to advance to the next level
- Each level the formation moves faster
- Hitting enemies without taking damage builds your **combo multiplier** (shown top-right)
- Defeating enemies fills the **Unleash Meter** (bottom-right). When full, press **U** for 5 seconds of rapid fire, yellow bullets, and 3× score
- Taking a hit resets your combo and triggers brief invincibility frames

### Enemy Types

| Type | Points | Health | Behaviour |
|------|--------|--------|-----------|
| Small Octo | 10 | 1 | Rarely shoots |
| Medium Octo | 20 | 1 | Moderate shooter |
| Large Octo | 30 | 2 | Frequent shooter |
| Boss Octo | 50 | 3 | Heavy shooter |

---

## Project Structure

```
octopus_invaders/
├── index.html        — Entry point; loads scripts in dependency order
└── js/
    ├── config.js     — All tunable constants (speed, size, points, colours…)
    ├── sprites.js    — Pixel-art sprite data + drawSprite / drawSpriteGlow helpers
    ├── input.js      — Keyboard & mouse/touch state tracker (Input, isDown, wasPressed)
    ├── stars.js      — Scrolling parallax starfield
    ├── bullets.js    — Bullet pool update / draw / AABB collision helper
    ├── player.js     — Player ship: movement, shooting, health, unleash meter
    ├── enemies.js    — Enemy formation: wave spawning, AI movement, shooting
    ├── hud.js        — HUD renderer: score, level, combo, health bar, unleash bar
    ├── screens.js    — Start screen, pause overlay, game-over screen with shake
    └── game.js       — Main game loop, state machine, collision wiring
```

---

## Tuning

Open `js/config.js` to adjust any gameplay parameter without touching game logic. Key sections:

- **PLAYER** — speed, shoot cooldown, starting health
- **ENEMIES** — formation size, base speed, per-type point values and health
- **COMBO** — decay time, score multiplier step
- **UNLEASH** — meter capacity, duration, bullet speed
- **SCREENS** — glow intensity, blink speed, shake amount

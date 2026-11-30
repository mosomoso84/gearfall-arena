// Sparks, impact rings and the falling gears behind the arena.
// Every effect is a pooled record; spawn helpers are deterministic under RNG.

const SPARKS = [];
const GEARS = [];

function resetEffects(seedCount) {
  SPARKS.length = 0;
  GEARS.length = 0;
  for (let i = 0; i < seedCount; i++) spawnGear(26 + worldRandom() * 90, true);
}

// A background gear: slow fall, slow spin, drawn behind the fighters (the kit's theme).
function spawnGear(size, anywhere) {
  const spin = (worldRandom() - 0.5) * 0.9;
  const fall = 22 + worldRandom() * 34;
  GEARS.push({
    x: worldRandom() * ARENA.width,
    y: anywhere ? worldRandom() * ARENA.height : -70,
    r: size * (0.5 + worldRandom() * 0.5),
    teeth: 6 + ((worldRandom() * 5) | 0),
    rot: worldRandom() * Math.PI,
    spin, fall,
    depth: 0.25 + worldRandom() * 0.55,
  });
}

function updateEffects() {
  for (let i = GEARS.length - 1; i >= 0; i--) {
    const g = GEARS[i];
    g.y += g.fall / 60; g.rot += g.spin / 60;
    if (g.y - g.r > ARENA.height + 40) GEARS.splice(i, 1);
  }
  if (GEARS.length < 14 && worldRandom() < 0.03) spawnGear(26 + worldRandom() * 80, false);

  for (let i = SPARKS.length - 1; i >= 0; i--) {
    const p = SPARKS[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.life -= 1;
    if (p.life <= 0) SPARKS.splice(i, 1);
  }
}

// A burst of hit sparks at (x, y) pointing away from the strike.
function burst(x, y, dir, color, count) {
  for (let i = 0; i < count; i++) {
    const a = (worldRandom() - 0.5) * 1.8;
    const sp = 2 + worldRandom() * 7;
    SPARKS.push({
      x, y: y + (worldRandom() - 0.5) * 26,
      vx: Math.cos(a) * sp * -dir, vy: Math.sin(a) * sp - 1.5,
      life: 12 + ((worldRandom() * 14) | 0),
      r: 1.5 + worldRandom() * 2.5, color,
    });
  }
}

// A ring that marks a clean hit for a few frames.
function ring(x, y, color) {
  SPARKS.push({ x, y, vx: 0, vy: 0, life: 10, r: 10, grow: 6, color, isRing: true });
}

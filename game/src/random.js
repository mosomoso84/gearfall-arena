// Deterministic pseudo-random numbers, so shot mode reproduces byte for byte.
// mulberry32: 32-bit state, good enough for sparks and gear wobble.
function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The game's one rng; game.js reseeds it per round (or per shot) for reproducibility.
const RNG = { seed: 1, rng: makeRng(1) };
function seedWorld(seed) { RNG.seed = seed >>> 0; RNG.rng = makeRng(RNG.seed); }
function worldRandom() { return RNG.rng(); }

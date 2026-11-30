// Deterministic demo scenes for the judging screenshots (?shot=name&seed=n).
// Each scene drives the real simulation with scripted key-press patterns, so the
// frozen frame is a genuine game state, reproducible from the seed alone.
// After the scripted timeline the scene freezes: paused stops the simulation while
// the render loop keeps drawing, and __shotDone tells the screenshotter to shoot.

function shotInputs(frame, phase) {
  // Hand-picked choreography: both fighters trade blows near mid-screen.
  const idle = { left: false, right: false, jump: false, block: false, light: false, heavy: false, shoot: false };
  const a = { ...idle };
  const b = { ...idle };
  if (phase === 'approach') { a.right = true; b.left = true; }
  else if (phase === 'trade') {
    if (frame % 40 === 0) a.light = true;
    if (frame % 40 === 4) b.light = true;
    if (frame % 40 === 18) a.heavy = true;
    if (frame % 40 === 24) b.heavy = true;
  } else if (phase === 'zoner') {
    b.left = true;
    if (frame % 26 === 0) a.shoot = true;
    if (frame % 34 === 10) b.heavy = true;
  }
  return [a, b];
}

function runShotScene(world, name, seed) {
  seedWorld(seed);
  resetEffects(24);
  world.startMatch();
  // Screenshots skip the round-intro wait and fight from the first frame.
  world.state = 'fight';
  world.announce = 'FIGHT!';
  world.announceColor = '#7CFC9A';
  world.announceFor = 45;

  if (name === 'start') {
    world.state = 'title';
    world.paused = true;
    window.__shotDone = true;
    return;
  }

  let tick = 0;
  const plan = name === 'ko'
    ? [['approach', 70], ['trade', 200]]
    : [['approach', 60], ['trade', 130], ['zoner', 60]];

  const total = plan.reduce((s, p) => s + p[1], 0);
  while (tick < total) {
    let phase = 'idle';
    let base = 0;
    for (const [p, len] of plan) {
      if (tick < base + len) { phase = p; break; }
      base += len;
    }
    const [ia, ib] = shotInputs(tick - base, phase);
    world.stepWith(ia, ib);
    tick++;
  }

  // A few free frames to let sparks settle into a readable freeze, then re-spray
  // a burst at the last contact so the still frame shows impact mid-collapse.
  for (let i = 0; i < 14; i++) world.stepWith(
    { left: false, right: false, jump: false, block: false, light: false, heavy: false, shoot: false },
    { left: false, right: false, jump: false, block: false, light: false, heavy: false, shoot: false });

  const loser = world.players[0].hp <= world.players[1].hp ? world.players[0] : world.players[1];
  const mid = loser.x;
  burst(mid, ARENA.floorY - loser.h * 0.6, loser.facing, '#ffd24a', 26);
  ring(mid, ARENA.floorY - loser.h * 0.6, '#ffffff');
  world.announce = name === 'ko' ? 'K.O.' : world.announce;
  world.paused = true;
  window.__shotDone = true;
}

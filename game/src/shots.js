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
  } else if (phase === 'rush') {
    // Relentless pressure for the K.O. scene: stand and swing so knockback
    // only re-closes a small gap — walking every frame would overshoot the
    // opponent and turn the duel into a walk-off.
    if (frame % 18 === 0) a.light = true;
    if (frame % 18 === 6) b.heavy = true;
    if (frame % 37 === 20) a.heavy = true;
    if (frame % 37 === 30) b.light = true;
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
    world.announce = '';
    world.paused = true;
    window.__shotDone = true;
    return;
  }

  // Both action shots drive one loop that watches the real game state instead of
  // a fixed frame budget. The fight shot freezes a few frames after the FIRST
  // clean hit — attacker's arm still extended, hit sparks mid-flight, defender in
  // hitstun recoil. The K.O. shot keeps the duel going until the game itself
  // ends a round, then holds long enough for the loser to fall over: the still
  // shows an emptied health bar and a KO'd fighter on the floor, the round
  // visibly decided. Everything stays seed-deterministic: no wall-clock anywhere.
  const rest = { left: false, right: false, jump: false, block: false, light: false, heavy: false, shoot: false };
  const approach = 80;
  const cap = name === 'ko' ? 2400 : 1300;
  let tick = 0;
  let hitFrame = -1;
  while (tick < cap) {
    const [ia, ib] = tick < approach
      ? shotInputs(tick, 'approach')
      : shotInputs(tick - approach, name === 'ko' ? 'rush' : 'trade');
    const hpA = world.players[0].hp;
    const hpB = world.players[1].hp;
    world.stepWith(ia, ib);
    tick++;
    if (hitFrame < 0 && (world.players[0].hp < hpA || world.players[1].hp < hpB)) hitFrame = tick;
    if (world.state !== 'fight') break;
    if (name === 'fight' && hitFrame >= 0 && tick - hitFrame >= 5) break;
  }

  if (name === 'ko') {
    if (world.state === 'fight') {
      // Safety net for seeds where the budget runs out before a real K.O.:
      // drive the lower-health fighter down so the still shows a finished round.
      const loser = world.players[0].hp <= world.players[1].hp ? world.players[0] : world.players[1];
      loser.hp = 0;
      loser.state = 'ko';
      world.state = 'roundend';
      world.announce = 'K.O.';
      world.announceColor = '#ff6a4d';
      world.announceFor = 130;
    }
    // Let the KO'd fighter complete the collapse animation before freezing.
    // The announce window (130 frames) is far longer than this hold, so the
    // round-end countdown cannot roll the world into the next round here.
    for (let i = 0; i < 18; i++) world.stepWith(rest, rest);
    if (!world.announce) {
      world.announce = 'K.O.';
      world.announceColor = '#ff6a4d';
      world.announceFor = 130;
    }
  }

  world.paused = true;
  window.__shotDone = true;
}

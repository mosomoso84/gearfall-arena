// The game loop and match flow: title -> ready -> fight -> round end -> next round
// or match end. Owns the world (players, projectiles, clock, announcements) and the
// fixed 60 Hz simulation; drawing is delegated to render.js and hud.js.

const STEP = 1 / 60; // one simulation tick, in seconds
let ANIM_TICK = 0;   // walk-cycle counter: advances with the sim, never with the clock

function createWorld() {
  const world = {
    state: 'title',
    players: [],
    projectiles: [],
    roundNumber: 1,
    timeLeft: ARENA.roundTime,
    announce: '', announceColor: '#ffffff', announceFor: 0,
    paused: false,
    hitstop: 0,
  };

  world.startMatch = function startMatch() {
    world.players = [
      new Fighter(FIGHTERS[0], ARENA.width * 0.28, 1),
      new Fighter(FIGHTERS[1], ARENA.width * 0.72, -1),
    ];
    world.projectiles.length = 0;
    world.roundNumber = 1;
    beginRound(world);
  };

  function beginRound(w) {
    w.players[0].x = ARENA.width * 0.28;
    w.players[1].x = ARENA.width * 0.72;
    for (const f of w.players) {
      f.hp = 100; f.state = 'idle'; f.move = null; f.y = ARENA.floorY;
      f.vx = 0; f.vy = 0; f.combo = 0; f.comboShown = 0;
    }
    w.projectiles.length = 0;
    w.timeLeft = ARENA.roundTime;
    w.state = 'ready';
    w.announce = 'ROUND ' + w.roundNumber;
    w.announceColor = '#f2c94c';
    w.announceFor = 70;
  }

  world.spawnProjectile = function spawnProjectile(f, move) {
    world.projectiles.push({
      x: f.x + f.facing * (f.w / 2 + 16),
      y: f.y - f.h * 0.62,
      dir: f.facing,
      speed: move.projectileSpeed,
      damage: move.damage, knockback: move.knockback, hitstop: move.hitstop,
      color: f.def.projectileColor, owner: f,
    });
  };

  function clearAnnounce(w) { w.announce = ''; }

  function endRound(w, winner) {
    w.state = 'roundend';
    w.announceFor = 130;
    winner.roundWins++;
    if (winner.roundWins >= ARENA.roundsToWin) {
      w.state = 'matchend';
      w.announce = winner.name + ' WINS';
      w.announceColor = winner.def.colorTrim;
      w.announceFor = 9999;
    } else {
      w.announce = 'K.O.';
      w.announceColor = '#ff5d52';
    }
  }

  // One simulation tick with the two press sets already read (or scripted).
  world.stepWith = function stepWith(ia, ib) {
    ANIM_TICK++;
    world.tick = (world.tick || 0) + 1;
    if (world.hitstop > 0) { world.hitstop--; updateEffects(); return; }
    const [a, b] = world.players;

    if (world.state === 'fight') {
      world.timeLeft -= 1 / 60;
      a.update(ia, b, world);
      b.update(ib, a, world);
      resolveMelee(a, b);
      resolveMelee(b, a);
      stepProjectiles();

      if (a.hp <= 0 || b.hp <= 0) {
        const loser = a.hp <= 0 ? a : b;
        loser.state = 'ko';
        endRound(world, loser === a ? b : a);
      } else if (world.timeLeft <= 0) {
        endRound(world, a.hp >= b.hp ? a : b);
        world.announce = 'TIME';
        world.announceColor = '#f2c94c';
      }
    } else if (world.state === 'ready') {
      if (--world.announceFor <= 0) {
        world.state = 'fight';
        world.announce = 'FIGHT!';
        world.announceColor = '#7CFC9A';
        world.announceFor = 45;
      }
    } else if (world.state === 'roundend') {
      if (--world.announceFor <= 0) {
        world.roundNumber++;
        beginRound(world);
      }
    }
    if (world.state === 'fight' && world.announceFor > 0 && --world.announceFor === 0) {
      clearAnnounce(world);
    }
    updateEffects();
  };

  function resolveMelee(att, def) {
    if (!att.attacking || att.hitTaken) return;
    const box = att.activeBox();
    if (!box) return;
    const hurt = def.hurtBox();
    if (box.x < hurt.x + hurt.w && box.x + box.w > hurt.x &&
        box.y < hurt.y + hurt.h && box.y + box.h > hurt.y) {
      att.hitTaken = true;
      const dir = att.facing;
      const result = def.takeHit(att.move, dir);
      const cx = def.x - dir * def.w * 0.4;
      const cy = def.y - def.h * 0.6;
      if (result === 'hit') {
        burst(cx, cy, dir, att.def.sparkColor, 14);
        ring(cx, cy, '#ffffff');
        att.combo++; att.comboShown = att.combo;
        world.hitstop = att.move.hitstop;
      } else {
        burst(cx, cy, dir, '#9fb4d0', 7);
      }
    }
  }

  function stepProjectiles() {
    for (let i = world.projectiles.length - 1; i >= 0; i--) {
      const p = world.projectiles[i];
      p.x += p.dir * p.speed;
      if (p.x < -40 || p.x > ARENA.width + 40) { world.projectiles.splice(i, 1); continue; }
      const target = p.owner === world.players[0] ? world.players[1] : world.players[0];
      const hurt = target.hurtBox();
      if (p.x > hurt.x && p.x < hurt.x + hurt.w && p.y > hurt.y && p.y < hurt.y + hurt.h) {
        target.takeHit(p, p.dir);
        burst(p.x, p.y, p.dir, p.color, 12);
        world.projectiles.splice(i, 1);
      }
    }
  }

  return world;
}

// ---- boot: wire input, view and the fixed-step loop ----

function boot() {
  setupView();
  const params = new URLSearchParams(window.location.search);
  const world = createWorld();
  const keys = createKeyboard();

  seedWorld(20261129);
  resetEffects(20);

  // Debug handle so a headless harness can dump the live game state next to a
  // screenshot without poking at internals by hand.
  window.Gearfall = { world: world };

  if (params.get('shot')) {
    runShotScene(world, params.get('shot'), Number(params.get('seed') || 7));
  }

  let acc = 0;  let last = performance.now();

  function frame(now) {
    acc += Math.min(0.2, (now - last) / 1000);
    last = now;
    while (acc >= STEP) {
      acc -= STEP;
      if (!world.paused) {
        const menu = keys.takeMenu();
        if (world.state === 'title' && (menu & 1)) { world.startMatch(); world.announce = ''; }
        else if (world.state === 'matchend' && (menu & 1)) world.startMatch();
        else world.paused = (menu & 2) ? !world.paused : world.paused;
        world.stepWith(keys.player1(), keys.player2());
      }
    }
    renderAll();
    requestAnimationFrame(frame);
  }

  // One synchronous paint of the current world. The headless screenshotter
  // calls this directly, so captured pixels never depend on whether rAF runs.
  function renderAll() {
    const ctx = VIEW.ctx;
    drawBackdrop(ctx);
    const shown = world.players.length ? world.players : ensurePreview();
    drawFighter(ctx, shown[0]);
    drawFighter(ctx, shown[1]);
    drawProjectiles(ctx, world.projectiles);
    drawSparks(ctx);
    if (world.players.length) drawHud(ctx, world);
    if (world.state === 'title') drawTitle(ctx, FIGHTERS[0], FIGHTERS[1]);
  }
  window.Gearfall.render = renderAll;

  // The title screen still shows the two fighters standing in the arena.
  let preview = null;
  function ensurePreview() {
    if (!preview) {
      preview = [new Fighter(FIGHTERS[0], ARENA.width * 0.28, 1),
                 new Fighter(FIGHTERS[1], ARENA.width * 0.72, -1)];
    }
    return preview;
  }

  requestAnimationFrame(frame);
}

boot();

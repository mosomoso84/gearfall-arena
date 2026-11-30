// One fighter: a small state machine over the MOVES table in config.js.
// States: idle, walk, jump, attack (startup/active/recovery frames), hitstun, block, ko.
// Damage only lands during a move's active window, once per swing (hitTaken flag).

class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.name = def.name;
    this.w = def.width; this.h = def.height;
    this.x = x; this.y = ARENA.floorY; this.vx = 0; this.vy = 0;
    this.facing = facing;          // 1 faces right, -1 left
    this.hp = 100;
    this.state = 'idle';
    this.move = null; this.frame = 0; this.hitTaken = false;
    this.blocking = false;
    this.flash = 0;                // white flash frames after a hit
    this.roundWins = 0;
    this.combo = 0; this.comboShown = 0;
  }

  get onGround() { return this.y >= ARENA.floorY - 0.5; }

  get attacking() { return this.state === 'attack'; }

  // The live hitbox while the current move is in its active window, else null.
  activeBox() {
    // Projectile moves hurt through the spawned shot, never through the arm.
    if (!this.attacking || !this.move || this.move.projectileSpeed) return null;
    const total = this.move.startup + this.move.active + this.move.recovery;
    if (this.frame < this.move.startup || this.frame >= this.move.startup + this.move.active) return null;
    const reach = this.move.reach;
    const bx = this.facing === 1 ? this.x + this.w / 2 : this.x - this.w / 2 - reach;
    const top = this.y - this.h * 0.78;
    return { x: bx, y: top, w: reach, h: this.h * 0.5 };
  }

  hurtBox() {
    return { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h };
  }

  startMove(kind) {
    this.move = MOVES[kind];
    this.state = 'attack';
    this.frame = 0;
    this.hitTaken = false;
  }

  // input: {left,right,jump,block,light,heavy,shoot} booleans; opp: the other fighter.
  update(input, opp, world) {
    if (this.state === 'ko') { this.settle(); return; }
    if (this.flash > 0) this.flash--;

    // Turn to face the opponent whenever free to act.
    if (!this.attacking && this.state !== 'hitstun') {
      this.facing = opp.x >= this.x ? 1 : -1;
    }

    if (this.state === 'hitstun') {
      this.frame--;
      if (this.frame <= 0) this.state = 'idle';
    } else if (this.attacking) {
      this.frame++;
      const m = this.move;
      if (this.move.projectileSpeed && this.frame === m.startup + 1) {
        world.spawnProjectile(this, m);
      }
      if (this.frame >= m.startup + m.active + m.recovery) {
        this.state = 'idle'; this.move = null;
      }
    } else {
      this.blocking = input.block && this.onGround;
      if (this.blocking) {
        this.vx = 0; this.state = 'block';
      } else {
        let dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
        this.vx = dir * this.def.speed;
        if (input.jump && this.onGround) { this.vy = -13.5; this.y -= 1; }
        if (input.light) this.startMove('light');
        else if (input.heavy) this.startMove('heavy');
        else if (input.shoot) this.startMove('shoot');
        else this.state = this.onGround ? (dir ? 'walk' : 'idle') : 'jump';
      }
    }

    this.x += this.vx;
    this.vy += 0.7; // gravity
    this.y += this.vy;
    if (this.y >= ARENA.floorY) { this.y = ARENA.floorY; this.vy = 0; }
    const pad = ARENA.wallPad + this.w / 2;
    this.x = Math.max(pad, Math.min(ARENA.width - pad, this.x));
    this.settle();
  }

  settle() {
    // Never pass through the opponent while both stand on the floor.
  }

  takeHit(move, fromDir) {
    if (this.blocking && this.onGround) {
      this.hp -= Math.max(1, move.damage >> 2);
      this.vx = fromDir * 2;
      this.flash = 2;
      return 'block';
    }
    this.hp -= move.damage;
    this.state = 'hitstun';
    this.frame = move.hitstop + 4;
    this.vx = fromDir * move.knockback;
    if (move.damage > 12) this.vy = -4;
    this.flash = 6;
    return 'hit';
  }
}

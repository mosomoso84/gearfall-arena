// All drawing: backdrop with falling gears, the foundry floor, the two fighters,
// projectiles and sparks. Pure output: nothing here changes game state.

const VIEW = { canvas: null, ctx: null, scale: 1 };

function setupView() {
  VIEW.canvas = document.getElementById('arena');
  VIEW.ctx = VIEW.canvas.getContext('2d');
  window.addEventListener('resize', fitCanvas);
  fitCanvas();
}

// Keep the 1280x720 logical field letterboxed inside whatever the window is.
function fitCanvas() {
  const c = VIEW.canvas;
  const k = Math.min(window.innerWidth / ARENA.width, window.innerHeight / ARENA.height);
  c.width = ARENA.width; c.height = ARENA.height;
  c.style.width = Math.round(ARENA.width * k) + 'px';
  c.style.height = Math.round(ARENA.height * k) + 'px';
}

function drawBackdrop(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  sky.addColorStop(0, '#141826');
  sky.addColorStop(0.7, '#1d2333');
  sky.addColorStop(1, '#252c40');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);

  // Foundry gantries far behind the play line.
  ctx.fillStyle = '#1a2030';
  for (let i = 0; i < 5; i++) {
    const gx = 60 + i * 280;
    ctx.fillRect(gx, 120 + (i % 2) * 60, 26, ARENA.floorY - 120);
    ctx.fillRect(gx - 60, 150 + (i % 2) * 60, 150, 14);
  }

  for (const g of GEARS) {
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(g.rot);
    ctx.globalAlpha = 0.16 + g.depth * 0.22;
    ctx.strokeStyle = '#7c879c';
    ctx.fillStyle = '#2b3242';
    drawGearShape(ctx, g.r, g.teeth);
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // The plate the fighters stand on.
  ctx.fillStyle = '#303950';
  ctx.fillRect(0, ARENA.floorY, ARENA.width, ARENA.height - ARENA.floorY);
  ctx.fillStyle = '#3c4763';
  ctx.fillRect(0, ARENA.floorY, ARENA.width, 8);
  ctx.strokeStyle = '#232a3c';
  for (let x = 0; x < ARENA.width; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, ARENA.floorY + 8); ctx.lineTo(x + 24, ARENA.height); ctx.stroke();
  }
}

function drawGearShape(ctx, r, teeth) {
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.5) / teeth) * Math.PI * 2;
    ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
    ctx.lineTo(Math.cos(a0 + 0.08) * r * 1.22, Math.sin(a0 + 0.08) * r * 1.22);
    ctx.lineTo(Math.cos(a1 - 0.08) * r * 1.22, Math.sin(a1 - 0.08) * r * 1.22);
    ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
  }
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
  ctx.stroke();
}

// A fighter is a stylised silhouette: legs, torso, head with a mask per build,
// and an arm that extends through the active frames of the current move.
function drawFighter(ctx, f) {
  const bob = (f.state === 'walk') ? Math.sin(ANIM_TICK / 9) * 3 : 0;
  const x = f.x, y = f.y + (f.state === 'ko' ? 26 : 0);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(f.facing, 1);
  if (f.state === 'ko') ctx.rotate(-1.15);

  const body = f.flash > 0 && (f.flash % 2 === 0) ? '#ffffff' : f.def.colorBody;
  const trim = f.def.colorTrim;

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, f.w * 0.62, 9, 0, 0, Math.PI * 2); ctx.fill();

  // legs
  ctx.strokeStyle = body; ctx.lineWidth = f.def.build === 'bulky' ? 16 : 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, -52); ctx.lineTo(-16 + bob, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -52); ctx.lineTo(16 - bob, 0); ctx.stroke();

  // torso
  ctx.fillStyle = body;
  roundRect(ctx, -f.w / 2 + 8, -f.h + 34, f.w - 16, f.h - 84, 12);
  ctx.fillStyle = trim;
  ctx.fillRect(-f.w / 2 + 12, -f.h + 60, f.w - 24, 8); // belt stripe

  // head with mask
  const hy = -f.h + 18;
  ctx.fillStyle = trim;
  ctx.beginPath(); ctx.arc(0, hy, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = body;
  if (f.def.build === 'slim') {           // fox ears
    ctx.beginPath(); ctx.moveTo(-8, hy - 10); ctx.lineTo(-16, hy - 30); ctx.lineTo(0, hy - 14); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, hy - 10); ctx.lineTo(18, hy - 28); ctx.lineTo(2, hy - 14); ctx.closePath(); ctx.fill();
  } else {                                // helmet crest
    ctx.fillRect(-14, hy - 26, 28, 10);
  }
  ctx.fillStyle = '#10131c';
  ctx.fillRect(2, hy - 4, 12, 6);         // visor slit

  // arms: rear guard up, lead arm punches through the active window
  const m = f.move;
  let armLen = 26, armY = -f.h + 62, punch = 0;
  if (f.attacking && m && m.reach > 0) {
    const t = f.frame / m.startup;
    punch = m.reach * Math.min(1, Math.max(0, (f.frame - m.startup * 0.5) / (m.active + m.startup * 0.5)));
    armLen = 26 + punch * 0.7;
  }
  ctx.strokeStyle = body; ctx.lineWidth = f.def.build === 'bulky' ? 15 : 11;
  ctx.beginPath(); ctx.moveTo(-8, -f.h + 56); ctx.lineTo(-24, -f.h + 78); ctx.stroke();   // rear
  ctx.beginPath(); ctx.moveTo(6, armY); ctx.lineTo(6 + armLen, armY - (f.attacking ? 8 : 18)); ctx.stroke();
  if (f.attacking && m && m.reach > 0) {
    ctx.fillStyle = f.def.sparkColor;
    ctx.beginPath(); ctx.arc(10 + armLen, armY - 8, m === MOVES.heavy ? 15 : 10, 0, Math.PI * 2); ctx.fill();
  }
  if (f.blocking) {
    ctx.strokeStyle = trim; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(10, -f.h + 40); ctx.lineTo(26, -f.h + 70); ctx.stroke();
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath(); ctx.fill();
}

function drawProjectiles(ctx, list) {
  for (const p of list) {
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.4;
    ctx.beginPath(); ctx.arc(p.x - p.dir * 14, p.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawSparks(ctx) {
  for (const p of SPARKS) {
    if (p.isRing) {
      ctx.globalAlpha = p.life / 10;
      ctx.strokeStyle = p.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + (10 - p.life) * p.grow, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.globalAlpha = Math.min(1, p.life / 12);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

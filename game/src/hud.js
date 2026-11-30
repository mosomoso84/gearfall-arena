// The head-up display: mirrored health bars, round-win pips, the round clock,
// combo counters, announcer text and the title screen. Draw-only, canvas space.

const HUD_FONT = '700 26px system-ui, -apple-system, "Segoe UI", sans-serif';
const BIG_FONT = '900 84px system-ui, -apple-system, "Segoe UI", sans-serif';

function drawHud(ctx, world) {
  const a = world.players[0], b = world.players[1];
  healthBar(ctx, a, 40, true);
  healthBar(ctx, b, ARENA.width - 40, false);

  // round clock in the middle
  ctx.fillStyle = '#e8ecf4';
  ctx.font = HUD_FONT;
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(world.timeLeft))), ARENA.width / 2, 58);
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillStyle = '#93a0b8';
  ctx.fillText('ROUND ' + world.roundNumber, ARENA.width / 2, 80);
  drawPips(ctx, ARENA.width / 2 - 60, 96, a.roundWins, a.def.colorTrim, true);
  drawPips(ctx, ARENA.width / 2 + 60, 96, b.roundWins, b.def.colorTrim, false);

  if (a.comboShown > 1) comboText(ctx, 150, 150, a.comboShown, a.def.sparkColor);
  if (b.comboShown > 1) comboText(ctx, ARENA.width - 150, 150, b.comboShown, b.def.sparkColor);

  if (world.announce) {
    ctx.font = BIG_FONT;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillText(world.announce, ARENA.width / 2 + 4, 384);
    ctx.fillStyle = world.announceColor;
    ctx.fillText(world.announce, ARENA.width / 2, 380);
  }
}

function healthBar(ctx, f, edge, leftAnchor) {
  const w = 460, h = 22, y = 34;
  const x = leftAnchor ? edge : edge - w;
  ctx.fillStyle = 'rgba(10,13,20,0.7)';
  roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 6);
  const frac = Math.max(0, f.hp) / 100;
  const fill = ctx.createLinearGradient(x, 0, x + w, 0);
  fill.addColorStop(0, f.def.colorBody);
  fill.addColorStop(1, f.def.colorTrim);
  ctx.fillStyle = fill;
  const fw = w * frac;
  if (leftAnchor) roundRect(ctx, x, y, fw, h, 5);
  else roundRect(ctx, x + (w - fw), y, fw, h, 5);
  ctx.fillStyle = '#dfe6f2';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = leftAnchor ? 'left' : 'right';
  ctx.fillText(f.name, leftAnchor ? x : x + w, y + h + 20);
}

// One mark per round already won, filled toward the centre.
function drawPips(ctx, cx, cy, wins, color, leftSide) {
  for (let i = 0; i < ARENA.roundsToWin; i++) {
    const px = leftSide ? cx - i * 22 : cx + i * 22;
    ctx.beginPath(); ctx.arc(px, cy, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < wins ? color : 'rgba(255,255,255,0.15)';
    ctx.fill();
  }
}

function comboText(ctx, x, y, n, color) {
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(n + ' HIT', x, y);
}

function drawTitle(ctx, fa, fb) {
  ctx.fillStyle = 'rgba(8,10,16,0.62)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2c94c';
  ctx.font = '900 76px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText('GEARFALL ARENA', ARENA.width / 2, 220);
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillStyle = '#cfd8e8';
  ctx.fillText('a two-player foundry duel', ARENA.width / 2, 262);

  // Each fighter's name in its signature colour, with the palette shown as two
  // painted chips beside it — colours as shapes, never as hex code text.
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillStyle = fa.colorTrim;
  ctx.fillText(fa.name, ARENA.width / 2 - 240, 360);
  ctx.fillStyle = fb.colorTrim;
  ctx.fillText(fb.name, ARENA.width / 2 + 240, 360);
  ctx.fillStyle = fa.colorBody;
  roundRect(ctx, ARENA.width / 2 - 322, 374, 44, 14, 5);
  ctx.fillStyle = fa.colorTrim;
  roundRect(ctx, ARENA.width / 2 - 270, 374, 44, 14, 5);
  ctx.fillStyle = fb.colorBody;
  roundRect(ctx, ARENA.width / 2 + 278, 374, 44, 14, 5);
  ctx.fillStyle = fb.colorTrim;
  roundRect(ctx, ARENA.width / 2 + 226, 374, 44, 14, 5);

  ctx.font = '500 19px system-ui, sans-serif';
  ctx.fillStyle = '#aeb9cd';
  ctx.fillText('P1: A D move · W jump · S block · F jab · G smash · H shot', ARENA.width / 2, 430);
  ctx.fillText('P2: arrows move · up jump · down block · K jab · L smash · ; shot', ARENA.width / 2, 462);
  ctx.fillStyle = '#f2c94c';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('press SPACE to fight', ARENA.width / 2, 540);
}

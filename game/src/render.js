// Apothecary Duel — all drawing: herb-garden stage, both fighters,
// hit sparks, bubbles, steam, and the HUD (health, timer, rounds).
import { W, H, GROUND_Y } from './fighters.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStage(ctx, game) {
  const v = game.variant;
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, v.skyTop);
  sky.addColorStop(0.55, v.skyMid);
  sky.addColorStop(1, v.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, GROUND_Y + 4);

  // Moon + fireflies.
  ctx.fillStyle = '#f5ead0';
  ctx.beginPath(); ctx.arc(1100, 195, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = v.skyLow;
  ctx.beginPath(); ctx.arc(1084, 183, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1116, 207, 7, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 14; i++) {
    const fx = (i * 173 + 60) % W;
    const fy = 60 + ((i * 97) % 260);
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(game.frame * 0.02 + i));
    ctx.fillStyle = `rgba(255,230,140,${0.25 + 0.45 * tw})`;
    ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
  }

  // Rolling hills.
  ctx.fillStyle = v.hillFar;
  ctx.beginPath(); ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(320, 420, 640, 500);
  ctx.quadraticCurveTo(960, 570, 1280, 470);
  ctx.lineTo(1280, GROUND_Y); ctx.lineTo(0, GROUND_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = v.hillNear;
  ctx.beginPath(); ctx.moveTo(0, 580);
  ctx.quadraticCurveTo(400, 500, 800, 570);
  ctx.quadraticCurveTo(1080, 620, 1280, 560);
  ctx.lineTo(1280, GROUND_Y); ctx.lineTo(0, GROUND_Y); ctx.closePath(); ctx.fill();

  // Herb beds + potion shelf on the left, hanging herbs on the right.
  ctx.fillStyle = '#5a4630';
  ctx.fillRect(36, 560, 220, 14);
  ctx.fillRect(48, 574, 10, 74); ctx.fillRect(234, 574, 10, 74);
  const bottles = ['#c94fd0', '#39e6c3', '#ffb347', '#7ac94f'];
  bottles.forEach((c, i) => {
    const bx = 58 + i * 48;
    ctx.fillStyle = c;
    rr(ctx, bx, 528, 26, 32, 8); ctx.fill();
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(bx + 9, 516, 8, 12);
  });
  // Hanging herb bundles.
  for (let i = 0; i < 3; i++) {
    const hx = 1090 + i * 52;
    ctx.strokeStyle = '#8a6a3f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hx, 470); ctx.lineTo(hx, 500); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#5f8a3a' : '#7aa03a';
    ctx.beginPath(); ctx.ellipse(hx, 520, 14, 26, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Lanterns.
  [300, 980].forEach((lx) => {
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(lx, 430); ctx.lineTo(lx, 452); ctx.stroke();
    ctx.fillStyle = v.lantern;
    rr(ctx, lx - 14, 452, 28, 36, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,180,70,0.25)';
    ctx.beginPath(); ctx.arc(lx, 470, 42, 0, Math.PI * 2); ctx.fill();
  });
  // Wooden sign with the game name, on the right so the centre clash
  // never hides it.
  ctx.fillStyle = '#6b4f2c';
  rr(ctx, 1000, 596, 240, 40, 6); ctx.fill();
  ctx.fillStyle = '#4a3418';
  ctx.fillRect(1020, 636, 8, 14); ctx.fillRect(1220, 636, 8, 14);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('APOTHECARY', 1120, 609);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('· HERB GARDEN ·', 1120, 628);

  // Ground.
  ctx.fillStyle = v.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = v.groundTop;
  ctx.fillRect(0, GROUND_Y, W, 10);
  ctx.fillStyle = v.grass;
  for (let i = 0; i < 40; i++) {
    const gx = (i * 67 + 20) % W;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 8);
    ctx.lineTo(gx + 4, GROUND_Y - 8);
    ctx.lineTo(gx + 8, GROUND_Y + 8);
    ctx.closePath(); ctx.fill();
  }
  // Mushrooms + scattered herbs on the ground.
  for (let i = 0; i < 7; i++) {
    const mx = 90 + i * 180;
    ctx.fillStyle = '#e8e0c8';
    ctx.fillRect(mx, GROUND_Y + 26, 6, 16);
    ctx.fillStyle = i % 2 ? '#c94f5c' : '#e8e0c8';
    ctx.beginPath(); ctx.arc(mx + 3, GROUND_Y + 26, 12, Math.PI, 0); ctx.fill();
  }
}

function drawShadow(ctx, f) {
  const h = f.onGround ? 1 : Math.max(0.3, 1 - (GROUND_Y - f.y) / 400);
  ctx.fillStyle = `rgba(0,0,0,${0.32 * h})`;
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 12, 52 * h + 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawWitch(ctx, f, game) {
  const d = f.def;
  const bob = f.state === 'idle' ? Math.sin(game.frame * 0.06 + f.defIndex) * 2 : 0;
  const lean = f.state === 'hit' ? -0.22 * f.facing : 0;
  ctx.save();
  ctx.translate(f.x, f.y + bob);
  ctx.rotate(lean);
  ctx.scale(f.facing, 1);
  if (f.flash > 0) ctx.filter = 'brightness(2.2)';
  const crouch = f.state === 'block' || f.moveKey === 'sweep' ? 14 : 0;
  const jumpLift = f.onGround ? 0 : 0;
  // Robe.
  ctx.fillStyle = d.robe;
  ctx.beginPath();
  ctx.moveTo(-26, -118 + crouch);
  ctx.quadraticCurveTo(-34, -40, -30, 0);
  ctx.lineTo(30, 0);
  ctx.quadraticCurveTo(34, -40, 26, -118 + crouch);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = d.robeDark;
  ctx.beginPath(); ctx.moveTo(-26, -118 + crouch); ctx.lineTo(0, -60 + crouch); ctx.lineTo(26, -118 + crouch); ctx.closePath(); ctx.fill();
  // Belt + buckle.
  ctx.fillStyle = '#3a2a1a'; ctx.fillRect(-26, -58 + crouch, 52, 8);
  ctx.fillStyle = d.accent; ctx.fillRect(-5, -58 + crouch, 10, 8);
  // Head + hat.
  ctx.fillStyle = d.skin;
  ctx.beginPath(); ctx.arc(2, -134 + crouch, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = d.hair;
  ctx.beginPath(); ctx.arc(-6, -132 + crouch, 15, Math.PI * 0.4, Math.PI * 1.5); ctx.fill();
  ctx.fillStyle = d.hat;
  ctx.beginPath(); ctx.moveTo(-22, -142 + crouch); ctx.lineTo(26, -142 + crouch); ctx.lineTo(6, -186 + crouch); ctx.closePath(); ctx.fill();
  ctx.fillRect(-26, -146 + crouch, 56, 7);
  ctx.fillStyle = d.accent;
  ctx.beginPath(); ctx.arc(6, -186 + crouch, 4, 0, Math.PI * 2); ctx.fill();
  // Eyes.
  ctx.fillStyle = '#1a1226';
  ctx.beginPath(); ctx.arc(8, -136 + crouch, 2.4, 0, Math.PI * 2); ctx.fill();
  // Arms: wand arm extends on attacks.
  const armOut = f.state === 'attack' ? 34 : 12;
  ctx.strokeStyle = d.robeDark; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, -108 + crouch); ctx.lineTo(6 + armOut, -96 + crouch); ctx.stroke();
  ctx.fillStyle = d.skin;
  ctx.beginPath(); ctx.arc(6 + armOut, -96 + crouch, 6, 0, Math.PI * 2); ctx.fill();
  // Wand with glowing tip.
  ctx.strokeStyle = '#8a6a3f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(6 + armOut, -96 + crouch); ctx.lineTo(22 + armOut, -118 + crouch); ctx.stroke();
  ctx.fillStyle = d.accent;
  ctx.beginPath(); ctx.arc(24 + armOut, -120 + crouch, 6 + Math.sin(game.frame * 0.15) * 1.5, 0, Math.PI * 2); ctx.fill();
  // Flask in the off hand during the special.
  if (f.moveKey === 'special' && f.state === 'attack') {
    ctx.fillStyle = d.flask;
    rr(ctx, -34, -96 + crouch, 16, 20, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.arc(-26, -90 + crouch, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Broom during the sweep.
  if (f.moveKey === 'sweep' && f.state === 'attack') {
    ctx.strokeStyle = '#8a6a3f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-10, -60 + crouch); ctx.lineTo(58, -18); ctx.stroke();
    ctx.fillStyle = '#d8b25c';
    ctx.beginPath(); ctx.moveTo(58, -18); ctx.lineTo(84, -8); ctx.lineTo(80, 6); ctx.lineTo(56, -4); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawGolem(ctx, f, game) {
  const d = f.def;
  const bob = f.state === 'idle' ? Math.sin(game.frame * 0.05 + 2) * 1.5 : 0;
  const lean = f.state === 'hit' ? -0.18 * f.facing : 0;
  ctx.save();
  ctx.translate(f.x, f.y + bob);
  ctx.rotate(lean);
  ctx.scale(f.facing, 1);
  if (f.flash > 0) ctx.filter = 'brightness(2.2)';
  const crouch = f.state === 'block' ? 18 : 0;
  // Legs.
  ctx.fillStyle = d.robeDark;
  ctx.fillRect(-30, -52 + crouch, 22, 52 - crouch);
  ctx.fillRect(10, -52 + crouch, 22, 52 - crouch);
  // Body: mossy stone.
  ctx.fillStyle = d.robe;
  rr(ctx, -42, -132 + crouch, 84, 86, 18); ctx.fill();
  ctx.fillStyle = '#7aa03a';
  ctx.beginPath(); ctx.ellipse(-20, -70 + crouch, 16, 8, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(22, -96 + crouch, 12, 6, -0.3, 0, Math.PI * 2); ctx.fill();
  // Face.
  ctx.fillStyle = d.skin;
  rr(ctx, -26, -158 + crouch, 52, 34, 10); ctx.fill();
  ctx.fillStyle = '#1a1226';
  ctx.beginPath(); ctx.arc(-10, -142 + crouch, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, -142 + crouch, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1a1226'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-12, -128 + crouch); ctx.lineTo(16, -128 + crouch); ctx.stroke();
  // Mushroom cap.
  ctx.fillStyle = d.hat;
  ctx.beginPath(); ctx.ellipse(0, -156 + crouch, 52, 26, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c94f5c';
  ctx.beginPath(); ctx.arc(-26, -168 + crouch, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(18, -176 + crouch, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(34, -162 + crouch, 5, 0, Math.PI * 2); ctx.fill();
  // Arms: big fists; extended on attacks.
  const reach = f.state === 'attack' ? 44 : 16;
  ctx.fillStyle = d.robeDark;
  rr(ctx, 18, -128 + crouch, 22 + reach, 20, 9); ctx.fill();
  ctx.fillStyle = d.skin;
  ctx.beginPath(); ctx.arc(42 + reach, -118 + crouch, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = d.robeDark;
  rr(ctx, -44, -128 + crouch, 22, 20, 9); ctx.fill();
  // Spore glow during the special.
  if (f.moveKey === 'special' && f.state === 'attack') {
    ctx.fillStyle = `rgba(122,201,79,${0.35 + 0.25 * Math.sin(game.frame * 0.3)})`;
    ctx.beginPath(); ctx.arc(30, -100 + crouch, 34, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawFighter(ctx, f, game) {
  if (f.state === 'ko') {
    // Lying flat, cap tipped off, stars circling.
    ctx.save();
    ctx.translate(f.x, GROUND_Y + 8);
    ctx.rotate(f.facing > 0 ? 0.06 : -0.06);
    ctx.fillStyle = f.def.robe;
    rr(ctx, -70, -26, 140, 26, 12); ctx.fill();
    ctx.fillStyle = f.def.skin;
    ctx.beginPath(); ctx.arc(78, -14, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = f.def.hat;
    ctx.beginPath(); ctx.ellipse(96, -2, 22, 10, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe08a';
    for (let i = 0; i < 3; i++) {
      const a = game.frame * 0.08 + i * 2.1;
      ctx.beginPath();
      ctx.arc(78 + Math.cos(a) * 30, -44 + Math.sin(a) * 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  drawShadow(ctx, f);
  if (f.defIndex === 0) drawWitch(ctx, f, game);
  else drawGolem(ctx, f, game);
  // Bubbling shield while blocking.
  if (f.state === 'block' || f.blockStun > 0) {
    const cx = f.x, cy = f.y - f.def.height / 2;
    const r = f.def.height * 0.62 + Math.sin(game.frame * 0.12) * 4;
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
    g.addColorStop(0, 'rgba(57,230,195,0.10)');
    g.addColorStop(0.8, 'rgba(57,230,195,0.28)');
    g.addColorStop(1, 'rgba(57,230,195,0.05)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120,255,220,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = game.frame * 0.03 + i * 1.7;
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawProjectiles(ctx, game) {
  for (const p of game.projectiles) {
    if (p.kind === 'flask') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.t * 0.25);
      ctx.fillStyle = p.color;
      rr(ctx, -11, -13, 22, 26, 7); ctx.fill();
      ctx.fillStyle = '#e8dcc8';
      ctx.fillRect(-3, -19, 6, 7);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(-4, -5, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (p.kind === 'spore') {
      ctx.fillStyle = 'rgba(122,201,79,0.45)';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(220,255,180,0.5)';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.radius * 0.55, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'vine') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.startX, p.y);
      const midX = (p.startX + p.x) / 2;
      ctx.quadraticCurveTo(midX, p.y + 26, p.x, p.y);
      ctx.stroke();
      ctx.fillStyle = '#5f8a3a';
      for (let i = 1; i < 4; i++) {
        const lx = p.startX + (p.x - p.startX) * (i / 4);
        ctx.beginPath(); ctx.ellipse(lx, p.y + 10, 9, 5, 0.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#c94f5c';
      ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawSparks(ctx, game) {
  for (const s of game.sparks) {
    const k = s.t / s.life;
    const alpha = 1 - k;
    if (s.kind === 'hit' || s.kind === 'burst') {
      const R = s.kind === 'burst' ? 58 : 34;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffe08a';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + s.t * 0.1;
        const len = R * (1 - k * 0.5);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.lineTo(Math.cos(a + 0.3) * 4, Math.sin(a + 0.3) * 4);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, 0, 10 * (1 - k) + 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (s.kind === 'block') {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#7ad4ff';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(s.x, s.y, 18 + k * 30, -1.2, 1.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(s.x, s.y, 10 + k * 22, 2.0, 4.2); ctx.stroke();
      ctx.restore();
    } else if (s.kind === 'splash') {
      ctx.save();
      ctx.globalAlpha = alpha;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const d = 8 + k * 46;
        ctx.fillStyle = i % 2 ? s.color : '#ffffff';
        ctx.beginPath();
        ctx.arc(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d * 0.7 - k * 20, 5 * (1 - k) + 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (s.kind === 'spore') {
      ctx.save();
      ctx.globalAlpha = alpha * 0.7;
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, 20 + k * 44, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (s.kind === 'vine') {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 4;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x + Math.cos(a) * 30, s.y + Math.sin(a) * 30);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}

function drawParticles(ctx, game) {
  for (const p of game.particles) {
    const k = p.t / p.life;
    ctx.save();
    ctx.globalAlpha = (1 - k) * 0.8;
    if (p.kind === 'bubble') {
      ctx.strokeStyle = p.color || '#c9f2ff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y - k * 30, 4 + k * 4, 0, Math.PI * 2); ctx.stroke();
    } else if (p.kind === 'steam') {
      ctx.fillStyle = game.variant.steam;
      ctx.beginPath(); ctx.arc(p.x, p.y - k * 40, 12 + k * 22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

function drawHUD(ctx, game) {
  const [a, b] = game.fighters;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  // Top panel.
  ctx.fillStyle = 'rgba(16,10,32,0.72)';
  rr(ctx, 24, 16, W - 48, 92, 12); ctx.fill();
  // Title.
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('APOTHECARY DUEL', W / 2, 44);
  // Timer.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(String(Math.max(0, Math.ceil(game.timerFrames / 60))), W / 2, 78);
  // Health bars.
  const bar = (x, y, w, f, flip) => {
    ctx.fillStyle = '#241b3a';
    rr(ctx, x, y, w, 22, 6); ctx.fill();
    const pct = Math.max(0, f.hp / 100);
    const fillW = w * pct;
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, pct > 0.5 ? '#7ac94f' : pct > 0.25 ? '#ffb347' : '#e84f4f');
    grad.addColorStop(1, pct > 0.5 ? '#4a9a2a' : pct > 0.25 ? '#e87a2a' : '#b82828');
    ctx.fillStyle = grad;
    if (flip) { rr(ctx, x + w - fillW, y, fillW, 22, 6); }
    else { rr(ctx, x, y, fillW, 22, 6); }
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    rr(ctx, x, y, w, 22, 6); ctx.stroke();
  };
  bar(48, 52, 460, a, false);
  bar(W - 48 - 460, 52, 460, b, true);
  // Names + round pips.
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = a.def.accent;
  ctx.fillText('P1 · WITCH', 48, 40);
  ctx.textAlign = 'right';
  ctx.fillStyle = b.def.accent;
  ctx.fillText('GOLEM · P2', W - 48, 40);
  const pips = (x, f) => {
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = i < f.rounds ? '#ffd94f' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(x + i * 24, 88, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
  };
  pips(48, a);
  pips(W - 48 - 40, b);
  // Move names under the HUD panel (below it, so they never touch the pips).
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('F jab · S+F sweep · G flask toss · S+G thorn vine', 48, 132);
  ctx.textAlign = 'right';
  ctx.fillText('K jab · ↓+K stomp · L spore burst · ↓+L mycelium grab', W - 48, 132);
}

function drawBanner(ctx, game) {
  if (!game.banner) return;
  const { text, sub } = game.banner;
  const t = game.bannerT;
  const pop = t < 8 ? t / 8 : 1;
  ctx.save();
  ctx.translate(W / 2, 330);
  ctx.scale(pop, pop);
  ctx.globalAlpha = Math.min(1, t / 4);
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(20,10,40,0.9)';
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = '#ffd94f';
  ctx.fillText(text, 0, 0);
  if (sub) {
    ctx.font = 'bold 30px Georgia, serif';
    ctx.lineWidth = 6;
    ctx.strokeText(sub, 0, 52);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(sub, 0, 52);
  }
  ctx.restore();
}

function drawMenu(ctx, game) {
  ctx.fillStyle = 'rgba(16,10,32,0.78)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText('APOTHECARY DUEL', W / 2, 240);
  ctx.fillStyle = '#39e6c3';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('Witch of the Herb Garden  vs  Mushroom Golem', W / 2, 300);
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('Best of 3 rounds · 60 seconds · First to 2 round wins', W / 2, 360);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#ffd94f';
  ctx.fillText('P1 — A/D move · W jump · S block · F jab · S+F sweep · G flask toss · S+G thorn vine', W / 2, 430);
  ctx.fillText('P2 — ←/→ move · ↑ jump · ↓ block · K jab · ↓+K stomp · L spore burst · ↓+L mycelium grab', W / 2, 462);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(game.frame * 0.08);
  ctx.globalAlpha = blink;
  ctx.fillText('Click or press ENTER to start', W / 2, 540);
  ctx.globalAlpha = 1;
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText('Block with the bubbling shield · Flask arcs over the garden · Vine grabs pull the foe in', W / 2, 600);
}

function drawPause(ctx, game) {
  ctx.fillStyle = 'rgba(16,10,32,0.7)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('PAUSED', W / 2, 380);
  ctx.font = '24px Georgia, serif';
  ctx.fillText('Press P or click to resume', W / 2, 430);
}

export function drawGame(ctx, game) {
  ctx.save();
  // Camera: shake + zoom pulse on big hits.
  const zoom = game.zoomKick || 1;
  const sx = game.shakeX || 0;
  const sy = game.shakeY || 0;
  ctx.translate(W / 2 + sx, H / 2 + sy);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H / 2);

  drawStage(ctx, game);
  drawParticles(ctx, game);
  for (const f of game.fighters) drawFighter(ctx, f, game);
  drawProjectiles(ctx, game);
  drawSparks(ctx, game);
  ctx.restore();

  drawHUD(ctx, game);
  drawBanner(ctx, game);
  if (game.phase === 'menu') drawMenu(ctx, game);
  if (game.phase === 'paused') drawPause(ctx, game);
  if (game.phase === 'matchEnd') {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px Georgia, serif';
    ctx.fillText('Press ENTER to duel again', W / 2, 470);
  }
}

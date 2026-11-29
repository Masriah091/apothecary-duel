// Apothecary Duel — combat: hitboxes, hitstop, block, knockback, KO.
// Projectiles: arcing flask, drifting spore cloud, thorn-vine grab.
import { GROUND_Y } from './fighters.js';

export const HITSTOP_FRAMES = { light: 3, heavy: 5, special: 6 };

export function hurtbox(f) {
  return {
    x: f.x - f.def.width / 2, y: f.y - f.def.height,
    w: f.def.width, h: f.def.height,
  };
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// The active hitbox of a strike move, in front of the attacker.
function strikeBox(f, move) {
  const dir = f.facing;
  const x0 = dir > 0 ? f.x + f.def.width / 2 - 6 : f.x - f.def.width / 2 + 6 - move.reach;
  return {
    x: x0, y: f.y - move.height - 6,
    w: move.reach, h: move.height,
  };
}

export function startMove(f, key, game) {
  const move = f.def.moves[key];
  if (!move) return false;
  if ((key === 'special' || key === 'vine') && f.cooldown > 0) return false;
  if (f.state === 'ko' || f.state === 'hit') return false;
  f.state = 'attack';
  f.stateT = 0;
  f.move = move;
  f.moveKey = key;
  f.moveT = 0;
  f.moveHasHit = false;
  if (key === 'special' || key === 'vine') f.cooldown = 55;
  game.audio.whoosh();
  return true;
}

function applyHit(game, attacker, defender, move, opts = {}) {
  const blocked = defender.blocking && defender.onGround &&
    Math.sign(defender.facing) === -Math.sign(attacker.facing) &&
    !opts.unblockable;
  const chip = blocked ? Math.max(1, Math.floor(move.damage * 0.2)) : move.damage;
  defender.hp = Math.max(0, defender.hp - chip);
  const dir = Math.sign(defender.x - attacker.x) || attacker.facing;
  const kb = blocked ? move.knock * 0.35 : move.knock;
  defender.x += dir * kb * 4;
  defender.vx = dir * kb * 0.55;
  if (blocked) {
    defender.blockStun = 10;
    game.sparks.push({ x: defender.x - dir * defender.def.width / 2, y: defender.y - 90,
      kind: 'block', t: 0, life: 14, rng: game.rng });
    game.audio.block();
  } else {
    defender.state = 'hit';
    defender.stateT = 0;
    defender.hitstun = move.damage >= 9 ? 16 : 11;
    defender.flash = 6;
    game.sparks.push({ x: defender.x - dir * defender.def.width / 2, y: defender.y - 95,
      kind: 'hit', t: 0, life: 12, rng: game.rng });
    if (opts.big) {
      game.sparks.push({ x: defender.x - dir * 20, y: defender.y - 100,
        kind: 'burst', t: 0, life: 18, rng: game.rng });
    }
    game.audio.hit(move.damage >= 9);
  }
  game.hitstop = Math.max(game.hitstop, move.hitstop + game.variant.hitstopBonus);
  game.shake = Math.max(game.shake, blocked ? 2 : game.variant.shake);
  game.zoomKick = 1 + game.variant.zoomPulse * (move.damage >= 9 ? 1.6 : 1);
  if (defender.hp <= 0) {
    defender.state = 'ko';
    defender.stateT = 0;
    defender.koT = 0;
    game.audio.ko();
  }
  return blocked;
}

// One combat tick for a fighter's active move.
function updateAttack(game, f, foe) {
  const move = f.move;
  if (!move) { f.state = 'idle'; return; }
  f.moveT++;
  const total = move.startup + move.active + move.recovery;
  if (f.moveT === move.startup && !f.moveHasHit) {
    if (move.kind === 'flask') {
      game.projectiles.push({
        kind: 'flask', owner: f.defIndex,
        x: f.x + f.facing * 40, y: f.y - 120,
        vx: f.facing * game.variant.flaskSpeed, vy: -7.5,
        gravity: game.variant.flaskGravity, damage: move.damage,
        knock: move.knock, hitstop: move.hitstop, t: 0, hit: false,
        color: f.def.flask,
      });
    } else if (move.kind === 'spore') {
      game.projectiles.push({
        kind: 'spore', owner: f.defIndex,
        x: f.x + f.facing * 70, y: f.y - 90,
        vx: f.facing * 2.2, vy: -0.4, gravity: 0, damage: move.damage,
        knock: move.knock, hitstop: move.hitstop, t: 0, hit: false,
        color: f.def.flask, radius: 26,
      });
    } else if (move.kind === 'vine') {
      game.projectiles.push({
        kind: 'vine', owner: f.defIndex,
        x: f.x, y: f.y - 70, vx: f.facing * 11, vy: 0, gravity: 0,
        damage: move.damage, knock: move.knock, hitstop: move.hitstop,
        t: 0, hit: false, color: f.def.accent, maxDist: move.reach,
        startX: f.x,
      });
    }
  }
  if (move.kind === 'strike' && f.moveT >= move.startup && f.moveT < move.startup + move.active) {
    if (!f.moveHasHit && rectsOverlap(strikeBox(f, move), hurtbox(foe))) {
      f.moveHasHit = true;
      applyHit(game, f, foe, move, { big: move.damage >= 9 });
    }
  }
  if (f.moveT >= total) {
    f.state = 'idle';
    f.stateT = 0;
    f.move = null;
    f.moveKey = null;
  }
}

export function updateProjectiles(game) {
  const foeOf = (p) => game.fighters[1 - p.owner];
  for (const p of game.projectiles) {
    p.t++;
    p.vy = (p.vy ?? 0) + (p.gravity ?? 0);
    p.x += p.vx;
    p.y += p.vy;
    const foe = foeOf(p);
    if (p.kind === 'flask') {
      if (game.rng() < 0.5) {
        game.particles.push({ x: p.x, y: p.y, vx: (game.rng() - 0.5) * 1.2, vy: game.rng() * 0.8,
          kind: 'bubble', color: p.color, t: 0, life: 26 });
      }
      const hitFoe = !p.hit && rectsOverlap(
        { x: p.x - 14, y: p.y - 14, w: 28, h: 28 }, hurtbox(foe));
      const hitGround = p.y >= GROUND_Y - 6;
      if (hitFoe || hitGround) {
        p.hit = true;
        const burstX = hitFoe ? foe.x : p.x;
        const burstY = hitFoe ? foe.y - 80 : GROUND_Y - 20;
        game.sparks.push({ x: burstX, y: burstY, kind: 'splash', t: 0, life: 20, rng: game.rng, color: p.color });
        if (hitFoe) {
          const owner = game.fighters[p.owner];
          applyHit(game, owner, foe, { damage: p.damage, knock: p.knock, hitstop: p.hitstop }, { big: true });
        }
      }
    } else if (p.kind === 'spore') {
      p.radius = 26 + p.t * 2.2;
      if (!p.hit && rectsOverlap(
        { x: p.x - p.radius, y: p.y - p.radius, w: p.radius * 2, h: p.radius * 2 }, hurtbox(foe))) {
        p.hit = true;
        const owner = game.fighters[p.owner];
        game.sparks.push({ x: foe.x, y: foe.y - 80, kind: 'spore', t: 0, life: 22, rng: game.rng, color: p.color });
        applyHit(game, owner, foe, { damage: p.damage, knock: p.knock, hitstop: p.hitstop }, {});
      }
      if (p.t > 40) p.hit = true;
    } else if (p.kind === 'vine') {
      const dist = Math.abs(p.x - p.startX);
      if (!p.hit && rectsOverlap(
        { x: Math.min(p.startX, p.x), y: p.y - 18, w: dist + 12, h: 36 }, hurtbox(foe))) {
        p.hit = true;
        const owner = game.fighters[p.owner];
        // Thorn vine grabs: yank the foe toward the caster, then bite.
        foe.x = owner.x + owner.facing * (owner.def.width / 2 + foe.def.width / 2 + 4);
        foe.facing = -owner.facing;
        applyHit(game, owner, foe, { damage: p.damage, knock: 0, hitstop: p.hitstop }, {});
        game.sparks.push({ x: foe.x, y: foe.y - 70, kind: 'vine', t: 0, life: 18, rng: game.rng, color: p.color });
      }
      if (dist > p.maxDist) p.hit = true;
    }
  }
  game.projectiles = game.projectiles.filter((p) => !p.hit && p.x > -80 && p.x < 1360 && p.y < 900);
}

// Full per-frame combat step for both fighters (called by main.js).
export function updateFighter(game, f, foe, ctl) {
  if (f.state === 'ko') { f.koT++; return; }
  if (f.flash > 0) f.flash--;
  if (f.cooldown > 0) f.cooldown--;
  if (f.blockStun > 0) { f.blockStun--; f.state = 'block'; }
  f.stateT++;

  if (f.state === 'hit') {
    if (f.stateT >= f.hitstun) { f.state = 'idle'; f.stateT = 0; }
    f.x += f.vx; f.vx *= 0.86;
    return;
  }
  if (f.state === 'attack') {
    updateAttack(game, f, foe);
    // Air attacks keep falling; grounded attacks stay planted.
    if (!f.onGround) {
      f.vy += 0.62;
      f.y += f.vy;
      if (f.y >= GROUND_Y) { f.y = GROUND_Y; f.vy = 0; f.onGround = true; }
    }
    f.x = Math.max(50, Math.min(1230, f.x));
    return;
  }
  if (f.state === 'win') { f.winT++; return; }

  // Grounded movement + block.
  f.blocking = ctl.block && f.onGround;
  if (f.blocking) { f.state = 'block'; f.vx = 0; }
  else if (ctl.jump && f.onGround) {
    f.vy = f.def.jumpVel; f.onGround = false; f.state = 'jump';
    game.audio.jump();
  } else if (!f.onGround) {
    f.state = 'jump';
  } else if (ctl.left || ctl.right) {
    const dir = ctl.left ? -1 : 1;
    f.facing = dir;
    f.x += dir * f.def.walkSpeed;
    f.state = 'walk';
    f.walkPhase += 0.25;
  } else {
    f.state = 'idle';
  }

  // Face the opponent while idle/walking.
  if (f.state === 'idle' || f.state === 'walk') {
    f.facing = foe.x >= f.x ? 1 : -1;
  }

  // Attacks (buffered so they land the moment the fighter is free).
  // Block + button = the low/crouch version of that move.
  if (ctl.vine) startMove(f, 'vine', game);
  else if (ctl.sweep) startMove(f, 'sweep', game);
  else if (ctl.special) startMove(f, 'special', game);
  else if (ctl.jab) startMove(f, 'jab', game);

  // Physics.
  if (!f.onGround) {
    f.vy += 0.62;
    f.y += f.vy;
    if (f.y >= GROUND_Y) { f.y = GROUND_Y; f.vy = 0; f.onGround = true; }
  }
  f.x = Math.max(50, Math.min(1230, f.x));

  // Body push: fighters cannot pass through each other.
  const minGap = (f.def.width + foe.def.width) / 2 - 6;
  const gap = foe.x - f.x;
  if (Math.abs(gap) < minGap && f.onGround && foe.onGround) {
    const push = (minGap - Math.abs(gap)) / 2 * Math.sign(gap || 1);
    f.x -= push; foe.x += push;
  }
}

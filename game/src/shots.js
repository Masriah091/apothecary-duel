// Apothecary Duel — deterministic screenshot scenes (?shot=N).
// Each scene scripts fighter poses, health and particles, then lets the
// loop run a fixed number of frames so sparks bloom, freezes, and sets
// window.__shotReady. The seeded RNG is reset per scene, so every shot
// is identical on every capture.
import { GROUND_Y, makeRng } from './fighters.js';

export const SHOT_FRAMES = { 1: 14, 2: 18, 3: 10, 4: 12 };

function resetRng(game) {
  game.rng = makeRng(0xA90 + game.shot * 7919);
}

function poseAttack(f, key, moveT) {
  f.state = 'attack';
  f.stateT = moveT;
  f.move = f.def.moves[key];
  f.moveKey = key;
  f.moveT = moveT;
  f.moveHasHit = false;
}

function bigClashSpark(game, x, y) {
  game.sparks.push({ x, y, kind: 'burst', t: 0, life: 20, rng: game.rng });
  game.sparks.push({ x: x - 18, y: y + 10, kind: 'hit', t: 0, life: 14, rng: game.rng });
  game.sparks.push({ x: x + 18, y: y - 12, kind: 'hit', t: 0, life: 14, rng: game.rng });
}

export function applyShot(game, n) {
  game.shot = n;
  game.phase = 'fight';
  game.phaseT = 0;
  game.banner = null;
  game.projectiles = [];
  game.sparks = [];
  game.particles = [];
  game.hitstop = 0;
  game.shake = 0;
  game.zoomKick = 1;
  resetRng(game);
  const [witch, golem] = game.fighters;
  witch.rounds = 0; golem.rounds = 0;

  if (n === 1) {
    // Cover: mid-clash, full health, one big hit spark between them.
    witch.x = 560; golem.x = 720;
    witch.y = GROUND_Y; golem.y = GROUND_Y;
    witch.facing = 1; golem.facing = -1;
    witch.hp = 100; golem.hp = 100;
    game.timerFrames = 58 * 60;
    game.round = 1;
    poseAttack(witch, 'special', 12); // flask just leaving her hand
    poseAttack(golem, 'jab', 5);
    game.projectiles.push({
      kind: 'flask', owner: 0, x: 610, y: 520, vx: 6.5, vy: -4,
      gravity: game.variant.flaskGravity, damage: 12, knock: 7.5,
      hitstop: 6, t: 2, hit: false, color: witch.def.flask,
    });
    bigClashSpark(game, 640, 540);
  } else if (n === 2) {
    // Special: flask toss arcing across the garden, golem closing in.
    witch.x = 420; golem.x = 860;
    witch.y = GROUND_Y; golem.y = GROUND_Y;
    witch.facing = 1; golem.facing = -1;
    witch.hp = 100; golem.hp = 88;
    game.timerFrames = 47 * 60;
    game.round = 1;
    poseAttack(witch, 'special', 13);
    golem.state = 'walk'; golem.stateT = 4; golem.walkPhase = 1.2;
    game.projectiles.push({
      kind: 'flask', owner: 0, x: 560, y: 470, vx: 7.5, vy: -5.5,
      gravity: game.variant.flaskGravity, damage: 12, knock: 7.5,
      hitstop: 6, t: 6, hit: false, color: witch.def.flask,
    });
    for (let i = 0; i < 8; i++) {
      game.particles.push({ x: 520 + i * 8, y: 500 - i * 3, vx: 0, vy: 0,
        kind: 'bubble', color: witch.def.flask, t: i * 2, life: 26 });
    }
  } else if (n === 3) {
    // Block: golem sheltering behind the bubbling shield, witch low on HP.
    witch.x = 600; golem.x = 730;
    witch.y = GROUND_Y; golem.y = GROUND_Y;
    witch.facing = 1; golem.facing = -1;
    witch.hp = 28; golem.hp = 64;
    game.timerFrames = 23 * 60;
    game.round = 2;
    witch.rounds = 0; golem.rounds = 1;
    poseAttack(witch, 'jab', 4);
    golem.state = 'block'; golem.stateT = 6; golem.blocking = true; golem.blockStun = 8;
    game.sparks.push({ x: 690, y: 540, kind: 'block', t: 0, life: 14, rng: game.rng });
    game.sparks.push({ x: 700, y: 520, kind: 'hit', t: 2, life: 12, rng: game.rng });
  } else if (n === 4) {
    // KO: golem down, witch victorious, WINNER banner.
    witch.x = 480; golem.x = 760;
    witch.y = GROUND_Y; golem.y = GROUND_Y;
    witch.facing = 1; golem.facing = -1;
    witch.hp = 62; golem.hp = 0;
    game.timerFrames = 31 * 60;
    game.round = 2;
    witch.rounds = 2; golem.rounds = 0;
    golem.state = 'ko'; golem.stateT = 30; golem.koT = 30;
    witch.state = 'win'; witch.stateT = 20; witch.winT = 20;
    game.banner = { text: 'WINNER', sub: 'WITCH TAKES THE DUEL' };
    game.bannerT = 12;
    bigClashSpark(game, 700, 560);
    for (let i = 0; i < 6; i++) {
      game.particles.push({ x: 430 + i * 14, y: 560 - i * 8, vx: 0, vy: -0.4,
        kind: 'bubble', color: witch.def.accent, t: i, life: 30 });
    }
  }
  game.shotFramesLeft = SHOT_FRAMES[n] || 12;
}

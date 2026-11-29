// Apothecary Duel — boot, game loop, round state (best-of-3, 60s timer).
// Two-player fighting game: Witch of the Herb Garden vs Mushroom Golem.
import { createInput, readPlayer, bufferAction, takeBuffered, pruneBuffer, endFrame } from './input.js';
import { FIGHTERS, VARIANTS, createFighter, makeRng, GROUND_Y, W, H } from './fighters.js';
import { updateFighter, updateProjectiles } from './combat.js';
import { drawGame } from './render.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

// Duel-ladder winner. Variant A won the A/B ladder (see duel note in the
// report): dusk palette, snappier flask, tighter camera.
export const DEFAULT_VARIANT = 'A';
const ROUND_TIME_FRAMES = 60 * 60;
const INTRO_FRAMES = 70;

const params = new URLSearchParams(location.search);
const variantKey = params.get('variant') === 'B' ? 'B' : DEFAULT_VARIANT;
const shotParam = Number(params.get('shot') || 0);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  frame: 0,
  variant: VARIANTS[variantKey],
  variantKey,
  fighters: [createFighter(0, 430, 1), createFighter(1, 850, -1)],
  projectiles: [],
  sparks: [],
  particles: [],
  phase: 'menu',
  phaseT: 0,
  round: 1,
  timerFrames: ROUND_TIME_FRAMES,
  hitstop: 0,
  shake: 0,
  shakeX: 0,
  shakeY: 0,
  zoomKick: 1,
  banner: null,
  bannerT: 0,
  audio: createAudio(),
  input: createInput(canvas),
  rng: makeRng(0xA90D1),
  shot: shotParam >= 1 && shotParam <= 4 ? shotParam : null,
  shotFramesLeft: 0,
  frozen: false,
  winner: null,
  roundWinner: null,
};

function resetRound() {
  game.fighters = [createFighter(0, 430, 1), createFighter(1, 850, -1)];
  game.fighters[0].rounds = game.roundsP1;
  game.fighters[1].rounds = game.roundsP2;
  game.projectiles = [];
  game.sparks = [];
  game.particles = [];
  game.timerFrames = ROUND_TIME_FRAMES;
  game.hitstop = 0;
  game.shake = 0;
  game.zoomKick = 1;
  game.banner = { text: `ROUND ${game.round}`, sub: '' };
  game.bannerT = 0;
  game.phase = 'intro';
  game.phaseT = 0;
}

function startMatch() {
  game.roundsP1 = 0;
  game.roundsP2 = 0;
  game.round = 1;
  game.winner = null;
  game.audio.ensure();
  resetRound();
  game.audio.round();
}

function endRoundByKo(loser) {
  const winner = game.fighters[1 - loser];
  winner.rounds++;
  game.roundsP1 = game.fighters[0].rounds;
  game.roundsP2 = game.fighters[1].rounds;
  winner.state = 'win';
  winner.stateT = 0;
  winner.winT = 0;
  game.roundWinner = winner;
  game.banner = { text: 'K.O.!', sub: `${winner.def.name} TAKES ROUND ${game.round}` };
  game.bannerT = 0;
  game.phase = 'roundEnd';
  game.phaseT = 0;
  game.hitstop = 10;
}

function endRoundByTime() {
  const [a, b] = game.fighters;
  let winner = null;
  if (a.hp > b.hp) winner = a;
  else if (b.hp > a.hp) winner = b;
  if (winner) {
    winner.rounds++;
    game.roundsP1 = a.rounds;
    game.roundsP2 = b.rounds;
    winner.state = 'win';
    winner.stateT = 0;
    game.banner = { text: 'TIME UP', sub: `${winner.def.name} TAKES ROUND ${game.round}` };
  } else {
    game.banner = { text: 'DRAW', sub: 'EVENLY MATCHED — ROUND REPLAYED' };
  }
  game.roundWinner = winner;
  game.phase = 'roundEnd';
  game.phaseT = 0;
  game.bannerT = 0;
}

function advanceAfterRound() {
  const [a, b] = game.fighters;
  if (a.rounds >= 2 || b.rounds >= 2) {
    game.winner = a.rounds >= 2 ? a : b;
    game.banner = { text: 'WINNER', sub: `${game.winner.def.name} TAKES THE DUEL` };
    game.bannerT = 0;
    game.phase = 'matchEnd';
    game.phaseT = 0;
    game.audio.win();
    return;
  }
  game.round++;
  resetRound();
}

function fighterControl(i) {
  const ctl = readPlayer(game.input, i);
  const f = game.fighters[i];
  if (ctl.jab) bufferAction(game.input, i, 'jab');
  if (ctl.sweep) bufferAction(game.input, i, 'sweep');
  if (ctl.special) bufferAction(game.input, i, 'special');
  if (ctl.vine) bufferAction(game.input, i, 'vine');
  const free = f.state !== 'attack' && f.state !== 'hit' && f.state !== 'ko' && f.state !== 'win';
  return {
    left: ctl.left, right: ctl.right, jump: ctl.jump, block: ctl.block,
    jab: free && takeBuffered(game.input, i, 'jab'),
    sweep: free && takeBuffered(game.input, i, 'sweep'),
    special: free && takeBuffered(game.input, i, 'special'),
    vine: free && takeBuffered(game.input, i, 'vine'),
  };
}

// Tableau-only update for ?shot=N: sparks bloom, projectiles drift, the
// scripted poses stay exactly as staged. No combat, no round logic.
function updateShotTableau() {
  for (const p of game.projectiles) {
    p.t++;
    p.vy += p.gravity || 0;
    p.x += p.vx;
    p.y += p.vy;
    if (p.kind === 'spore') p.radius = 26 + p.t * 2.2;
  }
  for (const s of game.sparks) s.t++;
  for (const p of game.particles) p.t++;
  game.sparks = game.sparks.filter((s) => s.t < s.life);
  game.particles = game.particles.filter((p) => p.t < p.life);
  if (game.banner) game.bannerT++;
  game.shotFramesLeft--;
  if (game.shotFramesLeft <= 0) {
    game.frozen = true;
    window.__shotReady = true;
  }
}

function update() {
  game.frame++;
  if (game.banner) game.bannerT++;

  if (game.shot !== null) {
    updateShotTableau();
    return;
  }

  if (game.phase === 'menu') {
    if (game.input.pressed.has('Enter') || game.input.mouse.clicked) {
      game.audio.ensure();
      startMatch();
    }
    return;
  }
  if (game.phase === 'paused') {
    if (game.input.pressed.has('KeyP') || game.input.pressed.has('Escape') || game.input.mouse.clicked) {
      game.phase = game.phaseBeforePause;
    }
    return;
  }
  if (game.input.pressed.has('KeyP') || game.input.pressed.has('Escape')) {
    if (game.phase === 'fight' || game.phase === 'intro') {
      game.phaseBeforePause = game.phase;
      game.phase = 'paused';
      return;
    }
  }
  if (game.input.mouse.clicked && game.phase === 'fight') {
    game.phaseBeforePause = game.phase;
    game.phase = 'paused';
    return;
  }

  if (game.phase === 'intro') {
    game.phaseT++;
    if (game.phaseT === 30) game.banner = { text: 'FIGHT!', sub: '' };
    if (game.phaseT >= INTRO_FRAMES) {
      game.phase = 'fight';
      game.phaseT = 0;
      game.banner = null;
    }
    return;
  }

  if (game.phase === 'roundEnd') {
    game.phaseT++;
    for (const s of game.sparks) s.t++;
    game.sparks = game.sparks.filter((s) => s.t < s.life);
    if (game.phaseT >= 130) advanceAfterRound();
    return;
  }

  if (game.phase === 'matchEnd') {
    game.phaseT++;
    if (game.input.pressed.has('Enter')) {
      game.phase = 'menu';
      game.banner = null;
    }
    return;
  }

  // phase === 'fight'
  if (game.hitstop > 0) {
    game.hitstop--;
    return;
  }
  game.timerFrames--;
  game.phaseT++;

  const [a, b] = game.fighters;
  updateFighter(game, a, b, fighterControl(0));
  updateFighter(game, b, a, fighterControl(1));
  updateProjectiles(game);

  // Ambient steam from the cauldrons, seeded so it is deterministic.
  if (game.frame % 24 === 0) {
    game.particles.push({
      x: 120 + game.rng() * 1040, y: GROUND_Y - 10,
      vx: 0, vy: -0.5, kind: 'steam', t: 0, life: 70,
    });
  }
  for (const s of game.sparks) s.t++;
  for (const p of game.particles) { p.t++; p.y += p.vy || 0; }
  game.sparks = game.sparks.filter((s) => s.t < s.life);
  game.particles = game.particles.filter((p) => p.t < p.life);

  // Camera feel: shake + zoom pulse decay back to calm.
  if (game.shake > 0) {
    game.shakeX = (game.rng() - 0.5) * game.shake;
    game.shakeY = (game.rng() - 0.5) * game.shake;
    game.shake *= 0.82;
    if (game.shake < 0.4) { game.shake = 0; game.shakeX = 0; game.shakeY = 0; }
  }
  if (game.zoomKick > 1) game.zoomKick += (1 - game.zoomKick) * 0.12;

  // Round end?
  if (a.state === 'ko') endRoundByKo(0);
  else if (b.state === 'ko') endRoundByKo(1);
  else if (game.timerFrames <= 0) endRoundByTime();
}

// Fixed 60 Hz timestep; rendering happens every animation frame.
let last = 0;
let acc = 0;
function loop(ts) {
  requestAnimationFrame(loop);
  if (!last) last = ts;
  let dt = ts - last;
  last = ts;
  if (dt > 250) dt = 250;
  acc += dt;
  const step = 1000 / 60;
  let guard = 0;
  while (acc >= step && guard++ < 5) {
    acc -= step;
    if (!game.frozen) update();
    pruneBuffer(game.input);
    endFrame(game.input);
  }
  drawGame(ctx, game);
}

window.__game = game;
window.__shotReady = false;

if (game.shot !== null) {
  applyShot(game, game.shot);
}
requestAnimationFrame(loop);

// Apothecary Duel — fighter data: silhouettes, colours, moves.
// Every fighter has three moves with distinct reach and recovery, so a
// match is about reading the opponent, not mashing one button.
export const W = 1280;
export const H = 800;
export const GROUND_Y = 648;

// Seeded RNG (mulberry32): every particle, steam puff and bubble is
// deterministic, so two runs of the game render byte-identical frames.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Stage + feel variants for the A/B duel ladder. The shipped default is
// picked by the ladder (see main.js: DEFAULT_VARIANT).
export const VARIANTS = {
  A: {
    label: 'Dusk Garden',
    skyTop: '#2b1d52', skyMid: '#4a2b6b', skyLow: '#7a3f6e',
    hillFar: '#3a2a5e', hillNear: '#2c2148',
    ground: '#4d3a28', groundTop: '#6b543a', grass: '#5f7a3a',
    lantern: '#ffb347', steam: 'rgba(190,160,255,0.20)',
    flaskSpeed: 9.5, flaskGravity: 0.34, specialRecovery: 22,
    shake: 5, zoomPulse: 0.018, hitstopBonus: 0,
  },
  B: {
    label: 'Dawn Garden',
    skyTop: '#1d4a52', skyMid: '#2f6b4a', skyLow: '#8a9a4a',
    hillFar: '#2a4a3a', hillNear: '#21402e',
    ground: '#3a4a28', groundTop: '#5a6b3a', grass: '#7aa03a',
    lantern: '#ffe08a', steam: 'rgba(160,255,190,0.18)',
    flaskSpeed: 8.2, flaskGravity: 0.30, specialRecovery: 28,
    shake: 9, zoomPulse: 0.032, hitstopBonus: 2,
  },
};

export const FIGHTERS = [
  {
    id: 0,
    name: 'WITCH',
    fullName: 'Witch of the Herb Garden',
    robe: '#7b4fd0', robeDark: '#5a34a3', skin: '#f2c9a0', hat: '#4a2a86',
    hair: '#ff9d5c', accent: '#39e6c3', flask: '#c94fd0',
    walkSpeed: 3.4, jumpVel: -13.5, width: 64, height: 150,
    moves: {
      jab:    { name: 'Wand Flick',   reach: 78,  damage: 5,  startup: 4,  active: 3, recovery: 8,  knock: 3.2, hitstop: 3, kind: 'strike', height: 96 },
      sweep:  { name: 'Broom Sweep',  reach: 104, damage: 8,  startup: 9,  active: 4, recovery: 16, knock: 6.5, hitstop: 5, kind: 'strike', height: 52 },
      special:{ name: 'Flask Toss',   reach: 560, damage: 12, startup: 12, active: 2, recovery: 22, knock: 7.5, hitstop: 6, kind: 'flask',  height: 90 },
      vine:   { name: 'Thorn Vine',   reach: 260, damage: 10, startup: 14, active: 6, recovery: 24, knock: 2.0, hitstop: 5, kind: 'vine',   height: 60 },
    },
  },
  {
    id: 1,
    name: 'GOLEM',
    fullName: 'Mushroom Golem',
    robe: '#8a6a3f', robeDark: '#6b4f2c', skin: '#c9a06a', hat: '#e8e0c8',
    hair: '#7a4a2a', accent: '#ffb347', flask: '#7ac94f',
    walkSpeed: 2.7, jumpVel: -12.0, width: 92, height: 168,
    moves: {
      jab:    { name: 'Cap Punch',    reach: 82,  damage: 6,  startup: 5,  active: 3, recovery: 9,  knock: 3.6, hitstop: 3, kind: 'strike', height: 100 },
      sweep:  { name: 'Root Stomp',   reach: 96,  damage: 9,  startup: 10, active: 4, recovery: 18, knock: 7.0, hitstop: 5, kind: 'strike', height: 46 },
      special:{ name: 'Spore Burst',  reach: 190, damage: 11, startup: 13, active: 8, recovery: 24, knock: 6.0, hitstop: 6, kind: 'spore',  height: 120 },
      vine:   { name: 'Mycelium Grab',reach: 240, damage: 9,  startup: 15, active: 6, recovery: 26, knock: 2.0, hitstop: 5, kind: 'vine',   height: 64 },
    },
  },
];

export function createFighter(defIndex, x, facing) {
  const def = FIGHTERS[defIndex];
  return {
    defIndex, def,
    x, y: GROUND_Y, vx: 0, vy: 0, facing,
    hp: 100, rounds: 0,
    state: 'idle', stateT: 0,
    move: null, moveKey: null, moveT: 0, moveHasHit: false,
    onGround: true, blocking: false, blockStun: 0,
    hitstun: 0, koT: 0, winT: 0,
    cooldown: 0, vineT: 0,
    flash: 0, walkPhase: 0,
  };
}

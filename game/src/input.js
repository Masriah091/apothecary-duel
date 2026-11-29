// Apothecary Duel — keyboard (P1 + P2) and mouse input, with buffering.
// A press is remembered for a few frames so an attack comes out exactly
// when the player meant it, even mid-recovery.
export const BUFFER_FRAMES = 7;

const P1_KEYS = {
  left: ['KeyA'], right: ['KeyD'], jump: ['KeyW'], block: ['KeyS'],
  jab: ['KeyF'], special: ['KeyG'], vine: ['KeyG'],
};
const P2_KEYS = {
  left: ['ArrowLeft'], right: ['ArrowRight'], jump: ['ArrowUp'], block: ['ArrowDown'],
  jab: ['KeyK'], special: ['KeyL'], vine: ['KeyL'],
};

export function createInput(canvas) {
  const input = {
    down: new Set(),           // codes currently held
    pressed: new Set(),        // codes pressed this frame (edge)
    buffer: [[], []],          // per-player buffered actions [{action, t}]
    mouse: { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 },
    frame: 0,
  };

  const GAME_KEYS = new Set([
    'KeyA','KeyD','KeyW','KeyS','KeyF','KeyG',
    'ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyK','KeyL',
    'Enter','KeyP','Escape','Space',
  ]);

  window.addEventListener('keydown', (e) => {
    if (GAME_KEYS.has(e.code)) e.preventDefault();
    if (!e.repeat) {
      input.down.add(e.code);
      input.pressed.add(e.code);
    }
  });
  window.addEventListener('keyup', (e) => input.down.delete(e.code));
  window.addEventListener('blur', () => { input.down.clear(); });

  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.clickX = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.clickY = (e.clientY - r.top) * (canvas.height / r.height);
    input.mouse.clicked = true;
  });

  return input;
}

// Read one player's held directions / buttons from the current key set.
export function readPlayer(input, playerIndex) {
  const map = playerIndex === 0 ? P1_KEYS : P2_KEYS;
  const has = (list) => list.some((c) => input.down.has(c));
  const hit = (list) => list.some((c) => input.pressed.has(c));
  return {
    left: has(map.left), right: has(map.right),
    jump: has(map.jump), block: has(map.block),
    jab: hit(map.jab), special: hit(map.special),
    sweep: hit(map.jab) && has(map.block),
    // Vine grab = special while holding block (crouch-cast).
    vine: hit(map.vine) && has(map.block),
  };
}

// Queue a buffered action for a player; consumed by combat on the frame
// the fighter becomes free. Old entries expire after BUFFER_FRAMES.
export function bufferAction(input, playerIndex, action) {
  input.buffer[playerIndex].push({ action, t: input.frame });
}

export function takeBuffered(input, playerIndex, action) {
  const list = input.buffer[playerIndex];
  for (let i = 0; i < list.length; i++) {
    if (list[i].action === action && input.frame - list[i].t <= BUFFER_FRAMES) {
      list.splice(i, 1);
      return true;
    }
  }
  return false;
}

export function pruneBuffer(input) {
  for (let p = 0; p < 2; p++) {
    input.buffer[p] = input.buffer[p].filter((b) => input.frame - b.t <= BUFFER_FRAMES);
  }
}

export function endFrame(input) {
  input.pressed.clear();
  input.mouse.clicked = false;
  input.frame++;
}

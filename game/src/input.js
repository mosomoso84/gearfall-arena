// Keyboard state for the two players, plus one-shot menu presses.
// P1 drives EMBERCLAW with WASD plus F/G/H; P2 drives GLACIUS with the arrows plus K/L/;.
// Held keys are read as booleans every tick; presses (start, rematch) are queued as flags
// and taken once, so a press between two frames is never lost nor counted twice.

const KEYMAP_P1 = {
  left: ['KeyA'], right: ['KeyD'], jump: ['KeyW'], block: ['KeyS'],
  light: ['KeyF'], heavy: ['KeyG'], shoot: ['KeyH'],
};
const KEYMAP_P2 = {
  left: ['ArrowLeft'], right: ['ArrowRight'], jump: ['ArrowUp'], block: ['ArrowDown'],
  light: ['KeyK'], heavy: ['KeyL'], shoot: ['Semicolon'],
};

function createKeyboard() {
  const down = new Set();
  const down2 = new Set();
  let menuFlag = 0; // bit0: confirm, bit1: pause

  const inMap = (map, code) => Object.values(map).some((set) => set.includes(code));

  window.addEventListener('keydown', (event) => {
    if (inMap(KEYMAP_P1, code(event))) down.add(code(event));
    if (inMap(KEYMAP_P2, code(event))) down2.add(code(event));
    if (code(event) === 'Space' || code(event) === 'Enter') {
      if (!event.repeat) menuFlag |= 1;
    } else if (code(event) === 'KeyP' || code(event) === 'Escape') {
      if (!event.repeat) menuFlag |= 2;
    }
    if (code(event).startsWith('Arrow') || code(event) === 'Space') event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    down.delete(code(event));
    down2.delete(code(event));
  });
  // A key released while the tab is hidden never sends keyup: drop everything on blur.
  window.addEventListener('blur', () => { down.clear(); down2.clear(); });

  function code(event) { return event.code; }

  function readMap(map) {
    const out = {};
    for (const action of Object.keys(map)) {
      out[action] = map[action].some((c) => down.has(c));
    }
    return out;
  }

  return {
    // Fresh press objects per call; the simulation never keeps references.
    player1() { return readPlayer(down, KEYMAP_P1); },
    player2() { return readPlayer(down2, KEYMAP_P2); },
    takeMenu() { const m = menuFlag; menuFlag = 0; return m; },
  };
}

function readPlayer(set, map) {
  const out = {};
  for (const action of Object.keys(map)) out[action] = map[action].some((c) => set.has(c));
  return out;
}

// Keyboard + mouse input. WASD/arrows fly, E scans, Space brakes,
// click sets a nav waypoint, P pauses, M mutes, R restarts, Enter starts.
export function makeInput() {
  return {
    keys: new Set(),
    mouse: { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 },
    pressed: new Set(), // edge-triggered keys, consumed by the game loop
  };
}

export function attachInput(input, canvas) {
  const down = (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) input.pressed.add(e.code);
    input.keys.add(e.code);
  };
  const up = (e) => input.keys.delete(e.code);
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', () => input.keys.clear());
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = e.clientX - r.left;
    input.mouse.y = e.clientY - r.top;
  });
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.clickX = e.clientX - r.left;
    input.mouse.clickY = e.clientY - r.top;
    input.mouse.clicked = true;
  });
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
  };
}

export function consumePress(input, code) {
  if (input.pressed.has(code)) { input.pressed.delete(code); return true; }
  return false;
}

export function flyInput(input) {
  const k = input.keys;
  const thrust = k.has('KeyW') || k.has('ArrowUp');
  const turn = (k.has('KeyA') || k.has('ArrowLeft') ? -1 : 0)
    + (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0);
  const brake = k.has('Space');
  const scan = k.has('KeyE');
  return { thrust, turn, brake, scan };
}

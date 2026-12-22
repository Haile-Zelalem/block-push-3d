// On-screen touch controls.
// A D-pad for movement (one tap = one grid step) plus a restart button.
// Reads touchstart/touchend with identifier tracking so multi-touch works
// (e.g. holding a direction while tapping restart).

const DIRS = {
  up: { dc: 0, dr: -1 },
  down: { dc: 0, dr: 1 },
  left: { dc: -1, dr: 0 },
  right: { dc: 1, dr: 0 },
};

export function createInput() {
  const handlers = { move: null, restart: null };

  const pad = document.createElement('div');
  pad.className = 'dpad';

  const btn = (key, label, className) => {
    const b = document.createElement('button');
    b.className = `dpad-btn ${className}`;
    b.setAttribute('aria-label', label);
    b.textContent = label;
    return b;
  };

  const up = btn('up', '▲', 'up');
  const down = btn('down', '▼', 'down');
  const left = btn('left', '◀', 'left');
  const right = btn('right', '▶', 'right');

  pad.appendChild(up);
  pad.appendChild(down);
  pad.appendChild(left);
  pad.appendChild(right);

  const restart = document.createElement('button');
  restart.className = 'restart-btn';
  restart.setAttribute('aria-label', 'Restart level');
  restart.textContent = '↻';

  document.body.appendChild(pad);
  document.body.appendChild(restart);

  // Bind a press to an element. We fire on touchstart (and mousedown for
  // desktop testing). Each touch is tracked by identifier so multi-touch
  // presses don't interfere.
  const bind = (el, onPress) => {
    const active = new Set();
    el.addEventListener('touchstart', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (!active.has(t.identifier)) {
          active.add(t.identifier);
          onPress();
        }
      }
    }, { passive: false });
    const release = (e) => {
      for (const t of e.changedTouches) active.delete(t.identifier);
    };
    el.addEventListener('touchend', release);
    el.addEventListener('touchcancel', release);
    el.addEventListener('mousedown', (e) => {
      e.preventDefault();
      onPress();
    });
  };

  bind(up, () => handlers.move && handlers.move(DIRS.up));
  bind(down, () => handlers.move && handlers.move(DIRS.down));
  bind(left, () => handlers.move && handlers.move(DIRS.left));
  bind(right, () => handlers.move && handlers.move(DIRS.right));
  bind(restart, () => handlers.restart && handlers.restart());

  return {
    onMove(fn) { handlers.move = fn; },
    onRestart(fn) { handlers.restart = fn; },
  };
}

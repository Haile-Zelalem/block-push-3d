// On-screen touch controls for the FPS game.
//  - Left half of the screen: virtual joystick for movement.
//  - Right half of the screen: drag to look around (yaw/pitch).
//  - Fire button (bottom-right): shoot.
// Uses Pointer Events with pointerId tracking so multi-touch works
// (e.g. moving with the joystick while firing).

export function createInput() {
  const state = {
    move: { x: 0, z: 0 }, // joystick vector, normalized -1..1
    look: { dx: 0, dy: 0 }, // accumulated look deltas (px), consumed each frame
    firing: false,
  };

  // ---- Virtual joystick (left half) ----
  const joyZone = document.createElement('div');
  joyZone.className = 'joy-zone';
  const joyBase = document.createElement('div');
  joyBase.className = 'joy-base';
  const joyKnob = document.createElement('div');
  joyKnob.className = 'joy-knob';
  joyBase.appendChild(joyKnob);
  joyZone.appendChild(joyBase);
  document.body.appendChild(joyZone);

  const JOY_RADIUS = 48;
  let joyId = null;
  let joyOrigin = null;

  joyZone.addEventListener('pointerdown', (e) => {
    if (joyId !== null) return;
    joyId = e.pointerId;
    joyOrigin = { x: e.clientX, y: e.clientY };
    joyBase.style.left = `${e.clientX}px`;
    joyBase.style.top = `${e.clientY}px`;
    joyBase.style.opacity = '1';
    joyKnob.style.transform = 'translate(-50%, -50%) translate(0px, 0px)';
    joyZone.setPointerCapture(e.pointerId);
  });

  joyZone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joyId || !joyOrigin) return;
    let dx = e.clientX - joyOrigin.x;
    let dy = e.clientY - joyOrigin.y;
    const len = Math.hypot(dx, dy);
    if (len > JOY_RADIUS) {
      dx = (dx / len) * JOY_RADIUS;
      dy = (dy / len) * JOY_RADIUS;
    }
    state.move.x = dx / JOY_RADIUS;
    state.move.z = dy / JOY_RADIUS;
    joyKnob.style.transform = `translate(-50%, -50%) translate(${dx}px, ${dy}px)`;
  });

  const endJoy = (e) => {
    if (e.pointerId !== joyId) return;
    joyId = null;
    joyOrigin = null;
    state.move.x = 0;
    state.move.z = 0;
    joyBase.style.opacity = '0';
  };
  joyZone.addEventListener('pointerup', endJoy);
  joyZone.addEventListener('pointercancel', endJoy);

  // ---- Look zone (right half) ----
  const lookZone = document.createElement('div');
  lookZone.className = 'look-zone';
  document.body.appendChild(lookZone);

  let lookId = null;
  let lastLook = null;
  lookZone.addEventListener('pointerdown', (e) => {
    if (lookId !== null) return;
    lookId = e.pointerId;
    lastLook = { x: e.clientX, y: e.clientY };
    lookZone.setPointerCapture(e.pointerId);
  });
  lookZone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== lookId || !lastLook) return;
    state.look.dx += e.clientX - lastLook.x;
    state.look.dy += e.clientY - lastLook.y;
    lastLook = { x: e.clientX, y: e.clientY };
  });
  const endLook = (e) => {
    if (e.pointerId !== lookId) return;
    lookId = null;
    lastLook = null;
  };
  lookZone.addEventListener('pointerup', endLook);
  lookZone.addEventListener('pointercancel', endLook);

  // ---- Fire button ----
  const fireBtn = document.createElement('button');
  fireBtn.className = 'fire-btn';
  fireBtn.setAttribute('aria-label', 'Fire');
  fireBtn.textContent = '🔥';
  document.body.appendChild(fireBtn);
  fireBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    state.firing = true;
  });
  const endFire = () => { state.firing = false; };
  fireBtn.addEventListener('pointerup', endFire);
  fireBtn.addEventListener('pointercancel', endFire);
  fireBtn.addEventListener('pointerleave', endFire);

  return {
    state,
    consumeLook() {
      const l = { dx: state.look.dx, dy: state.look.dy };
      state.look.dx = 0;
      state.look.dy = 0;
      return l;
    },
  };
}

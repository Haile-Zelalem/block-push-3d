// HUD: level counter badge + win overlay (next / replay).

export function createHUD() {
  const el = document.createElement('div');
  el.className = 'hud';
  el.innerHTML = `
    <div class="level-badge">
      <span class="level-label">Level</span>
      <span class="level-num" id="level-num">1</span>
      <span class="level-sep">/</span>
      <span class="level-total" id="level-total">1</span>
    </div>
    <div class="win-overlay hidden" id="win-overlay">
      <div class="win-card">
        <div class="win-emoji">🎉</div>
        <h2 id="win-title">Level Complete!</h2>
        <p id="win-sub">Nice work!</p>
        <button class="win-btn primary" id="next-btn">Next Level →</button>
        <button class="win-btn" id="replay-btn">Replay ↻</button>
      </div>
    </div>
  `;
  document.body.appendChild(el);

  const num = el.querySelector('#level-num');
  const total = el.querySelector('#level-total');
  const overlay = el.querySelector('#win-overlay');
  const title = el.querySelector('#win-title');
  const sub = el.querySelector('#win-sub');
  const nextBtn = el.querySelector('#next-btn');
  const replayBtn = el.querySelector('#replay-btn');

  const handlers = { next: null, replay: null };

  nextBtn.addEventListener('click', () => handlers.next && handlers.next());
  replayBtn.addEventListener('click', () => handlers.replay && handlers.replay());

  return {
    setLevel(index, count) {
      num.textContent = index + 1;
      total.textContent = count;
    },
    showWin(isLast) {
      overlay.classList.remove('hidden');
      if (isLast) {
        title.textContent = 'You Win!';
        sub.textContent = 'You cleared every level. Amazing!';
        nextBtn.textContent = 'Play Again ↻';
        nextBtn.className = 'win-btn primary';
      } else {
        title.textContent = 'Level Complete!';
        sub.textContent = 'Nice work!';
        nextBtn.textContent = 'Next Level →';
      }
    },
    hideWin() {
      overlay.classList.add('hidden');
    },
    onNext(fn) { handlers.next = fn; },
    onReplay(fn) { handlers.replay = fn; },
  };
}

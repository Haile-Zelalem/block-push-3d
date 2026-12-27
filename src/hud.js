// Heads-up display: crosshair, health bar, kill counter, and the
// win/lose overlay.

export function createHUD() {
  const el = document.createElement('div');
  el.className = 'hud';
  el.innerHTML = `
    <div class="crosshair">+</div>
    <div class="health-wrap">
      <div class="health-label">HP</div>
      <div class="health-bar"><div class="health-fill"></div></div>
    </div>
    <div class="score">Kills <span class="score-num">0</span>/8</div>
    <div class="overlay" style="display:none">
      <div class="overlay-title"></div>
      <div class="overlay-sub"></div>
      <button class="overlay-btn">Play Again</button>
    </div>
  `;
  document.body.appendChild(el);

  const fill = el.querySelector('.health-fill');
  const scoreNum = el.querySelector('.score-num');
  const overlay = el.querySelector('.overlay');
  const title = el.querySelector('.overlay-title');
  const sub = el.querySelector('.overlay-sub');
  const btn = el.querySelector('.overlay-btn');

  let onRestart = null;
  btn.addEventListener('click', () => onRestart && onRestart());

  return {
    updateHealth(h) {
      fill.style.width = `${h}%`;
      fill.style.background = h > 50 ? '#3ddc5a' : h > 25 ? '#f0b429' : '#e5484d';
    },
    updateScore(s) {
      scoreNum.textContent = s;
    },
    showWin() {
      title.textContent = '🏆 Victory!';
      sub.textContent = 'All enemies eliminated.';
      overlay.style.display = 'flex';
    },
    showLose() {
      title.textContent = '💀 You Died';
      sub.textContent = 'The enemies overwhelmed you.';
      overlay.style.display = 'flex';
    },
    reset() {
      overlay.style.display = 'none';
      this.updateHealth(100);
      this.updateScore(0);
    },
    onRestart(fn) {
      onRestart = fn;
    },
  };
}

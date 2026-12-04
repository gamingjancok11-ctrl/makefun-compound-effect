// Boot and input for The Compound Effect: clicks, keys 1-6 and B, and the pick clock.
// With ?shot=start|play|feedback|end the matching staged scene renders instead and the
// clock stays frozen, which is how the entry screenshots are taken.
import { bankNow, beginGame, createGame, pickTail, tickClock } from './rules.js';
import { renderGame } from './render.js';
import { playEventSound } from './audio.js';
import { stageShot } from './shots.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;
const shot = params.get('shot');

let state = shot ? stageShot(shot, seed) : createGame(seed);
let lastFrame = performance.now();

function draw() {
  renderGame(root, state);
}

function act(event) {
  playEventSound(event, state.streak);
  draw();
}

root.addEventListener('click', (event) => {
  const pick = event.target.closest('[data-pick]');
  const start = event.target.closest('[data-start]');
  const bank = event.target.closest('[data-bank]');
  if (pick) act(pickTail(state, Number(pick.dataset.pick)));
  else if (bank) act(bankNow(state));
  else if (start) {
    if (state.screen === 'end') state = createGame(seed + state.score);
    beginGame(state);
    act('start');
  }
});

document.addEventListener('keydown', (event) => {
  if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    beginGame(state);
    act('start');
    return;
  }
  if (state.screen !== 'play') return;
  if (event.key >= '1' && event.key <= '6') act(pickTail(state, Number(event.key) - 1));
  else if (event.key.toLowerCase() === 'b') act(bankNow(state));
});

// The clock updates only the timer bar in place. Rebuilding the whole board every frame
// would replace the option buttons under the player's cursor and swallow their clicks.
function updateTimerDom() {
  const fill = root.querySelector('.timer-fill');
  const text = root.querySelector('.timer-text');
  const bar = root.querySelector('.timer');
  if (!fill || !text || !bar) return;
  const percent = Math.max(0, Math.min(100, (state.secondsLeft / state.secondsTotal) * 100));
  fill.style.width = `${percent}%`;
  text.textContent = `${Math.ceil(state.secondsLeft)}s`;
  bar.classList.toggle('timer-urgent', state.secondsLeft <= 4);
}

function frame(now) {
  const elapsed = Math.min(0.25, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!shot && state.screen === 'play') {
    const event = tickClock(state, elapsed);
    if (event === 'timeout') act('timeout');
    else updateTimerDom();
  }
  requestAnimationFrame(frame);
}

draw();
requestAnimationFrame(frame);

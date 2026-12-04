// Drawing The Compound Effect: title, play and end screens as DOM, rebuilt from state each
// frame a pick lands. Big tiles and big type, so the chain reads at a glance in a screenshot.
import { GOLDEN_TAIL_LENGTH, TOTAL_ROUNDS, gradeFor, graphSize, tailOutlook } from './rules.js';
import { canContinue } from './graph.js';

const TILE_CLASSES = ['tile-coral', 'tile-teal', 'tile-mustard', 'tile-plum', 'tile-leaf', 'tile-sky'];

function heartsRow(hearts) {
  return '♥'.repeat(Math.max(0, hearts)) + '♡'.repeat(Math.max(0, 3 - hearts));
}

function hud(state) {
  return `<header class="hud">
    <div class="hud-brand">THE COMPOUND EFFECT</div>
    <div class="hud-stats">
      <span>Round <strong>${state.round}/${TOTAL_ROUNDS}</strong></span>
      <span>Score <strong>${state.score}</strong></span>
      <span>Streak <strong>×${state.streak}</strong></span>
      <span class="hud-hearts" aria-label="${state.hearts} hearts left">${heartsRow(state.hearts)}</span>
    </div>
  </header>`;
}

/** The chain so far: each link as HEAD + TAIL = COMPOUND, the live head glowing at the end. */
function chainStrip(state) {
  const links = [];
  for (let i = 0; i + 1 < state.chain.length; i += 1) {
    links.push(`<span class="link ${TILE_CLASSES[i % TILE_CLASSES.length]}">${state.chain[i]}<em>+</em>${state.chain[i + 1]}<em>=</em><strong>${state.chain[i]}${state.chain[i + 1]}</strong></span>`);
  }
  links.push(`<span class="link link-live">${state.head}<em>+</em><strong>?</strong></span>`);
  return `<div class="chain" aria-label="Chain so far">${links.join('<span class="chain-arrow">→</span>')}</div>`;
}

/** Fork preview under a tail: how many fresh tails that word heads next, with examples. */
function outlookLine(state, word) {
  if (state.chain.includes(word)) return '↩ already in your chain';
  const next = tailOutlook(state, word);
  if (next.length === 0) return `↪ ${word} → 0 onward tails (dead end)`;
  const shown = next.slice(0, 3).join(' · ');
  return `↪ ${word} → ${next.length} onward: ${shown}${next.length > 3 ? ' …' : ''}`;
}

function optionButtons(state) {
  return state.options.map((option, index) => {
    const golden = option.word.length >= GOLDEN_TAIL_LENGTH;
    const classes = ['option', option.wrong ? 'option-wrong' : '', golden ? 'option-golden' : ''].join(' ');
    return `<button type="button" class="${classes}" data-pick="${index}" ${option.disabled ? 'disabled' : ''}>
      <span class="option-key">${index + 1}</span>
      <span class="option-word">${state.head}<em>+</em>${option.word}</span>
      ${golden ? '<span class="option-star" title="Golden tail: double base points">★ golden — double base</span>' : ''}
      ${option.wrong ? '<span class="option-cross">✗ not a word</span>' : `<span class="option-outlook">${outlookLine(state, option.word)}</span>`}
    </button>`;
  }).join('');
}

function playScreen(state) {
  const timerPercent = Math.max(0, Math.min(100, (state.secondsLeft / state.secondsTotal) * 100));
  const urgent = state.secondsLeft <= 4 ? ' timer-urgent' : '';
  return `${hud(state)}
  <main class="play">
    ${chainStrip(state)}
    <p class="prompt">Pick a tail that compounds with <strong>${state.head}</strong>. ↪ shows the fork it opens: onward tails, or a dead end that banks.</p>
    <div class="timer${urgent}" role="timer" aria-label="${Math.ceil(state.secondsLeft)} seconds left">
      <div class="timer-fill" style="width:${timerPercent}%"></div>
      <span class="timer-text">${Math.ceil(state.secondsLeft)}s</span>
    </div>
    <div class="options">${optionButtons(state)}</div>
    <p class="feedback feedback-${state.feedback.kind}" role="status">${state.feedback.text}</p>
    <div class="play-foot">
      <span>Chain: <strong>${state.chain.length - 1} link${state.chain.length - 1 === 1 ? '' : 's'}</strong> · this round <strong>${state.roundScore} pts</strong></span>
      <button type="button" class="bank-button" data-bank="1">Bank chain &amp; next round (B)</button>
    </div>
  </main>`;
}

function titleScreen() {
  return `<main class="title">
    <section class="title-main">
      <p class="title-kicker">A COMPOUND-WORD CHAIN GAME</p>
      <h1>The Compound<br>Effect</h1>
      <p class="title-tag">Every tail becomes the next head.<br>How long can your chain grow?</p>
      <div class="chain chain-example">
        <span class="link tile-coral">SUN<em>+</em>FLOWER<em>=</em><strong>SUNFLOWER</strong></span>
        <span class="chain-arrow">→</span>
        <span class="link tile-teal">FLOWER<em>+</em>POT<em>=</em><strong>FLOWERPOT</strong></span>
        <span class="chain-arrow">→</span>
        <span class="link tile-mustard">POT<em>+</em>HOLE<em>=</em><strong>POTHOLE</strong></span>
      </div>
      <button type="button" class="start-button" data-start="1">Start chaining →</button>
      <p class="title-small">${graphSize()} real compound links in the deck · 3 rounds · 3 hearts · no dictionary needed, the tails are dealt to you</p>
    </section>
    <aside class="howto">
      <h2>How to play</h2>
      <ol>
        <li><strong>Pick a tail</strong> that makes a real compound with the head: SUN + FLOWER.</li>
        <li><strong>The tail takes over:</strong> now FLOWER heads the next link. Keep chaining.</li>
        <li><strong>Decoys bite:</strong> SUN + PIZZA is not a word. A wrong pick costs a heart.</li>
        <li><strong>Plan the fork:</strong> ↪ previews each tail's onward tails (WORK → 6). A dead end (→ 0) banks safely, and no word repeats in a chain — no loops.</li>
        <li><strong>Score:</strong> longer tails pay more, streaks add up, ★ golden tails (7+ letters) pay double base.</li>
      </ol>
      <p class="howto-controls"><strong>Controls:</strong> click a tail, or press <kbd>1</kbd>–<kbd>6</kbd>. <kbd>B</kbd> banks the chain. Beat the pick clock or lose a heart.</p>
    </aside>
  </main>`;
}

function endScreen(state) {
  const picks = state.correctPicks + state.wrongPicks;
  const accuracy = picks === 0 ? 100 : Math.round((state.correctPicks / picks) * 100);
  const chains = state.finishedChains.map((chain, index) => {
    const words = chain.words.map((word, i) => (i + 1 < chain.words.length ? `${word}+${chain.words[i + 1]}` : '')).filter(Boolean).join(' → ');
    return `<li><strong>Round ${index + 1}:</strong> ${words || chain.words[0]} <span class="chain-score">${chain.score} pts</span></li>`;
  }).join('');
  return `${hud(state)}
  <main class="end">
    <div class="grade" aria-label="Grade ${gradeFor(state.score)}">${gradeFor(state.score)}</div>
    <h1>${state.hearts > 0 ? 'Chain complete!' : 'Out of hearts'}</h1>
    <p class="end-score">Final score <strong>${state.score}</strong> · best streak ×${state.bestStreak} · accuracy ${accuracy}% (${state.correctPicks} right, ${state.wrongPicks} wrong)</p>
    <ul class="end-chains">${chains}</ul>
    <p class="feedback feedback-bank">${state.feedback.text}</p>
    <button type="button" class="start-button" data-start="1">Play again →</button>
    <p class="title-small">Tip: a dead end is a safe bank. A long chain (5+ links) earns a 50-point bonus.</p>
  </main>`;
}

/** Render the current screen into the root element. */
export function renderGame(root, state) {
  root.innerHTML = state.screen === 'title' ? titleScreen()
    : state.screen === 'end' ? endScreen(state)
    : playScreen(state);
}

/** True when the live head still has a continuing tail on offer (used by the shot stager). */
export function hasContinuingOption(state) {
  return state.options.some((option) => !option.disabled && canContinue(option.word));
}

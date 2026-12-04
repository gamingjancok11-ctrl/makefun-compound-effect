// The rules of The Compound Effect: rounds, options, scoring, hearts and the timer budget.
// Pure state transitions only; render.js draws the state and main.js feeds it clicks and time.
import { COMPOUND_GRAPH, DECOY_WORDS, START_WORDS, canContinue, isCompound, tailsFor } from './graph.js';

export const TOTAL_ROUNDS = 3;
export const START_HEARTS = 3;
export const OPTION_COUNT = 6;
export const LONG_CHAIN_LINKS = 5;
export const LONG_CHAIN_BONUS = 50;
export const GOLDEN_TAIL_LENGTH = 7;

/** A tiny seeded random source so a seed always deals the same game (and the same screenshots). */
export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function shuffled(items, random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Seconds allowed for one pick: later rounds and longer chains squeeze the clock. */
export function pickSeconds(round, links) {
  return Math.max(6, 15 - round * 2 - links * 0.5);
}

/** Points for one correct tail: longer tails pay more, streaks and golden tails pay extra. */
export function scoreForTail(tail, streak) {
  const base = tail.length * 10;
  const streakBonus = Math.min(streak, 6) * 10;
  const golden = tail.length >= GOLDEN_TAIL_LENGTH ? base : 0;
  return base + streakBonus + golden;
}

/** Final grade from the total score, shown on the end screen. */
export function gradeFor(score) {
  if (score >= 1000) return 'S';
  if (score >= 750) return 'A';
  if (score >= 520) return 'B';
  if (score >= 320) return 'C';
  return 'D';
}

/**
 * What taking a tail would open up: the fresh tails that word heads next, words already in
 * the chain excluded. Shown on every option as its fork preview, so choosing between two
 * real tails is planning (a wide fork, a golden dead end) instead of guessing which one
 * secretly continues. It describes the word, never whether head + tail compounds.
 */
export function tailOutlook(state, tail) {
  return tailsFor(tail).filter((word) => !state.chain.includes(word));
}

/**
 * Deal the six options for the current head: up to three real tails (at least one that keeps
 * the chain alive when one exists, plus a dead-end trap when one exists), then decoys. A word
 * already in the chain is never dealt as a real tail, so chains cannot loop (no BOAT + HOUSE
 * + BOAT farming). The sharpest decoys come from the chain itself: the head you just left
 * (FLOWER + SUN is not a word) and a sibling tail of that head. Absurd decoys fill the rest.
 * Decoys stay under the golden length, so a star always marks a real tail worth double.
 */
export function dealOptions(state) {
  const head = state.head;
  const valid = tailsFor(head).filter((tail) => !state.chain.includes(tail));
  const continuing = shuffled(valid.filter(canContinue), state.random);
  const deadEnds = shuffled(valid.filter((tail) => !canContinue(tail)), state.random);
  const chosen = [];
  if (continuing.length > 0) chosen.push(continuing[0]);
  if (deadEnds.length > 0 && chosen.length < 3) chosen.push(deadEnds[0]);
  for (const tail of shuffled(valid, state.random)) {
    if (chosen.length >= 3) break;
    if (!chosen.includes(tail)) chosen.push(tail);
  }

  const decoys = [];
  const addDecoy = (word) => {
    if (word && word !== head && word.length < GOLDEN_TAIL_LENGTH && !isCompound(head, word) && !chosen.includes(word) && !decoys.includes(word)) {
      decoys.push(word);
    }
  };
  addDecoy(state.previousHead);
  if (state.previousHead) {
    for (const sibling of shuffled(tailsFor(state.previousHead), state.random)) addDecoy(sibling);
  }
  for (const word of shuffled(DECOY_WORDS, state.random)) {
    if (chosen.length + decoys.length >= OPTION_COUNT) break;
    addDecoy(word);
  }
  state.options = shuffled([...chosen, ...decoys].slice(0, OPTION_COUNT), state.random)
    .map((word) => ({ word, disabled: false, wrong: false }));
  state.secondsLeft = pickSeconds(state.round, state.chain.length - 1);
  state.secondsTotal = state.secondsLeft;
}

/** Start one round from a fresh head word. */
export function startRound(state) {
  const starts = shuffled(START_WORDS.filter((word) => !state.usedStarts.includes(word)), state.random);
  const head = starts[0] ?? 'SUN';
  state.usedStarts.push(head);
  state.head = head;
  state.previousHead = null;
  state.chain = [head];
  state.roundScore = 0;
  state.feedback = { kind: 'info', text: `Round ${state.round} of ${TOTAL_ROUNDS}: grow the chain from ${head}.` };
  dealOptions(state);
}

/** A fresh game on the title screen. */
export function createGame(seed = 1) {
  const state = {
    screen: 'title',
    random: makeRandom(seed),
    round: 1,
    score: 0,
    hearts: START_HEARTS,
    streak: 0,
    bestStreak: 0,
    correctPicks: 0,
    wrongPicks: 0,
    usedStarts: [],
    head: 'SUN',
    previousHead: null,
    chain: ['SUN'],
    options: [],
    secondsLeft: 0,
    secondsTotal: 1,
    roundScore: 0,
    finishedChains: [],
    feedback: { kind: 'info', text: '' },
    lastGain: 0,
  };
  return state;
}

/** Leave the title screen and deal round one. */
export function beginGame(state) {
  state.screen = 'play';
  state.round = 1;
  startRound(state);
}

/** Close the current chain, bank its points, and move to the next round or the end screen. */
export function bankChain(state, reason) {
  const links = state.chain.length - 1;
  let bonus = 0;
  if (links >= LONG_CHAIN_LINKS) {
    bonus = LONG_CHAIN_BONUS;
    state.score += bonus;
    state.roundScore += bonus;
  }
  state.finishedChains.push({ words: [...state.chain], score: state.roundScore, reason });
  state.lastGain = bonus;
  if (state.hearts <= 0 || state.round >= TOTAL_ROUNDS) {
    state.screen = 'end';
    state.feedback = { kind: 'info', text: reason };
  } else {
    state.round += 1;
    startRound(state);
    state.feedback = { kind: 'bank', text: `${reason}${bonus ? ` Long-chain bonus +${bonus}.` : ''} ${state.feedback.text}` };
  }
}

/**
 * Apply one pick. A real tail extends the chain and scores; a dead-end tail banks the chain
 * safely; anything else costs a heart, breaks the streak and disables that option.
 * Returns the event name so main.js can play the right sound.
 */
export function pickTail(state, index) {
  if (state.screen !== 'play') return 'ignored';
  const option = state.options[index];
  if (!option || option.disabled) return 'ignored';
  const tail = option.word;

  if (isCompound(state.head, tail) && state.chain.includes(tail)) {
    option.disabled = true;
    state.feedback = {
      kind: 'info',
      text: `${tail} is already in this chain. No loops: pick a fresh tail or bank.`,
    };
    return 'ignored';
  }

  if (!isCompound(state.head, tail)) {
    option.disabled = true;
    option.wrong = true;
    state.hearts -= 1;
    state.wrongPicks += 1;
    state.streak = 0;
    state.lastGain = 0;
    state.feedback = {
      kind: 'wrong',
      text: `${state.head} + ${tail} is not a compound word. Heart lost: ${state.hearts} left.`,
    };
    if (state.hearts <= 0) bankChain(state, 'Out of hearts. The chain is banked as it stands.');
    return 'wrong';
  }

  const gained = scoreForTail(tail, state.streak);
  state.score += gained;
  state.roundScore += gained;
  state.lastGain = gained;
  state.correctPicks += 1;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const compound = state.head + tail;
  const golden = tail.length >= GOLDEN_TAIL_LENGTH ? ' Golden tail, double base points!' : '';
  state.previousHead = state.head;
  state.head = tail;
  state.chain.push(tail);

  if (tailOutlook(state, tail).length === 0) {
    const why = canContinue(tail)
      ? `every tail after ${tail} is already chained, and chains never loop`
      : `no word starts a compound after ${tail}`;
    bankChain(state, `${compound} is a dead end: ${why}, so the chain banks safely. +${gained}.${golden}`);
    return 'bank';
  }
  state.feedback = {
    kind: 'right',
    text: `${compound} +${gained}. Now ${tail} heads the next link: pick its tail.${golden}`,
  };
  dealOptions(state);
  return 'right';
}

/** Bank voluntarily: keep the points, skip the dead-end hunt, move on. */
export function bankNow(state) {
  if (state.screen !== 'play') return 'ignored';
  state.streak = 0;
  bankChain(state, `Banked by choice at ${state.chain.length - 1} links.`);
  return 'bank';
}

/** Run the pick clock down; running out costs a heart and banks the chain. */
export function tickClock(state, seconds) {
  if (state.screen !== 'play') return 'ignored';
  state.secondsLeft -= seconds;
  if (state.secondsLeft > 0) return 'ticking';
  state.hearts -= 1;
  state.streak = 0;
  bankChain(state, `Time up on ${state.head}. Heart lost: ${state.hearts} left, chain banked.`);
  return 'timeout';
}

/** Words in the graph, for the title screen's small print. */
export function graphSize() {
  return Object.values(COMPOUND_GRAPH).reduce((sum, tails) => sum + tails.length, 0);
}

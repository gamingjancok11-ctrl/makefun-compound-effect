// Screenshot scenes behind ?shot=start|play|feedback|end. Each scene plays the real rules
// forward from a fresh seeded game (real picks through pickTail, never a mocked board), so a
// screenshot is exactly what a short game looks like and the same seed gives the same frame.
import { bankNow, beginGame, createGame, dealOptions, pickTail } from './rules.js';
import { canContinue, isCompound } from './graph.js';

/** Grow the current chain to the wanted length, always taking a continuing tail when dealt. */
function growChain(state, links) {
  while (state.screen === 'play' && state.chain.length - 1 < links) {
    const options = state.options.filter((option) => !option.disabled && isCompound(state.head, option.word));
    const continuing = options.filter((option) => canContinue(option.word));
    const pool = continuing.length > 0 ? continuing : options;
    if (pool.length === 0) break;
    pool.sort((a, b) => (state.chain.includes(a.word) - state.chain.includes(b.word)) || (b.word.length - a.word.length));
    pickWord(state, pool[0].word);
  }
}

/** Pick the named tail, re-dealing the options (seeded) until that tail is on offer. */
function pickWord(state, word) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const index = state.options.findIndex((option) => option.word === word && !option.disabled);
    if (index !== -1) return pickTail(state, index);
    dealOptions(state);
  }
  throw new Error(`shot staging could not deal ${word} for head ${state.head}`);
}

/** Pick the first decoy on offer, to show honest wrong-pick feedback. */
function pickDecoy(state) {
  const index = state.options.findIndex((option) => !isCompound(state.head, option.word));
  return pickTail(state, index);
}

/**
 * Build the named scene and return its state. start is the title screen; play is mid-chain in
 * round one; feedback is the moment after a decoy costs a heart; end is a finished game with
 * its grade and chain recap.
 */
export function stageShot(name, seed = 1) {
  const state = createGame(seed);
  if (name === 'start') return state;
  beginGame(state);
  // Force the round-one start the cover example teaches: SUN, whatever the seed dealt.
  state.usedStarts = ['SUN'];
  state.head = 'SUN';
  state.previousHead = null;
  state.chain = ['SUN'];
  state.roundScore = 0;
  dealOptions(state);

  if (name === 'feedback') {
    pickWord(state, 'FLOWER');
    pickDecoy(state);
    return state;
  }
  pickWord(state, 'LIGHT');
  pickWord(state, 'HOUSE');
  if (name === 'play') return state;

  // End scene: finish round one long, then grow and bank two more real chains.
  pickWord(state, 'WORK');
  pickWord(state, 'BOOK');
  pickWord(state, 'SHELF');
  pickWord(state, 'LIFE');
  bankNow(state);
  growChain(state, 5);
  if (state.screen === 'play') bankNow(state);
  growChain(state, 5);
  if (state.screen === 'play') bankNow(state);
  return state;
}

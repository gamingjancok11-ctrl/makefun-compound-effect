// The compound-word graph behind The Compound Effect. Each key is a head word and its list is
// every tail that truly compounds with it (SUN -> FLOWER makes SUNFLOWER). A tail that is itself
// a key can keep the chain going; a tail with no entry is a dead end, which banks the chain.
// Every pair here is a real English compound word, checked by hand.

export const COMPOUND_GRAPH = {
  SUN: ['FLOWER', 'LIGHT', 'RISE', 'SET', 'BURN', 'SHINE', 'SCREEN', 'DAY', 'GLASSES'],
  FLOWER: ['POT', 'BED'],
  POT: ['HOLE', 'LUCK'],
  BED: ['ROOM', 'TIME', 'SIDE'],
  LIGHT: ['HOUSE', 'BULB', 'WEIGHT', 'NING'],
  HOUSE: ['WORK', 'BOAT', 'HOLD', 'FLY', 'WARMING'],
  WORK: ['BOOK', 'SHOP', 'OUT', 'PLACE', 'DAY', 'LOAD'],
  BOOK: ['SHELF', 'MARK', 'STORE', 'CASE', 'WORM', 'SHOP'],
  SHELF: ['LIFE'],
  LIFE: ['TIME', 'GUARD', 'BOAT'],
  MARK: ['DOWN'],
  STORE: ['FRONT', 'ROOM'],
  SET: ['BACK', 'UP'],
  BACK: ['PACK', 'YARD', 'BONE', 'STAGE', 'DROP', 'GROUND', 'FIRE'],
  PACK: ['AGE'],
  YARD: ['STICK'],
  GROUND: ['WORK', 'WATER'],
  WATER: ['FALL', 'MELON', 'PROOF', 'COLOR', 'FRONT'],
  FALL: ['OUT', 'BACK'],
  DAY: ['LIGHT', 'DREAM', 'TIME', 'BREAK'],
  DREAM: ['LAND', 'CATCHER'],
  TIME: ['LINE', 'TABLE', 'OUT'],
  LINE: ['UP'],
  TABLE: ['CLOTH', 'TOP', 'SPOON'],
  TOP: ['SOIL', 'COAT'],
  SPOON: ['FUL'],
  BREAK: ['FAST', 'DOWN', 'THROUGH', 'WATER'],
  FAST: ['FOOD'],
  DOWN: ['TOWN', 'LOAD', 'STAIRS', 'HILL', 'FALL', 'POUR'],
  TOWN: ['HOUSE'],
  HILL: ['SIDE', 'TOP'],
  SIDE: ['WALK', 'LINE', 'SHOW'],
  WALK: ['WAY'],
  WAY: ['SIDE'],
  SHOW: ['ROOM', 'CASE', 'DOWN'],
  ROOM: ['MATE'],
  BURN: ['OUT'],
  SCREEN: ['SHOT', 'SAVER', 'TIME'],
  SHOT: ['GUN'],
  GUN: ['FIRE', 'POWDER'],
  FIRE: ['WORK', 'PLACE', 'FLY', 'TRUCK', 'WOOD', 'SIDE', 'HOUSE'],
  FLY: ['SWATTER'],
  TRUCK: ['LOAD'],
  WOOD: ['WORK', 'PECKER', 'LAND'],
  LAND: ['MARK', 'SCAPE', 'SLIDE', 'LORD'],
  SLIDE: ['SHOW'],
  LORD: ['SHIP'],
  SHIP: ['WRECK', 'YARD'],
  BOAT: ['HOUSE'],
  HOLD: ['UP'],
  OUT: ['SIDE', 'DOOR', 'COME', 'FIT', 'LINE', 'LOOK', 'PUT'],
  DOOR: ['BELL', 'WAY', 'KNOB', 'STEP'],
  COME: ['BACK'],
  FIT: ['NESS'],
  LOOK: ['OUT'],
  UP: ['DATE', 'SET', 'STAIRS', 'HILL', 'BEAT', 'COMING', 'HOLD'],
  DATE: ['LINE'],
  SHOP: ['LIFT', 'KEEPER'],
  MOON: ['LIGHT', 'SHINE', 'WALK'],
  STAR: ['FISH', 'LIGHT', 'SHIP'],
  FISH: ['BOWL', 'TANK'],
  RAIN: ['BOW', 'COAT', 'DROP', 'FALL'],
  SNOW: ['MAN', 'BALL', 'FLAKE', 'STORM'],
  MAN: ['HOLE'],
  BALL: ['ROOM', 'PARK'],
};

/** Heads a round can start from: each branches widely enough for a real chain. */
export const START_WORDS = ['SUN', 'FIRE', 'WATER', 'DAY', 'BACK', 'OUT', 'DOWN', 'MOON', 'RAIN', 'SNOW', 'HOUSE', 'BOOK'];

/**
 * Absurd decoy tails. None of these compounds with any head in the graph, so a wrong pick is
 * always honestly wrong, and spotting them is part of the joke. The trickier decoys (the word
 * you just came from, a sibling tail) are built in rules.js from the chain itself.
 */
export const DECOY_WORDS = [
  'PIZZA', 'BANANA', 'GUITAR', 'PENCIL', 'TIGER', 'LEMON', 'ONION', 'WALLET',
  'BUTTON', 'CANDLE', 'MIRROR', 'ROBOT', 'PIRATE', 'ZEBRA', 'BICYCLE', 'TURTLE',
  'VIOLIN', 'PUMPKIN', 'KITTEN', 'CUPCAKE', 'POPCORN', 'JELLYFISH', 'SANDWICH', 'OCTOPUS',
];

/** True when head + tail is a real compound in the graph. */
export function isCompound(head, tail) {
  return (COMPOUND_GRAPH[head] ?? []).includes(tail);
}

/** True when a word can head the next link, so the chain can continue past it. */
export function canContinue(word) {
  return (COMPOUND_GRAPH[word] ?? []).length > 0;
}

/** Every tail that compounds with head, in graph order. */
export function tailsFor(head) {
  return COMPOUND_GRAPH[head] ?? [];
}

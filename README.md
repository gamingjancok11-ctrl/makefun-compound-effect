# makefun-compound-effect

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/gamingjancok11-ctrl/makefun-compound-effect/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/gamingjancok11-ctrl/makefun-compound-effect/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A compound-word chain game for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/).

## The twist

Every tail becomes the next head. Pick a tail that makes a real compound with the
head word — SUN + FLOWER — and now FLOWER heads the next link: FLOWER + POT,
POT + HOLE. Decoys bite (SUN + PIZZA is not a word, and a wrong pick costs a
heart), dead ends bank the chain safely, longer tails and streaks score more,
and golden tails of 7+ letters pay double base points. Three rounds, three
hearts, one pick clock that squeezes as your chain grows.

## Play it

No install, no build step, no network. Serve the `game/` folder with any static
server and open `index.html` in desktop Chrome:

    node serve.ts

Then open the printed local address. Click a tail, or press `1`–`6`; `B` banks
the chain and moves to the next round.

## Layout

- `game/index.html` — the page; everything it loads lives under `game/`
- `game/src/graph.js` — the hand-checked compound-word graph and decoys
- `game/src/rules.js` — rounds, options, scoring, hearts, the pick clock
- `game/src/render.js` — title, play and end screens
- `game/src/audio.js` — procedural WebAudio sound effects, no audio files
- `game/src/shots.js` — the staged scenes behind the screenshots
- `game/src/main.js` — boot, input and the clock
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output folder and writes the dossier with the vendored make.fun library
- `screenshots/` — real renders of the game: title, mid-chain, wrong-pick
  feedback, and the end screen with its grade

MIT licensed; see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=fz2026e2&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>

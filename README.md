# Twin Dusk — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/AvinkLis/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/AvinkLis/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

An original spot-the-difference game that plays offline in a desktop browser.
Two near-identical painted pictures sit side by side; find every place the
twin disagrees with the original before dusk (the timer) falls.

## The hunt

Four scenes of rising difficulty, 32 differences in all:

1. **Harbor Dawn** — 5 differences among the fishing fleet and lighthouse
2. **The Glasshouse** — 7 differences among orchids, lanterns and a cat
3. **Mountain Observatory** — 9 differences under a comet and the moon
4. **Tidepool Reef** — 11 differences with a turtle, a ray and a pearl

Every scene is painted procedurally on canvas from one code path, so the
pair differs only exactly where a difference lives. Differences are fair
but sneaky: a lamp changes colour, a gull appears, a pearl vanishes.

## Feel

- A satisfying ring, sparkle burst and rising chime on every find
- Combo multiplier for quick successive finds
- Three hints per scene — a pulsing ring, at a small score cost
- A magnifying lens (button or `M`) that zooms either picture
- Time pressure you can see: the dusk bar drains and turns red,
  and a wrong guess costs 5 seconds
- Keyboard play: arrow keys aim the reticle, `Enter` marks,
  `H` hints, `P` pauses, `1`–`4` jump between scenes
- Synthesised WebAudio chimes, no audio files, no network requests

## Run it

Serve the `game/` folder with any static server and open `index.html`,
or open the file directly in desktop Chrome. A link such as
`index.html?scene=4&found=6&lens=1` opens mid-hunt.

`main.ts` (Node 22) is the competition hand-in: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — page and HUD
- `game/style.css` — dusk theme
- `game/src/scenes.js` — scene catalogue and difference targets
- `game/src/paint.js` — the four procedural paintings
- `game/src/main.js` — state, input, timer, hints, lens, rendering
- `game/src/sound.js` — synthesised chimes
- `screenshots/` — real renders of the game in Chrome

MIT licensed. Built for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

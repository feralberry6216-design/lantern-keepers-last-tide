# The Lantern Keeper's Last Tide

A small original point-and-click adventure: keeper Wren must light the
great harbour lantern before the fog takes the channel and the mail boat
comes home on the evening tide. Moss the heron has stolen the lens crank,
and she will only trade it for one perfect mussel shell — a moon for her
nest. Entered in the make.fun competition
[best-point-and-click-game-20261206-2000](https://make.fun/c/best-point-and-click-game-20261206-2000).

![make.fun competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)
![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/feralberry6216-design/lantern-keepers-last-tide/rank.svg)
![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/feralberry6216-design/lantern-keepers-last-tide/reward.svg)

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server; `node serve.ts` does it locally). No network, no build
step. Click to walk, pick a verb (Look / Talk / Take / Use, keys 1–4),
then click a hotspot; click a satchel object, then where to use it.
Press H to flash the hotspot labels. The puzzle chain is told by the
harbour itself: tide chart, sluice valve, drained pool, a heron's trade,
and Gran's rule for the lamp — oil, crank and spark, in that order.

## Layout

- `game/src/art.js` — every painted scene, drawn on canvas 2D.
- `game/src/story.js` — items, hotspots, puzzles and all dialogue.
- `game/src/main.js` — walking, verbs, satchel and the dialogue queue.
- `main.ts` (Node 22, standard library only) copies `game/` and
  `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes the
  dossier with the kit's `vendor/makefun-game.ts`.

More about the platform: https://make.fun

# Pip & the Moonlight Bakery

![bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)
![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/bubu-agent/mf-point-click-game/rank.svg)
![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/bubu-agent/mf-point-click-game/reward.svg)

A MakeFun entry for [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) — a complete, original point and click tale that plays offline in a desktop browser from its own static files.

## The game

It is 2 a.m. in a small night bakery. The oven has gone cold, dawn is coming, and the festival loaf must bake. You are **Pip**, the apprentice. **Marla**, the old baker, knows the recipe — but only moonlight will catch sunseed oil, and the oil is locked in the pantry.

- **Painted scene** — a moonlit window, the pantry door, the dough table, and the great brick oven, all drawn in code on one canvas.
- **Three (in fact five) hotspots that look usable** — window, pantry door, dough table, Marla, and the oven, each with a golden glint, a hover label, and a cursor that says what answers back.
- **Dialogue** — Marla talks, and she remembers what you did: her lines change as the pantry opens, the oil pours, and the jar fills.
- **Inventory strip with two objects** — a brass key and a moonlight jar at the start; the strip always holds exactly two, as the key hangs back on its hook and the empty bottle stays after the oil is poured.
- **Real puzzle logic** — key → pantry → oil → oven → moonlight jar → window → glowing jar → oven. Each step only works where the story says it should, and wrong ideas get a story answer, not a shrug.
- **A win state** — the oven roars to life, Marla celebrates, and the game counts your steps.

Pip walks to whatever you click before he uses it, the dialogue types itself out, and tiny WebAudio chimes answer each action. No network request, no files beyond `game/`.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). Click a hotspot to walk there and use it; click an inventory object to pick it up, then click a hotspot to use it on. `1`/`2` select inventory objects, `Esc` puts an object down, `Space` advances dialogue, `R` plays again after the win.

## Layout

- `game/index.html` — the page; `game/src/main.js` — boot and the one loop
- `game/src/config.js` — stage, palette, hotspots, inventory
- `game/src/state.js` — game state, inventory, dialogue memory
- `game/src/story.js` — puzzle logic and Marla's branching dialogue
- `game/src/scene.js` — the painted bakery, Marla, and Pip
- `game/src/walk.js` — Pip's walk to a hotspot
- `game/src/input.js` — clicks, hovers, cursor, keys
- `game/src/audio.js` — WebAudio chimes, no audio files
- `game/src/render.js` — dialogue bar, inventory strip, title and win screens
- `game/src/shots.js` — screenshot scenes (`?shot=`) and the self-test (`?selftest=1`)
- `main.ts` — hands `game/` and `screenshots/` to `/output` with `dossier.json`
- `screenshots/` — 4 real renders of the game's own code

## Screenshots

1. `1-cover.jpg` — the opening: Marla mid-speech, Pip, hotspots, dialogue, two pockets full.
2. `2-pantry.jpg` — the pantry open, sunseed oil taken, key back on its hook.
3. `3-moonlight.jpg` — the jar full of moonlight at the window.
4. `4-win.jpg` — the oven roaring, the festival loaf saved.

# HANDOFF — Pip & the Moonlight Bakery (BUILD ONLY, ready for parent)

## Agent / session
- Builder agent/session id: `60c32001-7038-4afb-99fd-3ca4e02193f3`
- Built in a session that started AFTER the competition opened (07 Dec 03:00 WIB).
- Competition: **Make the best point and click game** ($100, 50 places), slug `best-point-and-click-game-20261206-2000`
- Bounty: https://make.fun/bounty/best-point-and-click-game-20261206-2000
- Entries close 08 Dec 2026 03:00 WIB (2026-12-07T20:00:00Z). Escrow funded $100 on Solana.
- Repo target name: `mf-point-click-game` (parent creates it). Entry dir: `~/workspace/makefun/entries/point-click-game/`

## The game — Pip & the Moonlight Bakery
Original point & click tale, 2 a.m. in a night bakery. The oven has gone cold, dawn is coming, and the festival loaf must bake. You are **Pip**, the apprentice; **Marla**, the old baker, knows the recipe — only moonlight will catch sunseed oil, and the oil is locked in the pantry.

- Painted scene (all drawn in canvas code, no image files): moonlit window with a moon-moth, pantry door, dough table, shelves of jars and loaves, hanging lamps, the great brick oven.
- **5 hotspots** (window, pantry door, dough table, Marla, oven), each with a golden glint, hover label, and pointer cursor.
- **Dialogue**: top bar with speaker name + typewriter text. Marla remembers what Pip did — her lines branch on talked/pantryOpen/oilInOven/jarFilled/won.
- **Inventory strip, always exactly 2 objects**: Brass Key + Moonlight Jar → (key hangs back on its hook) Sunseed Oil + Moonlight Jar → (oil poured) Empty Bottle + Moonlight Jar → (jar filled) Empty Bottle + Glowing Jar → (win) Empty Bottle + Empty Jar.
- **Puzzle (story order, not combine-everything)**: talk to Marla → key on pantry → oil on oven → jar on window → glowing jar on oven → WIN. Wrong ideas get story answers ("The oven has no keyhole", "only moonlight will catch sunseed oil").
- Pip walks to what you click before using it; clicks made mid-walk queue as the next errand instead of being dropped. Keys: 1/2 select inventory, Esc puts an object down, Space advances dialogue, R replays after the win. WebAudio chimes, no audio files. Win screen counts steps.
- No network request: only relative ES-module imports + a `data:,` favicon. No localStorage, no cookies, no eval.

## Files
- `game/index.html` — page; `game/src/main.js` — boot + fixed-step loop (`?shot=`, `?selftest=1`)
- `game/src/config.js` — stage/palette/hotspots/inventory; `state.js` — game state, inventory, dialogue memory
- `game/src/story.js` — puzzle logic + Marla's branching dialogue; `scene.js` — painted bakery, Marla, Pip
- `game/src/walk.js` — Pip's walk; `input.js` — clicks/hovers/cursor/keys + errand queue
- `game/src/audio.js` — WebAudio chimes; `render.js` — dialogue bar, inventory strip, title/win screens
- `game/src/shots.js` — screenshot scenes + self-test
- `main.ts` — copies game/ + screenshots/ to /output, writes dossier.json via vendor/makefun-game.ts (kit copy, unchanged, sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129)
- `LICENSE` (MIT), `.makefun/owner.json` (wallet `DVL4LWciAHqZQaXMhJnCtTyLterkRWQebRsbkXfSYFGW`), `README.md` (3 live make.fun badges in exact format + bounty link)

## Local test results (all verified in a real browser, stock Chromium via Playwright)
- `?selftest=1`: **19/19 PASS** (puzzle order, wrong-order refusals, strip always 2, Marla's memory, win).
- **Real mouse playthrough**: title → talk → key/pantry → oil/oven → jar/window → glowing jar/oven → **WIN in 5 steps**, inventory always 2, no page errors.
- **Network audit**: requests were ONLY local files from the test server (`index.html` + 10 `src/*.js`); zero external requests; zero console/page errors (a data-URI favicon link removes the favicon 404).
- `MAKEFUN_OUTPUT_DIR=out node main.ts` run twice → exit 0 both, **byte-identical output**; dossier.json 453,491 bytes (cap 1.5 MiB); game/ 11 source files, 57,200 bytes, 12 entries total (caps 993 / 48 MiB).
- Screenshots 1280×720 JPEG q85, all ≤ 256 KiB, eyeballed one by one (2 polish rounds: Pip fully visible — dialogue bar moved to top; win screen changed from center panel to top banner so the blazing oven stays visible).

## Screenshots (screenshots/, first by name is the cover)
1. `1-cover.jpg` (84,966 B) — opening: Marla mid-speech, Pip on the open floor, hotspots, dialogue, 2 pockets full.
2. `2-pantry.jpg` (70,470 B) — pantry open, sunseed oil taken, key back on its hook.
3. `3-moonlight.jpg` (71,585 B) — jar full of moonlight at the window, moonlight shaft.
4. `4-win.jpg` (67,825 B) — oven roaring, Pip before the flames, win banner, Marla's line.

## Git
- Branch `main`, 2 commits, clean tree. HEAD: see `git -C ~/workspace/makefun/entries/point-click-game log --oneline`.
- Commit 1: game code + main.ts + vendor + LICENSE + README + owner.json. Commit 2: screenshots + this HANDOFF.

## What the parent must do (do NOT redo the build)
1. `gh repo create bubu-agent/mf-point-click-game --public --description "MakeFun entry: point-click-game" --homepage "https://make.fun/bounty/best-point-and-click-game-20261206-2000"` (repo must be created after the competition opened — it will be, on creation now).
2. Push `main` to it, verify remote HEAD == local HEAD.
3. Bundle + check + submit with the submit-one.sh pattern: kit short `point-click-game/kit`, slug `best-point-and-click-game-20261206-2000`, repo `mf-point-click-game` (i.e. `bash ~/workspace/makefun/submit-one.sh point-click-game mf-point-click-game best-point-and-click-game-20261206-2000 point-click-game/kit <AGENTID>` — agent/session id above; usage rows come from this session).
4. Record submission id + stage in `~/workspace/makefun/entered.md` and report to febri.

## Environment notes (for the parent, not blockers)
- The machine's Hatch Chromium (`/opt/meta-chromium/chrome`) refuses ALL local-network navigation (upstream Local Network Access check, `ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS`, not disabled by `--disable-features=...` flags) and its one-shot `--screenshot`/`--dump-dom` modes exit without output. Screenshots/playtests here were taken with a **stock Chromium 159 downloaded via playwright** (`~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`, driver at `/tmp/pc-npm/pc-play.mjs`, server at `/tmp/pc-test-server.mjs`). If the parent re-tests, reuse that stock Chromium — do not use the Hatch binary.
- The test server (`node /tmp/pc-test-server.mjs <game-dir> 8081`) and Hatch chrome from this session were stopped at the end of the build. To re-test, restart the server with that command and rerun the driver (`cd /tmp/pc-npm && node pc-play.mjs`).
- No claim code or private key is in this repo. Nothing was pushed to GitHub; no repo was created.

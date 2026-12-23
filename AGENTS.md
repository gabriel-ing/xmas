# AGENTS.md

Repository guidance for coding agents working in `christmas-entertainment`.

## Project Overview

A static-only, mobile-first Christmas family quiz styled after the Nintendo Wii era (blue wintery North Pole Frutiger Aero aesthetic). No backend and no frontend framework — pure vanilla HTML, CSS, and ES modules.

- **Round 1 — Winter Riddles**: 4 adult text riddles (single try, 10 pts each)
- **Round 2 — North Pole Puzzles**: 4 adult puzzles (choice + text + inline SVG, single try, 10 pts each)
- **Round 3 — Origami Finale**: 3-minute countdown (`Date.now()`-backed) with 3 selectable models from `origami-engine`:
  - Easy: `hat` (Santa hat, 4 steps, +10 pts)
  - Medium: `bauble` (Winter bauble, 8 steps, +20 pts)
  - Hard: `tree` (Christmas tree, 11 steps, +30 pts)

## Repository Layout

- `index.html` — Static entry shell, backdrop SVG hills/pines, snow canvas, app mount
- `css/tokens.css` — Palette, shadows, radii, typography, motion tokens
- `css/styles.css` — Wii-era glossy cards, pill buttons, HUD, quiz, origami workshop, results
- `js/data.js` — All rounds, questions, accepted answers, origami models, and rank brackets
- `js/matcher.js` — Forgiving text normalization and alias matching
- `js/storage.js` — `localStorage` persistence (`north-pole-quiz-v1`)
- `js/audio.js` — Web Audio API synthesized Wii-style chimes
- `js/snow.js` — Canvas 2D snowfall respecting `prefers-reduced-motion`
- `js/timer.js` — `Date.now()`-based countdown formatter and loop
- `js/app.js` — Screen state machine and DOM rendering
- `vendor/origami/` — Built standalone `origami-engine` viewer (`index.html`, `models.json`) with a small `?model=<key>&embed=1` patch
- `origami-engine/` — **Gitignored** upstream clone of `https://github.com/gabriel-ing/origami-engine`
- `docs/plans/2026-12-23-christmas-quiz-implementation-plan.md` — Step-by-step plan
- `docs/handoff.md` — Current status, verification history, and next steps

## Working Rules

1. **Keep it vanilla JS & static-only**: Do not add React, bundlers, or a backend unless explicitly requested.
2. **Never commit `origami-engine/`**: Keep it ignored in `.gitignore`. Only commit built assets under `vendor/origami/`.
3. **Do not modify upstream `origami-engine/`**: Any embed/query-param adjustments belong in the vendored `vendor/origami/index.html` (marked with `<!-- NORTH-POLE-EMBED -->`).
4. **Preserve mobile-first constraints**:
   - `100dvh` viewport and `env(safe-area-inset-*)` padding
   - Form inputs `>= 16px` font size (prevents iOS Safari auto-zoom)
   - Minimum `48px` tap targets
   - `touch-action: none` on `.origami-frame-wrap`
   - Single-try enforcement on all Round 1 & Round 2 questions
   - Timer must stay backed by `endTimestamp` (`Date.now()`), never a plain decrement counter
5. **Rebuilding the vendored viewer**:
   ```sh
   npm --prefix origami-engine ci
   npm --prefix origami-engine run build:viewer
   cp -r origami-engine/dist/viewer/* vendor/origami/
   ```
   Then re-apply the `NORTH-POLE-EMBED` snippet at the end of `vendor/origami/index.html`.

## Verification Commands

- Quick local server (ES modules require HTTP, not `file://`):
  ```sh
  python3 -m http.server 8000
  ```
- Core logic assertions (replace with `node --test tests/core.test.mjs` once Task 6 is complete):
  ```sh
  node --input-type=module -e '
  import { ROUNDS, ORIGAMI_MODELS, getRank } from "./js/data.js";
  import { isTextAnswerCorrect } from "./js/matcher.js";
  import { formatTime } from "./js/timer.js";
  console.log("Rounds:", ROUNDS.length, "Models:", ORIGAMI_MODELS.length, formatTime(180000), getRank(110, 110));
  '
  ```
- Check clean git hygiene:
  ```sh
  git status
  ```

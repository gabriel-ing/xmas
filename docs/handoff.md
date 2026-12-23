# Handoff — North Pole Challenge (Christmas Family Quiz)

**Date:** 2026-12-23  
**Workspace:** `/Users/gabriel/Developer/christmas-entertainment`

## Summary of Decisions

- **Static-only, vanilla JS ES modules** (no React, no backend).
- **Audience & pacing:** Adults; 3 short rounds — Round 1 (4 riddles), Round 2 (4 puzzles), Round 3 (timed origami finale).
- **Rules:** Single try per quiz question; **3-minute countdown** for the origami model (`Date.now()`-backed in `localStorage` so locking/refreshing won't reset it).
- **Theme:** Blue wintery North Pole with Nintendo Wii-era / Frutiger Aero glossy visuals and synthesized Web Audio chimes.
- **Origami engine:** Cloned `https://github.com/gabriel-ing/origami-engine` into `origami-engine/` (kept in `.gitignore`), built its standalone viewer, and vendored the output into `vendor/origami/`.
- **Selected models:** Easy = `hat` (Santa hat, 4 steps, +10), Medium = `bauble` (Winter bauble, 8 steps, +20), Hard = `tree` (Christmas tree, 11 steps, +30).
- **Integration method:** Option A — isolated `<iframe>` pointing at `vendor/origami/index.html?model=<key>&embed=1`.

## What Is Already Built

- `.gitignore` (ignores `origami-engine/`, `.DS_Store`, `*.log`)
- `index.html`, `css/tokens.css`, `css/styles.css`
- `js/data.js`, `js/matcher.js`, `js/storage.js`, `js/audio.js`, `js/snow.js`, `js/timer.js`, `js/app.js`
- `vendor/origami/index.html` (548 KB, patched with `<!-- NORTH-POLE-EMBED -->`) and `vendor/origami/models.json` (80 KB)
- `docs/plans/2026-12-23-christmas-quiz-implementation-plan.md`
- `AGENTS.md`

**Git status note:** All files listed above are currently untracked — no commits have been made yet.

## Verification Completed

- `npm --prefix origami-engine ci` — succeeded (10 packages).
- `npm --prefix origami-engine run build:viewer` — succeeded (`Static viewer ready: dist/viewer/index.html`).
- Confirmed `hat` (#11), `bauble` (#13), and `tree` (#15) exist in `vendor/origami/models.json`.
- Patched `vendor/origami/index.html` with `NORTH-POLE-EMBED` to hide library/import chrome in `embed=1` mode, tint background `#eaf5ff`, and auto-select the model from `?model=`.
- Ran inline Node ES module assertions verifying `ROUNDS`, `ORIGAMI_MODELS`, `isTextAnswerCorrect`, `formatTime`, and `getRank` — all passed.
- Verified `origami-engine/` is ignored in `git status`.

## Not Yet Verified / Remaining Work

Follow Tasks 6–9 in [2026-12-23-christmas-quiz-implementation-plan.md](plans/2026-12-23-christmas-quiz-implementation-plan.md):

1. **Task 6 — Automated tests:** Create `tests/core.test.mjs` using `node:test` and run `node --test tests/core.test.mjs`.
2. **Task 7 — Browser & mobile smoke test:** Serve via `python3 -m http.server 8000` and test full flow at `390×844` / `360×740` (and ideally a real iPhone/Android on local Wi-Fi):
   - Verify the `vendor/origami/index.html?model=hat|bauble|tree&embed=1` iframe actually switches to the requested model and hides library/import chrome properly.
   - Verify touch pinch/orbit inside the iframe doesn't scroll the outer page.
   - Verify refreshing mid-countdown keeps the remaining time accurate.
   - Verify Web Audio chimes unlock and mute toggle persists.
3. **Task 8 — Content polish:** Review/tweak the drafted riddles and puzzles in `js/data.js` and add any desired aliases.
4. **Task 9 — GitHub Pages deploy:** Add `.github/workflows/pages.yml` (excluding `origami-engine/`, `tests/`, `docs/`), enable GitHub Actions Pages source, commit, and verify the deployed mobile URL.

## Watchouts

- Do not remove `vendor/origami/models.json` when deploying — the viewer works offline from embedded data and checks `models.json` when served over HTTP(S).
- `vendor/origami/index.html` is a minified build; if you rebuild from `origami-engine`, remember to re-apply the `NORTH-POLE-EMBED` script.
- The `README.MD` at repo root is currently empty (0 bytes) — optionally add brief run/edit instructions when wrapping up.

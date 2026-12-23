# North Pole Challenge — Implementation Plan

> **For agentic workers:** Execute tasks sequentially with small, verifiable steps. Each task lists exact file paths, concrete verification commands, and commit checkpoints.

**Goal:** Build and ship a static-only, mobile-first Christmas family quiz in a blue wintery Nintendo Wii-era aesthetic, featuring 3 rounds (Riddles, Puzzles, and a 3-minute Origami Finale powered by `origami-engine`).

**Architecture:** Zero-framework vanilla ES modules (`index.html`, `css/`, `js/`) with `localStorage` persistence and a vendored standalone build of `origami-engine` (`vendor/origami/`) embedded via an isolated `<iframe>` using `?model=<key>&embed=1`. Upstream `origami-engine/` stays gitignored.

**Tech Stack:** Vanilla HTML5, CSS3 (custom properties, Frutiger Aero glossy UI), ES Modules JS, Web Audio API, Canvas 2D snowfall, Node `node:test` (for unit verification), `origami-engine` static viewer, GitHub Pages.

**Current Status Note:** The initial vertical slice (Tasks 1–6) has already been scaffolded in this workspace. Tasks 7–9 cover automated tests, browser/mobile verification, and GitHub Pages deployment.

---

### Task 1: Repository Hygiene & Origami Engine Vendor

**Files:**
- Create/Modify: `.gitignore`
- External clone (ignored): `origami-engine/`
- Generated vendor output: `vendor/origami/index.html`, `vendor/origami/models.json`

**Steps:**
1. Add `origami-engine/`, `.DS_Store`, and `*.log` to `.gitignore`.
2. Ensure `https://github.com/gabriel-ing/origami-engine` is cloned into `origami-engine/`.
3. Install dependencies and build the standalone viewer:
   ```sh
   npm --prefix origami-engine ci
   npm --prefix origami-engine run build:viewer
   ```
   Expected: `Static viewer ready: dist/viewer/index.html`
4. Copy `origami-engine/dist/viewer/*` to `vendor/origami/`.
5. Verify Christmas model keys exist in `vendor/origami/models.json`:
   ```sh
   node -e 'const m=JSON.parse(require("fs").readFileSync("vendor/origami/models.json","utf8")); m.forEach((x,i)=>{if(["hat","bauble","tree"].includes(x.file))console.log(i,x.file,x.title)});'
   ```
   Expected: `hat` (Santa hat), `bauble` (Winter bauble), and `tree` (Christmas tree).
6. Patch `vendor/origami/index.html` with the idempotent `NORTH-POLE-EMBED` script to:
   - Hide library/file-import chrome when `embed=1`.
   - Set viewer background to `#eaf5ff`.
   - Auto-select the lesson matching `?model=hat|bauble|tree`.
7. Commit:
   ```sh
   git add .gitignore vendor/origami
   git commit -m "chore: ignore upstream origami-engine and vendor static viewer"
   ```

---

### Task 2: Static Shell & Wii-Era Design System

**Files:**
- Create: `index.html`
- Create: `css/tokens.css`
- Create: `css/styles.css`

**Steps:**
1. Create `index.html` with:
   - `viewport-fit=cover` and `<meta name="theme-color" content="#7ec8f7" />`.
   - `Nunito` rounded Google Font with local rounded system fallbacks.
   - Ambient backdrop layer (`aurora-a`, `aurora-b`, `#snow-canvas`, layered SVG snowy hills and stylized pines).
   - App shell (`#app`), HUD slot (`#hud`), screen mount (`#screen` with `aria-live="polite"`), and FX layer (`#fx-layer`).
   - `<script type="module" src="js/app.js"></script>`.
2. Create `css/tokens.css` defining palette (`#E8F6FF` → `#B2DCFA` → `#63B2F0`, `#00A9EF` cyan accent, `#163357` text, `#F5B400` gold), radii, glossy shadows, and easing curves.
3. Create `css/styles.css` with:
   - Mobile-first `100dvh` layout and `env(safe-area-inset-*)` padding.
   - Glossy `.wii-card` with top specular sheen, `.wii-btn` pills with press squash, `.channel-card` grid, `.timer-pill` (with `.urgent` pulse and `.expired` state), and `.origami-frame-wrap` (`touch-action: none`).
   - `>= 16px` font size on `.wii-input` to prevent iOS Safari zoom.
   - `@media (prefers-reduced-motion: reduce)` overrides.
4. Commit:
   ```sh
   git add index.html css/
   git commit -m "feat: add Wii-era North Pole static shell and styles"
   ```

---

### Task 3: Quiz Content & Pure Helper Modules

**Files:**
- Create: `js/data.js`
- Create: `js/matcher.js`
- Create: `js/timer.js`
- Create: `js/storage.js`

**Steps:**
1. In `js/data.js`, export:
   - `ORIGAMI_TIME_LIMIT_MS = 3 * 60 * 1000`.
   - `ROUNDS`: Round 1 (`riddles`, 4 adult text riddles, 10 pts each) and Round 2 (`puzzles`, 4 adult puzzles including emoji rebus, `2n+1` sequence, inline SVG ornament balance, and anagram, 10 pts each).
   - `ORIGAMI_MODELS`: `easy` (`hat`, 4 steps, +10), `medium` (`bauble`, 8 steps, +20), `hard` (`tree`, 11 steps, +30).
   - `getRank(totalScore, maxScore)` returning score-bracket title and icon.
2. In `js/matcher.js`, implement `normalizeAnswer(value)` (lowercase, trim, strip leading `a`/`an`/`the`, strip punctuation, collapse spaces) and `isTextAnswerCorrect(input, acceptedAnswers)`.
3. In `js/timer.js`, implement `formatTime(ms)` and `startCountdown(endTimeMs, onTick, onExpire)` backed by `Date.now()` so phone locks/reloads cannot reset the timer.
4. In `js/storage.js`, implement `createInitialState()`, `loadState()`, `saveState(state)`, and `clearState()` under key `north-pole-quiz-v1`.
5. Commit:
   ```sh
   git add js/data.js js/matcher.js js/timer.js js/storage.js
   git commit -m "feat: add quiz content, matcher, timer, and storage modules"
   ```

---

### Task 4: Ambient Atmosphere & Audio Modules

**Files:**
- Create: `js/snow.js`
- Create: `js/audio.js`

**Steps:**
1. In `js/snow.js`, implement `startSnowfall(canvas)` with DPI scaling, gentle sinusoidal horizontal sway, resize handling, and a static fallback when `prefers-reduced-motion: reduce` is active.
2. In `js/audio.js`, implement `WiiAudio` singleton using Web Audio API synthesized tones (`tap`, `correct`, `wrong`, `tick`, `fanfare`) with `unlock()` on first user gesture and `setEnabled(boolean)`.
3. Commit:
   ```sh
   git add js/snow.js js/audio.js
   git commit -m "feat: add falling snow canvas and synthesized Wii chimes"
   ```

---

### Task 5: Screen State Machine & Origami Workshop

**Files:**
- Create: `js/app.js`

**Steps:**
1. Wire screen transitions: `title` → `round-intro` → `quiz` (Round 1) → `round-intro` → `quiz` (Round 2) → `origami-select` → `origami-play` → `results`.
2. Enforce **single-try locking** in `submitAnswer(question, value, correct, sourceEl)` by guarding against existing `state.answers[question.id]`.
3. Render resume-safe `Continue Game` / `Start Fresh` controls on Title when saved state exists.
4. In `renderOrigamiPlay()`:
   - Load `vendor/origami/index.html?model=<key>&embed=1` in `.origami-frame`.
   - Start `startCountdown(state.origamiEndTime, ...)` showing `3:00` → urgent amber at `<= 0:30` → ticks in final `10s` → locks at `0:00`.
   - Wire `I Finished It!` (awards model points + stops timer) and `Give Up` (0 pts + advances to results).
5. In `renderResults()`, show rank badge, total score out of max possible (`110`), per-round breakdown, origami status/time left, screenshot prompt, and `Play Again`.
6. Commit:
   ```sh
   git add js/app.js
   git commit -m "feat: implement full 3-round quiz flow and timed origami finale"
   ```

---

### Task 6: Unit Tests for Core Logic (TDD Check)

**Files:**
- Create: `tests/core.test.mjs`

**Steps:**
1. Write `node:test` tests covering:
   - `normalizeAnswer` / `isTextAnswerCorrect` (articles, punctuation, whitespace, aliases, empty input, wrong guesses).
   - `formatTime` edge cases (`180000` → `3:00`, `9500` → `0:10`, `0` → `0:00`, negative values).
   - `ROUNDS` integrity (each round has 3–5 questions, unique IDs, valid `correctIndex` for choices, non-empty `acceptedAnswers` for text).
   - `ORIGAMI_MODELS` integrity (exactly `easy`/`medium`/`hard` mapping to `hat`/`bauble`/`tree`).
   - `getRank` bracket boundaries.
2. Run:
   ```sh
   node --test tests/core.test.mjs
   ```
   Expected: All tests pass with exit code `0`.
3. Commit:
   ```sh
   git add tests/core.test.mjs
   git commit -m "test: add unit tests for matcher, timer, and quiz data"
   ```

---

### Task 7: Local Server & Mobile Browser Verification

**Files:**
- No code changes required (fixes only if issues are found).

**Steps:**
1. Start a local static server:
   ```sh
   python3 -m http.server 8000
   ```
2. Verify in mobile viewport (`390×844` and `360×740`):
   - Title screen fits cleanly with no horizontal scroll.
   - Keyboard opens on text riddles without iOS zoom (`font-size >= 16px`).
   - Single-try lock disables choices/input after submission and shows feedback.
   - SVG bauble/star puzzle scales cleanly inside `.puzzle-visual`.
   - Round 3 origami iframe auto-loads the chosen model (`Santa hat`, `Winter bauble`, or `Christmas tree`), hides library chrome, and allows pinch/drag without scrolling the outer page.
   - Locking/refreshing during Round 3 preserves the remaining countdown time.
   - Results card displays exact score breakdown and resets cleanly on `Play Again`.
3. Optional: test on a real iOS/Android phone via `http://<local-ip>:8000`.

---

### Task 8: Content Review & Family Polish (Optional)

**Files:**
- Modify: `js/data.js`
- Modify: `css/styles.css` (only if tuning layout)

**Steps:**
1. Review the 4 riddles and 4 puzzles with your preferred difficulty/humor for your family.
2. Confirm whether any extra aliases should be added to `acceptedAnswers` (e.g., British/colloquial spellings).
3. Re-run:
   ```sh
   node --test tests/core.test.mjs
   ```

---

### Task 9: GitHub Pages Deployment

**Files:**
- Create: `.github/workflows/pages.yml`

**Steps:**
1. Add a minimal GitHub Actions workflow that uploads the repo root (excluding `origami-engine/`, `tests/`, `docs/`) and deploys to GitHub Pages on push to `main`.
2. In GitHub repo **Settings → Pages → Source**, select **GitHub Actions**.
3. Push to `main` and verify the live URL on a mobile phone (check that `vendor/origami/index.html` loads cleanly with HTTP 200 and relative paths work under `/<repo-name>/`).
4. Commit:
   ```sh
   git add .github/workflows/pages.yml
   git commit -m "ci: add GitHub Pages deployment workflow"
   ```

---

## Success Criteria
- Zero backend or runtime build step required for hosting.
- All 3 rounds playable end-to-end on portrait mobile with single-try enforcement.
- Accurate 3:00 origami countdown that survives page refresh / screen lock.
- `origami-engine/` stays gitignored while `vendor/origami/` loads `hat`, `bauble`, and `tree` reliably.
- `node --test tests/core.test.mjs` passes.

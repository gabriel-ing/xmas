# Quazzaing Christmas 🎄

A static-only, mobile-first Christmas family quiz with a retro 2000s (naughties) blue winter aesthetic. No backend and no frontend framework — pure vanilla HTML, CSS, and ES modules.

## Rounds

1. **Winter Riddles** — 4 adult text riddles (5-minute round timer, back & forward navigation, single locked try each, 10 pts each)
2. **North Pole Puzzles** — 4 adult puzzles: emoji carol, number sequence, inline SVG ornament balance, and anagram (5-minute round timer, back & forward navigation, single locked try each, 10 pts each)
3. **Origami Finale** — 3-minute countdown (`Date.now()`-backed in `localStorage`) with 3 selectable models from [`origami-engine`](https://github.com/gabriel-ing/origami-engine):
   - **Easy:** Santa Hat (`hat`, 4 steps, +10 pts)
   - **Medium:** Winter Bauble (`bauble`, 8 steps, +20 pts)
   - **Hard:** Christmas Tree (`tree`, 11 steps, +30 pts)

## Run Locally

ES modules require HTTP rather than `file://`:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000` (or `http://<your-local-ip>:8000` on a phone on the same Wi-Fi).

## Tests

```sh
node --test tests/core.test.mjs
```

## Deployment

Includes `.github/workflows/pages.yml` to stage and deploy `index.html`, `css/`, `js/`, and `vendor/` to GitHub Pages on push to `main`. In repository **Settings → Pages → Source**, choose **GitHub Actions**.

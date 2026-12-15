# Lantern Row — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ramelinto-spec/lantern-row-differences/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ramelinto-spec/lantern-row-differences/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

An entry in the [make.fun](https://make.fun) spot-the-difference competition:
[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400).

Two pictures, a handful of quiet changes. Lantern Row is a hand-drawn vector
spot-the-difference game with three scenes — a night market under a ferris
wheel, fishing boats at harbor dawn, and a fern-filled glasshouse. Each scene
hides 8–9 differences: a moon that loses a bite, a gull that loses its fish, a
sign that points the other way.

## How to play

- Click a difference on either picture to ring it in gold.
- Wrong clicks cost 5 seconds and break your streak; streaks raise the points
  each find is worth, and spare time becomes a bonus.
- Three hints per scene (H) ring one hiding difference in dashed teal.
- Clear a scene before its lanterns dim to unlock the next.
- Keyboard: arrow keys move the crosshair (Tab switches picture), Enter marks,
  R restarts, M mutes, 1–3 jump between unlocked scenes.

## Run it

The game is plain static files with no build step and no network requests.
Serve `game/` with any static server, or from this repository:

```sh
node serve.ts   # then open http://localhost:8080
```

`main.ts` is the make.fun hand-in program: it copies `game/` and
`screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` with the vendored `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — page shell; `game/style.css` — night backdrop
- `game/src/scenes.js` — the three vector scenes and their difference lists
- `game/src/render.js` — HUD, panels, markers, overlays (one pure draw)
- `game/src/main.js` — state, mouse/keyboard input, timer, scoring
- `game/src/audio.js` — synthesized WebAudio chimes, no audio files
- `screenshots/` — real renders of the game's own code

## License

MIT — see [LICENSE](LICENSE).

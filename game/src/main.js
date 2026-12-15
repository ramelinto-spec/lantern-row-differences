// Lantern Row game logic: state, input (mouse + keyboard), timer, scoring.
import { SCENES } from "./scenes.js";
import { drawGame, PANELS, BUTTONS, VIEW_W, VIEW_H } from "./render.js";
import * as sfx from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const state = {
  screen: "title", // title | play | win | lose | complete
  sceneIndex: 0,
  unlocked: 0,
  found: [],
  score: 0,
  streak: 0,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: 0,
  message: "Click a difference on either picture.",
  hint: null,
  wrongMarks: [],
  crosshair: { panel: 0, x: 280, y: 250, visible: false },
  muted: false,
};

function scene() { return SCENES[state.sceneIndex]; }

function startScene(index, keepScore) {
  state.sceneIndex = index;
  state.found = scene().diffs.map(() => false);
  state.mistakes = 0;
  state.streak = 0;
  state.hintsLeft = 3;
  state.timeLeft = scene().timeLimit;
  state.hint = null;
  state.wrongMarks = [];
  if (!keepScore) state.score = 0;
  state.screen = "play";
  state.message = `${scene().title}: find ${scene().diffs.length} differences.`;
}

function remaining() {
  return scene().diffs.length - state.found.filter(Boolean).length;
}

function guess(panel, x, y) {
  if (state.screen !== "play") return;
  const diffs = scene().diffs;
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found[i]) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    state.found[best] = true;
    state.streak += 1;
    const points = 100 + (state.streak - 1) * 25;
    state.score += points;
    if (state.hint && state.hint.index === best) state.hint = null;
    sfx.playFind(state.streak);
    if (remaining() === 0) {
      const bonus = Math.ceil(state.timeLeft) * 5;
      state.score += bonus;
      state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length - 1, state.sceneIndex + 1));
      state.screen = state.sceneIndex === SCENES.length - 1 ? "complete" : "win";
      state.message = `All found! Time bonus +${bonus}.`;
      sfx.playWin();
    } else {
      state.message = `★ ${diffs[best].label}  (+${points}) — ${remaining()} to go.`;
    }
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(0, state.score - 25);
    state.wrongMarks.push({ panel, x, y, t: 1 });
    state.message = "Not there — that costs 5 seconds.";
    sfx.playWrong();
    if (state.timeLeft <= 0) lose();
  }
}

function lose() {
  state.screen = "lose";
  state.message = "Time ran out.";
  sfx.playLose();
}

function useHint() {
  if (state.screen !== "play" || state.hintsLeft <= 0) return;
  const open = scene().diffs.map((d, i) => i).filter((i) => !state.found[i]);
  if (!open.length) return;
  const index = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hint = { index, t: 2.6 };
  state.message = "The dashed ring is hiding a difference…";
  sfx.playHint();
}

function advance() {
  if (state.screen === "title") { startScene(0, false); sfx.playClick(); }
  else if (state.screen === "win") { startScene(state.sceneIndex + 1, true); sfx.playClick(); }
  else if (state.screen === "complete") { state.unlocked = SCENES.length - 1; startScene(0, false); sfx.playClick(); }
  else if (state.screen === "lose") { startScene(state.sceneIndex, true); sfx.playClick(); }
}

function toView(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
  };
}
function inRect(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }

canvas.addEventListener("pointerdown", (event) => {
  canvas.focus();
  const p = toView(event);
  // Overlay call-to-action buttons.
  if (state.screen === "title" && inRect(p, { x: 500, y: 467, w: 280, h: 62 })) return advance();
  if ((state.screen === "win" || state.screen === "complete") && inRect(p, { x: 490, y: 478, w: 300, h: 56 })) return advance();
  if (state.screen === "lose" && inRect(p, { x: 490, y: 432, w: 300, h: 56 })) return advance();
  if (state.screen !== "play") return;
  // Scene tabs.
  for (let i = 0; i < SCENES.length; i++) {
    if (inRect(p, { x: 470 + i * 128, y: 16, w: 118, h: 40 }) && i <= state.unlocked) {
      startScene(i, true); sfx.playClick(); return;
    }
  }
  if (inRect(p, BUTTONS.hint)) return useHint();
  if (inRect(p, BUTTONS.restart)) { startScene(state.sceneIndex, true); sfx.playClick(); return; }
  if (inRect(p, BUTTONS.sound)) return toggleMute();
  PANELS.forEach((panel, side) => {
    if (inRect(p, panel)) guess(side, p.x - panel.x, p.y - panel.y);
  });
});

function toggleMute() {
  state.muted = !state.muted;
  sfx.setMuted(state.muted);
  state.message = state.muted ? "Sound off." : "Sound on.";
}

canvas.addEventListener("keydown", (event) => {
  const c = state.crosshair;
  const step = event.shiftKey ? 6 : 18;
  const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", " "];
  if (keys.includes(event.key)) event.preventDefault();
  if (event.key.startsWith("Arrow")) {
    c.visible = true;
    if (event.key === "ArrowLeft") c.x -= step;
    if (event.key === "ArrowRight") c.x += step;
    if (event.key === "ArrowUp") c.y -= step;
    if (event.key === "ArrowDown") c.y += step;
    if (c.x < 0 && c.panel === 1) { c.panel = 0; c.x = 560; }
    if (c.x > 560 && c.panel === 0) { c.panel = 1; c.x = 0; }
    c.x = Math.max(0, Math.min(560, c.x));
    c.y = Math.max(0, Math.min(500, c.y));
  } else if (event.key === "Enter" || event.key === " ") {
    if (state.screen === "play" && c.visible) guess(c.panel, c.x, c.y);
    else advance();
  } else if (event.key === "h" || event.key === "H") useHint();
  else if (event.key === "r" || event.key === "R") {
    if (state.screen !== "title") startScene(state.sceneIndex, true);
  } else if (event.key === "m" || event.key === "M") toggleMute();
  else if (["1", "2", "3"].includes(event.key)) {
    const i = Number(event.key) - 1;
    if (i <= state.unlocked && state.screen === "play") startScene(i, true);
  } else if (event.key === "Tab") {
    event.preventDefault();
    c.visible = true;
    c.panel = c.panel === 0 ? 1 : 0;
  }
});

// Screenshot poses (?shot=cover|harbor|glass|win) so captures are real frames
// of this same code in a known state.
function applyShotPose() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (!shot) return false;
  const poses = {
    cover: { scene: 0, found: [0, 3, 5], score: 350, streak: 3, time: 104, hints: 3,
      message: "★ A balloon drifted away  (+150) — 5 to go." },
    harbor: { scene: 1, found: [0, 2, 4, 6], score: 925, streak: 2, time: 88, hints: 2,
      message: "The dashed ring is hiding a difference…", hintIndex: 5 },
    glass: { scene: 2, found: [1, 3, 6], score: 1400, streak: 1, time: 121, hints: 3,
      message: "★ The fern sign points the other way  (+100) — 6 to go." },
    win: { scene: 0, found: [0, 1, 2, 3, 4, 5, 6, 7], score: 1450, streak: 8, time: 47, hints: 2,
      message: "All found! Time bonus +235.", screen: "win" },
  };
  const pose = poses[shot];
  if (!pose) return false;
  state.unlocked = SCENES.length - 1;
  startScene(pose.scene, true);
  pose.found.forEach((i) => { state.found[i] = true; });
  state.score = pose.score;
  state.streak = pose.streak;
  state.timeLeft = pose.time;
  state.hintsLeft = pose.hints;
  state.message = pose.message;
  if (pose.hintIndex !== undefined) state.hint = { index: pose.hintIndex, t: 2.6 };
  if (pose.screen) state.screen = pose.screen;
  return true;
}

const posed = applyShotPose();
if (!posed) {
  // Title backdrop: scene 1 with a few rings already lit.
  state.found = scene().diffs.map(() => false);
  [0, 3, 5].forEach((i) => { state.found[i] = true; });
  state.timeLeft = scene().timeLimit;
  state.message = "Two pictures, a handful of quiet changes.";
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state.screen === "play" && !posed) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; lose(); }
  }
  if (state.hint) {
    state.hint.t -= dt;
    if (state.hint.t <= 0) state.hint = null;
  }
  state.wrongMarks = state.wrongMarks.filter((m) => (m.t -= dt * 0.8) > 0);
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
canvas.focus();

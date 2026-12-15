// Lantern Row renderer: draws the whole 1280x720 frame from plain state, so
// the browser loop and the screenshot script paint exactly the same game.
import { SCENES, PANEL_W, PANEL_H, paintScene } from "./scenes.js";

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANELS = [
  { x: 36, y: 116, w: PANEL_W, h: PANEL_H },
  { x: 684, y: 116, w: PANEL_W, h: PANEL_H },
];
export const BUTTONS = {
  hint: { x: 36, y: 636, w: 168, h: 52, label: "Hint (H)" },
  restart: { x: 218, y: 636, w: 168, h: 52, label: "Restart (R)" },
  sound: { x: 400, y: 636, w: 168, h: 52, label: "Sound (M)" },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function pill(ctx, x, y, w, h, fill, stroke) {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(ctx, str, x, y, font, fill, align = "center") {
  ctx.font = font; ctx.fillStyle = fill;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

export function drawGame(ctx, state) {
  const scene = SCENES[state.sceneIndex];
  // Night backdrop with a soft lantern glow behind the panels.
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, "#241b52"); bg.addColorStop(0.6, "#1b1442"); bg.addColorStop(1, "#120d30");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const glow = ctx.createRadialGradient(640, 330, 60, 640, 330, 720);
  glow.addColorStop(0, "rgba(255,180,84,0.16)"); glow.addColorStop(1, "rgba(255,180,84,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  drawHeader(ctx, state, scene);
  drawPanel(ctx, state, scene, 0);
  drawPanel(ctx, state, scene, 1);
  drawFooter(ctx, state, scene);
  if (state.screen === "title") drawTitle(ctx, state);
  if (state.screen === "win" || state.screen === "complete") drawWin(ctx, state, scene);
  if (state.screen === "lose") drawLose(ctx, state, scene);
}

function drawHeader(ctx, state, scene) {
  text(ctx, "LANTERN ROW", 36, 34, "bold 34px Georgia, serif", "#ffe3a3", "left");
  text(ctx, `${scene.title} — ${scene.subtitle}`, 38, 68, "italic 19px Georgia, serif", "#cdbcf2", "left");
  // Scene tabs with lock state.
  SCENES.forEach((s, i) => {
    const x = 470 + i * 128, y = 16;
    const active = i === state.sceneIndex;
    const locked = i > state.unlocked;
    pill(ctx, x, y, 118, 40, active ? "#ffb454" : "rgba(70,52,130,0.85)", active ? "#ffe3a3" : "#6a55a8");
    text(ctx, locked ? `Scene ${i + 1} 🔒` : `Scene ${i + 1}`, x + 59, y + 21,
      "bold 17px Georgia, serif", active ? "#3a2410" : locked ? "#8d7fc0" : "#e9ddff");
  });
  // The counter the whole hunt hangs on.
  const found = state.found.filter(Boolean).length;
  const remain = scene.diffs.length - found;
  pill(ctx, 470, 64, 380, 40, "rgba(20,14,48,0.88)", "#ffb454");
  text(ctx, `${found} of ${scene.diffs.length} found  ·  ${remain} remain`, 660, 85,
    "bold 21px Georgia, serif", "#ffe9bd");
  // Score, streak, timer.
  pill(ctx, 880, 16, 172, 40, "rgba(20,14,48,0.85)", "#6a55a8");
  text(ctx, `Score ${state.score}`, 966, 37, "bold 19px Georgia, serif", "#ffe9bd");
  pill(ctx, 1066, 16, 178, 40, "rgba(20,14,48,0.85)", "#6a55a8");
  text(ctx, state.streak >= 2 ? `Streak ×${state.streak} 🔥` : `Mistakes ${state.mistakes}`,
    1155, 37, "bold 18px Georgia, serif", state.streak >= 2 ? "#ffb454" : "#cdbcf2");
  const frac = Math.max(0, Math.min(1, state.timeLeft / scene.timeLimit));
  pill(ctx, 880, 64, 364, 40, "rgba(20,14,48,0.85)", "#6a55a8");
  rr(ctx, 890, 76, 252, 16, 8); ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fill();
  if (frac > 0) {
    rr(ctx, 890, 76, Math.max(16, 252 * frac), 16, 8);
    ctx.fillStyle = frac < 0.22 ? "#ef476f" : frac < 0.45 ? "#ffb454" : "#4fb286"; ctx.fill();
  }
  const mm = Math.floor(state.timeLeft / 60), ss = Math.floor(state.timeLeft % 60);
  text(ctx, `${mm}:${String(ss).padStart(2, "0")}`, 1196, 85, "bold 21px Georgia, serif",
    frac < 0.22 ? "#ff8fab" : "#ffe9bd");
}

function drawPanel(ctx, state, scene, side) {
  const p = PANELS[side];
  // Frame with a warm rim.
  rr(ctx, p.x - 6, p.y - 6, p.w + 12, p.h + 12, 16);
  ctx.fillStyle = "#3a2a6e"; ctx.fill();
  ctx.strokeStyle = "#ffb454"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.save();
  rr(ctx, p.x, p.y, p.w, p.h, 11); ctx.clip();
  paintScene(ctx, scene, p.x, p.y, p.w, p.h, side === 1);
  ctx.restore();
  // Found markers ring both pictures.
  scene.diffs.forEach((d, i) => {
    if (state.found[i]) drawMarker(ctx, p.x + d.x, p.y + d.y, d.r);
  });
  // Hint pulse rings the unfound difference on both sides.
  if (state.hint && state.hint.t > 0) {
    const d = scene.diffs[state.hint.index];
    const pulse = 1 + 0.16 * Math.sin(state.hint.t * 9);
    ctx.beginPath(); ctx.arc(p.x + d.x, p.y + d.y, d.r * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(94,234,212,0.95)"; ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]); ctx.stroke(); ctx.setLineDash([]);
  }
  // Wrong-click crosses fade out.
  for (const m of state.wrongMarks) {
    if (m.panel !== side) continue;
    ctx.globalAlpha = Math.max(0, Math.min(1, m.t));
    ctx.strokeStyle = "#ef476f"; ctx.lineWidth = 5; ctx.lineCap = "round";
    const r = 13;
    ctx.beginPath();
    ctx.moveTo(p.x + m.x - r, p.y + m.y - r); ctx.lineTo(p.x + m.x + r, p.y + m.y + r);
    ctx.moveTo(p.x + m.x + r, p.y + m.y - r); ctx.lineTo(p.x + m.x - r, p.y + m.y + r);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // Keyboard crosshair.
  if (state.crosshair.visible && state.crosshair.panel === side && state.screen === "play") {
    const cx = p.x + state.crosshair.x, cy = p.y + state.crosshair.y;
    ctx.strokeStyle = "#5eead4"; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.stroke();
    for (const [dx, dy] of [[0, -26], [0, 26], [-26, 0], [26, 0]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * 0.72, cy + dy * 0.72);
      ctx.lineTo(cx + dx, cy + dy);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = "#5eead4"; ctx.fill();
  }
  // Panel caption.
  pill(ctx, p.x + 14, p.y + p.h - 42, 118, 30, "rgba(18,12,44,0.78)", "rgba(255,180,84,0.6)");
  text(ctx, side === 0 ? "ORIGINAL" : "CHANGED", p.x + 73, p.y + p.h - 26,
    "bold 14px Georgia, serif", "#ffe3a3");
}

function drawMarker(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(58,36,16,0.85)"; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4.5; ctx.stroke();
  // Little star badge at the ring's top right.
  const bx = x + r * 0.55, by = y - r * 0.55;
  ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fillStyle = "#ffb454"; ctx.fill();
  ctx.strokeStyle = "#7a4a12"; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, "★", bx, by + 1, "bold 13px Georgia, serif", "#5a3410");
}

function drawFooter(ctx, state, scene) {
  for (const key of Object.keys(BUTTONS)) {
    const b = BUTTONS[key];
    const label = key === "hint" ? `Hint ×${state.hintsLeft} (H)`
      : key === "sound" ? (state.muted ? "Sound off (M)" : "Sound on (M)") : b.label;
    const dim = key === "hint" && state.hintsLeft <= 0;
    pill(ctx, b.x, b.y, b.w, b.h, dim ? "rgba(52,40,96,0.7)" : "rgba(70,52,130,0.92)",
      dim ? "#4a3a7a" : "#ffb454");
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, "bold 18px Georgia, serif",
      dim ? "#8d7fc0" : "#ffe9bd");
  }
  // Message line: last find, penalty, or a nudge.
  pill(ctx, 582, 636, 662, 52, "rgba(20,14,48,0.85)", "#6a55a8");
  text(ctx, state.message, 913, 663, "italic 19px Georgia, serif", "#e9ddff");
}

function overlayCard(ctx, w, h) {
  ctx.fillStyle = "rgba(14,10,38,0.58)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
  rr(ctx, x, y, w, h, 22);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, "#342763"); g.addColorStop(1, "#211748");
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = "#ffb454"; ctx.lineWidth = 3; ctx.stroke();
  return { x, y, w, h };
}

function drawTitle(ctx, state) {
  const c = overlayCard(ctx, 720, 430);
  text(ctx, "🏮 LANTERN ROW 🏮", 640, c.y + 66, "bold 52px Georgia, serif", "#ffe3a3");
  text(ctx, "Spot the difference", 640, c.y + 116, "italic 27px Georgia, serif", "#cdbcf2");
  const lines = [
    "Two pictures, a handful of quiet changes.",
    "Click a difference on either side to ring it in gold.",
    "Wrong clicks cost 5 seconds. Three hints per scene.",
    "Clear a scene to unlock the next: market, harbor, glasshouse.",
  ];
  lines.forEach((line, i) =>
    text(ctx, line, 640, c.y + 168 + i * 34, "20px Georgia, serif", "#e9ddff"));
  pill(ctx, 500, c.y + 322, 280, 62, "#ffb454", "#ffe3a3");
  text(ctx, "▶  Start hunting", 640, c.y + 354, "bold 25px Georgia, serif", "#3a2410");
  text(ctx, "Mouse, or arrow keys + Enter  ·  H hint  ·  R restart  ·  1–3 scenes",
    640, c.y + 408, "16px Georgia, serif", "#a794d8");
}

function drawWin(ctx, state, scene) {
  const last = state.screen === "complete";
  const c = overlayCard(ctx, 660, 380);
  text(ctx, last ? "🌟 Every lantern found! 🌟" : "✨ Scene clear! ✨",
    640, c.y + 64, "bold 42px Georgia, serif", "#ffe3a3");
  text(ctx, last
    ? "You spotted every change in all three scenes."
    : `${scene.title} is solved — the next scene is unlocked.`,
    640, c.y + 112, "italic 21px Georgia, serif", "#cdbcf2");
  const rows = [
    ["Differences found", `${scene.diffs.length} of ${scene.diffs.length}`],
    ["Time to spare", `${Math.floor(state.timeLeft / 60)}:${String(Math.floor(state.timeLeft % 60)).padStart(2, "0")}`],
    ["Mistakes", `${state.mistakes}`],
    ["Score", `${state.score}`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 470, c.y + 162 + i * 36, "20px Georgia, serif", "#cdbcf2", "left");
    text(ctx, v, 810, c.y + 162 + i * 36, "bold 21px Georgia, serif", "#ffe9bd", "right");
  });
  pill(ctx, 490, c.y + 308, 300, 56, "#ffb454", "#ffe3a3");
  text(ctx, last ? "↻  Play again" : "▶  Next scene", 640, c.y + 337,
    "bold 24px Georgia, serif", "#3a2410");
}

function drawLose(ctx, state, scene) {
  const remain = scene.diffs.length - state.found.filter(Boolean).length;
  const c = overlayCard(ctx, 660, 360);
  text(ctx, "🌙 The lanterns dim…", 640, c.y + 66, "bold 42px Georgia, serif", "#ffe3a3");
  text(ctx, `Time ran out with ${remain} difference${remain === 1 ? "" : "s"} still hiding.`,
    640, c.y + 116, "italic 21px Georgia, serif", "#cdbcf2");
  text(ctx, "The rings you found stay lit. One more look?",
    640, c.y + 156, "20px Georgia, serif", "#e9ddff");
  text(ctx, `Score ${state.score}  ·  Mistakes ${state.mistakes}`,
    640, c.y + 204, "bold 21px Georgia, serif", "#ffe9bd");
  pill(ctx, 490, c.y + 252, 300, 56, "#ffb454", "#ffe3a3");
  text(ctx, "↻  Try again", 640, c.y + 281, "bold 24px Georgia, serif", "#3a2410");
  text(ctx, "Press R to restart this scene", 640, c.y + 332, "16px Georgia, serif", "#a794d8");
}

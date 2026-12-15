// Lantern Row scenes: three hand-drawn vector pictures. Each painter draws the
// same scene twice; with alt=true it quietly changes seven details, and the
// matching diff list says where those changes sit (panel space: 560 x 500).

export const PANEL_W = 560;
export const PANEL_H = 500;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.stroke();
}
function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
function starField(ctx, count, seed, maxY) {
  for (let i = 0; i < count; i++) {
    const x = ((Math.sin(i * 127.1 + seed) * 43758.5453) % 1 + 1) % 1 * PANEL_W;
    const y = ((Math.sin(i * 311.7 + seed * 2) * 12543.123) % 1 + 1) % 1 * maxY;
    const r = 0.8 + ((i * 37) % 10) / 7;
    ctx.globalAlpha = 0.35 + ((i * 53) % 10) / 16;
    circ(ctx, x, y, r, "#fff6d8");
  }
  ctx.globalAlpha = 1;
}
function glowLantern(ctx, x, y, r, color, core) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r * 2.6);
  g.addColorStop(0, core); g.addColorStop(0.35, color); g.addColorStop(1, "rgba(255,170,60,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, Math.PI * 2); ctx.fill();
  ellipse(ctx, x, y, r * 0.82, r, color);
  ctx.strokeStyle = "rgba(90,40,10,0.55)"; ctx.lineWidth = 1.2;
  for (const k of [-0.5, 0, 0.5]) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(r * 0.82 * (1 - Math.abs(k))) + 1, r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = "#5a3418";
  ctx.fillRect(x - r * 0.42, y - r - 3, r * 0.84, 4);
  ctx.fillRect(x - r * 0.42, y + r - 1, r * 0.84, 4);
  line(ctx, x, y + r + 3, x, y + r + 11, "#e8b34b", 2);
}
function stringLights(ctx, x1, y1, x2, y2, sag, count, palette, altIndex, altColor) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.strokeStyle = "rgba(20,14,40,0.8)"; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    const color = i === altIndex && altColor ? altColor : palette[i % palette.length];
    line(ctx, x, y, x, y + 7, "rgba(20,14,40,0.8)", 1.6);
    glowLantern(ctx, x, y + 17, 9.5, color, "rgba(255,240,200,0.95)");
  }
}
function person(ctx, x, y, s, coat, skin, hat) {
  ellipse(ctx, x, y + 52 * s, 17 * s, 5 * s, "rgba(0,0,0,0.30)");
  poly(ctx, [[x - 13 * s, y + 52 * s], [x - 9 * s, y + 8 * s], [x + 9 * s, y + 8 * s], [x + 13 * s, y + 52 * s]], coat);
  circ(ctx, x, y, 10 * s, skin);
  if (hat) {
    ellipse(ctx, x, y - 7 * s, 15 * s, 4.5 * s, hat);
    rr(ctx, x - 9 * s, y - 17 * s, 18 * s, 11 * s, 4 * s); ctx.fillStyle = hat; ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(x, y - 2 * s, 10 * s, Math.PI, Math.PI * 2);
    ctx.fillStyle = "#2c1c14"; ctx.fill();
  }
  line(ctx, x - 9 * s, y + 16 * s, x - 17 * s, y + 34 * s, coat, 6 * s);
  line(ctx, x + 9 * s, y + 16 * s, x + 17 * s, y + 32 * s, coat, 6 * s);
}

// ---- Scene 1: Lantern Row, a night market under a ferris wheel ----
function paintLanternRow(ctx, alt) {
  skyGradient(ctx, [[0, "#241a56"], [0.45, "#3d2a6e"], [0.75, "#7a4468"], [1, "#a85f5a"]]);
  starField(ctx, 70, 7, 210);
  // Moon: full on the left, a crescent bite on the right. (diff 1)
  circ(ctx, 74, 62, 27, "#ffeec2");
  circ(ctx, 66, 55, 6, "#f2d894"); circ(ctx, 84, 72, 4.5, "#f2d894");
  if (alt) circ(ctx, 92, 50, 23, "#2c2060");
  // Ferris wheel, back right.
  const fx = 452, fy = 138, fr = 92;
  line(ctx, fx, fy, fx - 52, 330, "#1d1547", 7);
  line(ctx, fx, fy, fx + 52, 330, "#1d1547", 7);
  ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2);
  ctx.strokeStyle = "#2c2060"; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(fx, fy, fr - 16, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,214,150,0.5)"; ctx.lineWidth = 2; ctx.stroke();
  const cabinColors = ["#e8546d", "#f2a541", "#4fb286", "#5b8dd9", "#b678d9", "#e8546d", "#f2a541", "#4fb286"];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const cx = fx + Math.cos(a) * fr, cy = fy + Math.sin(a) * fr;
    line(ctx, fx, fy, cx, cy, "rgba(44,32,96,0.85)", 3);
    circ(ctx, cx, cy, 3.5, "#ffd696");
    // Top cabin turns teal on the right. (diff 2)
    const color = alt && i === 0 ? "#2ec4b6" : cabinColors[i];
    rr(ctx, cx - 13, cy + 2, 26, 20, 6); ctx.fillStyle = color; ctx.fill();
    rr(ctx, cx - 8, cy + 6, 16, 9, 3); ctx.fillStyle = "#fff3cf"; ctx.fill();
  }
  circ(ctx, fx, fy, 9, "#ffd696"); circ(ctx, fx, fy, 4.5, "#b678d9");
  // Rooftop silhouettes.
  poly(ctx, [[0, 300], [0, 238], [58, 212], [118, 238], [118, 300]], "#2a1e52");
  poly(ctx, [[96, 300], [96, 252], [150, 228], [206, 252], [206, 300]], "#33235e");
  poly(ctx, [[330, 300], [330, 246], [392, 220], [452, 246], [452, 300]], "#2a1e52");
  // One lit window goes dark on the right. (diff 3)
  const windows = [[34, 252], [72, 252], [128, 262], [168, 262], [362, 258], [404, 258]];
  windows.forEach(([wx, wy], i) => {
    ctx.fillStyle = alt && i === 4 ? "#241a4a" : "#ffcf7d";
    ctx.fillRect(wx, wy, 15, 19);
    ctx.strokeStyle = "#1d1547"; ctx.lineWidth = 2; ctx.strokeRect(wx, wy, 15, 19);
  });
  // Ground: cobbled lane with a warm sheen.
  const gg = ctx.createLinearGradient(0, 330, 0, 500);
  gg.addColorStop(0, "#4a2f52"); gg.addColorStop(1, "#2c1e44");
  ctx.fillStyle = gg; ctx.fillRect(0, 330, PANEL_W, 170);
  ctx.strokeStyle = "rgba(255,205,150,0.14)"; ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = 352 + row * 32;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const x = ((i + (row % 2) * 0.5) / 9) * PANEL_W;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 32); ctx.stroke();
    }
  }
  ellipse(ctx, 282, 466, 92, 13, "rgba(255,180,110,0.16)");
  ellipse(ctx, 282, 464, 58, 8, "rgba(255,220,170,0.20)");
  // Left stall: tea and dumplings.
  stall(ctx, 26, 300, 196, "#c94f5e", "#f6e7c8", alt);
  // Right stall: spices and oranges.
  stall(ctx, 344, 300, 196, "#2e7d6b", "#f2c14e", false);
  // Hanging sign over the lane. (diff 4: TEA becomes SEA)
  line(ctx, 226, 238, 334, 238, "#1d1547", 4);
  line(ctx, 246, 238, 246, 254, "#1d1547", 3);
  line(ctx, 314, 238, 314, 254, "#1d1547", 3);
  rr(ctx, 232, 254, 96, 42, 9); ctx.fillStyle = "#3b2560"; ctx.fill();
  ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#ffe3a3";
  ctx.font = "bold 27px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(alt ? "S E A" : "T E A", 280, 276);
  // Lantern strings across the lane. (diff 5: one lantern turns violet)
  stringLights(ctx, -6, 150, 300, 118, 34, 7,
    ["#ff8a5c", "#ffd166", "#ef476f", "#ffd166"], alt ? 3 : -1, "#b678d9");
  stringLights(ctx, 252, 104, 566, 158, 30, 7,
    ["#ffd166", "#ef476f", "#ff8a5c", "#ffd166"], -1, null);
  stringLights(ctx, -6, 206, 566, 196, 26, 11,
    ["#ffd166", "#ff8a5c", "#ffd166", "#ef476f"], -1, null);
  // Balloon seller's bunch: one balloon vanishes. (diff 6)
  const balloons = [[286, 330, "#ef476f"], [308, 314, "#ffd166"], [330, 332, "#4fb286"], [308, 342, "#5b8dd9"]];
  balloons.forEach(([bx, by, color], i) => {
    if (alt && i === 1) return;
    line(ctx, 308, 408, bx, by + 20, "rgba(246,231,200,0.65)", 1.4);
    ellipse(ctx, bx, by, 17, 21, color);
    ellipse(ctx, bx - 6, by - 7, 5, 8, "rgba(255,255,255,0.45)");
    poly(ctx, [[bx - 4, by + 20], [bx + 4, by + 20], [bx, by + 27]], color);
  });
  // Shoppers in the lane.
  person(ctx, 250, 398, 1.05, "#31517d", "#e8b58c", "#f2c14e");
  person(ctx, 352, 410, 0.95, "#8e3b5e", "#c98a5e", null);
  person(ctx, 176, 428, 0.85, "#2e7d6b", "#e8b58c", "#c94f5e");
  person(ctx, 420, 436, 0.8, "#5b4a8a", "#a96f47", null);
  // Cat on a crate, front left: ginger on the left, grey on the right. (diff 7)
  rr(ctx, 52, 442, 62, 44, 4); ctx.fillStyle = "#7a5230"; ctx.fill();
  ctx.strokeStyle = "#5a3c20"; ctx.lineWidth = 3; ctx.stroke();
  line(ctx, 52, 464, 114, 464, "#5a3c20", 3);
  const cat = alt ? "#8d93a6" : "#e08a3c";
  ellipse(ctx, 84, 430, 20, 13, cat);
  circ(ctx, 66, 418, 11, cat);
  poly(ctx, [[58, 412], [60, 400], [67, 409]], cat);
  poly(ctx, [[70, 409], [76, 400], [78, 412]], cat);
  ctx.beginPath(); ctx.arc(104, 424, 13, -0.4, 1.7);
  ctx.strokeStyle = cat; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.stroke();
  circ(ctx, 63, 417, 1.8, "#241a33"); circ(ctx, 71, 417, 1.8, "#241a33");
  line(ctx, 52, 422, 60, 421, "rgba(255,255,255,0.7)", 1.2);
  line(ctx, 76, 421, 84, 422, "rgba(255,255,255,0.7)", 1.2);
  // Steam curls over the dumpling steamer.
  ctx.strokeStyle = "rgba(255,246,230,0.55)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (const sx of [86, 112, 138]) {
    ctx.beginPath();
    ctx.moveTo(sx, 356);
    ctx.bezierCurveTo(sx - 8, 342, sx + 8, 334, sx, 318);
    ctx.stroke();
  }
}
function stall(ctx, x, y, w, awning, trim, altAwning) {
  // Counter and posts.
  ctx.fillStyle = "#5a3c26"; ctx.fillRect(x + 8, y + 66, w - 16, 74);
  ctx.fillStyle = "#6e4a2f"; ctx.fillRect(x + 2, y + 58, w - 4, 12);
  ctx.fillStyle = "#3e2a1a";
  ctx.fillRect(x + 6, y, 8, 140); ctx.fillRect(x + w - 14, y, 8, 140);
  // Striped awning with a scalloped edge. (left stall: one stripe turns teal)
  const stripes = 7, sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = altAwning && i === 5 ? "#2ec4b6" : (i % 2 ? trim : awning);
    poly(ctx, [[x + i * sw, y + 26], [x + i * sw + 10, y - 14], [x + (i + 1) * sw + 10, y - 14], [x + (i + 1) * sw, y + 26]], ctx.fillStyle);
    ctx.beginPath(); ctx.arc(x + i * sw + sw / 2, y + 26, sw / 2, 0, Math.PI);
    ctx.fillStyle = altAwning && i === 5 ? "#2ec4b6" : (i % 2 ? trim : awning); ctx.fill();
  }
  // Goods: jars, fruit piles, steamer baskets.
  const jarColors = ["#e8546d", "#f2a541", "#4fb286", "#b678d9"];
  for (let i = 0; i < 4; i++) {
    const jx = x + 26 + i * 30;
    rr(ctx, jx, y + 34, 20, 24, 5); ctx.fillStyle = jarColors[i]; ctx.fill();
    ctx.fillStyle = "#3e2a1a"; ctx.fillRect(jx + 3, y + 29, 14, 6);
    ellipse(ctx, jx + 7, y + 42, 4, 7, "rgba(255,255,255,0.4)");
  }
  for (let i = 0; i < 5; i++) {
    circ(ctx, x + w - 62 + (i % 3) * 17, y + 50 - Math.floor(i / 3) * 14, 9, i % 2 ? "#f28c28" : "#e8546d");
  }
  ellipse(ctx, x + 62, y + 62, 30, 7, "#c9a06a");
  ellipse(ctx, x + 62, y + 54, 27, 7, "#dcb57e");
  // Counter front: planks, a chalk menu and crates of fruit.
  ctx.strokeStyle = "rgba(46,30,18,0.55)"; ctx.lineWidth = 2.4;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(x + 8 + i * ((w - 16) / 5), y + 70);
    ctx.lineTo(x + 8 + i * ((w - 16) / 5), y + 138); ctx.stroke();
  }
  rr(ctx, x + w / 2 - 30, y + 82, 60, 42, 5);
  ctx.fillStyle = "#2e3a34"; ctx.fill();
  ctx.strokeStyle = "#c9a06a"; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = "rgba(246,231,200,0.8)"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 20, y + 94 + i * 11);
    ctx.lineTo(x + w / 2 + 20 - i * 7, y + 94 + i * 11);
    ctx.stroke();
  }
  for (const cx of [x + 26, x + w - 26]) {
    rr(ctx, cx - 20, y + 116, 40, 26, 3);
    ctx.fillStyle = "#8a5a38"; ctx.fill();
    ctx.strokeStyle = "#654321"; ctx.lineWidth = 2.4; ctx.stroke();
    circ(ctx, cx - 10, y + 114, 8, "#e8546d");
    circ(ctx, cx + 2, y + 110, 8, "#f28c28");
    circ(ctx, cx + 13, y + 115, 7.5, "#f2c14e");
  }
  // Warm light under the awning.
  const g = ctx.createRadialGradient(x + w / 2, y + 40, 4, x + w / 2, y + 40, w * 0.62);
  g.addColorStop(0, "rgba(255,205,130,0.34)"); g.addColorStop(1, "rgba(255,205,130,0)");
  ctx.fillStyle = g; ctx.fillRect(x - 10, y - 6, w + 20, 150);
  glowLantern(ctx, x + w / 2, y + 16, 11, "#ffb454", "rgba(255,244,205,0.95)");
}

// ---- Scene 2: Harbor Dawn, boats under a lighthouse ----
function paintHarborDawn(ctx, alt) {
  skyGradient(ctx, [[0, "#8ec9e8"], [0.4, "#cfe8f2"], [0.62, "#fde8c8"], [0.72, "#f9cfa0"], [1, "#f9cfa0"]]);
  // Sun low over the water; a cloud crosses it on the right. (diff 1)
  circ(ctx, 438, 268, 40, "rgba(255,190,90,0.35)");
  circ(ctx, 438, 268, 30, "#ffb454");
  if (alt) {
    ellipse(ctx, 438, 262, 52, 17, "#ffffff");
    ellipse(ctx, 414, 252, 30, 15, "#ffffff");
    ellipse(ctx, 464, 252, 28, 14, "#ffffff");
  }
  cloud(ctx, 110, 74, 1.1); cloud(ctx, 300, 52, 0.8); cloud(ctx, 492, 96, 0.9);
  // Gulls: one extra bird on the right. (diff 2)
  gull(ctx, 168, 128); gull(ctx, 216, 104); gull(ctx, 352, 140);
  if (alt) gull(ctx, 262, 158);
  // Distant headland and lighthouse.
  poly(ctx, [[0, 330], [0, 268], [70, 238], [150, 262], [196, 330]], "#5e7d8c");
  poly(ctx, [[0, 330], [0, 292], [90, 272], [196, 330]], "#4a6878");
  const lx = 96;
  poly(ctx, [[lx - 17, 268], [lx - 12, 168], [lx + 12, 168], [lx + 17, 268]], "#f6f1e7");
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(lx - 17, 268); ctx.lineTo(lx - 12, 168); ctx.lineTo(lx + 12, 168); ctx.lineTo(lx + 17, 268);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = "#d94f4f";
  ctx.fillRect(lx - 18, 186, 36, 22); ctx.fillRect(lx - 18, 228, 36, 22);
  ctx.restore();
  ctx.fillStyle = "#33414e"; ctx.fillRect(lx - 14, 150, 28, 18);
  // Lamp lit on the left, dark on the right. (diff 3)
  ctx.fillStyle = alt ? "#5a6a76" : "#ffe27a";
  ctx.fillRect(lx - 9, 153, 18, 12);
  poly(ctx, [[lx - 17, 150], [lx, 130], [lx + 17, 150]], "#33414e");
  ctx.fillStyle = "#33414e"; ctx.fillRect(lx - 4, 244, 8, 16);
  // Sea with sun glitter.
  const sea = ctx.createLinearGradient(0, 330, 0, 500);
  sea.addColorStop(0, "#7fb8c9"); sea.addColorStop(0.4, "#4f93ad"); sea.addColorStop(1, "#2e6b8a");
  ctx.fillStyle = sea; ctx.fillRect(0, 330, PANEL_W, 170);
  for (let i = 0; i < 46; i++) {
    const x = ((Math.sin(i * 91.7) * 24634.6) % 1 + 1) % 1 * PANEL_W;
    const y = 342 + (((Math.sin(i * 47.3) * 9841.2) % 1 + 1) % 1) * 146;
    const warm = Math.abs(x - 438) < 70;
    ctx.strokeStyle = warm ? "rgba(255,205,130,0.75)" : "rgba(255,255,255,0.4)";
    ctx.lineWidth = 2.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 16 + (i % 4) * 7, y); ctx.stroke();
  }
  // Fishing boat, center-left. Sail patch changes color. (diff 4)
  boat(ctx, 238, 392, 1.15, "#c94f5e", alt ? "#2ec4b6" : "#f2c14e", true);
  // Small rowboat, right. Its flag flips from red to blue. (diff 5)
  boat(ctx, 452, 428, 0.72, "#2e7d6b", "#f6e7c8", false);
  line(ctx, 452, 428 - 62, 452, 428 - 86, "#5a3c26", 3);
  poly(ctx, [[452, 428 - 86], [452 + 24, 428 - 78], [452, 428 - 70]], alt ? "#5b8dd9" : "#d94f4f");
  // Buoy bobbing near the pier: stripes swap. (diff 6)
  ellipse(ctx, 140, 446, 26, 6, "rgba(255,255,255,0.35)");
  poly(ctx, [[126, 446], [132, 414], [148, 414], [154, 446]], alt ? "#f6f1e7" : "#e8546d");
  ctx.fillStyle = alt ? "#e8546d" : "#f6f1e7"; ctx.fillRect(129, 428, 22, 8);
  circ(ctx, 140, 410, 6, "#f2c14e");
  // Pier planks and posts in the foreground.
  poly(ctx, [[0, 500], [0, 452], [300, 470], [360, 500]], "#7a5a3a");
  ctx.strokeStyle = "rgba(62,42,26,0.7)"; ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(i * 58, 454 + i * 3); ctx.lineTo(i * 58 + 34, 500); ctx.stroke();
  }
  ctx.fillStyle = "#5a3c26";
  ctx.fillRect(28, 430, 13, 52); ctx.fillRect(196, 442, 13, 50);
  ellipse(ctx, 34, 430, 9, 5, "#8a6844"); ellipse(ctx, 202, 442, 9, 5, "#8a6844");
  // Crates, coiled rope and a resting gull on the pier.
  rr(ctx, 58, 442, 44, 34, 3); ctx.fillStyle = "#a67c4e"; ctx.fill();
  ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 3; ctx.stroke();
  line(ctx, 58, 459, 102, 459, "#7a5a3a", 3);
  rr(ctx, 70, 416, 36, 28, 3); ctx.fillStyle = "#b98d5c"; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(252, 478, 17, 0, Math.PI * 2);
  ctx.strokeStyle = "#d9c39a"; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(252, 478, 8, 0, Math.PI * 2); ctx.stroke();
  // The pier gull loses its fish on the right. (diff 7)
  ellipse(ctx, 34, 416, 15, 10, "#ffffff");
  circ(ctx, 47, 408, 7.5, "#ffffff");
  poly(ctx, [[53, 407], [64, 410], [53, 413]], "#f28c28");
  circ(ctx, 48, 407, 1.7, "#22303c");
  ctx.beginPath(); ctx.arc(30, 414, 10, 0.2, 2.4);
  ctx.strokeStyle = "#c7d3dc"; ctx.lineWidth = 4; ctx.stroke();
  if (!alt) {
    poly(ctx, [[62, 414], [76, 408], [74, 420]], "#7fb8c9");
    circ(ctx, 66, 413, 1.6, "#22303c");
  }
  // Harbor houses along the far shore.
  const houses = [[210, "#e8a2a2"], [252, "#f2d38a"], [294, "#9fc6a8"], [336, "#a2b8e8"]];
  houses.forEach(([hx, color], i) => {
    ctx.fillStyle = color; ctx.fillRect(hx, 296, 36, 34);
    poly(ctx, [[hx - 4, 296], [hx + 18, 278], [hx + 40, 296]], "#8a4a3a");
    ctx.fillStyle = "#33414e"; ctx.fillRect(hx + 13, 308, 10, 22);
    ctx.fillStyle = "#fff3cf"; ctx.fillRect(hx + 4, 304, 8, 8); ctx.fillRect(hx + 24, 304, 8, 8);
    if (i === 1) ctx.fillRect(hx + 24, 282, 7, 14);
  });
  // Chimney smoke: present on the left, gone on the right. (diff 8)
  if (!alt) {
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    circ(ctx, 280, 272, 6, "rgba(255,255,255,0.75)");
    circ(ctx, 288, 258, 8, "rgba(255,255,255,0.6)");
    circ(ctx, 298, 242, 10, "rgba(255,255,255,0.45)");
  }
}
function cloud(ctx, x, y, s) {
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ellipse(ctx, x, y, 42 * s, 15 * s, "rgba(255,255,255,0.92)");
  ellipse(ctx, x - 24 * s, y + 4 * s, 26 * s, 11 * s, "rgba(255,255,255,0.92)");
  ellipse(ctx, x + 26 * s, y + 4 * s, 28 * s, 12 * s, "rgba(255,255,255,0.92)");
  ellipse(ctx, x + 2 * s, y - 10 * s, 26 * s, 14 * s, "rgba(255,255,255,0.92)");
}
function gull(ctx, x, y) {
  ctx.strokeStyle = "#33505f"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(x - 9, y, 9, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 9, y, 9, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
}
function boat(ctx, x, y, s, hull, sailPatch, bigSail) {
  ellipse(ctx, x, y + 26 * s, 66 * s, 8 * s, "rgba(255,255,255,0.30)");
  line(ctx, x, y - 96 * s, x, y + 4 * s, "#5a3c26", 4.5 * s);
  if (bigSail) {
    poly(ctx, [[x + 4 * s, y - 94 * s], [x + 4 * s, y - 8 * s], [x + 58 * s, y - 8 * s]], "#fdf6e3");
    poly(ctx, [[x - 4 * s, y - 86 * s], [x - 4 * s, y - 8 * s], [x - 42 * s, y - 8 * s]], "#f6e7c8");
    rr(ctx, x + 18 * s, y - 52 * s, 20 * s, 20 * s, 3 * s);
    ctx.fillStyle = sailPatch; ctx.fill();
    ctx.strokeStyle = "rgba(90,60,38,0.5)"; ctx.lineWidth = 1.6; ctx.stroke();
    poly(ctx, [[x, y - 96 * s], [x + 26 * s, y - 89 * s], [x, y - 82 * s]], "#d94f4f");
  } else {
    poly(ctx, [[x + 4 * s, y - 78 * s], [x + 4 * s, y - 8 * s], [x + 44 * s, y - 8 * s]], sailPatch);
  }
  poly(ctx, [[x - 62 * s, y], [x + 62 * s, y], [x + 42 * s, y + 26 * s], [x - 42 * s, y + 26 * s]], hull);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillRect(x - 62 * s, y, 124 * s, 5 * s);
  circ(ctx, x - 30 * s, y + 14 * s, 5 * s, "#fff3cf");
  circ(ctx, x, y + 15 * s, 5 * s, "#fff3cf");
  circ(ctx, x + 30 * s, y + 14 * s, 5 * s, "#fff3cf");
  person(ctx, x - 18 * s, y - 26 * s, 0.62 * s, "#f2c14e", "#c98a5e", "#31517d");
}

// ---- Scene 3: The Glasshouse, ferns and orchids under glass ----
function paintGlasshouse(ctx, alt) {
  skyGradient(ctx, [[0, "#bfe3d0"], [0.55, "#e6f2d8"], [1, "#f7ecc8"]]);
  // Sunbeams through the roof panes.
  ctx.fillStyle = "rgba(255,240,180,0.28)";
  poly(ctx, [[120, 0], [210, 0], [330, 500], [190, 500]], "rgba(255,240,180,0.22)");
  poly(ctx, [[330, 0], [390, 0], [520, 500], [430, 500]], "rgba(255,240,180,0.18)");
  // Glass roof: arched panes with iron ribs.
  ctx.strokeStyle = "rgba(70,110,95,0.75)"; ctx.lineWidth = 4;
  for (let i = 0; i <= 6; i++) {
    const x = (i / 6) * PANEL_W;
    ctx.beginPath(); ctx.moveTo(x, 150); ctx.quadraticCurveTo(x + (280 - x) * 0.12, 30, 280 + (x - 280) * 0.35, 8); ctx.stroke();
  }
  for (const y of [44, 84, 122, 150]) {
    ctx.beginPath(); ctx.moveTo(0, y + 26);
    ctx.quadraticCurveTo(280, y - 34, PANEL_W, y + 26); ctx.stroke();
  }
  // A pane cracked on the right. (diff 1)
  if (alt) {
    ctx.strokeStyle = "rgba(90,130,140,0.9)"; ctx.lineWidth = 1.8;
    const cx = 408, cy = 66;
    for (const [dx, dy] of [[-26, -12], [22, -18], [30, 14], [-8, 26], [-30, 10]]) {
      line(ctx, cx, cy, cx + dx, cy + dy, "rgba(90,130,140,0.9)", 1.8);
    }
    circ(ctx, cx, cy, 3, "rgba(90,130,140,0.9)");
  }
  // Hanging baskets with trailing vines. One basket's flowers turn pink. (diff 2)
  basket(ctx, 92, 168, "#e8546d");
  basket(ctx, 280, 138, alt ? "#ef7fb0" : "#f2a541");
  basket(ctx, 468, 168, "#b678d9");
  // Back wall of tall leaves.
  for (let i = 0; i < 9; i++) {
    const x = 26 + i * 64;
    leaf(ctx, x, 356, 120 + (i % 3) * 26, (i % 2 ? -0.35 : 0.3), i % 2 ? "#3e7d52" : "#2e6b45");
    leaf(ctx, x + 22, 360, 92 + (i % 4) * 18, (i % 2 ? 0.4 : -0.3), "#4c9464");
  }
  // Stone path down the middle.
  poly(ctx, [[238, 500], [262, 368], [298, 368], [330, 500]], "#d8c9a8");
  ctx.strokeStyle = "rgba(140,120,85,0.6)"; ctx.lineWidth = 2.5;
  for (const [y, w] of [[392, 30], [424, 38], [460, 48]]) {
    ctx.beginPath(); ctx.moveTo(280 - w / 2, y); ctx.lineTo(280 + w / 2, y); ctx.stroke();
  }
  ellipse(ctx, 280, 486, 34, 8, "rgba(140,120,85,0.35)");
  // Ground beds.
  ctx.fillStyle = "#5a4632"; ctx.fillRect(0, 368, PANEL_W, 132);
  ctx.fillStyle = "#6b543c"; ctx.fillRect(0, 368, PANEL_W, 12);
  poly(ctx, [[238, 500], [262, 368], [298, 368], [330, 500]], "#d8c9a8");
  // Potted plants on both benches.
  bench(ctx, 18, 392, alt);
  bench(ctx, 392, 392, false);
  // Watering can by the path: teal on the left, copper on the right. (diff 3)
  const can = alt ? "#c97b4a" : "#2e8b8b";
  rr(ctx, 336, 452, 40, 30, 6); ctx.fillStyle = can; ctx.fill();
  poly(ctx, [[336, 458], [314, 440], [320, 434], [340, 448]], can);
  circ(ctx, 316, 436, 6, can);
  ctx.beginPath(); ctx.arc(356, 450, 13, Math.PI, Math.PI * 2);
  ctx.strokeStyle = can; ctx.lineWidth = 5; ctx.stroke();
  // Butterfly over the orchids: orange wings become blue. (diff 4)
  const wing = alt ? "#5b8dd9" : "#f28c28";
  ellipse(ctx, 176, 268, 15, 10, wing);
  ellipse(ctx, 204, 268, 15, 10, wing);
  ellipse(ctx, 180, 284, 11, 8, wing);
  ellipse(ctx, 200, 284, 11, 8, wing);
  ellipse(ctx, 190, 276, 4, 13, "#3a2c20");
  circ(ctx, 190, 261, 4.5, "#3a2c20");
  line(ctx, 190, 258, 180, 246, "#3a2c20", 2);
  line(ctx, 190, 258, 200, 246, "#3a2c20", 2);
  circ(ctx, 172, 266, 3.4, "#fff3cf"); circ(ctx, 208, 266, 3.4, "#fff3cf");
  // Orchid spray, left. One bloom missing on the right. (diff 5)
  orchid(ctx, 120, 372, alt);
  orchid(ctx, 446, 372, false);
  // Sleeping cat curled on the warm stones: tail tip striped or plain. (diff 6)
  ellipse(ctx, 196, 470, 34, 17, "#e8e2d4");
  circ(ctx, 172, 462, 14, "#e8e2d4");
  poly(ctx, [[163, 454], [165, 442], [172, 451]], "#e8e2d4");
  poly(ctx, [[176, 451], [182, 442], [184, 454]], "#e8e2d4");
  ctx.strokeStyle = "#b8a888"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(168, 463, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(182, 463, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(214, 466, 17, -0.5, 1.9);
  ctx.strokeStyle = "#e8e2d4"; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.stroke();
  if (!alt) {
    ctx.beginPath(); ctx.arc(214, 466, 17, 1.35, 1.9);
    ctx.strokeStyle = "#8a7a5e"; ctx.lineWidth = 9; ctx.stroke();
  }
  // Terracotta pots with seedlings along the path.
  for (const [px, py, s] of [[222, 446, 1], [344, 414, 0.8], [212, 404, 0.75]]) {
    poly(ctx, [[px - 13 * s, py], [px + 13 * s, py], [px + 9 * s, py + 20 * s], [px - 9 * s, py + 20 * s]], "#c96f4a");
    ctx.fillStyle = "#a85638"; ctx.fillRect(px - 14 * s, py - 6 * s, 28 * s, 7 * s);
    leaf(ctx, px, py - 6 * s, 26 * s, -0.5, "#4c9464");
    leaf(ctx, px, py - 6 * s, 30 * s, 0.1, "#3e7d52");
    leaf(ctx, px, py - 6 * s, 24 * s, 0.6, "#5da876");
  }
  // Signpost at the path's end: fern arrow flips direction. (diff 7)
  ctx.fillStyle = "#6b4a2f"; ctx.fillRect(276, 318, 8, 56);
  const dir = alt ? -1 : 1;
  poly(ctx, [[280, 322], [280 + 52 * dir, 322], [280 + 64 * dir, 332], [280 + 52 * dir, 342], [280, 342]], "#8a6844");
  ctx.fillStyle = "#fff3cf";
  ctx.font = "bold 15px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("FERNS", 280 + 27 * dir, 333);
  // String of small bulbs under the arch: one bulb out on the right. (diff 8)
  stringLights(ctx, 6, 196, 554, 196, 22, 9,
    ["#ffd166", "#ffd166", "#ffd166"], alt ? 6 : -1, "#9aa39b");
}
function leaf(ctx, x, y, len, tilt, color) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(tilt);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.22, -len * 0.55, 0, -len);
  ctx.quadraticCurveTo(-len * 0.22, -len * 0.55, 0, 0);
  ctx.fillStyle = color; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -len + 6);
  ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
function basket(ctx, x, y, flower) {
  line(ctx, x - 26, y - 58, x, y - 6, "rgba(70,110,95,0.8)", 2.4);
  line(ctx, x + 26, y - 58, x, y - 6, "rgba(70,110,95,0.8)", 2.4);
  line(ctx, x, y - 64, x, y - 6, "rgba(70,110,95,0.8)", 2.4);
  ctx.beginPath(); ctx.arc(x, y - 4, 30, 0, Math.PI);
  ctx.fillStyle = "#8a5a38"; ctx.fill();
  ctx.strokeStyle = "#6b4226"; ctx.lineWidth = 2.4; ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = (i / 6 - 0.5) * 1.9;
    leaf(ctx, x + Math.sin(a) * 24, y - 8, 34, a, i % 2 ? "#3e7d52" : "#4c9464");
  }
  for (let i = 0; i < 6; i++) {
    const fx = x - 24 + i * 10, fy = y - 16 - (i % 2) * 9;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circ(ctx, fx + Math.cos(a) * 4.4, fy + Math.sin(a) * 4.4, 3.6, flower);
    }
    circ(ctx, fx, fy, 2.6, "#ffe27a");
  }
  // Trailing vine.
  ctx.strokeStyle = "#3e7d52"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 26, y + 8);
  ctx.bezierCurveTo(x - 34, y + 34, x - 18, y + 48, x - 26, y + 72); ctx.stroke();
  leaf(ctx, x - 28, y + 40, 17, -0.9, "#4c9464");
  leaf(ctx, x - 24, y + 66, 15, 0.7, "#3e7d52");
}
function bench(ctx, x, y, alt) {
  ctx.fillStyle = "#7a5a3a"; ctx.fillRect(x, y + 34, 150, 10);
  ctx.fillStyle = "#5f452c";
  ctx.fillRect(x + 8, y + 44, 10, 34); ctx.fillRect(x + 132, y + 44, 10, 34);
  const pots = ["#c96f4a", "#2e8b8b", "#b678d9"];
  for (let i = 0; i < 3; i++) {
    const px = x + 28 + i * 48;
    // Middle pot on the left bench changes pattern. (scene 3, bench diff)
    const potColor = alt && i === 1 ? "#e8b34b" : pots[i];
    poly(ctx, [[px - 15, y + 8], [px + 15, y + 8], [px + 11, y + 34], [px - 11, y + 34]], potColor);
    ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(px - 16, y + 2, 32, 8);
    leaf(ctx, px, y + 4, 44, -0.55, "#3e7d52");
    leaf(ctx, px, y + 4, 54, 0.05, "#4c9464");
    leaf(ctx, px, y + 4, 42, 0.6, "#2e6b45");
    circ(ctx, px - 12, y - 22, 5, "#ef7fb0");
    circ(ctx, px + 14, y - 28, 5, "#ffd166");
  }
}
function orchid(ctx, x, y, alt) {
  ctx.strokeStyle = "#3e7d52"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - 6, y - 52, x + 16, y - 84, x + 34, y - 104); ctx.stroke();
  leaf(ctx, x, y, 62, -0.8, "#2e6b45");
  leaf(ctx, x, y, 70, 0.75, "#3e7d52");
  const blooms = [[x + 36, y - 106], [x + 20, y - 92], [x + 4, y - 76], [x - 6, y - 56]];
  blooms.forEach(([bx, by], i) => {
    if (alt && i === 1) return;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
      ellipse(ctx, bx + Math.cos(a) * 8, by + Math.sin(a) * 8, 7.5, 5.5, "#e88bb8");
    }
    circ(ctx, bx, by, 4, "#fff3cf");
    circ(ctx, bx, by, 2, "#c94f7e");
  });
  poly(ctx, [[x - 17, y], [x + 17, y], [x + 12, y + 26], [x - 12, y + 26]], "#7a6a8a");
  ctx.fillStyle = "#5f5270"; ctx.fillRect(x - 18, y - 7, 36, 8);
}

// The three hunts, easiest first. Each diff is a circle in panel space; a
// click inside it on either picture counts as finding that difference.
export const SCENES = [
  {
    id: "lantern-row",
    title: "Lantern Row",
    subtitle: "A night market under the ferris wheel",
    timeLimit: 150,
    paint: paintLanternRow,
    diffs: [
      { x: 74, y: 62, r: 40, label: "The moon lost a bite" },
      { x: 452, y: 58, r: 36, label: "The top ferris cabin turned teal" },
      { x: 370, y: 268, r: 32, label: "A window went dark" },
      { x: 280, y: 275, r: 44, label: "TEA became SEA" },
      { x: 147, y: 193, r: 34, label: "One lantern turned violet" },
      { x: 308, y: 314, r: 36, label: "A balloon drifted away" },
      { x: 84, y: 424, r: 38, label: "The market cat changed coats" },
      { x: 185, y: 306, r: 36, label: "An awning stripe turned teal" },
    ],
  },
  {
    id: "harbor-dawn",
    title: "Harbor Dawn",
    subtitle: "Fishing boats under the lighthouse",
    timeLimit: 165,
    paint: paintHarborDawn,
    diffs: [
      { x: 438, y: 262, r: 50, label: "A cloud crossed the sun" },
      { x: 262, y: 158, r: 32, label: "An extra gull joined the sky" },
      { x: 96, y: 159, r: 32, label: "The lighthouse lamp went out" },
      { x: 270, y: 344, r: 34, label: "The sail patch changed color" },
      { x: 464, y: 350, r: 32, label: "The little flag turned blue" },
      { x: 140, y: 430, r: 34, label: "The buoy swapped its stripes" },
      { x: 69, y: 414, r: 30, label: "The pier gull lost its fish" },
      { x: 288, y: 256, r: 38, label: "The chimney smoke vanished" },
    ],
  },
  {
    id: "glasshouse",
    title: "The Glasshouse",
    subtitle: "Ferns, orchids and a sleeping cat",
    timeLimit: 180,
    paint: paintGlasshouse,
    diffs: [
      { x: 408, y: 66, r: 40, label: "A roof pane cracked" },
      { x: 280, y: 118, r: 38, label: "The middle basket blushed pink" },
      { x: 356, y: 466, r: 38, label: "The watering can turned copper" },
      { x: 190, y: 274, r: 38, label: "The butterfly changed wings" },
      { x: 140, y: 280, r: 32, label: "An orchid bloom is missing" },
      { x: 220, y: 478, r: 32, label: "The cat's tail lost its stripe" },
      { x: 280, y: 332, r: 50, label: "The fern sign points the other way" },
      { x: 402, y: 231, r: 32, label: "One bulb burned out" },
      { x: 94, y: 413, r: 36, label: "A bench pot turned gold" },
    ],
  },
];

export function paintScene(ctx, scene, ox, oy, w, h, alt) {
  ctx.save();
  ctx.beginPath(); ctx.rect(ox, oy, w, h); ctx.clip();
  ctx.translate(ox, oy);
  ctx.scale(w / PANEL_W, h / PANEL_H);
  scene.paint(ctx, alt);
  ctx.restore();
}

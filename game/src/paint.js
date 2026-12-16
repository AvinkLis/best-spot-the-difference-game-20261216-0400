// Procedural paintings for Twin Dusk. Every scene is drawn twice from the
// same code: the left picture plain, the right picture with the scene's
// difference ids switched on in `alt`, so the pair can never drift apart
// anywhere except exactly where a difference lives.

import { PANEL_W, PANEL_H } from "./scenes.js";

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function star(ctx, x, y, r, fill, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function cloud(ctx, x, y, scale, fill) {
  ellipse(ctx, x, y, 34 * scale, 15 * scale, fill);
  ellipse(ctx, x - 24 * scale, y + 5 * scale, 24 * scale, 11 * scale, fill);
  ellipse(ctx, x + 26 * scale, y + 5 * scale, 26 * scale, 12 * scale, fill);
  ellipse(ctx, x + 2 * scale, y - 10 * scale, 22 * scale, 13 * scale, fill);
}

function gull(ctx, x, y, scale, colour) {
  ctx.beginPath();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.4 * scale;
  ctx.lineCap = "round";
  ctx.arc(x - 9 * scale, y, 9 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * scale, y, 9 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

function pine(ctx, x, y, h, dark, light, snow) {
  ctx.fillStyle = "#4a3226";
  ctx.fillRect(x - 3, y - h * 0.14, 6, h * 0.14);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1);
    const base = y - h * 0.08 - i * h * 0.26;
    poly(ctx, [[x - w / 2, base], [x + w / 2, base], [x, base - h * 0.42]], i % 2 ? light : dark);
    if (snow) {
      poly(ctx, [[x - w * 0.2, base - h * 0.3], [x + w * 0.2, base - h * 0.3], [x, base - h * 0.42]], "#eef6ff");
    }
  }
}

function speckles(ctx, seed, count, area, colours, maxR = 2.2) {
  const rand = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = area.x + rand() * area.w;
    const y = area.y + rand() * area.h;
    circle(ctx, x, y, 0.7 + rand() * maxR, colours[Math.floor(rand() * colours.length)]);
  }
}

// ---------------------------------------------------------------- harbor

function paintHarbor(ctx, alt) {
  sky(ctx, [[0, "#2e4a7a"], [0.42, "#7d7fb8"], [0.62, "#e8907c"], [0.72, "#f7c489"]]);
  circle(ctx, 392, 238, 30, "#ffe3a3");
  circle(ctx, 392, 238, 44, "rgba(255,205,130,0.28)");
  speckles(ctx, 11, 70, { x: 0, y: 0, w: PANEL_W, h: 150 }, ["rgba(255,255,255,0.75)", "rgba(255,255,255,0.4)"], 1.4);

  if (!alt.has("cloud")) cloud(ctx, 118, 68, 1.15, "rgba(255,226,214,0.92)");
  cloud(ctx, 300, 52, 0.8, "rgba(240,214,225,0.75)");
  cloud(ctx, 468, 150, 0.65, "rgba(255,220,200,0.6)");

  gull(ctx, 196, 112, 1, "#26355c");
  gull(ctx, 318, 130, 0.8, "#26355c");
  if (alt.has("gull")) gull(ctx, 256, 98, 1.1, "#1d2a4a");
  gull(ctx, 96, 150, 0.7, "#33477a");

  // distant headland and harbour houses
  poly(ctx, [[0, 262], [120, 218], [248, 252], [248, 292], [0, 292]], "#4c4f7e");
  const houseCols = ["#f2d5b8", "#e8a2a2", "#b8d0e8", "#f7e3a1", "#c9e4c5"];
  for (let i = 0; i < 5; i++) {
    const hx = 18 + i * 44;
    const hy = 246 - (i % 2) * 10;
    ctx.fillStyle = houseCols[i];
    ctx.fillRect(hx, hy, 34, 34);
    poly(ctx, [[hx - 3, hy], [hx + 37, hy], [hx + 17, hy - 16]], "#7a3b4f");
    ctx.fillStyle = "#ffd977";
    ctx.fillRect(hx + 6, hy + 10, 8, 10);
    ctx.fillRect(hx + 20, hy + 10, 8, 10);
  }

  // sea
  const sea = ctx.createLinearGradient(0, 282, 0, PANEL_H);
  sea.addColorStop(0, "#e8977a");
  sea.addColorStop(0.25, "#7d6ba8");
  sea.addColorStop(1, "#2c3e6e");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 282, PANEL_W, PANEL_H - 282);
  const rand = seeded(23);
  ctx.strokeStyle = "rgba(255,225,180,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const y = 292 + rand() * 118;
    const x = rand() * PANEL_W;
    const len = 12 + rand() * 30;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,205,130,0.35)";
  ctx.fillRect(374, 284, 36, 128);

  // big fishing boat with the emblem sail
  poly(ctx, [[116, 330], [238, 330], [216, 356], [136, 356]], "#8a4a3a");
  ctx.fillStyle = "#6e382c";
  ctx.fillRect(116, 322, 122, 9);
  ctx.fillStyle = "#4a3226";
  ctx.fillRect(173, 228, 5, 98);
  poly(ctx, [[178, 234], [178, 318], [232, 318]], "#fdf3e0");
  poly(ctx, [[173, 240], [173, 318], [128, 318]], "#f3dfC2".toLowerCase());
  if (alt.has("sail")) {
    circle(ctx, 196, 284, 13, "#e8b84b");
    circle(ctx, 202, 280, 11, "#fdf3e0");
  } else {
    star(ctx, 196, 284, 15, "#d9536a");
  }
  ellipse(ctx, 176, 366, 62, 6, "rgba(20,26,54,0.35)");

  // small boat and its flag
  poly(ctx, [[282, 316], [366, 316], [348, 336], [298, 336]], "#3f6d8e");
  ctx.fillStyle = "#33586f";
  ctx.fillRect(282, 309, 84, 8);
  ctx.fillStyle = "#4a3226";
  ctx.fillRect(320, 196, 4, 116);
  poly(ctx, [[324, 198], [324, 300], [360, 300]], "#eef2f8");
  poly(ctx, [[320, 210], [320, 300], [292, 300]], "#d9e4f2");
  poly(ctx, [[324, 192], [352, 200], [324, 210]], alt.has("flag") ? "#2ea8a0" : "#e2543e");
  ellipse(ctx, 324, 346, 44, 5, "rgba(20,26,54,0.35)");

  // lighthouse on its rock
  poly(ctx, [[414, 420], [448, 330], [506, 330], [540, 420]], "#3a3f63");
  poly(ctx, [[430, 420], [458, 352], [500, 352], [522, 420]], "#2f3455");
  for (let i = 0; i < 5; i++) {
    const y = 318 - i * 34;
    const w = 40 - i * 3;
    ctx.fillStyle = i % 2 ? "#f4ead8" : "#d9536a";
    ctx.fillRect(472 - w / 2, y - 34, w, 34);
  }
  ctx.fillStyle = "#26355c";
  ctx.fillRect(450, 116, 44, 8);
  ctx.fillRect(456, 74, 32, 42);
  circle(ctx, 472, 92, 13, alt.has("lamp") ? "#3fd6c8" : "#ffd977");
  circle(ctx, 472, 92, 24, alt.has("lamp") ? "rgba(63,214,200,0.25)" : "rgba(255,217,119,0.3)");
  poly(ctx, [[452, 74], [492, 74], [472, 52]], "#26355c");
  ctx.fillStyle = "#26355c";
  ctx.fillRect(464, 286, 16, 32);
  circle(ctx, 472, 238, 6, "#ffe9b0");

  // foreground quay
  ctx.fillStyle = "#232a4a";
  ctx.fillRect(0, 398, 300, 22);
  for (let i = 0; i < 6; i++) ctx.fillRect(14 + i * 48, 384, 7, 18);
  circle(ctx, 52, 378, 7, "#ffd977");
  circle(ctx, 148, 378, 7, "#ffd977");
  circle(ctx, 244, 378, 7, "#ffd977");
}

// ------------------------------------------------------------- glasshouse

function leaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ellipse(ctx, len / 2, 0, len / 2, len / 6, colour);
  ctx.restore();
}

function orchid(ctx, x, y, petal, centre) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ellipse(ctx, x + Math.cos(a) * 15, y + Math.sin(a) * 15, 15, 10, petal, a);
  }
  circle(ctx, x, y, 8, centre);
  circle(ctx, x - 3, y - 3, 3, "rgba(255,255,255,0.7)");
}

function paintGlasshouse(ctx, alt) {
  sky(ctx, [[0, "#bfe6d8"], [0.55, "#e8f3d8"], [1, "#cfe3b8"]]);
  // arched glass roof
  ctx.strokeStyle = "rgba(70,120,110,0.55)";
  ctx.lineWidth = 5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(280, 430, 150 + i * 78, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(280 + Math.cos(a) * 150, 430 + Math.sin(a) * 150);
    ctx.lineTo(280 + Math.cos(a) * 462, 430 + Math.sin(a) * 462);
    ctx.stroke();
  }
  // stained pane
  ctx.save();
  ctx.beginPath();
  ctx.arc(368, 186, 30, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = alt.has("pane") ? "#f2a65a" : "#7fc8bc";
  ctx.fillRect(338, 156, 60, 60);
  star(ctx, 368, 186, 17, alt.has("pane") ? "#a63d63" : "#fdf3e0");
  ctx.restore();
  ctx.beginPath();
  ctx.arc(368, 186, 30, 0, Math.PI * 2);
  ctx.strokeStyle = "#466e64";
  ctx.lineWidth = 5;
  ctx.stroke();

  // hanging lanterns
  const lanternXs = alt.has("lanterns") ? [228, 292, 356] : [228, 356];
  for (const lx of lanternXs) {
    ctx.strokeStyle = "#466e64";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, 52);
    ctx.stroke();
    ellipse(ctx, lx, 76, 17, 23, "#ffb35c");
    ellipse(ctx, lx, 76, 10, 17, "#ffd977");
    ctx.fillStyle = "#a63d63";
    ctx.fillRect(lx - 8, 50, 16, 6);
    ctx.fillRect(lx - 8, 96, 16, 6);
  }
  if (!alt.has("lanterns")) {
    ctx.strokeStyle = "rgba(70,110,100,0.4)";
    ctx.beginPath();
    ctx.moveTo(292, 0);
    ctx.lineTo(292, 40);
    ctx.stroke();
    leaf(ctx, 292, 44, 34, 0.7, "#5da271");
    leaf(ctx, 292, 44, 34, 2.2, "#4c8a5e");
  }

  if (!alt.has("butterfly")) {
    ellipse(ctx, 412, 112, 15, 10, "#8e6fc8", -0.6);
    ellipse(ctx, 436, 112, 15, 10, "#8e6fc8", 0.6);
    ellipse(ctx, 414, 128, 11, 8, "#b79ae0", 0.5);
    ellipse(ctx, 434, 128, 11, 8, "#b79ae0", -0.5);
    ellipse(ctx, 424, 120, 4, 13, "#3a2f4a");
    circle(ctx, 424, 106, 5, "#3a2f4a");
  } else {
    leaf(ctx, 404, 132, 40, -0.4, "#5da271");
    leaf(ctx, 404, 132, 36, 0.5, "#4c8a5e");
  }

  // floor and path
  ctx.fillStyle = "#8a6a4a";
  ctx.fillRect(0, 356, PANEL_W, 64);
  poly(ctx, [[238, 420], [322, 420], [300, 356], [262, 356]], "#d9c49a");
  speckles(ctx, 31, 60, { x: 0, y: 360, w: PANEL_W, h: 56 }, ["rgba(60,40,20,0.25)", "rgba(255,240,200,0.3)"], 2.6);

  // big orchid plant, left
  for (let i = 0; i < 6; i++) leaf(ctx, 112, 348, 78, -2.6 + i * 0.42, i % 2 ? "#3f7d52" : "#55a06a");
  ctx.strokeStyle = "#3f7d52";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(112, 348);
  ctx.quadraticCurveTo(96, 306, 112, 292);
  ctx.stroke();
  orchid(ctx, 112, 292, alt.has("orchid") ? "#f28bb4" : "#9b6dd6", "#ffd977");
  orchid(ctx, 66, 318, "#f6c6d9", "#e2543e");
  orchid(ctx, 158, 322, "#fdf3e0", "#f2a65a");
  poly(ctx, [[84, 348], [140, 348], [130, 392], [94, 392]], "#b85c48");
  ctx.fillStyle = "#9c4a38";
  ctx.fillRect(80, 340, 64, 12);

  // fern and flowers, right
  for (let i = 0; i < 7; i++) leaf(ctx, 496, 352, 86, -2.8 + i * 0.4, i % 2 ? "#2f6d4a" : "#47915f");
  poly(ctx, [[468, 352], [524, 352], [514, 394], [478, 394]], "#5b7fa6");
  ctx.fillStyle = "#47688c";
  ctx.fillRect(464, 344, 64, 12);
  const rand = seeded(41);
  for (let i = 0; i < 26; i++) {
    const fx = 180 + rand() * 200;
    const fy = 318 + rand() * 34;
    circle(ctx, fx, fy, 4 + rand() * 4, ["#f28bb4", "#ffd977", "#fdf3e0", "#e2543e"][i % 4]);
  }
  for (let i = 0; i < 18; i++) leaf(ctx, 176 + rand() * 210, 352, 30, -1.2 + rand() * 1.2, "#55a06a");

  // watering can
  const canColour = alt.has("can") ? "#d9536a" : "#3f8e8a";
  roundRect(ctx, 444, 326, 48, 34, 8, canColour);
  poly(ctx, [[444, 332], [420, 314], [428, 306], [448, 322]], canColour);
  circle(ctx, 424, 310, 8, canColour);
  ctx.beginPath();
  ctx.arc(492, 340, 14, -1.2, 1.2);
  ctx.strokeStyle = canColour;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(452, 332, 10, 22);

  // cat asleep on the path (or just its cushion)
  ellipse(ctx, 214, 374, 46, 14, "#a63d63");
  ellipse(ctx, 214, 368, 42, 12, "#c2557e");
  if (!alt.has("cat")) {
    ellipse(ctx, 214, 356, 36, 17, "#e8975a");
    circle(ctx, 184, 348, 15, "#e8975a");
    poly(ctx, [[174, 340], [178, 326], [188, 338]], "#e8975a");
    poly(ctx, [[188, 336], [198, 326], [200, 340]], "#e8975a");
    ctx.strokeStyle = "#c96f38";
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(214 + i * 12, 352, 9, 0.4, 2.4);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(248, 360, 16, 0.2, 2.6);
    ctx.strokeStyle = "#e8975a";
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = "#7a4a2a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(180, 350, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  // toadstools
  for (const [mx, my, s] of [[66, 372, 1], [96, 388, 0.65]]) {
    ctx.fillStyle = "#f4ead8";
    ctx.fillRect(mx - 5 * s, my, 10 * s, 20 * s);
    ctx.beginPath();
    ctx.arc(mx, my + 2 * s, 20 * s, Math.PI, Math.PI * 2);
    ctx.fillStyle = "#d9536a";
    ctx.fill();
    if (!alt.has("toadstool")) {
      circle(ctx, mx - 8 * s, my - 8 * s, 3.4 * s, "#fdf3e0");
      circle(ctx, mx + 6 * s, my - 12 * s, 2.8 * s, "#fdf3e0");
      circle(ctx, mx + 1 * s, my - 4 * s, 2.4 * s, "#fdf3e0");
    }
  }
  speckles(ctx, 53, 40, { x: 0, y: 40, w: PANEL_W, h: 260 }, ["rgba(255,255,230,0.5)"], 1.6);
}

// ------------------------------------------------------------ observatory

function paintObservatory(ctx, alt) {
  sky(ctx, [[0, "#0d1638"], [0.55, "#26356e"], [0.8, "#4a4a86"], [1, "#6a5a8e"]]);
  speckles(ctx, 61, 150, { x: 0, y: 0, w: PANEL_W, h: 260 }, ["#ffffff", "rgba(255,255,255,0.55)", "#ffe9b0"], 1.5);

  // constellation, one star more in the twin
  const stars = [[176, 46], [198, 70], [222, 52], [240, 82]];
  ctx.strokeStyle = "rgba(180,200,255,0.45)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(stars[0][0], stars[0][1]);
  for (const [sx, sy] of stars.slice(1)) ctx.lineTo(sx, sy);
  if (alt.has("constellation")) ctx.lineTo(212, 64);
  ctx.stroke();
  for (const [sx, sy] of stars) star(ctx, sx, sy, 6, "#fdf6d8");
  if (alt.has("constellation")) star(ctx, 212, 64, 8, "#ffd977");

  // comet
  if (!alt.has("comet")) {
    const g = ctx.createLinearGradient(92, 58, 168, 104);
    g.addColorStop(0, "rgba(160,230,255,0)");
    g.addColorStop(1, "rgba(160,230,255,0.85)");
    ctx.strokeStyle = g;
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(96, 60);
    ctx.lineTo(156, 98);
    ctx.stroke();
    circle(ctx, 162, 102, 9, "#e8fbff");
    circle(ctx, 162, 102, 16, "rgba(160,230,255,0.3)");
  } else {
    star(ctx, 128, 84, 7, "#fdf6d8");
  }

  // moon: full in one, crescent in the twin
  circle(ctx, 478, 72, 30, "#f7ead0");
  circle(ctx, 478, 72, 44, "rgba(247,234,208,0.18)");
  if (alt.has("moon")) {
    circle(ctx, 494, 62, 26, "#16224e");
  } else {
    circle(ctx, 466, 62, 6, "#e3d2ae");
    circle(ctx, 488, 84, 5, "#e3d2ae");
    circle(ctx, 484, 58, 4, "#e3d2ae");
  }

  // mountains and snowfield
  poly(ctx, [[0, 300], [110, 190], [210, 300]], "#2c3560");
  poly(ctx, [[84, 222], [110, 190], [136, 222], [120, 214], [110, 224], [98, 214]], "#dfe9f7");
  poly(ctx, [[360, 300], [470, 176], [560, 262], [560, 300]], "#252e56");
  poly(ctx, [[442, 208], [470, 176], [498, 208], [482, 200], [470, 212], [456, 200]], "#dfe9f7");
  ctx.fillStyle = "#c9d6ee";
  ctx.fillRect(0, 298, PANEL_W, 122);
  poly(ctx, [[0, 298], [560, 298], [560, 330], [0, 352]], "#dbe6f7");
  speckles(ctx, 67, 70, { x: 0, y: 306, w: PANEL_W, h: 104 }, ["rgba(255,255,255,0.8)", "rgba(140,165,215,0.5)"], 2);

  // observatory tower and dome
  ctx.fillStyle = "#8e93b8";
  ctx.fillRect(248, 196, 104, 122);
  ctx.fillStyle = "#767ca6";
  for (let i = 0; i < 4; i++) ctx.fillRect(248, 226 + i * 24, 104, 3);
  ctx.beginPath();
  ctx.arc(300, 198, 62, Math.PI, Math.PI * 2);
  ctx.fillStyle = "#d9deef";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(300, 198, 62, Math.PI, Math.PI * 2);
  ctx.strokeStyle = "#9aa1c4";
  ctx.lineWidth = 4;
  ctx.stroke();
  if (!alt.has("dome")) {
    poly(ctx, [[288, 198], [312, 198], [306, 138], [294, 138]], "#141c40");
  } else {
    ctx.strokeStyle = "#9aa1c4";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(300, 136);
    ctx.lineTo(300, 198);
    ctx.stroke();
  }
  // telescope through the slit (or parked, brass in the twin)
  ctx.save();
  ctx.translate(300, 236);
  ctx.rotate(alt.has("telescope") ? 0.5 : -0.62);
  roundRect(ctx, -12, -52, 24, 74, 8, alt.has("telescope") ? "#c9973f" : "#5b7fa6");
  roundRect(ctx, -16, -60, 32, 16, 6, alt.has("telescope") ? "#a67a2e" : "#47688c");
  circle(ctx, 0, -52, 8, "#bfe6ff");
  ctx.restore();
  ctx.strokeStyle = "#3a4066";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(300, 252);
  ctx.lineTo(278, 316);
  ctx.moveTo(300, 252);
  ctx.lineTo(322, 316);
  ctx.stroke();
  ctx.fillStyle = "#ffd977";
  ctx.fillRect(262, 268, 14, 18);
  ctx.fillRect(326, 268, 14, 18);
  roundRect(ctx, 288, 282, 24, 36, 10, "#4a3226");

  // cabin with a lit (or dark) window
  ctx.fillStyle = "#6e4a34";
  ctx.fillRect(92, 292, 84, 52);
  poly(ctx, [[84, 294], [184, 294], [134, 262]], "#4a3226");
  poly(ctx, [[96, 284], [172, 284], [134, 262]], "#eef4fc");
  ctx.fillStyle = alt.has("window") ? "#2c3560" : "#ffd977";
  ctx.fillRect(118, 292, 28, 28);
  ctx.strokeStyle = "#4a3226";
  ctx.lineWidth = 3;
  ctx.strokeRect(118, 292, 28, 28);
  ctx.beginPath();
  ctx.moveTo(132, 292);
  ctx.lineTo(132, 320);
  ctx.stroke();
  ctx.fillStyle = "#54382a";
  ctx.fillRect(152, 306, 18, 38);
  ctx.fillStyle = "rgba(230,238,250,0.75)";
  circle(ctx, 162, 252, 7, "rgba(230,238,250,0.75)");
  circle(ctx, 170, 238, 10, "rgba(230,238,250,0.55)");
  circle(ctx, 182, 222, 13, "rgba(230,238,250,0.4)");
  ctx.fillStyle = "#54382a";
  ctx.fillRect(156, 262, 12, 22);

  // pines, one snowy in the twin
  pine(ctx, 66, 330, 118, "#1d3a34", "#28504a", alt.has("snowpine"));
  pine(ctx, 36, 356, 92, "#17302c", "#21443e", false);
  pine(ctx, 516, 344, 104, "#1d3a34", "#28504a", false);
  pine(ctx, 404, 330, 76, "#21443e", "#2c5a52", false);
  pine(ctx, 214, 348, 64, "#1d3a34", "#28504a", false);

  // summit flag
  ctx.strokeStyle = "#d9deef";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(420, 256);
  ctx.lineTo(420, 196);
  ctx.stroke();
  poly(ctx, [[420, 198], [452, 208], [420, 220]], alt.has("flag") ? "#2ea8a0" : "#e2543e");

  // path lantern
  ctx.strokeStyle = "#3a4066";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(470, 372);
  ctx.lineTo(470, 322);
  ctx.stroke();
  if (!alt.has("lantern")) {
    circle(ctx, 470, 330, 22, "rgba(255,217,119,0.3)");
    roundRect(ctx, 458, 316, 24, 28, 6, "#ffd977");
  } else {
    roundRect(ctx, 458, 316, 24, 28, 6, "#4a5578");
  }
  poly(ctx, [[454, 318], [486, 318], [470, 304]], "#3a4066");
  poly(ctx, [[300, 420], [392, 420], [356, 348], [318, 348]], "rgba(160,180,220,0.45)");
}

// ------------------------------------------------------------------- reef

function fish(ctx, x, y, s, body, stripe, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  poly(ctx, [[-26, 0], [-44, -16], [-44, 16]], body);
  ellipse(ctx, 0, 0, 30, 17, body);
  if (stripe) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 17, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = stripe;
    ctx.fillRect(-14, -18, 9, 36);
    ctx.fillRect(4, -18, 9, 36);
    ctx.restore();
  }
  circle(ctx, 17, -4, 4, "#12263a");
  circle(ctx, 18.5, -5.5, 1.4, "#ffffff");
  poly(ctx, [[-2, -14], [10, -26], [14, -12]], body);
  ctx.restore();
}

function paintReef(ctx, alt) {
  sky(ctx, [[0, "#7fd4e8"], [0.4, "#3fa8c9"], [0.78, "#1f6f9e"], [1, "#17557f"]]);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  for (const [lx, w] of [[70, 60], [210, 84], [390, 66], [500, 44]]) {
    poly(ctx, [[lx, 0], [lx + w, 0], [lx + w + 70, 420], [lx + 46, 420]], "rgba(255,255,255,0.13)");
  }
  speckles(ctx, 71, 90, { x: 0, y: 0, w: PANEL_W, h: 380 }, ["rgba(255,255,255,0.5)"], 1.8);

  // sand
  poly(ctx, [[0, 372], [140, 352], [320, 366], [470, 350], [560, 366], [560, 420], [0, 420]], "#ecd9a8");
  speckles(ctx, 73, 70, { x: 0, y: 362, w: PANEL_W, h: 54 }, ["rgba(180,140,80,0.5)", "rgba(255,250,230,0.7)"], 2.4);

  // kelp
  for (const kx of [28, 532, 96, 470]) {
    ctx.strokeStyle = "#2e8a5e";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(kx, 392);
    ctx.bezierCurveTo(kx - 18, 320, kx + 20, 260, kx - 6, 196);
    ctx.stroke();
    ctx.strokeStyle = "#3fae74";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(kx + 12, 392);
    ctx.bezierCurveTo(kx + 26, 330, kx - 8, 286, kx + 10, 232);
    ctx.stroke();
  }

  // jellyfish
  const jelly = alt.has("jellyfish") ? "#b79ae0" : "#f28bb4";
  ctx.beginPath();
  ctx.arc(318, 84, 30, Math.PI, Math.PI * 2);
  ctx.fillStyle = jelly;
  ctx.fill();
  ellipse(ctx, 318, 84, 30, 9, jelly);
  circle(ctx, 306, 68, 5, "rgba(255,255,255,0.65)");
  ctx.strokeStyle = jelly;
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    const tx = 296 + i * 11;
    ctx.beginPath();
    ctx.moveTo(tx, 90);
    ctx.bezierCurveTo(tx - 8, 112, tx + 8, 126, tx - 3, 148);
    ctx.stroke();
  }

  // turtle, shell pattern changes
  ellipse(ctx, 150, 150, 52, 36, "#4c9a6a");
  ellipse(ctx, 150, 150, 42, 28, alt.has("turtle") ? "#7a5a34" : "#5da271");
  for (const [px, py] of [[128, 138], [152, 132], [172, 146], [138, 162], [164, 164]]) {
    poly(ctx, [[px - 11, py], [px - 5, py - 10], [px + 7, py - 10], [px + 12, py], [px + 5, py + 10], [px - 6, py + 10]],
      alt.has("turtle") ? "#a67a2e" : "#3f7d52");
  }
  circle(ctx, 208, 140, 15, "#6db584");
  circle(ctx, 214, 136, 3.4, "#12263a");
  ellipse(ctx, 112, 182, 20, 10, "#6db584", 0.7);
  ellipse(ctx, 188, 180, 20, 10, "#6db584", -0.7);
  ellipse(ctx, 104, 122, 17, 9, "#6db584", -0.6);

  // clownfish and friends
  fish(ctx, 392, 128, 1.05, "#f28c3c", alt.has("clownfish") ? null : "#ffffff");
  fish(ctx, 96, 86, 0.62, "#ffd94d", null);
  fish(ctx, 252, 196, 0.55, "#7fc8f2", null, -1);
  fish(ctx, 486, 84, 0.5, "#f28bb4", null, -1);
  fish(ctx, 330, 238, 0.45, "#b79ae0", null);

  // spotted ray gliding right
  ctx.save();
  ctx.translate(452, 180);
  poly(ctx, [[-58, 0], [0, -26], [58, 0], [0, 24]], "#5b7fa6");
  poly(ctx, [[-58, 0], [0, -26], [58, 0], [0, 8]], "#6f93ba");
  if (!alt.has("ray")) {
    for (const [px, py] of [[-30, -4], [-8, -12], [18, -6], [34, 2], [2, 8]]) circle(ctx, px, py, 4.4, "#e8f2fc");
  }
  ctx.strokeStyle = "#47688c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-56, 2);
  ctx.quadraticCurveTo(-92, 16, -112, 6);
  ctx.stroke();
  circle(ctx, 40, -8, 3.6, "#12263a");
  ctx.restore();

  // seahorse
  if (!alt.has("seahorse")) {
    ctx.strokeStyle = "#f2c14e";
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(486, 206);
    ctx.bezierCurveTo(506, 228, 470, 244, 484, 264);
    ctx.bezierCurveTo(494, 278, 478, 288, 466, 280);
    ctx.stroke();
    circle(ctx, 484, 202, 12, "#f2c14e");
    poly(ctx, [[492, 196], [512, 202], [492, 210]], "#f2c14e");
    poly(ctx, [[478, 190], [486, 174], [492, 192]], "#e8a83c");
    circle(ctx, 488, 200, 3, "#12263a");
    poly(ctx, [[474, 228], [452, 216], [458, 240]], "rgba(242,193,78,0.75)");
  }

  // bubble trail
  const bubbleCount = alt.has("bubbles") ? 3 : 7;
  for (let i = 0; i < bubbleCount; i++) {
    const bx = 214 + Math.sin(i * 1.7) * 12;
    const by = 268 - i * 17;
    ctx.beginPath();
    ctx.arc(bx, by, 4 + i * 0.9, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 2;
    ctx.stroke();
    circle(ctx, bx - 2, by - 2, 1.6, "rgba(255,255,255,0.9)");
  }

  // coral, anemone, starfish
  const coral = alt.has("coral") ? "#f28c3c" : "#f26d8d";
  ctx.strokeStyle = coral;
  ctx.lineCap = "round";
  for (const [dx, dy, w] of [[0, -64, 13], [-26, -44, 10], [26, -48, 10], [-40, -24, 8], [40, -28, 8]]) {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(76, 372);
    ctx.quadraticCurveTo(76 + dx * 0.4, 372 + dy * 0.6, 76 + dx, 372 + dy);
    ctx.stroke();
    circle(ctx, 76 + dx, 372 + dy, w * 0.62, coral);
  }
  const anemone = alt.has("anemone") ? "#3fd6c8" : "#b79ae0";
  ellipse(ctx, 150, 330, 34, 16, anemone);
  ctx.strokeStyle = anemone;
  ctx.lineWidth = 6;
  for (let i = 0; i < 9; i++) {
    const ax = 124 + i * 7;
    ctx.beginPath();
    ctx.moveTo(ax, 326);
    ctx.quadraticCurveTo(ax - 6, 306, ax + (i % 2 ? 8 : -8), 292);
    ctx.stroke();
    circle(ctx, ax + (i % 2 ? 8 : -8), 292, 4.4, anemone);
  }
  star(ctx, 452, 366, 27, alt.has("starfish") ? "#3fa8c9" : "#f28c3c", -Math.PI / 2 + 0.3);
  speckles(ctx, 79, 14, { x: 430, y: 344, w: 44, h: 44 }, ["rgba(255,255,255,0.75)"], 1.8);

  // clam with (or without) its pearl
  ctx.beginPath();
  ctx.arc(268, 366, 40, Math.PI, Math.PI * 2);
  ctx.fillStyle = "#c9a0dc";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(268, 366, 40, 0, Math.PI);
  ctx.fillStyle = "#a67fc0";
  ctx.fill();
  ctx.strokeStyle = "#8e6ab0";
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(268, 366);
    ctx.lineTo(268 + i * 17, 366 - 34 + Math.abs(i) * 7);
    ctx.stroke();
  }
  if (!alt.has("clam")) {
    circle(ctx, 268, 352, 13, "#fdf6ee");
    circle(ctx, 263, 347, 4.4, "#ffffff");
    circle(ctx, 268, 352, 20, "rgba(255,240,220,0.35)");
  }

  // treasure chest and its gem
  roundRect(ctx, 330, 330, 76, 44, 6, "#7a4a2a");
  ctx.beginPath();
  ctx.arc(368, 332, 38, Math.PI, Math.PI * 2);
  ctx.fillStyle = "#8a5a34";
  ctx.fill();
  ctx.fillStyle = "#c9973f";
  ctx.fillRect(330, 344, 76, 7);
  ctx.fillRect(360, 306, 16, 68);
  circle(ctx, 368, 352, 8, "#c9973f");
  if (!alt.has("gem")) {
    poly(ctx, [[368, 312], [382, 326], [368, 342], [354, 326]], "#3fd6c8");
    poly(ctx, [[368, 312], [382, 326], [354, 326]], "#8ff0e4");
  }
  circle(ctx, 338, 382, 7, "#ffd94d");
  circle(ctx, 356, 388, 7, "#f2c14e");
  circle(ctx, 398, 384, 7, "#ffd94d");
}

const PAINTERS = {
  harbor: paintHarbor,
  glasshouse: paintGlasshouse,
  observatory: paintObservatory,
  reef: paintReef,
};

export function paintScene(sceneId, altIds) {
  const canvas = document.createElement("canvas");
  canvas.width = PANEL_W;
  canvas.height = PANEL_H;
  const ctx = canvas.getContext("2d");
  PAINTERS[sceneId](ctx, new Set(altIds));
  // a soft vignette so both pictures feel like printed plates
  const v = ctx.createRadialGradient(280, 200, 240, 280, 210, 430);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(10,10,40,0.20)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  return canvas;
}

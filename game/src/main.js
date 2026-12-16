// Twin Dusk game logic: state, input, timer, hints, lens and rendering.

import { SCENES, PANEL_W, PANEL_H } from "./scenes.js";
import { paintScene } from "./paint.js";
import {
  soundFound, soundWrong, soundHint, soundWin, soundLose, toggleMuted,
} from "./sound.js";

const $ = (id) => document.getElementById(id);
const canvases = [$("panel-left"), $("panel-right")];
const contexts = canvases.map((c) => c.getContext("2d"));

const state = {
  sceneIndex: 0,
  found: new Set(),
  completed: new Set(),
  score: 0,
  combo: 0,
  lastFindAt: 0,
  hintsLeft: 3,
  hintUntil: 0,
  hintTarget: null,
  timeLeft: 0,
  playing: false,
  paused: false,
  lens: false,
  pointer: null, // {panel, x, y}
  reticle: { x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  flashes: [], // {x, y, at, good}
  pictures: [null, null],
  startedAt: 0,
};

function scene() {
  return SCENES[state.sceneIndex];
}

function remaining() {
  return scene().differences.filter((d) => !state.found.has(d.id));
}

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function loadScene(index, keepScore = true) {
  state.sceneIndex = index;
  const sc = scene();
  state.found = new Set();
  state.combo = 0;
  state.hintsLeft = sc.hints;
  state.hintTarget = null;
  state.timeLeft = sc.seconds;
  state.playing = true;
  state.paused = false;
  state.flashes = [];
  if (!keepScore) state.score = 0;
  state.pictures = [
    paintScene(sc.id, []),
    paintScene(sc.id, sc.differences.map((d) => d.id)),
  ];
  $("overlay").hidden = true;
  $("btn-pause").textContent = "Pause";
  syncHud();
  buildTabs();
}

function syncHud() {
  const sc = scene();
  $("scene-name").textContent = `Scene ${state.sceneIndex + 1} of ${SCENES.length} · ${sc.name}`;
  $("tagline").textContent = sc.tagline;
  $("remaining-count").textContent = remaining().length;
  $("score").textContent = state.score.toLocaleString("en-US");
  const comboEl = $("combo");
  comboEl.textContent = `×${1 + Math.min(state.combo, 5)}`;
  comboEl.classList.toggle("hot", state.combo >= 2);
  $("clock").textContent = formatClock(state.timeLeft);
  $("clock").classList.toggle("low", state.timeLeft <= 30 && state.playing);
  const fill = $("timebar-fill");
  fill.style.width = `${Math.max(0, (state.timeLeft / sc.seconds) * 100)}%`;
  fill.classList.toggle("low", state.timeLeft <= 30);
  $("hints-left").textContent = state.hintsLeft;
  $("btn-hint").disabled = state.hintsLeft <= 0 || !state.playing || state.paused;

  const dots = $("dots");
  dots.replaceChildren(...sc.differences.map((d) => {
    const dot = document.createElement("span");
    dot.className = state.found.has(d.id) ? "dot found" : "dot";
    dot.title = state.found.has(d.id) ? d.label : "still hiding";
    return dot;
  }));
}

function buildTabs() {
  const tabs = $("scene-tabs");
  tabs.replaceChildren(...SCENES.map((sc, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `${i + 1}. ${sc.name}`;
    btn.className = i === state.sceneIndex ? "current"
      : state.completed.has(i) ? "done" : "";
    btn.addEventListener("click", () => loadScene(i));
    return btn;
  }));
}

function showOverlay(title, text, buttonText, onClick) {
  $("overlay-title").textContent = title;
  $("overlay-text").textContent = text;
  const btn = $("overlay-button");
  btn.textContent = buttonText;
  btn.onclick = onClick;
  $("overlay").hidden = false;
  btn.focus();
}

function finishScene(won) {
  state.playing = false;
  const sc = scene();
  if (won) {
    state.completed.add(state.sceneIndex);
    const bonus = Math.round(state.timeLeft) * 5;
    state.score += bonus;
    soundWin();
    const last = state.sceneIndex === SCENES.length - 1;
    const allDone = state.completed.size === SCENES.length;
    showOverlay(
      allDone ? "Every twin unmasked" : `${sc.name} complete`,
      allDone
        ? `All ${SCENES.length} scenes solved. Final score ${state.score.toLocaleString("en-US")} — sharp eyes.`
        : `Every difference found, with ${formatClock(state.timeLeft)} to spare (+${bonus} time bonus). Score ${state.score.toLocaleString("en-US")}.`,
      allDone ? "Play again" : last ? "Back to scene 1" : "Next scene",
      () => {
        if (allDone) {
          state.completed.clear();
          loadScene(0, false);
        } else {
          loadScene((state.sceneIndex + 1) % SCENES.length);
        }
      },
    );
  } else {
    soundLose();
    const left = remaining().length;
    showOverlay(
      "Dusk fell first",
      `${left} difference${left === 1 ? "" : "s"} still hiding in ${sc.name}. The rings show what you found — try the scene again.`,
      "Try again",
      () => loadScene(state.sceneIndex),
    );
  }
  syncHud();
  buildTabs();
}

function markAt(x, y, panel) {
  if (!state.playing || state.paused) return;
  const hit = remaining().find((d) => Math.hypot(d.x - x, d.y - y) <= d.r + 6);
  const now = performance.now();
  if (hit) {
    state.found.add(hit.id);
    state.combo = now - state.lastFindAt < 9000 ? state.combo + 1 : 0;
    state.lastFindAt = now;
    const gained = 100 * (1 + Math.min(state.combo, 5));
    state.score += gained;
    state.flashes.push({ x: hit.x, y: hit.y, at: now, good: true, text: `+${gained}` });
    if (state.hintTarget && state.hintTarget.id === hit.id) state.hintTarget = null;
    soundFound(state.combo);
    if (remaining().length === 0) {
      syncHud();
      finishScene(true);
      return;
    }
  } else {
    const already = scene().differences.some(
      (d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6,
    );
    if (!already) {
      state.combo = 0;
      state.timeLeft = Math.max(0, state.timeLeft - 5);
      state.flashes.push({ x, y, at: now, good: false, text: "−5s" });
      const canvas = canvases[panel];
      canvas.classList.remove("shake");
      void canvas.offsetWidth;
      canvas.classList.add("shake");
      soundWrong();
      if (state.timeLeft <= 0) {
        syncHud();
        finishScene(false);
        return;
      }
    }
  }
  syncHud();
}

function useHint() {
  if (!state.playing || state.paused || state.hintsLeft <= 0) return;
  const left = remaining();
  if (!left.length) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintTarget = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = performance.now() + 2800;
  soundHint();
  syncHud();
}

function togglePause() {
  if (!state.playing) return;
  state.paused = !state.paused;
  $("btn-pause").textContent = state.paused ? "Resume" : "Pause";
  if (state.paused) {
    showOverlay("Paused", "The twins wait. No peeking while the clock rests.", "Resume", togglePause);
  } else {
    $("overlay").hidden = true;
  }
  syncHud();
}

function toggleLens() {
  state.lens = !state.lens;
  $("btn-lens").setAttribute("aria-pressed", String(state.lens));
}

// -------------------------------------------------------------- rendering

function drawMarker(ctx, d, now) {
  const pulse = 1 + Math.sin(now / 260) * 0.05;
  ctx.beginPath();
  ctx.arc(d.x, d.y, (d.r - 4) * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(20,30,20,0.55)";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(d.x, d.y, (d.r - 4) * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "#3fd6c8";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(d.x, d.y, 4, 0, Math.PI * 2);
  ctx.fillStyle = "#3fd6c8";
  ctx.fill();
}

function drawFlashes(ctx, now) {
  for (const f of state.flashes) {
    const age = (now - f.at) / 1100;
    if (age >= 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    if (f.good) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, 18 + age * 42, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffd977";
      ctx.lineWidth = 4;
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + age;
        const px = f.x + Math.cos(a) * (26 + age * 44);
        const py = f.y + Math.sin(a) * (26 + age * 44);
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = "#ffd977";
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = "#e2543e";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      const s = 13;
      ctx.beginPath();
      ctx.moveTo(f.x - s, f.y - s);
      ctx.lineTo(f.x + s, f.y + s);
      ctx.moveTo(f.x + s, f.y - s);
      ctx.lineTo(f.x - s, f.y + s);
      ctx.stroke();
    }
    ctx.font = "bold 21px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = f.good ? "#ffd977" : "#ff8a75";
    ctx.strokeStyle = "rgba(10,12,34,0.8)";
    ctx.lineWidth = 4;
    const ty = f.y - 34 - age * 26;
    ctx.strokeText(f.text, f.x, ty);
    ctx.fillText(f.text, f.x, ty);
    ctx.restore();
  }
  state.flashes = state.flashes.filter((f) => now - f.at < 1100);
}

function drawHint(ctx, now) {
  if (!state.hintTarget || now > state.hintUntil) return;
  const d = state.hintTarget;
  const phase = ((now % 900) / 900);
  for (const grow of [0, 0.5]) {
    const t = (phase + grow) % 1;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 16 + t * (d.r + 26), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,217,119,${0.9 * (1 - t)})`;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
}

function drawReticle(ctx) {
  if (!state.reticle.visible) return;
  const { x, y } = state.reticle;
  ctx.strokeStyle = "rgba(255,217,119,0.95)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  for (const [dx, dy] of [[-26, 0], [26, 0], [0, -26], [0, 26]]) {
    ctx.moveTo(x + dx * 0.65, y + dy * 0.65);
    ctx.lineTo(x + dx, y + dy);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd977";
  ctx.fill();
}

function drawLens(ctx, panel) {
  if (!state.lens || !state.pointer || state.pointer.panel !== panel) return;
  const { x, y } = state.pointer;
  const radius = 86;
  const zoom = 2.1;
  const src = radius / zoom;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    state.pictures[panel],
    x - src, y - src, src * 2, src * 2,
    x - radius, y - radius, radius * 2, radius * 2,
  );
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd977";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + radius * 0.72, y + radius * 0.72);
  ctx.lineTo(x + radius * 1.18, y + radius * 1.18);
  ctx.strokeStyle = "#8a5a34";
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.stroke();
}

function render(now) {
  for (let panel = 0; panel < 2; panel++) {
    const ctx = contexts[panel];
    if (state.pictures[panel]) ctx.drawImage(state.pictures[panel], 0, 0);
    for (const d of scene().differences) {
      if (state.found.has(d.id)) drawMarker(ctx, d, now);
    }
    drawHint(ctx, now);
    drawFlashes(ctx, now);
    drawReticle(ctx);
    drawLens(ctx, panel);
  }
}

// ------------------------------------------------------------------ input

function panelPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

canvases.forEach((canvas, panel) => {
  canvas.addEventListener("click", (event) => {
    const p = panelPoint(event, canvas);
    state.reticle = { ...p, visible: false };
    markAt(p.x, p.y, panel);
  });
  canvas.addEventListener("pointermove", (event) => {
    state.pointer = { panel, ...panelPoint(event, canvas) };
  });
  canvas.addEventListener("pointerleave", () => {
    if (state.pointer && state.pointer.panel === panel) state.pointer = null;
  });
});

$("btn-hint").addEventListener("click", useHint);
$("btn-lens").addEventListener("click", toggleLens);
$("btn-pause").addEventListener("click", togglePause);
$("btn-sound").addEventListener("click", (event) => {
  const muted = toggleMuted();
  event.currentTarget.setAttribute("aria-pressed", String(!muted));
  event.currentTarget.textContent = muted ? "Muted" : "Sound";
});

document.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 26 : 11;
  const r = state.reticle;
  switch (event.key) {
    case "ArrowLeft": case "a": r.x = Math.max(8, r.x - step); r.visible = true; break;
    case "ArrowRight": case "d": r.x = Math.min(PANEL_W - 8, r.x + step); r.visible = true; break;
    case "ArrowUp": case "w": r.y = Math.max(8, r.y - step); r.visible = true; break;
    case "ArrowDown": case "s": r.y = Math.min(PANEL_H - 8, r.y + step); r.visible = true; break;
    case "Enter": case " ":
      if (r.visible) { markAt(r.x, r.y, 0); event.preventDefault(); }
      return;
    case "h": case "H": useHint(); return;
    case "m": case "M": toggleLens(); return;
    case "p": case "P": togglePause(); return;
    case "1": case "2": case "3": case "4":
      loadScene(Number(event.key) - 1);
      return;
    default: return;
  }
  event.preventDefault();
});

// ------------------------------------------------------------------- loop

let lastTick = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.playing && !state.paused) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      syncHud();
      finishScene(false);
    } else if (Math.floor(state.timeLeft * 4) !== Math.floor((state.timeLeft + dt) * 4)) {
      syncHud();
    }
  }
  render(now);
  requestAnimationFrame(frame);
}

// A ?scene=2&found=3&lens=1 link opens mid-hunt, handy for sharing a moment.
function applyQueryPreset() {
  const q = new URLSearchParams(location.search);
  const sceneIndex = Math.min(SCENES.length - 1, Math.max(0, Number(q.get("scene") || 1) - 1));
  loadScene(sceneIndex, false);
  const foundCount = Math.min(scene().differences.length - 1, Math.max(0, Number(q.get("found") || 0)));
  scene().differences.slice(0, foundCount).forEach((d, i) => {
    state.found.add(d.id);
    state.score += 100 * (1 + Math.min(i, 5));
  });
  state.combo = Math.max(0, foundCount - 1);
  if (q.get("lens")) {
    state.lens = true;
    $("btn-lens").setAttribute("aria-pressed", "true");
    state.pointer = { panel: 1, x: 430, y: 205 };
  }
  if (q.get("hint")) {
    state.hintTarget = remaining()[0] || null;
    state.hintUntil = performance.now() + 60000;
    state.hintsLeft = Math.max(0, state.hintsLeft - 1);
  }
  if (q.get("reticle")) state.reticle.visible = true;
  syncHud();
  buildTabs();
}

applyQueryPreset();
requestAnimationFrame(frame);

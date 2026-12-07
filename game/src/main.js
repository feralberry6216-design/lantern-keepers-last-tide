// main.js — engine and interface: walking, verbs, satchel, dialogue queue.
// The story lives in story.js, the painting in art.js; this file only
// connects the player's clicks to both, and answers at once.

import { drawScene, W, H } from "./art.js";
import { ITEMS, HOTSPOTS, newState, resolveAction } from "./story.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const label = document.getElementById("cursor-label");
const speakerEl = document.getElementById("speaker");
const lineEl = document.getElementById("line");
const satchelEl = document.getElementById("satchel");

let state = newState();
let dialogueQueue = [];
let dialogueTimer = 0;
let hover = null;
let soundOn = true;
let audio = null;

const VERB_PHRASE = { look: "Look at", talk: "Talk to", take: "Take", use: "Use" };

function blip(freq, dur = .09, type = "sine", gain = .05) {
  if (!soundOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator(), g = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + dur);
    osc.connect(g).connect(audio.destination); osc.start(); osc.stop(audio.currentTime + dur);
  } catch { /* sound is a garnish, never a gate */ }
}
function chime() { blip(660, .16); setTimeout(() => blip(880, .22), 110); }

function showLines(lines) {
  dialogueQueue = lines.slice();
  advanceDialogue(true);
}
function advanceDialogue(first = false) {
  if (!first && dialogueQueue.length) dialogueQueue.shift();
  const current = dialogueQueue[0];
  if (current) {
    speakerEl.textContent = current[0];
    lineEl.textContent = current[1];
    dialogueTimer = performance.now() + 3400;
  } else if (state.won && !state.suppressEnding) {
    document.getElementById("ending-text").textContent =
      "The great lantern burns, the mail boat slides home through the fog, " +
      "and Moss the heron supervises from her post, one perfect moon in her nest. " +
      "Oil, crank and spark — in that order. Then tea.";
    document.getElementById("ending-card").hidden = false;
    chime();
  }
}
document.getElementById("dialogue").addEventListener("click", () => advanceDialogue());

function renderSatchel() {
  satchelEl.innerHTML = "";
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "item" + (state.selectedItem === id ? " selected" : "");
    btn.innerHTML = `<span class="glyph">${item.glyph}</span>${item.name}`;
    btn.title = `${item.name} — click to select, Look to examine`;
    btn.addEventListener("click", () => {
      blip(520, .06);
      if (state.verb === "look" || state.selectedItem === id) {
        if (id === "chart") state.readChart = true;
        showLines([["Wren", item.look]]);
        state.selectedItem = null;
      } else {
        state.selectedItem = state.selectedItem === id ? null : id;
        showLines([["Wren", `${item.name[0].toUpperCase() + item.name.slice(1)}, ready. Now — where does it belong?`]]);
      }
      renderSatchel();
    });
    satchelEl.appendChild(btn);
  }
}

function setVerb(verb) {
  state.verb = verb;
  document.querySelectorAll(".verb").forEach((b) =>
    b.classList.toggle("active", b.dataset.verb === verb));
}
document.querySelectorAll(".verb").forEach((b) =>
  b.addEventListener("click", () => { setVerb(b.dataset.verb); blip(440, .05); }));

function hotspotsHere() { return HOTSPOTS[state.scene]; }
function hotspotAt(x, y) {
  return hotspotsHere().find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
    px: event.clientX - rect.left, py: event.clientY - rect.top,
  };
}

canvas.addEventListener("mousemove", (event) => {
  const p = canvasPoint(event);
  hover = hotspotAt(p.x, p.y);
  if (hover && state.started) {
    label.hidden = false;
    label.style.left = `${p.px}px`; label.style.top = `${p.py}px`;
    label.textContent = state.selectedItem
      ? `Use ${ITEMS[state.selectedItem].name} on ${hover.name}`
      : `${VERB_PHRASE[state.verb]} ${hover.name}`;
    canvas.style.cursor = "pointer";
  } else {
    label.hidden = true;
    canvas.style.cursor = "crosshair";
  }
});
canvas.addEventListener("mouseleave", () => { label.hidden = true; hover = null; });

function perform(verb, id, item) {
  const before = state.inventory.length;
  const lines = resolveAction(state, verb, id, item);
  state.selectedItem = null;
  if (state.inventory.length > before || state.lampLit) chime(); else blip(392, .07);
  showLines(lines);
  renderSatchel();
}

canvas.addEventListener("click", (event) => {
  if (!state.started) return;
  const p = canvasPoint(event);
  const spot = hotspotAt(p.x, p.y);
  const floorY = state.scene === "jetty" ? 470 : 482;
  state.wren.y = floorY;
  if (!spot) { // walk to the clicked boards
    state.wren.targetX = Math.max(150, Math.min(905, p.x));
    state.wren.pending = null;
    blip(330, .04);
    return;
  }
  const action = { verb: state.verb, id: spot.id, item: state.selectedItem };
  if (Math.abs(state.wren.x - spot.walkX) < 26) {
    state.wren.facing = spot.x + spot.w / 2 >= state.wren.x ? 1 : -1;
    perform(action.verb, action.id, action.item);
  } else {
    state.wren.targetX = spot.walkX;
    state.wren.pending = action;
  }
});

function showHints() { state.hintsUntil = performance.now() + 4200; blip(740, .08); }
document.getElementById("hint-btn").addEventListener("click", showHints);
document.getElementById("sound-btn").addEventListener("click", (e) => {
  soundOn = !soundOn;
  e.currentTarget.textContent = soundOn ? "♪ Sound" : "♪ Muted";
  if (soundOn) blip(660, .08);
});
window.addEventListener("keydown", (event) => {
  const verbs = ["look", "talk", "take", "use"];
  if (event.key >= "1" && event.key <= "4") setVerb(verbs[Number(event.key) - 1]);
  if (event.key.toLowerCase() === "h") showHints();
  if (event.key === " ") { event.preventDefault(); advanceDialogue(); }
});

function begin() {
  state.started = true;
  document.getElementById("title-card").hidden = true;
  document.getElementById("title-card").style.display = "none";
  showHints();
  showLines([
    ["Wren", "Fog's coming in with the tide, and the mail boat with it. That lantern has to burn tonight."],
    ["Moss", "Evening, keeper. Mind my crank."],
  ]);
  renderSatchel();
}
document.getElementById("start-btn").addEventListener("click", begin);
document.getElementById("restart-btn").addEventListener("click", () => {
  state = newState();
  document.getElementById("ending-card").hidden = true;
  begin();
});

// Screenshot staging: #shot=cover|pool|lamp|ending poses a real moment of
// play (same state the puzzles produce) so the maker can photograph it.
function applyShotPreset(name) {
  state.started = true;
  document.getElementById("title-card").style.display = "none";
  state.hintsUntil = performance.now() + 60000;
  if (name === "cover") {
    state.metHeron = true; state.readChart = true;
    state.inventory = ["chart", "key", "oil"]; state.tookOil = true;
    state.wren.x = 522; state.wren.facing = 1;
    showLines([["Moss", "Fetch me a moon for my nest — one perfect mussel shell — and the crank is yours."]]);
  } else if (name === "pool") {
    state.metHeron = true; state.readChart = true; state.poolDrained = true;
    state.tookShell = true; state.inventory = ["chart", "key", "shell"];
    state.wren.x = 648; state.wren.facing = 1;
    showLines([["Wren", "One perfect mussel shell. A moon, if you're a heron with standards."]]);
  } else if (name === "lamp") {
    state.scene = "lantern"; state.doorOpen = true; state.oilIn = true; state.crankOn = true;
    state.inventory = ["chart", "key", "flint"];
    state.wren.x = 292; state.wren.y = 482; state.wren.facing = 1;
    showLines([["Wren", "Oil in her belly, lens raised. One spark left, old girl."]]);
  } else if (name === "ending") {
    state.scene = "lantern"; state.doorOpen = true; state.oilIn = true; state.crankOn = true;
    state.lampLit = true; state.won = true; state.suppressEnding = true;
    state.inventory = ["chart", "key"];
    state.wren.x = 292; state.wren.y = 482; state.wren.facing = 1;
    showLines([["Wren", "And there's the mail boat, answering. Home on the last tide, all of them."]]);
  }
  renderSatchel();
}
const shot = new URLSearchParams(location.hash.slice(1)).get("shot");
if (shot) applyShotPreset(shot); else renderSatchel();

let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000);
  last = now;
  const wren = state.wren;
  if (wren.targetX !== null && Math.abs(wren.x - wren.targetX) > 4) {
    const dir = Math.sign(wren.targetX - wren.x);
    wren.facing = dir; wren.walking = true;
    wren.phase += dt * 11;
    wren.x += dir * Math.min(Math.abs(wren.targetX - wren.x), 270 * dt);
  } else {
    wren.walking = false;
    if (wren.targetX !== null) {
      wren.targetX = null;
      if (wren.pending) {
        const action = wren.pending; wren.pending = null;
        perform(action.verb, action.id, action.item);
      }
    }
  }
  if (state.bellSwing > 0) state.bellSwing = Math.max(0, state.bellSwing - dt * .35);
  if (dialogueQueue.length > 1 && now > dialogueTimer) advanceDialogue();
  drawScene(ctx, state, now, hotspotsHere(), hover && hover.id);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__lanternKeeper = { get state() { return state; }, resolveAction, HOTSPOTS };

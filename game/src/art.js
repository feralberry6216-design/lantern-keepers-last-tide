// art.js — every painted scene, drawn fresh each frame on canvas 2D.
// No images: sky, sea, tower, heron and Wren are all shapes and gradients.

export const W = 960, H = 500;

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}
function blob(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function poly(ctx, pts, colour) {
  ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
}
function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour); g.addColorStop(1, "rgba(255,190,80,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function labelTag(ctx, x, y, text, hot) {
  ctx.font = "italic 14px Georgia, serif";
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = hot ? "rgba(90,60,8,.92)" : "rgba(14,12,6,.82)";
  ctx.strokeStyle = "#e8c268"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 13, w, 24, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffeec0"; ctx.textAlign = "center"; ctx.fillText(text, x, y + 4);
}

function paintSkyAndSea(ctx, t, lit) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 330, [[0, "#141c3d"], [.45, "#2c3a63"], [.78, "#7a5570"], [1, "#d98a5a"]]);
  ctx.fillRect(0, 0, W, 330);
  for (let i = 0; i < 70; i++) { // fixed starfield, twinkling
    const x = (i * 271 + i * i * 37) % W, y = (i * 97 + i * i * 13) % 200;
    ctx.globalAlpha = .35 + .6 * Math.abs(Math.sin(t / 900 + i));
    ctx.fillStyle = "#fff6da"; ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  glow(ctx, 838, 74, 66, "rgba(255,240,200,.55)");
  blob(ctx, 838, 74, 30, 30, "#f6ead0"); blob(ctx, 826, 66, 26, 26, "#2c3a63"); // crescent moon
  poly(ctx, [[560, 330], [700, 262], [830, 292], [960, 252], [960, 330]], "#232c4c"); // far headland
  poly(ctx, [[0, 330], [0, 300], [120, 282], [240, 318], [330, 330]], "#1d2747");
  ctx.fillStyle = grad(ctx, 0, 326, 0, H, [[0, "#33506e"], [.4, "#24405e"], [1, "#16283f"]]);
  ctx.fillRect(0, 326, W, H - 326);
  for (let i = 0; i < 46; i++) { // moonlight and lamp-light shimmer on the water
    const y = 336 + (i * 29) % 150, drift = Math.sin(t / 700 + i * 1.7) * 14;
    ctx.globalAlpha = .16 + .2 * Math.abs(Math.sin(t / 500 + i));
    ctx.fillStyle = lit && i % 3 ? "#ffd970" : "#cfe0f4";
    ctx.fillRect(600 + ((i * 71) % 330) + drift, y, 22 + (i % 4) * 9, 2.4);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) { // fog banks sliding in with the tide
    const x = ((t / (46 + i * 13)) + i * 340) % 1300 - 180;
    blob(ctx, x, 306 + i * 16, 190, 15, "rgba(214,222,238,.20)");
    blob(ctx, x + 130, 316 + i * 16, 130, 11, "rgba(214,222,238,.14)");
  }
  ctx.strokeStyle = "rgba(240,240,250,.75)"; ctx.lineWidth = 2; // two late gulls
  for (const [gx, gy, ph] of [[660, 108, 0], [724, 84, 2]]) {
    const flap = Math.sin(t / 180 + ph) * 6, x = gx + Math.sin(t / 2400 + ph) * 26;
    ctx.beginPath(); ctx.moveTo(x - 13, gy + flap); ctx.quadraticCurveTo(x, gy - 5, x, gy);
    ctx.quadraticCurveTo(x, gy - 5, x + 13, gy + flap); ctx.stroke();
  }
}

function paintTower(ctx, s, t) {
  const x = 92, base = 452;
  poly(ctx, [[x - 52, base], [x - 34, 128], [x + 34, 128], [x + 52, base]], "#e8ddc8"); // tapered shaft
  ctx.save(); ctx.beginPath();
  ctx.moveTo(x - 52, base); ctx.lineTo(x - 34, 128); ctx.lineTo(x + 34, 128); ctx.lineTo(x + 52, base);
  ctx.clip();
  for (const [y, h] of [[168, 44], [258, 44], [348, 44]]) { ctx.fillStyle = "#b3402e"; ctx.fillRect(x - 56, y, 112, h); }
  ctx.fillStyle = "rgba(40,30,60,.28)"; ctx.fillRect(x + 12, 120, 44, 340); // dusk shading
  ctx.fillStyle = "rgba(255,180,110,.16)"; ctx.fillRect(x - 56, 120, 26, 340);
  ctx.restore();
  ctx.fillStyle = "#3a3f52"; ctx.fillRect(x - 44, 112, 88, 16); // gallery deck
  for (let i = 0; i < 7; i++) ctx.fillRect(x - 42 + i * 14, 92, 3, 22);
  ctx.fillRect(x - 44, 90, 88, 4);
  if (s.lampLit) { // the great beam, sweeping the fog
    const ang = Math.sin(t / 2600) * .16;
    ctx.save(); ctx.translate(x, 66); ctx.rotate(ang);
    const beam = grad(ctx, 0, 0, 860, 0, [[0, "rgba(255,224,130,.55)"], [1, "rgba(255,224,130,0)"]]);
    ctx.fillStyle = beam; poly(ctx, [[0, -6], [860, -96], [860, 96], [0, 6]], beam);
    ctx.restore(); glow(ctx, x, 66, 92, "rgba(255,214,110,.8)");
  }
  ctx.fillStyle = s.lampLit ? "#ffe9a0" : "#8fa3bd"; ctx.fillRect(x - 27, 44, 54, 48); // lamp glass
  ctx.strokeStyle = "#2e3247"; ctx.lineWidth = 4; ctx.strokeRect(x - 27, 44, 54, 48);
  ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x, 92); ctx.stroke();
  poly(ctx, [[x - 36, 46], [x, 12], [x + 36, 46]], "#8c2f22"); // roof
  blob(ctx, x, 12, 5, 5, "#d9a13a");
  // tower door at the base, keeper's key or no
  ctx.fillStyle = s.doorOpen ? "#120d06" : "#5d4020";
  ctx.beginPath(); ctx.roundRect(x - 21, 372, 42, 80, [20, 20, 0, 0]); ctx.fill();
  ctx.strokeStyle = "#33240e"; ctx.lineWidth = 3; ctx.stroke();
  if (!s.doorOpen) { blob(ctx, x + 12, 414, 4, 4, "#e8c268"); ctx.fillRect(x + 10.6, 414, 3, 8); }
  else glow(ctx, x, 414, 44, "rgba(255,190,90,.35)");
  blob(ctx, x, 300, 10, 14, "#ffd970"); ctx.strokeStyle = "#2e3247"; ctx.stroke(); // stair window
}

function paintJetty(ctx, s, t) {
  poly(ctx, [[0, H], [0, 446], [960, 416], [960, H]], "#4a3826"); // jetty boards
  for (let i = 0; i < 15; i++) { // weathered planks in perspective
    const y = 428 + i * 5.4;
    ctx.strokeStyle = i % 2 ? "rgba(20,12,4,.55)" : "rgba(255,205,140,.13)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, y + 18); ctx.lineTo(960, y - 12); ctx.stroke();
  }
  for (const px of [210, 470, 742, 918]) { // mooring posts dropping into the water
    ctx.fillStyle = "#3a2a18"; ctx.fillRect(px, 398, 13, 74);
    blob(ctx, px + 6, 398, 10, 6, "#57431f");
  }
  // rowboat, bobbing, toolbox aboard
  const bob = Math.sin(t / 620) * 3;
  ctx.save(); ctx.translate(742, 404 + bob); ctx.rotate(Math.sin(t / 900) * .015);
  poly(ctx, [[-86, 0], [86, 0], [58, 34], [-52, 34]], "#7a4a26");
  poly(ctx, [[-86, 0], [86, 0], [78, 10], [-76, 10]], "#96602f");
  ctx.fillStyle = "#5d4020"; ctx.fillRect(-40, -8, 80, 9);
  ctx.fillStyle = "#8c2f22"; ctx.fillRect(18, -24, 38, 18); // red toolbox
  ctx.strokeStyle = "#d9d9d9"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(37, -24, 9, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = "#caa46a"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-58, -6); ctx.lineTo(-96, -34); ctx.stroke(); // oar
  ctx.restore();
  // crates and the oil store, right of the tower
  for (const [cx, cy, sz] of [[300, 396, 56], [362, 404, 48], [326, 350, 44]]) {
    ctx.fillStyle = "#8a683c"; ctx.fillRect(cx, cy, sz, sz);
    ctx.strokeStyle = "#5d4423"; ctx.lineWidth = 3; ctx.strokeRect(cx, cy, sz, sz);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + sz, cy + sz);
    ctx.moveTo(cx + sz, cy); ctx.lineTo(cx, cy + sz); ctx.stroke();
  }
  if (!s.tookOil) { // the oil flask waiting on the top crate
    blob(ctx, 348, 338, 11, 14, "#b8c4cc"); ctx.fillStyle = "#7d8b94"; ctx.fillRect(343, 318, 10, 10);
    glow(ctx, 348, 338, 26, "rgba(255,220,150,.35)");
  }
  // harbour bell on its post
  ctx.fillStyle = "#3a2a18"; ctx.fillRect(556, 322, 10, 116); ctx.fillRect(528, 316, 66, 9);
  const swing = s.bellSwing > 0 ? Math.sin(t / 90) * .3 * s.bellSwing : 0;
  ctx.save(); ctx.translate(561, 325); ctx.rotate(swing);
  poly(ctx, [[-17, 34], [-11, 4], [11, 4], [17, 34]], "#d9a13a");
  blob(ctx, 0, 38, 6, 6, "#8a6c2a"); ctx.restore();
  // tide notice board
  ctx.fillStyle = "#3a2a18"; ctx.fillRect(452, 356, 8, 84);
  ctx.fillStyle = "#6b5322"; ctx.fillRect(418, 300, 76, 62);
  ctx.fillStyle = "#efe3c2"; ctx.fillRect(426, 308, 60, 46);
  ctx.strokeStyle = "#7a6a4a"; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(432, 318 + i * 9); ctx.lineTo(480 - (i % 2) * 12, 318 + i * 9); ctx.stroke(); }
  // tide pool in the foreground rocks
  poly(ctx, [[596, 500], [616, 452], [700, 438], [806, 450], [848, 500]], "#39415c");
  poly(ctx, [[640, 500], [668, 462], [760, 456], [812, 500]], "#2c3350");
  if (!s.poolDrained) {
    blob(ctx, 724, 474, 74, 17, "#4d7fa8");
    blob(ctx, 700, 468, 34, 7, "rgba(220,238,255,.5)");
  } else {
    blob(ctx, 724, 478, 70, 13, "#22314e");
    if (!s.tookShell) { // one perfect mussel shell, shining
      blob(ctx, 712, 470, 13, 8, "#7fb2d9"); blob(ctx, 712, 467, 8, 4, "#cfe8ff");
      glow(ctx, 712, 468, 30, "rgba(160,210,255,.5)");
    }
  }
  // brass sluice valve at the jetty edge
  ctx.fillStyle = "#5d4423"; ctx.fillRect(618, 424, 10, 34);
  ctx.strokeStyle = "#d9a13a"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(623, 416, 16, 0, Math.PI * 2); ctx.stroke();
  const va = s.poolDrained ? 2.2 : .4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(623, 416);
    ctx.lineTo(623 + Math.cos(va + i * 2.1) * 16, 416 + Math.sin(va + i * 2.1) * 16); ctx.stroke();
  }
}

function paintHeron(ctx, s, t) {
  const x = 856, y = 398, sway = Math.sin(t / 1100) * 2;
  ctx.strokeStyle = "#2c3350"; ctx.lineWidth = 4; // long legs on the post
  ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x - 6, y - 44);
  ctx.moveTo(x + 7, y); ctx.lineTo(x + 4, y - 44); ctx.stroke();
  blob(ctx, x, y - 58, 34, 19, "#9db4c8"); // body
  poly(ctx, [[x - 30, y - 66], [x - 58, y - 46], [x - 24, y - 44]], "#7d97b0"); // tail
  ctx.strokeStyle = "#9db4c8"; ctx.lineWidth = 11; ctx.lineCap = "round"; // S-neck
  ctx.beginPath(); ctx.moveTo(x + 24, y - 64);
  ctx.quadraticCurveTo(x + 44, y - 84, x + 34 + sway, y - 106); ctx.stroke();
  blob(ctx, x + 36 + sway, y - 110, 13, 10, "#b8cbdc"); // head
  poly(ctx, [[x + 46 + sway, y - 112], [x + 82 + sway, y - 104], [x + 46 + sway, y - 103]], "#e0a83c"); // beak
  blob(ctx, x + 40 + sway, y - 113, 2.6, 2.6, "#10131f");
  poly(ctx, [[x + 26 + sway, y - 118], [x + 6 + sway, y - 132], [x + 32 + sway, y - 108]], "#2c3350"); // crest
  if (s.heronHasCrank) { // the stolen brass crank, dangling from her beak
    ctx.strokeStyle = "#d9a13a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x + 66 + sway, y - 104); ctx.lineTo(x + 66 + sway, y - 78);
    ctx.lineTo(x + 82 + sway, y - 78); ctx.stroke();
    blob(ctx, x + 84 + sway, y - 78, 6, 6, "#8a5a2a");
    glow(ctx, x + 72 + sway, y - 88, 24, "rgba(255,214,110,.4)");
  }
}

export function paintWren(ctx, wren, t, scale = 1) {
  const { x, y, facing, walking, phase } = wren;
  const bob = walking ? Math.abs(Math.sin(phase)) * 4 : Math.sin(t / 800) * 1.2;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(facing * scale, scale);
  blob(ctx, 0, bob + 2, 26, 6, "rgba(0,0,0,.35)"); // shadow
  const swing = walking ? Math.sin(phase) * 13 : 3;
  ctx.strokeStyle = "#26304a"; ctx.lineWidth = 9; ctx.lineCap = "round"; // legs and boots
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(swing, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(-swing, -4); ctx.stroke();
  poly(ctx, [[-17, -108], [17, -108], [22, -44], [-22, -44]], "#1f6f6b"); // keeper's teal coat
  poly(ctx, [[-17, -108], [0, -108], [0, -44], [-22, -44]], "#27837d");
  ctx.fillStyle = "#d9a13a"; ctx.fillRect(-18, -72, 36, 6); // belt
  blob(ctx, 0, -96, 3, 3, "#ffe9a0"); blob(ctx, 0, -84, 3, 3, "#ffe9a0");
  ctx.strokeStyle = "#1f6f6b"; ctx.lineWidth = 10; // arms; front hand carries the lantern
  const armSwing = walking ? Math.sin(phase) * 9 : 0;
  ctx.beginPath(); ctx.moveTo(-12, -100); ctx.lineTo(-20 - armSwing, -62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -100); ctx.lineTo(26, -70); ctx.stroke();
  blob(ctx, 0, -124, 15, 17, "#e8b48c"); // face
  poly(ctx, [[-16, -128], [-4, -152], [14, -146], [17, -126], [4, -134], [-8, -134]], "#4a2e1c"); // hair
  ctx.fillStyle = "#b3402e"; ctx.fillRect(-15, -112, 30, 9); // red scarf
  poly(ctx, [[-14, -104], [-26, -78 + Math.sin(t / 300) * 3], [-8, -102]], "#b3402e");
  blob(ctx, 6, -126, 2.2, 2.8, "#10131f"); // eye
  glow(ctx, 30, -52, 52, "rgba(255,196,90,.75)"); // hand lantern
  ctx.fillStyle = "#33240e"; ctx.fillRect(21, -66, 18, 26);
  ctx.fillStyle = "#ffd970"; ctx.fillRect(24, -62, 12, 17);
  ctx.strokeStyle = "#33240e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(30, -66, 8, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

function paintLanternRoom(ctx, s, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, "#3d3a4a"], [1, "#26222f"]]); ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 2; // stone courses
  for (let y = 40; y < 430; y += 42) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (let i = 0; i < 26; i++) {
    const y = 40 + Math.floor(i / 6) * 42, x = (i % 6) * 170 + (Math.floor(i / 6) % 2) * 80;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 42); ctx.stroke();
  }
  // great arched window onto the fog and sea
  ctx.save();
  ctx.beginPath(); ctx.roundRect(596, 52, 300, 300, [150, 150, 8, 8]); ctx.clip();
  paintSkyAndSea(ctx, t, s.lampLit);
  if (s.lampLit) { // the mail boat, coming home through the beam
    const bx = 700 + Math.sin(t / 3000) * 8;
    poly(ctx, [[bx - 52, 338], [bx + 52, 338], [bx + 34, 360], [bx - 34, 360]], "#1d2747");
    ctx.fillStyle = "#1d2747"; ctx.fillRect(bx - 6, 292, 5, 48);
    poly(ctx, [[bx, 294], [bx, 334], [bx + 40, 334]], "#e8ddc8");
    glow(ctx, bx - 30, 326, 26, "rgba(255,214,110,.8)"); blob(ctx, bx - 30, 326, 5, 5, "#ffd970");
  }
  ctx.restore();
  ctx.strokeStyle = "#191521"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.roundRect(596, 52, 300, 300, [150, 150, 8, 8]); ctx.stroke();
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(746, 56); ctx.lineTo(746, 352);
  ctx.moveTo(600, 210); ctx.lineTo(892, 210); ctx.stroke();
  // pinned tide charts and a kettle shelf
  ctx.fillStyle = "#efe3c2"; ctx.fillRect(56, 84, 92, 116); ctx.fillRect(164, 104, 74, 92);
  ctx.strokeStyle = "#7a6a4a"; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(66, 104 + i * 18);
    ctx.quadraticCurveTo(102, 92 + i * 18, 138, 106 + i * 18); ctx.stroke();
  }
  blob(ctx, 102, 92, 5, 5, "#b3402e"); blob(ctx, 201, 112, 5, 5, "#b3402e");
  ctx.fillStyle = "#4a3826"; ctx.fillRect(48, 268, 190, 10);
  blob(ctx, 96, 252, 20, 16, "#5d6a76"); ctx.fillRect(88, 228, 16, 10); // kettle
  ctx.fillStyle = "#8c2f22"; ctx.fillRect(140, 240, 26, 28); // mug
  ctx.fillStyle = "#b8c4cc"; ctx.fillRect(182, 234, 30, 34); // spare oil can
  // floorboards and the stair hatch down
  poly(ctx, [[0, H], [0, 428], [W, 428], [W, H]], "#4a3826");
  for (let i = 0; i < 12; i++) {
    ctx.strokeStyle = "rgba(20,12,4,.5)"; ctx.beginPath();
    ctx.moveTo(i * 86, 428); ctx.lineTo(i * 86 - 30, H); ctx.stroke();
  }
  ctx.fillStyle = "#2c1e0e"; ctx.fillRect(76, 436, 128, 52);
  ctx.strokeStyle = "#8a683c"; ctx.lineWidth = 4; ctx.strokeRect(76, 436, 128, 52);
  ctx.fillStyle = "#d9a13a"; ctx.fillRect(178, 456, 18, 6);
  // the great lamp on its iron pedestal — the heart of the game
  const lx = 430, ly = 252;
  poly(ctx, [[lx - 54, 448], [lx - 20, 330], [lx + 20, 330], [lx + 54, 448]], "#2e3247");
  ctx.fillStyle = "#3a3f52"; ctx.fillRect(lx - 66, 318, 132, 16);
  if (s.lampLit) glow(ctx, lx, ly, 190, "rgba(255,206,100,.85)");
  ctx.fillStyle = s.lampLit ? "#ffe9a0" : "rgba(150,175,205,.55)";
  ctx.beginPath(); ctx.roundRect(lx - 62, ly - 92, 124, 158, 18); ctx.fill();
  ctx.strokeStyle = "#8a6c2a"; ctx.lineWidth = 6; ctx.stroke();
  for (const dx of [-62, -21, 21, 62]) { ctx.beginPath(); ctx.moveTo(lx + dx, ly - 92); ctx.lineTo(lx + dx, ly + 66); ctx.stroke(); }
  poly(ctx, [[lx - 74, ly - 92], [lx, ly - 138], [lx + 74, ly - 92]], "#8c2f22"); // lamp cap
  blob(ctx, lx, ly - 140, 7, 7, "#d9a13a");
  // oil reservoir with its gauge: empty, filled, then burning
  ctx.fillStyle = "#5d4020"; ctx.beginPath(); ctx.roundRect(lx - 44, ly + 30, 88, 36, 8); ctx.fill();
  if (s.oilIn || s.lampLit) { ctx.fillStyle = "#e0a83c"; ctx.fillRect(lx - 40, ly + 42, 80, 20); }
  ctx.fillStyle = "#efe3c2"; blob(ctx, lx + 58, ly + 48, 13, 13, "#efe3c2");
  ctx.strokeStyle = "#33240e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(lx + 58, ly + 48);
  const ga = (s.oilIn || s.lampLit) ? -.7 : 2.4;
  ctx.lineTo(lx + 58 + Math.cos(ga) * 10, ly + 48 + Math.sin(ga) * 10); ctx.stroke();
  // the wick, and its flame once lit
  ctx.fillStyle = "#33240e"; ctx.fillRect(lx - 5, ly - 6, 10, 38);
  if (s.lampLit) {
    const flick = Math.sin(t / 90) * 3;
    blob(ctx, lx, ly - 26, 17, 34 + flick, "#ffb84d");
    blob(ctx, lx, ly - 20, 9, 22 + flick, "#ffe9a0");
    blob(ctx, lx, ly - 12, 4, 10, "#fffbe8");
  }
  // crank socket on the pedestal: bare spindle, or the crank fitted
  ctx.strokeStyle = "#d9a13a"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(lx + 54, 386); ctx.lineTo(lx + 84, 386); ctx.stroke();
  if (s.crankOn) {
    ctx.beginPath(); ctx.moveTo(lx + 84, 386); ctx.lineTo(lx + 84, 424); ctx.stroke();
    blob(ctx, lx + 84, 430, 9, 9, "#8a5a2a");
    if (s.lampLit) glow(ctx, lx + 84, 410, 34, "rgba(255,214,110,.4)");
  }
  if (s.lampLit) { // warm wash over the whole room
    ctx.fillStyle = "rgba(255,190,90,.13)"; ctx.fillRect(0, 0, W, H);
  }
}

export function drawScene(ctx, s, t, hotspots, hoverId) {
  ctx.clearRect(0, 0, W, H);
  if (s.scene === "jetty") {
    paintSkyAndSea(ctx, t, s.lampLit);
    paintTower(ctx, s, t);
    paintJetty(ctx, s, t);
    paintHeron(ctx, s, t);
    paintWren(ctx, s.wren, t);
  } else {
    paintLanternRoom(ctx, s, t);
    paintWren(ctx, s.wren, t, 1.06);
  }
  if (s.hintsUntil > t) { // hotspot tags: the scene tells you what answers back
    for (const h of hotspots) {
      if (h.when && !h.when(s)) continue;
      const pulse = 1 + Math.sin(t / 160) * .06;
      ctx.save(); ctx.translate(h.x + h.w / 2, h.y); ctx.scale(pulse, pulse);
      labelTag(ctx, 0, -8, h.name, h.id === hoverId);
      ctx.restore();
    }
  }
}

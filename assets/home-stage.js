/* Local copy — a CDN import kept Chrome's loading bar stuck when jsDelivr stalled. */
import * as THREE from "/js/three.module.js";

const SPRITE = [
  "001111111100",
  "001211112100",
  "111111111111",
  "111111111111",
  "001111111100",
  "001111111100",
  "001010010100",
  "001010010100",
];
const COLS = 12, ROWS = 8, DEPTH = 5, CELL = 0.22;
const RAMP = " .:;+*#%@";
const WINE = 0x97223e;
const WINE_LIT = 0xd46a76;
const RED = 0xc41e3a;

const ascii = document.getElementById("view");
const visual = document.getElementById("stage");
const hero = document.getElementById("hero");
const sheet = document.getElementById("sheet");
const turnBtn = document.getElementById("turn");
const backBtn = document.getElementById("back");
const hint = document.getElementById("hint");
const live = document.getElementById("live");

const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const narrow = !!(window.matchMedia && window.matchMedia("(max-width: 860px)").matches);
const reduce = reduceMotion || narrow;

const glCanvas = document.createElement("canvas");
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, alpha: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x101012, 1);
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101012);
const camera = new THREE.PerspectiveCamera(50, 1, 0.12, 80);

const ambient = new THREE.AmbientLight(0x5a343c, 0.36);
scene.add(ambient);
const key = new THREE.DirectionalLight(0xf6efe6, 1.85);
key.position.set(-3.5, 3.8, -2.6);
scene.add(key);
const fill = new THREE.DirectionalLight(0x8f7e70, 0.18);
fill.position.set(3.2, 1.4, -1.2);
scene.add(fill);
const backLite = new THREE.DirectionalLight(0xc9b8a8, 0.48);
backLite.position.set(0.4, 2.1, 4.4);
scene.add(backLite);
const rim = new THREE.DirectionalLight(0x97223e, 0.14);
rim.position.set(1.6, 2.4, 2.8);
scene.add(rim);

const clawdGroup = new THREE.Group();
scene.add(clawdGroup);
const bodyMat = new THREE.MeshLambertMaterial({ color: WINE_LIT });
const eyeMat = new THREE.MeshBasicMaterial({ color: 0x050304 });
const camMat = new THREE.MeshLambertMaterial({ color: 0xd0808c });
const camLensMat = new THREE.MeshBasicMaterial({ color: 0x12090c });
const bodyGeo = new THREE.BoxGeometry(CELL, CELL, CELL);

function addVoxel(ix, iy, iz, mat, group) {
  const mesh = new THREE.Mesh(bodyGeo, mat);
  mesh.position.set(
    (ix + 0.5 - COLS / 2) * CELL,
    (ROWS - iy - 0.5) * CELL,
    (iz + 0.5 - DEPTH / 2) * CELL,
  );
  group.add(mesh);
}

const eyeSet = {};
for (let y = 0; y < ROWS; y += 1) {
  for (let x = 0; x < COLS; x += 1) {
    if (SPRITE[y].charAt(x) !== "2") continue;
    for (let ez = 0; ez < 2; ez += 1) {
      eyeSet[x + "," + y + "," + ez] = true;
      if (y + 1 < ROWS) eyeSet[x + "," + (y + 1) + "," + ez] = true;
    }
  }
}
for (let y = 0; y < ROWS; y += 1) {
  for (let x = 0; x < COLS; x += 1) {
    if (SPRITE[y].charAt(x) === "0") continue;
    for (let z = 0; z < DEPTH; z += 1) {
      addVoxel(x, y, z, eyeSet[x + "," + y + "," + z] ? eyeMat : bodyMat, clawdGroup);
    }
  }
}

const headRig = new THREE.Group();
const headTopY = ROWS * CELL + 0.02;
headRig.position.set(0, headTopY, -CELL * 0.15);
clawdGroup.add(headRig);
const camBody = new THREE.Mesh(
  new THREE.SphereGeometry(0.26, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
  camMat,
);
camBody.scale.set(1.7, 0.7, 1.0);
headRig.add(camBody);
const camLens = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 10), camLensMat);
camLens.scale.set(1.6, 0.74, 0.38);
camLens.position.set(0, 0.08, -0.22);
headRig.add(camLens);
const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.014, 16), camMat);
dish.position.set(0, 0.2, 0);
headRig.add(dish);

const cloudPts = [];
function pushPt(x, y, z, kind) {
  if (Math.abs(x) < 0.9 && Math.abs(z) < 0.6 && y < 0.14) return;
  cloudPts.push({ x, y, z, dist: Math.hypot(x, z), ang: Math.atan2(x, z), kind });
}
function inTu(x, z) {
  const hall = Math.abs(x) <= 18 && z >= -11 && z <= 8;
  const bay = Math.abs(x) <= 6.2 && z >= 8 && z <= 26;
  return hall || bay;
}
const GRID = 1.05;
for (let x = -18; x <= 18 + 0.001; x += GRID) {
  for (let z = -11; z <= 26 + 0.001; z += GRID) {
    if (inTu(x, z)) pushPt(x, 0.02, z, "grid");
  }
}
const outline = [
  [-18, -11], [18, -11], [18, 8], [6.2, 8], [6.2, 26],
  [-6.2, 26], [-6.2, 8], [-18, 8],
];
for (let i = 0; i < outline.length; i += 1) {
  const a = outline[i];
  const b = outline[(i + 1) % outline.length];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const steps = Math.max(2, Math.round(len / 0.34));
  for (let s = 0; s < steps; s += 1) {
    const t = s / steps;
    const x = a[0] + (b[0] - a[0]) * t;
    const z = a[1] + (b[1] - a[1]) * t;
    for (let y = 0.16; y <= 4.4; y += 0.3) pushPt(x, y, z, "wall");
  }
}
function tableAt(cx, cz) {
  const top = 1.5;
  for (let x = cx - 2.1; x <= cx + 2.1; x += 0.2) {
    for (let z = cz - 1.2; z <= cz + 1.2; z += 0.2) pushPt(x, top, z, "prop");
  }
  [[-1.8, -0.95], [1.8, -0.95], [-1.8, 0.95], [1.8, 0.95]].forEach(([dx, dz]) => {
    for (let y = 0.08; y <= top; y += 0.18) pushPt(cx + dx, y, cz + dz, "prop");
  });
}
function chairAt(cx, cz) {
  const seat = 0.9;
  for (let x = cx - 0.62; x <= cx + 0.62; x += 0.16) {
    for (let z = cz - 0.62; z <= cz + 0.62; z += 0.16) pushPt(x, seat, z, "prop");
  }
  for (let y = seat; y <= 2.1; y += 0.14) {
    for (let x = cx - 0.6; x <= cx + 0.6; x += 0.14) pushPt(x, y, cz - 0.62, "prop");
  }
  [[-0.5, -0.46], [0.5, -0.46], [-0.5, 0.46], [0.5, 0.46]].forEach(([dx, dz]) => {
    for (let y = 0.08; y <= seat; y += 0.16) pushPt(cx + dx, y, cz + dz, "prop");
  });
}
tableAt(0.6, 17.5);
chairAt(3.4, 15.2);
chairAt(-1.2, 14.4);
tableAt(-10.5, 1.8);
chairAt(-8.2, -0.4);
chairAt(11, -4.2);
cloudPts.sort((a, b) => a.dist - b.dist);
const revealed = new Uint8Array(cloudPts.length);
const RING_N = 96;
const ringPos = new Float32Array((RING_N + 1) * 3);
const spokePos = new Float32Array(6);
const ringLine = { visible: false };
let scanRange = 0;
let scanDone = false;
let scanDoneAt = 0;
let walkIndex = 0;
let walkPos = { x: 0, z: 0 };
let walkHeading = 0;
let walking = false;
let poke = null;

const HERO_CAM = { dist: 4.35, elev: 0, lookY: 0.9, lookX: 0, lookZ: 0, az: 0.46 };
const SCAN_CAM = { dist: 26, elev: 0.44, lookY: 0.78, lookX: 0, lookZ: 3.8, az: 0.46 };
/* Fixed body yaw when scan starts / while zooming out to the scan cam. */
const SCAN_FACE0 = 0;
const LAYER_SPLIT = 2.0;
const poseFrom = { x: 0, y: 0, z: 0, ry: 0, hy: 0, hx: 0, rz: 0 };
function snapPose() {
  poseFrom.x = clawdGroup.position.x;
  poseFrom.y = clawdGroup.position.y;
  poseFrom.z = clawdGroup.position.z;
  poseFrom.ry = clawdGroup.rotation.y;
  poseFrom.hy = headRig.rotation.y;
  poseFrom.hx = headRig.rotation.x;
  poseFrom.rz = clawdGroup.rotation.z;
}
const WALK_DELAY = 2;
/* 预设巡游路线：均以出发点 (0,0) 为起终点；绕开桌椅，留足机器人宽度 */
const ROUTES = [
  [[7, 1], [14, 0], [14, -8], [6, -8], [0, 0]],
  [[-5, -4], [-12, -6], [-15, -1], [-15, 5], [-8, 6], [-3, 3], [0, 0]],
  [[-3.5, 8], [-4, 14], [-4, 21.5], [1, 22.5], [4, 21.5], [1, 22.5], [-4, 21.5], [-4, 14], [-3.5, 8], [0, 0]],
  // South around chair (11,-4.2) — old [8,-5]→[15,-3] clipped through it.
  [[0, -7], [8, -5], [8, -8], [15, -8], [15, 3], [8, 5.5], [-2, 5.5], [-10, 5.5], [-15, 5.5], [-14, -3], [-6, -6], [0, 0]],
  [[9, 5], [0, 0]],
  [[-9, -7], [-4, -4], [0, 0]],
];
const WALK_SPEED = 3.4;
let walkTimer = 0;
let walkPhase = 0;
let walkRoute = null;
let walkLast = -1;
let walkPause = 0;
let scanHeadBlend = 1;
let scanHeadFrom = 0;
let scanBodyFrom = 0;
let scanPitchFrom = 0;
let scanFacing = 0;
let scanHeadLocal = 0;
let scanPitch = 0;
let scanWasActive = false;
const LAYER_TIME = 5.2;
const SCAN_RANGE_MAX = 28;
const TWEEN_MS = 2300;

let page = 0;
let userAz = 0;
let userEl = 0;
let orbitAz = 0;
let orbitEl = 0;
let dragging = false;
let lastX = 0;
let lastY = 0;
let scanYaw = -0.4;
let scanElapsed = 0;
const clockStart = performance.now();
let lastTick = performance.now();
let camFrom = 0;
let camTo = 0;
let camT = 1;
let lastPageAt = 0;
let wheelAcc = 0;
let wheelAccAt = 0;
const proj = new THREE.Vector3();

function easeInOut(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}
function camBlend() {
  const u = camT >= 1 ? 1 : easeInOut(Math.max(0, Math.min(1, camT)));
  return camFrom + (camTo - camFrom) * u;
}

function setPageClass(n) {
  hero.classList.toggle("is-list", n === 2);
  hero.classList.toggle("is-scan", n === 1);
  hero.dataset.page = String(n);
  sheet.classList.toggle("is-on", n === 2);
  sheet.inert = n !== 2;
  hero.inert = n === 2;
  backBtn.hidden = n !== 2;
  turnBtn.hidden = n === 2;
  if (n === 0) {
    hint.textContent = "向下滚动";
    turnBtn.textContent = "↓ 扫描";
    live.textContent = "首页";
  } else if (n === 1) {
    hint.textContent = "向下滚动";
    turnBtn.textContent = "↓ 下一页";
    live.textContent = "扫描";
  } else {
    live.textContent = "经历与兴趣";
    sheet.scrollTop = 0;
    sheet.focus({ preventScroll: true });
  }
}

function resetCloud(keepPose) {
  revealed.fill(0);
  scanYaw = SCAN_FACE0;
  scanElapsed = 0;
  scanRange = 0;
  scanDone = false;
  scanDoneAt = 0;
  walkTimer = 0;
  walkRoute = null;
  walkPause = 0;
  scanWasActive = false;
  walkIndex = 0;
  ringLine.visible = false;
  if (keepPose) return;
  walkPos = { x: 0, z: 0 };
  walkHeading = 0;
  walking = false;
  clawdGroup.position.x = 0;
  clawdGroup.position.z = 0;
  clawdGroup.rotation.y = 0;
  headRig.rotation.y = 0;
}

function goPage(n, instant) {
  n = Math.max(0, Math.min(2, n));
  const prev = page;
  const same = n === page;
  page = n;
  setPageClass(n);
  if (n === 1 && prev !== 1) {
    snapPose();
    const jump = instant || reduce || prev === 2;
    resetCloud(true);
    walkRoute = null;
    walking = false;
    poke = null;
    camFrom = jump ? 1 : camBlend();
    camTo = 1;
    camT = jump ? 1 : 0;
    orbitAz = userAz;
    orbitEl = userEl;
    if (jump) { userAz = 0; userEl = 0; }
    if (jump) {
      walkPos.x = 0;
      walkPos.z = 0;
      walkHeading = SCAN_FACE0;
      clawdGroup.position.x = 0;
      clawdGroup.position.z = 0;
      clawdGroup.rotation.y = SCAN_FACE0;
    }
  } else if (n === 0) {
    snapPose();
    walkRoute = null;
    walking = false;
    poke = null;
    walkPos.x = poseFrom.x;
    walkPos.z = poseFrom.z;
    walkHeading = poseFrom.ry;
    camFrom = instant || reduce ? 0 : camBlend();
    camTo = 0;
    camT = instant || reduce ? 1 : 0;
    orbitAz = userAz;
    orbitEl = userEl;
    if (instant || reduce) { userAz = 0; userEl = 0; }
    if (instant || reduce) resetCloud();
  }
  if (n === 2) {
    camTo = 1;
    camT = 1;
  }
  if (!same) lastPageAt = performance.now();
  if (reduce || instant) {
    updateCamera();
    if (page !== 2) paintAscii();
  }
}

function updateCamera() {
  const e = camBlend();
  const tweenU = camT >= 1 ? 1 : easeInOut(Math.max(0, Math.min(1, camT)));
  const orbitK = camT >= 1 ? 1 : 1 - tweenU;
  const oAz = camT >= 1 ? userAz : orbitAz * orbitK;
  /* Phones: yaw only — pitch fights the swipe-to-next-page gesture. */
  const oEl = narrow ? 0 : (camT >= 1 ? userEl : orbitEl * orbitK);
  const dist = HERO_CAM.dist + (SCAN_CAM.dist - HERO_CAM.dist) * e;
  /* 开头先沿大视角的朝向拉远，过了约三分之一再抬到俯视 */
  const turn = easeInOut(Math.min(1, Math.max(0, (e - 0.32) / 0.68)));
  const elev = HERO_CAM.elev + (SCAN_CAM.elev - HERO_CAM.elev) * turn + oEl;
  const az = HERO_CAM.az + (SCAN_CAM.az - HERO_CAM.az) * turn + oAz;
  const lookY = HERO_CAM.lookY + (SCAN_CAM.lookY - HERO_CAM.lookY) * turn;
  const lookZ = HERO_CAM.lookZ + (SCAN_CAM.lookZ - HERO_CAM.lookZ) * turn;
  const lookX = HERO_CAM.lookX + (SCAN_CAM.lookX - HERO_CAM.lookX) * e;
  const ce = Math.cos(elev);
  const se = Math.sin(elev);
  camera.position.set(lookX + dist * ce * Math.sin(az), lookY + dist * se, lookZ - dist * ce * Math.cos(az));
  camera.lookAt(lookX, lookY, lookZ);
}

let ptrDown = false;
let dragAxis = null; /* null | "h" | "v" — on phone, lock after first clear swipe */
let downX = 0;
let downY = 0;
ascii.addEventListener("pointerdown", (e) => {
  if (page > 1) return;
  ptrDown = true;
  dragAxis = null;
  downX = e.clientX;
  downY = e.clientY;
  lastX = e.clientX;
  lastY = e.clientY;
  if (narrow) {
    /* Wait for axis; vertical must stay free for page turns. */
    return;
  }
  dragging = true;
  visual.classList.add("is-drag");
  try { ascii.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  e.preventDefault();
});
ascii.addEventListener("pointermove", (e) => {
  if (!ptrDown || page > 1) return;
  if (narrow && dragAxis == null) {
    const adx = Math.abs(e.clientX - downX);
    const ady = Math.abs(e.clientY - downY);
    if (adx < 10 && ady < 10) return;
    if (ady > adx * 1.1) {
      dragAxis = "v";
      return;
    }
    dragAxis = "h";
    dragging = true;
    userEl = 0;
    visual.classList.add("is-drag");
    try { ascii.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  }
  if (narrow && dragAxis === "v") return;
  if (!dragging) return;
  userAz += (e.clientX - lastX) * 0.007;
  if (!narrow) {
    userEl = Math.max(-0.18, Math.min(0.32, userEl - (e.clientY - lastY) * 0.005));
  } else {
    userEl = 0;
  }
  lastX = e.clientX;
  lastY = e.clientY;
  e.preventDefault();
});
function endDrag() {
  ptrDown = false;
  dragAxis = null;
  dragging = false;
  visual.classList.remove("is-drag");
}
ascii.addEventListener("pointerup", (e) => {
  const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
  const wasOrbit = dragging;
  endDrag();
  if (!wasOrbit && moved < 6 && page === 0 && camT >= 1 && hitRobot(e)) startPoke();
});
ascii.addEventListener("pointercancel", endDrag);
ascii.addEventListener("pointermove", (e) => {
  if (dragging) return;
  ascii.style.cursor = page === 0 && camT >= 1 && hitRobot(e) ? "pointer" : "";
});

function tryPage(dir) {
  const now = performance.now();
  if (now - lastPageAt < 1950) return;
  if (dragging) return;
  goPage(page + dir, reduce);
}

function onWheel(e) {
  if (e.ctrlKey) return;
  if (page === 2) {
    if (sheet.scrollTop <= 1 && e.deltaY < 0) {
      e.preventDefault();
      const now = performance.now();
      if (now - wheelAccAt > 220) wheelAcc = 0;
      wheelAccAt = now;
      wheelAcc += e.deltaY;
      if (wheelAcc < -70) { wheelAcc = 0; tryPage(-1); }
    }
    return;
  }
  e.preventDefault();
  const now = performance.now();
  if (now - wheelAccAt > 220) wheelAcc = 0;
  wheelAccAt = now;
  wheelAcc += e.deltaY;
  if (wheelAcc > 70) { wheelAcc = 0; tryPage(1); }
  else if (wheelAcc < -70) { wheelAcc = 0; tryPage(-1); }
}
window.addEventListener("wheel", onWheel, { passive: false });

let touchY = null;
window.addEventListener("touchstart", (e) => {
  if (!e.touches[0] || dragging) return;
  touchY = e.touches[0].clientY;
}, { passive: true });
window.addEventListener("touchmove", (e) => {
  if (touchY == null || dragging) return;
  const y = e.touches[0].clientY;
  const dy = touchY - y;
  /* Sheet: at top, pull down (finger down) returns to scan — same as wheel. */
  if (page === 2) {
    if (sheet.scrollTop > 1) return;
    if (dy < -48) {
      e.preventDefault();
      tryPage(-1);
      touchY = y;
    }
    return;
  }
  if (Math.abs(dy) > 48) {
    e.preventDefault();
    tryPage(dy > 0 ? 1 : -1);
    touchY = y;
  }
}, { passive: false });
window.addEventListener("touchend", () => { touchY = null; });

window.addEventListener("keydown", (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
  if (page === 2 && (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ")) return;
  if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
    e.preventDefault();
    tryPage(1);
  } else if (e.key === "ArrowUp" || e.key === "PageUp") {
    if (page === 2 && sheet.scrollTop > 1) return;
    e.preventDefault();
    tryPage(-1);
  }
});

turnBtn.addEventListener("click", () => tryPage(1));
backBtn.addEventListener("click", () => goPage(page - 1, reduce));
const ctx2 = ascii.getContext("2d", { alpha: false });
let cellsW = 140;
let cellsH = 82;
let pixels = new Uint8Array(4);

function layoutCells() {
  const w = ascii.clientWidth || visual.clientWidth || 700;
  const h = ascii.clientHeight || visual.clientHeight || 640;
  cellsW = Math.max(80, Math.floor(w / 5));
  cellsH = Math.max(60, Math.floor(h / 8));
  const dpr = 2;
  if (ascii.width !== Math.round(w * dpr) || ascii.height !== Math.round(h * dpr)) {
    ascii.width = Math.round(w * dpr);
    ascii.height = Math.round(h * dpr);
  }
  ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
  renderer.setSize(cellsW, cellsH, false);
  camera.aspect = cellsW / cellsH;
  camera.updateProjectionMatrix();
  pixels = new Uint8Array(cellsW * cellsH * 4);
}

function lumOf(r, g, b) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function themeLight() {
  return document.documentElement.getAttribute("data-bs-theme") === "light";
}
function paintAscii() {
  const light = themeLight();
  const paper = light ? 0xf6efe6 : 0x0e0b0b;
  renderer.setClearColor(paper, 1);
  scene.background.setHex(paper);
  key.intensity = light ? 0.7 : 1.85;
  ambient.intensity = light ? 0.48 : 0.36;
  ambient.color.setHex(light ? 0x9b1b2e : 0x5a343c);
  rim.color.setHex(light ? RED : WINE);
  bodyMat.color.setHex(light ? 0x9b1b2e : WINE_LIT);
  eyeMat.color.setHex(light ? 0xf6efe6 : 0x050304);
  camMat.color.setHex(light ? 0x7a1528 : 0xd0808c);
  camLensMat.color.setHex(light ? 0x1a1012 : 0x12090c);
  renderer.render(scene, camera);
  const gl = renderer.getContext();
  gl.readPixels(0, 0, cellsW, cellsH, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  const cssW = ascii.clientWidth || cellsW * 5;
  const cssH = ascii.clientHeight || cellsH * 8;
  const cellW = cssW / cellsW;
  const cellH = cssH / cellsH;
  ctx2.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--bs-body-bg").trim() || "#0e0b0b";
  ctx2.fillRect(0, 0, cssW, cssH);
  const fs = Math.max(7, Math.floor(cellH * 0.95));
  ctx2.font = '600 ' + fs + 'px "IBM Plex Mono", ui-monospace, monospace';
  ctx2.textBaseline = "top";
  ctx2.textAlign = "left";
  const n = RAMP.length - 1;
  const count = cellsW * cellsH;
  const on = new Uint8Array(count);
  const Ls = new Float32Array(count);
  const solid = new Uint8Array(count);

  for (let j = 0; j < cellsH; j += 1) {
    const srcY = cellsH - 1 - j;
    for (let i = 0; i < cellsW; i += 1) {
      const o = (srcY * cellsW + i) * 4;
      const r = pixels[o];
      const g = pixels[o + 1];
      const b = pixels[o + 2];
      const L = lumOf(r / 255, g / 255, b / 255);
      const k = j * cellsW + i;
      Ls[k] = L;
      if (light) {
        // Keep only clearly inked / red voxels — skip pale paper noise.
        if (L > 0.7 && (r - g) < 18) continue;
        if ((r - g) < 10 && L > 0.5) continue;
        on[k] = 1;
        continue;
      }
      if (r < 22 && g < 16 && b < 16 && L < 0.07) continue;
      const wineish = r > 16 && r >= g && r >= b && (r - g) >= 4;
      if (L < 0.038 && !wineish) continue;
      if (wineish || L >= 0.07) on[k] = 1;
    }
  }
  for (let j = 0; j < cellsH; j += 1) {
    for (let i = 0; i < cellsW; i += 1) {
      const k = j * cellsW + i;
      if (!on[k]) continue;
      if (light || Ls[k] >= 0.1) { solid[k] = 1; continue; }
      let neigh = 0;
      if (i > 0 && on[k - 1]) neigh += 1;
      if (i + 1 < cellsW && on[k + 1]) neigh += 1;
      if (j > 0 && on[k - cellsW]) neigh += 1;
      if (j + 1 < cellsH && on[k + cellsW]) neigh += 1;
      if (neigh >= 1) solid[k] = 1;
      else on[k] = 0;
    }
  }
  for (let j = 0; j < cellsH; j += 1) {
    const srcY = cellsH - 1 - j;
    for (let i = 0; i < cellsW; i += 1) {
      const k = j * cellsW + i;
      if (!solid[k]) continue;
      const o = (srcY * cellsW + i) * 4;
      const L = Ls[k];
      let r, g, b;
      if (light) {
        // Opaque crimson — alpha over cream washes to dusty pink.
        const shade = 0.78 + 0.22 * Math.min(1, Math.max(0, (L - 0.04) / 0.45));
        r = Math.round(196 * shade);
        g = Math.round(30 * shade);
        b = Math.round(58 * shade);
      } else {
        r = Math.min(255, Math.round(pixels[o] * 1.06 + 4));
        g = Math.min(255, Math.round(pixels[o + 1] * 1.02));
        b = Math.min(255, Math.round(pixels[o + 2] * 1.02));
      }
      let tt = (L - 0.04) / 0.5;
      if (tt < 0) tt = 0;
      else if (tt > 1) tt = 1;
      tt **= 0.85;
      let idx = Math.round(tt * n);
      if (idx < 1) idx = 1;
      if (idx > n) idx = n;
      let neigh = 0;
      if (i > 0 && solid[k - 1]) neigh += 1;
      if (i + 1 < cellsW && solid[k + 1]) neigh += 1;
      if (j > 0 && solid[k - cellsW]) neigh += 1;
      if (j + 1 < cellsH && solid[k + cellsW]) neigh += 1;
      const interior = neigh >= 3;
      if (light) {
        const pad = interior ? 0.15 : 0.28;
        ctx2.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
        ctx2.fillRect(
          i * cellW + cellW * pad * 0.5,
          j * cellH + cellH * pad * 0.5,
          cellW * (1 - pad),
          cellH * (1 - pad),
        );
        ctx2.fillStyle = "rgb(" + Math.round(r * 0.82) + "," + Math.round(g * 0.82) + "," + Math.round(b * 0.82) + ")";
        ctx2.fillText(RAMP.charAt(idx), i * cellW, j * cellH);
      } else {
        ctx2.fillStyle = "rgba(" + r + "," + g + "," + b + "," + (interior ? "0.52" : "0.78") + ")";
        ctx2.fillRect(i * cellW, j * cellH, cellW, cellH);
        ctx2.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
        ctx2.fillText(RAMP.charAt(idx), i * cellW, j * cellH);
      }
    }
  }
  const showCloud = (page === 1 && camT >= 1) || (page === 0 && camTo === 0 && camT < 1 && (scanElapsed > 0 || scanDone));
  if (showCloud) drawCloudAndRing(cssW, cssH, cellW, cellH, solid, cloudVeil());
}

function cloudVeil() {
  if (!(page === 0 && camTo === 0 && camT < 1)) return 1;
  const u = Math.max(0, Math.min(1, camT));
  return 1 - easeInOut(Math.min(1, u / 0.82));
}

function depth2(x, y, z) {
  const dx = x - camera.position.x;
  const dy = y - camera.position.y;
  const dz = z - camera.position.z;
  return dx * dx + dy * dy + dz * dz;
}
function dotAt(x, y, z, cssW, cssH, cellW, cellH, solid, radius, color, coverRobot) {
  proj.set(x, y, z).project(camera);
  if (proj.z < -1 || proj.z > 1) return;
  const sx = (proj.x * 0.5 + 0.5) * cssW;
  const sy = (-proj.y * 0.5 + 0.5) * cssH;
  const cx = Math.floor(sx / cellW);
  const cy = Math.floor(sy / cellH);
  if (cx < 0 || cy < 0 || cx >= cellsW || cy >= cellsH) return;
  if (solid[cy * cellsW + cx] && !coverRobot) return;
  ctx2.fillStyle = color;
  ctx2.fillRect(cx * cellW, cy * cellH, Math.max(cellW * 0.72, radius), Math.max(cellH * 0.72, radius));
}
const drawOrder = [];
function drawCloudAndRing(cssW, cssH, cellW, cellH, solid, veil) {
  const light = themeLight();
  const fadeMul = veil == null ? 1 : veil;
  if (fadeMul <= 0.02) return;
  drawOrder.length = 0;
  for (let i = 0; i < cloudPts.length; i += 1) if (revealed[i]) drawOrder.push(i);
  drawOrder.sort((a, b) => {
    const pa = cloudPts[a];
    const pb = cloudPts[b];
    return depth2(pb.x, pb.y, pb.z) - depth2(pa.x, pa.y, pa.z);
  });
  // Slightly inflate robot depth so nearby props (chairs) correctly paint over the body.
  const robotD = depth2(clawdGroup.position.x, clawdGroup.position.y + 0.9, clawdGroup.position.z) * 1.08;
  for (let n = 0; n < drawOrder.length; n += 1) {
    const p = cloudPts[drawOrder[n]];
    if (p.dist > 0.6 + fadeMul * (SCAN_RANGE_MAX + 1.5)) continue;
    const fade = (0.62 + 0.38 * (1 - Math.max(0, Math.min(1, p.dist / 28)))) * fadeMul;
    const color = light
      ? (p.kind === "prop"
        ? "rgba(155, 27, 46," + fade.toFixed(3) + ")"
        : p.kind === "wall"
          ? "rgba(122, 20, 36," + fade.toFixed(3) + ")"
          : "rgba(196, 30, 58," + fade.toFixed(3) + ")")
      : (p.kind === "prop"
        ? "rgba(232, 168, 176," + fade.toFixed(3) + ")"
        : p.kind === "wall"
          ? "rgba(214, 106, 118," + fade.toFixed(3) + ")"
          : "rgba(184, 62, 78," + fade.toFixed(3) + ")");
    const propD = depth2(p.x, p.y, p.z);
    const cover = p.kind === "prop" ? propD < robotD : propD < robotD * 0.98;
    dotAt(p.x, p.y, p.z, cssW, cssH, cellW, cellH, solid, p.kind === "grid" ? 1.4 : 1.8, color, cover);
  }
  if (!ringLine.visible) return;
  const radius = scanRange;
  const dots = Math.max(140, Math.round(radius * 9));
  for (let i = 0; i < dots; i += 1) {
    const a = (i / dots) * Math.PI * 2;
    dotAt(Math.sin(a) * radius, 0.03, Math.cos(a) * radius, cssW, cssH, cellW, cellH, solid, 2.2, light ? "rgba(196, 30, 58," + (0.95 * fadeMul).toFixed(3) + ")" : "rgba(237, 114, 131," + (0.95 * fadeMul).toFixed(3) + ")");
  }
  if (scanDone) return;
  const n = Math.max(40, Math.round(radius * 7));
  for (let i = 1; i <= n; i += 1) {
    const f = i / n;
    dotAt(
      spokePos[0] + (spokePos[3] - spokePos[0]) * f,
      spokePos[1] + (spokePos[4] - spokePos[1]) * f,
      spokePos[2] + (spokePos[5] - spokePos[2]) * f,
      cssW, cssH, cellW, cellH, solid, 2,
      "rgba(255, 150, 165," + ((1 - f * 0.35) * fadeMul).toFixed(2) + ")",
    );
  }
}

function applyScan(dt) {
  const scanning = page === 1 && camT >= 1;
  if (!scanning) {
    scanWasActive = false;
    const zoomingHome = page === 0 && camTo === 0 && camT < 1;
    if (!zoomingHome && !(page === 1 && scanDone && camT >= 1)) ringLine.visible = false;
    return;
  }
  if (scanDone) {
    ringLine.visible = true;
    scanRange = SCAN_RANGE_MAX;
    return;
  }
  if (!scanWasActive) {
    /* Hold the parked pose for this frame so the sweep does not skip ahead. */
    scanWasActive = true;
    scanHeadBlend = 1;
    scanBodyFrom = SCAN_FACE0;
    scanHeadFrom = 0;
    scanPitchFrom = -0.18;
    scanFacing = SCAN_FACE0;
    scanHeadLocal = 0;
    scanPitch = -0.18;
    scanElapsed = 0;
    scanRange = 0;
    walkPos.x = 0;
    walkPos.z = 0;
    walkHeading = SCAN_FACE0;
    ringLine.visible = false;
    return;
  }
  scanElapsed += dt;
  scanHeadBlend = Math.min(1, scanHeadBlend + dt / 0.65);
  const t = scanElapsed;
  const layer = t < LAYER_TIME ? 0 : 1;
  const local = layer === 0 ? t / LAYER_TIME : Math.min(1, (t - LAYER_TIME) / LAYER_TIME);
  const grow = layer === 0 ? local : 1;
  const intro = Math.min(1, t / 0.45);
  const range = intro * (3.2 + easeInOut(grow) * (SCAN_RANGE_MAX - 3.2));
  const twoPi = Math.PI * 2;
  /* Sweep always starts at SCAN_FACE0 and turns in place. */
  const turns = SCAN_FACE0 + (t / LAYER_TIME) * twoPi;
  const bl = easeInOut(scanHeadBlend);
  scanFacing = scanBodyFrom * (1 - bl) + turns * bl;
  scanHeadLocal = scanHeadFrom * (1 - bl);
  scanPitch = scanPitchFrom * (1 - bl) + (-0.18) * bl;
  const aim = scanFacing + scanHeadLocal;
  scanRange = range;
  scanYaw = aim;
  ringLine.visible = true;
  const sweep = Math.max(0, Math.min(twoPi, aim - layer * twoPi));
  for (let i = 0; i < cloudPts.length; i += 1) {
    if (revealed[i]) continue;
    const pt = cloudPts[i];
    const ptLayer = pt.y <= LAYER_SPLIT ? 0 : 1;
    if (ptLayer < layer) { revealed[i] = 1; continue; }
    if (ptLayer > layer || pt.dist > range) continue;
    let fromStart = pt.ang - Math.PI;
    fromStart %= twoPi;
    if (fromStart < 0) fromStart += twoPi;
    if (fromStart <= sweep + 0.1) revealed[i] = 1;
  }
  if (t >= LAYER_TIME * 2) {
    scanDone = true;
    scanRange = SCAN_RANGE_MAX;
    revealed.fill(1);
  }
}

const lensWorld = new THREE.Vector3();
function syncSpoke() {
  camLens.updateWorldMatrix(true, false);
  camLens.getWorldPosition(lensWorld);
  const aim = scanFacing + scanHeadLocal;
  spokePos[0] = lensWorld.x;
  spokePos[1] = lensWorld.y;
  spokePos[2] = lensWorld.z;
  spokePos[3] = -Math.sin(aim) * scanRange;
  spokePos[4] = 0.04;
  spokePos[5] = -Math.cos(aim) * scanRange;
}
function angDiff(a, b) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
/* 扫描完成后：2 秒后开始按预设路线随机巡游；离开小视角时缓慢回到原点 */
function updateWalk(dt) {
  const inView = page === 1 && camT >= 1 && scanDone;
  if (!inView) {
    walking = false;
    /* Pose settle during cam tween is handled in applyIdle; only ease after landing. */
    if (page === 0 && camT >= 1) {
      const k = 1 - Math.exp(-dt * 2.4);
      walkPos.x -= walkPos.x * k;
      walkPos.z -= walkPos.z * k;
      walkHeading += angDiff(0, walkHeading) * k;
      walkRoute = null;
    }
    return;
  }
  walkTimer += dt;
  if (walkTimer < WALK_DELAY || reduce) return;
  if (!walkRoute) {
    if (walkPause > 0) {
      walkPause -= dt;
      walking = false;
      return;
    }
    let pick = Math.floor(Math.random() * ROUTES.length);
    if (pick === walkLast) pick = (pick + 1) % ROUTES.length;
    walkLast = pick;
    walkRoute = ROUTES[pick];
    walkIndex = 0;
  }
  const wp = walkRoute[walkIndex];
  const dx = wp[0] - walkPos.x;
  const dz = wp[1] - walkPos.z;
  const dist = Math.hypot(dx, dz);
  const step = WALK_SPEED * dt;
  if (dist <= step) {
    walkPos.x = wp[0];
    walkPos.z = wp[1];
    walkIndex += 1;
    if (walkIndex >= walkRoute.length) {
      walkRoute = null;
      walkPause = 1.2 + Math.random() * 2.2;
      walking = false;
    }
    return;
  }
  walking = true;
  walkPos.x += (dx / dist) * step;
  walkPos.z += (dz / dist) * step;
  const want = Math.atan2(-dx, -dz);
  walkHeading += angDiff(want, walkHeading) * (1 - Math.exp(-dt * 6));
  walkPhase += dt * 8.5;
}

const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function hitRobot(e) {
  const r = ascii.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.intersectObject(clawdGroup, true).length > 0;
}
let pokeLast = -1;
let clockNow = 0;
function startPoke() {
  if (poke) return;
  let type = Math.floor(Math.random() * 3);
  if (type === pokeLast) type = (type + 1) % 3;
  pokeLast = type;
  poke = { type, t0: clockNow, dur: [1.7, 2.1, 1.6][type] };
}

function applyIdle(t) {
  clockNow = t;
  if (reduce) {
    clawdGroup.rotation.set(0, 0, 0);
    clawdGroup.position.set(0, 0, 0);
    headRig.rotation.x = 0;
    if (!(page === 1 && camT >= 1)) headRig.rotation.y = 0;
    dish.rotation.y = 0;
    return;
  }
  const tweening = camT < 1 && page <= 1;
  const scanning = page === 1 && camT >= 1 && !scanDone;
  const onScanPad = page === 1 && camT >= 1;
  let y;
  let rz;
  let ry;
  let dishSpin = t * 1.1;
  let hx;
  let hy;
  let px;
  let pz;
  if (tweening) {
    /* Same clock as the camera. u=0 is the snapped pose, so the first frame does not pop. */
    const u = easeInOut(Math.max(0, Math.min(1, camT)));
    const toScan = camTo >= 0.5;
    const faceTo = toScan ? SCAN_FACE0 : 0;
    px = poseFrom.x * (1 - u);
    pz = poseFrom.z * (1 - u);
    y = poseFrom.y * (1 - u);
    ry = poseFrom.ry + angDiff(faceTo, poseFrom.ry) * u;
    hy = poseFrom.hy * (1 - u);
    hx = toScan
      ? poseFrom.hx + (-0.18 - poseFrom.hx) * u
      : poseFrom.hx * (1 - u);
    rz = poseFrom.rz * (1 - u);
    dishSpin = t * 1.1;
    walkPos.x = px;
    walkPos.z = pz;
    walkHeading = ry;
  } else {
    const sk = scanning ? (1 - scanHeadBlend) * 0.35 : walking ? 0.2 : 1;
    const bob = walking ? Math.abs(Math.sin(walkPhase)) * 0.16 : 0;
    const tilt = walking ? Math.sin(walkPhase) * 0.07 : 0;
    y = scanning ? 0 : Math.sin(t * 1.35) * 0.07 * Math.max(sk, 0.4) + bob;
    rz = Math.sin(t * 0.72) * 0.1 * sk + tilt;
    ry = onScanPad && !scanDone ? scanFacing
      : onScanPad && walking ? walkHeading
      : onScanPad ? walkHeading + Math.sin(t * 0.33) * 0.15 * sk
      : walkHeading + Math.sin(t * 0.33) * 0.4 * sk;
    if (scanning) {
      hy = scanHeadLocal;
      hx = scanPitch;
    } else {
      hy = Math.sin(t * 0.52) * 0.7 + Math.sin(t * 0.16) * 0.28;
      hx = Math.sin(t * 0.86) * 0.14 + (Math.sin(t * 0.27) > 0.9 ? -0.22 : 0);
      if (walking) hy = Math.sin(t * 1.3) * 0.35;
      if (onScanPad && !walking) {
        hy *= 0.45;
        hx *= 0.6;
      }
    }
    px = onScanPad && !walking && !scanDone ? 0
      : walkPos.x + (onScanPad && !walking ? 0 : Math.sin(t * 0.42) * 0.16 * sk);
    pz = onScanPad && !walking && !scanDone ? 0 : walkPos.z;
  }
  if (poke && !tweening) {
    const p = (t - poke.t0) / poke.dur;
    if (p >= 1) {
      poke = null;
    } else {
      const e = Math.sin(p * Math.PI);
      if (poke.type === 0) {
        y += Math.sin(p * Math.PI) * 0.75;
        ry += easeInOut(p) * Math.PI * 2;
        dishSpin += p * 40;
        hx = -0.25 * e;
      } else if (poke.type === 1) {
        rz += Math.sin(p * Math.PI * 10) * 0.24 * e;
        y += Math.abs(Math.sin(p * Math.PI * 5)) * 0.16;
        hy = Math.sin(p * Math.PI * 6) * 0.95 * e;
        hx = Math.sin(p * Math.PI * 10) * 0.2 * e;
        px += Math.sin(p * Math.PI * 5) * 0.12 * e;
      } else {
        y += Math.abs(Math.sin(p * Math.PI * 2)) * 0.55 * (1 - p * 0.35);
        hx = -0.55 * e;
        hy = 0;
        dishSpin += p * 60;
        rz += Math.sin(p * Math.PI * 4) * 0.12 * e;
      }
    }
  }
  clawdGroup.position.set(px, y, pz);
  clawdGroup.rotation.z = rz;
  clawdGroup.rotation.y = ry;
  dish.rotation.y = dishSpin;
  headRig.rotation.y = hy;
  headRig.rotation.x = hx;
  if (scanning) syncSpoke();
}

function tick(now) {
  const dt = Math.min(0.05, (now - lastTick) / 1000);
  lastTick = now;
  if (camT < 1) {
    camT = Math.min(1, camT + (dt * 1000) / (reduce ? 1 : TWEEN_MS));
    if (camT >= 1) { userAz = 0; userEl = 0; }
  }
  if (page === 0 && camTo === 0 && camT >= 1 && (scanElapsed > 0 || scanDone)) resetCloud();
  const t = (now - clockStart) / 1000;
  updateWalk(dt);
  applyScan(dt);
  applyIdle(t);
  updateCamera();
  if (page !== 2) paintAscii();
  requestAnimationFrame(tick);
}

function ready() {
  layoutCells();
  goPage(0, true);
  applyIdle(0.6);
  updateCamera();
  paintAscii();
  document.documentElement.classList.add("is-ready");
  requestAnimationFrame(tick);
}

new ResizeObserver(() => {
  layoutCells();
  updateCamera();
  if (page !== 2) paintAscii();
}).observe(visual);

Promise.race([
  (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve(),
  new Promise((r) => { setTimeout(r, 1400); }),
]).then(ready).catch(ready);

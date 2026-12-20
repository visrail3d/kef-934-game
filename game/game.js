const glCanvas = document.getElementById("glCanvas");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status-text");
const sectorEl = document.getElementById("sector-text");
const objectiveEl = document.getElementById("objective-text");
const muteBtn = document.getElementById("mute-btn");
const renderModeBtn = document.getElementById("render-mode-btn");
const restartBtn = document.getElementById("restart-btn");
const pauseBtn = document.getElementById("pause-btn");

const titleOverlay = document.getElementById("title-overlay");
const startBtn = document.getElementById("start-btn");
const pauseOverlay = document.getElementById("pause-overlay");
const pauseMetaEl = pauseOverlay ? pauseOverlay.querySelector(".terminal-meta") : null;
const resumeBtn = document.getElementById("resume-btn");
const pauseRestartBtn = document.getElementById("pause-restart-btn");
const resultOverlay = document.getElementById("result-overlay");
const resultMeta = document.getElementById("result-meta");
const resultTitle = document.getElementById("result-title");
const resultSubtitle = document.getElementById("result-subtitle");
const statTimeEl = document.getElementById("stat-time");
const statAlertsEl = document.getElementById("stat-alerts");
const statRankEl = document.getElementById("stat-rank");
const retryBtn = document.getElementById("retry-btn");

const touchLeftBtn = document.getElementById("touch-left");
const touchRightBtn = document.getElementById("touch-right");
const touchHideBtn = document.getElementById("touch-hide");
const touchHackBtn = document.getElementById("touch-hack");
const touchImpulseBtn = document.getElementById("touch-impulse");

const PPM = 128; // 128 pixels = 1 meter (единый масштаб с Blender SKILL.md)
let worldWidth = 2800;
const GROUND_Y = 540;

// --- Автоподгрузка спрайтов и карт нормалей (*_N.png) из game/assets/sprites/ ---
const spriteFiles = {
  station: "assets/sprites/PROP_Station_KEF934.png",
  playerIdle: "assets/sprites/CHR_ServiceUnit_idle.png",
  playerHide: "assets/sprites/CHR_ServiceUnit_hide.png",
  playerMove: "assets/sprites/CHR_ServiceUnit_move_sheet.png",
  playerHack: "assets/sprites/CHR_ServiceUnit_hack_sheet.png",
  drone: "assets/sprites/CHR_PatrolDrone.png",
  floor: "assets/sprites/ENV_ConcreteFloor.png",
  floorVar1: "assets/sprites/ENV_ConcreteFloor_var1.png",
  wall: "assets/sprites/ENV_BrutalistWall.png",
  wallVar1: "assets/sprites/ENV_BrutalistWall_var1.png",
  wallVar2: "assets/sprites/ENV_BrutalistWall_var2.png",
  doorClosed: "assets/sprites/ENV_BlastDoor_closed.png",
  doorOpen: "assets/sprites/ENV_BlastDoor_open.png",
  doorOpenSheet: "assets/sprites/ENV_BlastDoor_open_sheet.png",
  crate: "assets/sprites/PROP_CoverCrate.png",
  lamp: "assets/sprites/PROP_OverheadLamp.png",
};

const normalFiles = {
  playerIdle: "assets/sprites/CHR_ServiceUnit_idle_N.png",
  playerHide: "assets/sprites/CHR_ServiceUnit_hide_N.png",
  playerMove: "assets/sprites/CHR_ServiceUnit_move_sheet_N.png",
  playerHack: "assets/sprites/CHR_ServiceUnit_hack_sheet_N.png",
  drone: "assets/sprites/CHR_PatrolDrone_N.png",
  floor: "assets/sprites/ENV_ConcreteFloor_N.png",
  floorVar1: "assets/sprites/ENV_ConcreteFloor_var1_N.png",
  wall: "assets/sprites/ENV_BrutalistWall_N.png",
  wallVar1: "assets/sprites/ENV_BrutalistWall_var1_N.png",
  wallVar2: "assets/sprites/ENV_BrutalistWall_var2_N.png",
  doorClosed: "assets/sprites/ENV_BlastDoor_closed_N.png",
  doorOpen: "assets/sprites/ENV_BlastDoor_open_N.png",
  doorOpenSheet: "assets/sprites/ENV_BlastDoor_open_sheet_N.png",
  crate: "assets/sprites/PROP_CoverCrate_N.png",
  lamp: "assets/sprites/PROP_OverheadLamp_N.png",
};

// --- Конфигурация кампании из 3 секторов (v1.7) ---
const LEVELS = [
  {
    id: "SECTOR 09",
    title: "SECTOR 09 // ВХОДНОЙ ШЛЮЗ",
    briefing: "Перезапусти 2 станции сброса давления, скрываясь от сканеров дронов, и пройди в эвакуационный шлюз.",
    worldWidth: 2800,
    doorX: 2600,
    lampColor: [0.42, 0.88, 0.98],
    lampConeRGB: "110, 210, 225",
    dustRGB: "175, 232, 240",
    lampTubeTint: null,
    ambientTint: [1.0, 1.0, 1.0],
    clearRGB: [0.035, 0.047, 0.062],
    farSkyMid: "#0b1620",
    farSkyLow: "#122330",
    farRimRGB: "92, 175, 200",
    farFogRGB: "18, 36, 48",
    badgeClass: "",
    stations: [
      { id: "PUMP A", x: 1180 },
      { id: "PUMP B", x: 2130 },
    ],
    crates: [460, 960, 1470, 1940, 2300],
    drones: [
      { x: 640, y: 170, minX: 430, maxX: 1120, speed: 125, dir: 1, coneW: 210, scanSpeed: 4.4 },
      { x: 1850, y: 165, minX: 1420, maxX: 2380, speed: 155, dir: -1, coneW: 230, scanSpeed: 4.6 },
    ],
    lamps: [240, 740, 1240, 1740, 2240, 2600],
    steamVents: [330, 870, 1620, 2430],
    faultyLampIdx: 2,
    escapeTime: 18.0,
    skillCheckWidth: 0.20,
    skillCheckSpeed: 1.32,
    sRankTime: 38,
    wallPattern: ["wall", "wallVar1", "wall", "wallVar2", "wallVar1", "wall", "wallVar2"],
    floorPattern: ["floor", "floorVar1", "floor", "floor", "floorVar1", "floor", "floorVar1", "floor", "floor", "floorVar1", "floor", "floor"],
  },
  {
    id: "SECTOR 10",
    title: "SECTOR 10 // РЕАКТОРНЫЙ КОРИДОР",
    briefing: "Удлинённый реакторный тракт: 3 станции KEF-934, 3 патрульных дрона и ускоренная калибровка.",
    worldWidth: 3760,
    doorX: 3560,
    lampColor: [0.98, 0.74, 0.28],
    lampConeRGB: "242, 184, 72",
    dustRGB: "252, 220, 148",
    lampTubeTint: "rgba(246, 182, 54, 0.64)",
    ambientTint: [1.06, 0.96, 0.84],
    clearRGB: [0.050, 0.043, 0.032],
    farSkyMid: "#1a150f",
    farSkyLow: "#261d12",
    farRimRGB: "225, 170, 72",
    farFogRGB: "48, 36, 18",
    badgeClass: "sector-amber",
    stations: [
      { id: "REACTOR A", x: 1140 },
      { id: "REACTOR B", x: 2140 },
      { id: "REACTOR C", x: 3080 },
    ],
    crates: [460, 900, 1400, 1880, 2400, 2840, 3320],
    drones: [
      { x: 660, y: 170, minX: 410, maxX: 1180, speed: 138, dir: 1, coneW: 215, scanSpeed: 4.8 },
      { x: 1840, y: 162, minX: 1360, maxX: 2360, speed: 170, dir: -1, coneW: 230, scanSpeed: 5.2 },
      { x: 2960, y: 168, minX: 2420, maxX: 3400, speed: 152, dir: 1, coneW: 225, scanSpeed: 5.0 },
    ],
    lamps: [240, 720, 1200, 1680, 2160, 2640, 3120, 3560],
    steamVents: [340, 1020, 1640, 2280, 2960, 3420],
    faultyLampIdx: 3,
    escapeTime: 20.0,
    skillCheckWidth: 0.18,
    skillCheckSpeed: 1.56,
    sRankTime: 56,
    wallPattern: ["wallVar1", "wall", "wallVar2", "wall", "wallVar2", "wallVar1", "wall", "wallVar1"],
    floorPattern: ["floor", "floor", "floorVar1", "floor", "floorVar1", "floorVar1", "floor", "floor", "floorVar1", "floor"],
  },
  {
    id: "SECTOR 11",
    title: "SECTOR 11 // ЯДРО СИСТЕМЫ",
    briefing: "Ядро комплекса: 3 станции, 4 дрона с плотным перекрытием, узкое окно калибровки и сжатый таймер побега.",
    worldWidth: 4040,
    doorX: 3840,
    lampColor: [0.78, 0.36, 0.98],
    lampConeRGB: "190, 92, 245",
    dustRGB: "226, 170, 255",
    lampTubeTint: "rgba(186, 78, 245, 0.64)",
    ambientTint: [1.02, 0.86, 1.12],
    clearRGB: [0.048, 0.032, 0.062],
    farSkyMid: "#150e22",
    farSkyLow: "#22132e",
    farRimRGB: "184, 96, 232",
    farFogRGB: "42, 22, 54",
    badgeClass: "sector-violet",
    stations: [
      { id: "CORE A", x: 1120 },
      { id: "CORE B", x: 2220 },
      { id: "CORE C", x: 3200 },
    ],
    crates: [440, 880, 1380, 1940, 2500, 2940, 3480],
    drones: [
      { x: 640, y: 170, minX: 400, maxX: 1260, speed: 150, dir: 1, coneW: 220, scanSpeed: 5.2 },
      { x: 1740, y: 164, minX: 1180, maxX: 2280, speed: 175, dir: -1, coneW: 230, scanSpeed: 5.6 },
      { x: 2660, y: 168, minX: 2120, maxX: 3260, speed: 165, dir: 1, coneW: 230, scanSpeed: 5.5 },
      { x: 3540, y: 162, minX: 3040, maxX: 3730, speed: 182, dir: -1, coneW: 235, scanSpeed: 6.0 },
    ],
    lamps: [240, 690, 1140, 1590, 2040, 2490, 2940, 3390, 3840],
    steamVents: [320, 990, 1620, 2350, 3070, 3660],
    faultyLampIdx: 4,
    escapeTime: 16.0,
    skillCheckWidth: 0.14,
    skillCheckSpeed: 1.72,
    sRankTime: 62,
    wallPattern: ["wallVar2", "wall", "wallVar1", "wallVar2", "wall", "wallVar1", "wall", "wallVar2", "wallVar1"],
    floorPattern: ["floorVar1", "floor", "floor", "floorVar1", "floor", "floorVar1", "floor", "floorVar1", "floor"],
  },
];

// Детерминированные массивы тайлов текущего сектора (перестраиваются в loadLevel)
let wallTileKeys = [];
let floorTileKeys = [];

function buildDeterministicTileArrays(lvl) {
  const wPat = lvl.wallPattern;
  const fPat = lvl.floorPattern;
  const wallCount = Math.ceil((lvl.worldWidth * 0.65 + 2048) / 512) + 4;
  const floorCount = Math.ceil((lvl.worldWidth + 1024) / 256) + 2;

  wallTileKeys = new Array(wallCount);
  for (let i = 0; i < wallCount; i++) {
    wallTileKeys[i] = wPat[i % wPat.length];
  }
  floorTileKeys = new Array(floorCount);
  for (let i = 0; i < floorCount; i++) {
    floorTileKeys[i] = fPat[i % fPat.length];
  }
}

function getWallTileKey(tileIdx) {
  const n = wallTileKeys.length;
  if (n === 0) return "wall";
  const key = wallTileKeys[((tileIdx % n) + n) % n];
  return isReady(key) ? key : "wall";
}

function getFloorTileKey(tileIdx) {
  const n = floorTileKeys.length;
  if (n === 0) return "floor";
  const key = floorTileKeys[((tileIdx % n) + n) % n];
  return isReady(key) ? key : "floor";
}

// Офскрин-канвас для дальнего параллакс-фона (0.3x), видимого сквозь прозрачные окна стен
const farBgCanvas = document.createElement("canvas");
farBgCanvas.width = 640;
farBgCanvas.height = 320;
const farBgCtx = farBgCanvas.getContext("2d");

const sprites = {};
for (const [key, src] of Object.entries(spriteFiles)) {
  const img = new Image();
  img.src = src;
  sprites[key] = img;
}

const normalSprites = {};
for (const [key, src] of Object.entries(normalFiles)) {
  const img = new Image();
  img.src = src;
  normalSprites[key] = img;
}

function isReady(key) {
  const img = sprites[key];
  return img && img.complete && img.naturalWidth > 0;
}

// --- WebGL 2.5D Normal-Mapped Renderer + Debug Modes ([N]) ---
const glRenderer = typeof WebGLLightingRenderer === "function"
  ? new WebGLLightingRenderer(glCanvas)
  : { available: false, debugMode: 0, syncSprite: () => false, hasSprite: () => false, setDebugMode: () => {}, setSectorPalette: () => {}, endFrame: () => {} };

const RENDER_MODE_LABELS = ["LIT 2.5D", "NORMAL MAP", "UNLIT"];
let renderMode = 0; // 0 = LIT 2.5D, 1 = NORMAL BUFFER, 2 = UNLIT

function updateRenderModeUI() {
  if (!renderModeBtn) return;
  if (!glRenderer.available) {
    renderModeBtn.textContent = "[N] 2D FALLBACK";
    renderModeBtn.classList.remove("debug-normal", "debug-unlit");
    renderModeBtn.classList.add("muted");
    return;
  }
  renderModeBtn.classList.remove("muted", "debug-normal", "debug-unlit");
  renderModeBtn.textContent = `[N] РЕЖИМ: ${RENDER_MODE_LABELS[renderMode]}`;
  if (renderMode === 1) renderModeBtn.classList.add("debug-normal");
  if (renderMode === 2) renderModeBtn.classList.add("debug-unlit");
}

function cycleRenderMode() {
  if (!glRenderer.available) return;
  renderMode = (renderMode + 1) % 3;
  glRenderer.setDebugMode(renderMode);
  updateRenderModeUI();
}

if (renderModeBtn) {
  renderModeBtn.addEventListener("click", () => {
    cycleRenderMode();
    renderModeBtn.blur();
  });
}

function syncWebGLSprites() {
  if (!glRenderer.available) return;
  for (const key of Object.keys(spriteFiles)) {
    const sobelStrength = key === "station" ? 2.4 : 1.8;
    glRenderer.syncSprite(key, sprites[key], normalSprites[key] || null, sobelStrength);
    if (!glRenderer.available) {
      updateRenderModeUI();
      break;
    }
  }
}

updateRenderModeUI();

// --- Процедурный звук (Web Audio API) ---
const AudioEngine = (() => {
  let actx = null;
  let masterGain = null;
  let noiseBuffer = null;
  let unlocked = false;
  let muted = false;

  function updateMuteUI() {
    if (!muteBtn) return;
    muteBtn.textContent = muted ? "[M] ЗВУК: ВЫКЛ" : "[M] ЗВУК: ВКЛ";
    muteBtn.classList.toggle("muted", muted);
  }

  function createNoiseBuffer(context) {
    const length = context.sampleRate * 2;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function startAmbientHum() {
    const humGain = actx.createGain();
    humGain.gain.value = 0.11;

    const lp = actx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 135;

    const osc1 = actx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = 55;

    const osc2 = actx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.value = 82.4;

    const osc2Gain = actx.createGain();
    osc2Gain.gain.value = 0.25;

    osc1.connect(lp);
    osc2.connect(osc2Gain);
    osc2Gain.connect(lp);
    lp.connect(humGain);
    humGain.connect(masterGain);

    // Тихий фоновый поток вентиляции
    const ventSrc = actx.createBufferSource();
    ventSrc.buffer = noiseBuffer;
    ventSrc.loop = true;

    const ventFilter = actx.createBiquadFilter();
    ventFilter.type = "bandpass";
    ventFilter.frequency.value = 260;
    ventFilter.Q.value = 1.6;

    const ventGain = actx.createGain();
    ventGain.gain.value = 0.025;

    ventSrc.connect(ventFilter);
    ventFilter.connect(ventGain);
    ventGain.connect(masterGain);

    osc1.start();
    osc2.start();
    ventSrc.start();
  }

  function unlock() {
    if (unlocked) {
      if (actx && actx.state === "suspended") actx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      actx = new AudioCtx();
      masterGain = actx.createGain();
      masterGain.gain.value = muted ? 0 : 0.72;
      masterGain.connect(actx.destination);
      noiseBuffer = createNoiseBuffer(actx);
      startAmbientHum();
      unlocked = true;
    } catch (_) {
      // Игнорируем ограничения браузера
    }
  }

  function toggleMute() {
    muted = !muted;
    unlock();
    if (masterGain && actx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, actx.currentTime, 0.03);
      if (isPaused && actx.state === "running") {
        actx.suspend().catch(() => {});
      }
    }
    updateMuteUI();
  }

  function pauseAudio() {
    if (actx && actx.state === "running") {
      actx.suspend().catch(() => {});
    }
  }

  function resumeAudio() {
    if (actx && actx.state === "suspended" && !muted) {
      actx.resume().catch(() => {});
    }
  }

  function playHackPulse(progress) {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = "triangle";
    const baseFreq = 500 + progress * 340;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  function playPressureRelease() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;

    // Пневматическое шипение сброса давления
    const hiss = actx.createBufferSource();
    hiss.buffer = noiseBuffer;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2400, now);
    bp.frequency.exponentialRampToValueAtTime(520, now + 0.55);
    bp.Q.value = 1.2;

    const hGain = actx.createGain();
    hGain.gain.setValueAtTime(0.001, now);
    hGain.gain.linearRampToValueAtTime(0.24, now + 0.03);
    hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    hiss.connect(bp);
    bp.connect(hGain);
    hGain.connect(masterGain);
    hiss.start(now);
    hiss.stop(now + 0.6);

    // Подтверждающий двухтональный сигнал станции
    [660, 990].forEach((freq, idx) => {
      const t = now + 0.06 + idx * 0.09;
      const osc = actx.createOscillator();
      const g = actx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.13, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  function playAlarmBeep(alertLevel) {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const lp = actx.createBiquadFilter();
    const g = actx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(860 + alertLevel * 440, now);
    lp.type = "lowpass";
    lp.frequency.value = 2100;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09 + alertLevel * 0.06, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  function playDoorOpen() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;

    // Тяжелый низкий ход створок шлюза
    const rumble = actx.createOscillator();
    const rGain = actx.createGain();
    rumble.type = "sawtooth";
    rumble.frequency.setValueAtTime(92, now);
    rumble.frequency.exponentialRampToValueAtTime(42, now + 0.85);

    const lp = actx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 180;

    rGain.gain.setValueAtTime(0.001, now);
    rGain.gain.linearRampToValueAtTime(0.26, now + 0.08);
    rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

    rumble.connect(lp);
    lp.connect(rGain);
    rGain.connect(masterGain);
    rumble.start(now);
    rumble.stop(now + 0.92);

    // Пневматический выдох шлюза
    const air = actx.createBufferSource();
    air.buffer = noiseBuffer;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1100, now);
    bp.frequency.exponentialRampToValueAtTime(280, now + 0.75);
    const aGain = actx.createGain();
    aGain.gain.setValueAtTime(0.001, now);
    aGain.gain.linearRampToValueAtTime(0.16, now + 0.05);
    aGain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
    air.connect(bp);
    bp.connect(aGain);
    aGain.connect(masterGain);
    air.start(now);
    air.stop(now + 0.8);

    // Сигнал разблокировки
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const t = now + 0.12 + idx * 0.08;
      const osc = actx.createOscillator();
      const g = actx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  function playCaught() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const g = actx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.45);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  function playWin() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    [440, 554.37, 659.25, 880].forEach((freq, idx) => {
      const t = now + idx * 0.09;
      const osc = actx.createOscillator();
      const g = actx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  function playSparkCrackle() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const bursts = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < bursts; i++) {
      const t = now + i * (0.028 + Math.random() * 0.03);
      const src = actx.createBufferSource();
      src.buffer = noiseBuffer;
      const hp = actx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.value = 3400 + Math.random() * 2600;
      hp.Q.value = 2.4;
      const g = actx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.036);
      src.connect(hp);
      hp.connect(g);
      g.connect(masterGain);
      src.start(t, Math.random() * 1.5, 0.04);
    }
  }

  function playSirenPulse() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const lp = actx.createBiquadFilter();
    const g = actx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.linearRampToValueAtTime(590, now + 0.48);
    osc.frequency.linearRampToValueAtTime(310, now + 1.05);

    lp.type = "lowpass";
    lp.frequency.value = 720;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.14);
    g.gain.setValueAtTime(0.075, now + 0.72);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

    osc.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 1.14);
  }

  function playDoorSeal() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const g = actx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.55);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.6);

    const thud = actx.createBufferSource();
    thud.buffer = noiseBuffer;
    const lp = actx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 420;
    const tg = actx.createGain();
    tg.gain.setValueAtTime(0.24, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    thud.connect(lp);
    lp.connect(tg);
    tg.connect(masterGain);
    thud.start(now, 0, 0.35);
  }

  function playSkillSuccess() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    [740, 1175].forEach((freq, idx) => {
      const t = now + idx * 0.065;
      const osc = actx.createOscillator();
      const g = actx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.15, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  function playSkillFail() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    // Резкий сигнал ошибки + громкий выброс пара
    const osc = actx.createOscillator();
    const g = actx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.26);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.3);

    const hiss = actx.createBufferSource();
    hiss.buffer = noiseBuffer;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2900, now);
    bp.frequency.exponentialRampToValueAtTime(700, now + 0.45);
    bp.Q.value = 0.9;
    const hg = actx.createGain();
    hg.gain.setValueAtTime(0.001, now);
    hg.gain.linearRampToValueAtTime(0.28, now + 0.02);
    hg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    hiss.connect(bp);
    bp.connect(hg);
    hg.connect(masterGain);
    hiss.start(now);
    hiss.stop(now + 0.5);
  }

  updateMuteUI();
  return {
    unlock,
    toggleMute,
    pauseAudio,
    resumeAudio,
    playHackPulse,
    playPressureRelease,
    playAlarmBeep,
    playDoorOpen,
    playCaught,
    playWin,
    playSparkCrackle,
    playSirenPulse,
    playDoorSeal,
    playSkillSuccess,
    playSkillFail,
  };
})();

if (muteBtn) {
  muteBtn.addEventListener("click", () => {
    AudioEngine.toggleMute();
    muteBtn.blur();
  });
}

if (pauseBtn) {
  pauseBtn.addEventListener("click", () => {
    togglePause();
    pauseBtn.blur();
  });
}

if (resumeBtn) {
  resumeBtn.addEventListener("click", () => {
    setPaused(false);
    resumeBtn.blur();
  });
}

if (pauseRestartBtn) {
  pauseRestartBtn.addEventListener("click", () => {
    AudioEngine.unlock();
    setPaused(false);
    loadLevel(currentLevelIndex, false);
    pauseRestartBtn.blur();
  });
}

if (restartBtn) {
  restartBtn.addEventListener("click", () => {
    AudioEngine.unlock();
    setPaused(false);
    loadLevel(currentLevelIndex, false);
    restartBtn.blur();
  });
}

// --- Сенсорное управление и клавиатура ---
const keys = {};
const touchInput = { left: false, right: false, hide: false, hack: false };
let isTouchDevice = false;

window.addEventListener("touchstart", () => {
  if (!isTouchDevice) {
    isTouchDevice = true;
    document.body.classList.add("touch-active");
  }
}, { passive: true, once: true });

function bindTouchHold(btn, prop) {
  if (!btn) return;
  const setDown = (e) => {
    e.preventDefault();
    AudioEngine.unlock();
    try { btn.setPointerCapture(e.pointerId); } catch (_) {}
    touchInput[prop] = true;
    btn.classList.add("active");
  };
  const setUp = (e) => {
    if (e) e.preventDefault();
    touchInput[prop] = false;
    btn.classList.remove("active");
  };
  btn.addEventListener("pointerdown", setDown);
  btn.addEventListener("pointerup", setUp);
  btn.addEventListener("pointercancel", setUp);
  btn.addEventListener("lostpointercapture", setUp);
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
}

bindTouchHold(touchLeftBtn, "left");
bindTouchHold(touchRightBtn, "right");
bindTouchHold(touchHideBtn, "hide");
bindTouchHold(touchHackBtn, "hack");

if (touchImpulseBtn) {
  touchImpulseBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    AudioEngine.unlock();
    triggerSkillCheckImpulse();
  });
  touchImpulseBtn.addEventListener("contextmenu", (e) => e.preventDefault());
}

if (startBtn) {
  startBtn.addEventListener("click", () => {
    startGame();
    startBtn.blur();
  });
}

if (retryBtn) {
  retryBtn.addEventListener("click", () => {
    AudioEngine.unlock();
    handleResultAction();
    retryBtn.blur();
  });
}

window.addEventListener("keydown", (e) => {
  // Переключение паузы доступно только во время активного геймплея (любая раскладка)
  if ((e.code === "Escape" || e.code === "KeyP") && !e.repeat) {
    if (gameState === "playing") {
      e.preventDefault();
      togglePause();
      return;
    }
  }

  if (isPaused) {
    if (e.code === "KeyM" && !e.repeat) AudioEngine.toggleMute();
    if (e.code === "KeyR" && !e.repeat) {
      setPaused(false);
      loadLevel(currentLevelIndex, false);
    }
    return;
  }

  AudioEngine.unlock();
  keys[e.code] = true;

  if (gameState === "title") {
    if ((e.code === "Enter" || e.code === "Space") && !e.repeat) {
      e.preventDefault();
      startGame();
      return;
    }
  } else if (gameState === "sector_clear" || gameState === "won" || gameState === "caught" || gameState === "sealed") {
    if ((e.code === "Enter" || e.code === "Space") && !e.repeat) {
      e.preventDefault();
      handleResultAction();
      return;
    }
  } else if (gameState === "playing") {
    if (e.code === "Space" && !e.repeat) {
      e.preventDefault();
      triggerSkillCheckImpulse();
    }
  }

  if (e.code === "KeyR" && !e.repeat) {
    if (gameState === "won") {
      campaignTotalTime = 0;
      campaignTotalAlerts = 0;
      loadLevel(0, false);
    } else {
      loadLevel(currentLevelIndex, false);
    }
  }
  if (e.code === "KeyM" && !e.repeat) AudioEngine.toggleMute();
  if (e.code === "KeyN" && !e.repeat) cycleRenderMode();
});
window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

// Автопауза при сворачивании вкладки или переключении окна
document.addEventListener("visibilitychange", () => {
  if (document.hidden && gameState === "playing" && !isPaused) {
    setPaused(true);
  }
});

// --- Состояние уровня и кампании ---
let currentLevelIndex = 0;
let currentLevel = LEVELS[0];
let currentEscapeDuration = LEVELS[0].escapeTime;
let faultyLampIndex = LEVELS[0].faultyLampIdx;
let campaignTotalTime = 0;
let campaignTotalAlerts = 0;

let player, stations, crates, drones, door, lamps, particles, dustMotes, steamVents;
let cameraX, camLookAhead, time, runTime, alertCount, gameState, shake;
let isPaused = false;
let lastTs = performance.now();
let hackSoundTimer = 0;
let alarmSoundTimer = 0;
let hitstopTimer = 0;
let escapeMode = false;
let escapeTimer = 18.0;
let sirenTimer = 0;
let faultyLampState = { cooldown: 2.6, flickerTimer: 0, brightness: 1 };

function clearHeldInputs() {
  for (const k of Object.keys(keys)) keys[k] = false;
  touchInput.left = false;
  touchInput.right = false;
  touchInput.hide = false;
  touchInput.hack = false;
  [touchLeftBtn, touchRightBtn, touchHideBtn, touchHackBtn].forEach((b) => {
    if (b) b.classList.remove("active");
  });
}

function setPaused(paused) {
  if (paused && gameState !== "playing") return;
  if (isPaused === paused) return;

  isPaused = paused;
  if (pauseOverlay) {
    pauseOverlay.classList.toggle("hidden", !isPaused);
  }
  if (pauseBtn) {
    pauseBtn.classList.toggle("paused-active", isPaused);
    pauseBtn.textContent = isPaused ? "[P] ПРОДОЛЖИТЬ" : "[P] ПАУЗА";
  }

  if (isPaused) {
    clearHeldInputs();
    AudioEngine.pauseAudio();
  } else {
    // Сброс метки времени, чтобы не было скачка deltaTime после паузы
    lastTs = performance.now();
    AudioEngine.resumeAudio();
  }
}

function togglePause() {
  if (gameState !== "playing") return;
  setPaused(!isPaused);
}

function createStationSkillCheck(lvl = currentLevel) {
  const w = lvl ? lvl.skillCheckWidth : 0.20;
  const spd = lvl ? lvl.skillCheckSpeed : 1.32;
  return {
    active: false,
    cursor: 0.05,
    dir: 1,
    zoneStart: 0.42,
    zoneEnd: 0.42 + w,
    speed: spd,
    nextTrigger: 0.24,
    triggeredCount: 0,
    windowTimer: 0,
    feedbackTimer: 0,
    feedbackType: "",
  };
}

function updateSectorUI(lvl = currentLevel) {
  if (sectorEl) {
    sectorEl.textContent = `${lvl.id} [${currentLevelIndex + 1}/${LEVELS.length}]`;
    sectorEl.classList.remove("sector-amber", "sector-violet");
    if (lvl.badgeClass) sectorEl.classList.add(lvl.badgeClass);
  }
  document.title = `KEF-934 // ${lvl.id}`;
  if (pauseMetaEl) {
    pauseMetaEl.textContent = `STANDBY MODE // ${lvl.id} // UNIT SV-09`;
  }
}

function startGame() {
  AudioEngine.unlock();
  if (titleOverlay) titleOverlay.classList.add("hidden");
  if (resultOverlay) resultOverlay.classList.add("hidden");
  if (currentLevelIndex === 0) {
    campaignTotalTime = 0;
    campaignTotalAlerts = 0;
  }
  gameState = "playing";
  runTime = 0;
  alertCount = 0;
  if (statusEl) {
    statusEl.textContent = "СТАТУС: АКТИВЕН";
    statusEl.style.color = "#4ade4a";
  }
}

function handleResultAction() {
  if (gameState === "sector_clear") {
    loadLevel(currentLevelIndex + 1, false);
  } else if (gameState === "won") {
    campaignTotalTime = 0;
    campaignTotalAlerts = 0;
    loadLevel(0, false);
  } else {
    loadLevel(currentLevelIndex, false);
  }
}

function showResultCard(outcome) {
  if (!resultOverlay) return;
  resultOverlay.classList.remove("hidden");
  if (titleOverlay) titleOverlay.classList.add("hidden");

  const lvl = currentLevel;
  const isCampaignWin = outcome === "won";
  const displayTime = isCampaignWin ? campaignTotalTime : runTime;
  const displayAlerts = isCampaignWin ? campaignTotalAlerts : alertCount;

  if (statTimeEl) statTimeEl.textContent = `${displayTime.toFixed(1)}s`;
  if (statAlertsEl) statAlertsEl.textContent = String(displayAlerts);

  if (resultTitle) {
    resultTitle.classList.remove("win", "fail");
  }
  if (statRankEl) {
    statRankEl.classList.remove("rank-S", "rank-A", "rank-B", "rank-F");
  }

  if (outcome === "sector_clear") {
    const nextLvl = LEVELS[currentLevelIndex + 1];
    let rank = "B";
    if (alertCount === 0 && runTime <= lvl.sRankTime) rank = "S";
    else if (alertCount <= 1) rank = "A";

    if (resultMeta) resultMeta.textContent = `SECTOR CLEAR // ${lvl.id} ONLINE [${currentLevelIndex + 1}/${LEVELS.length}]`;
    if (resultTitle) {
      resultTitle.textContent = `СЕКТОР ПРОЙДЕН // ПЕРЕХОД В ${nextLvl.id}`;
      resultTitle.classList.add("win");
    }
    if (resultSubtitle) {
      resultSubtitle.textContent = `${nextLvl.title}. ${nextLvl.briefing}`;
    }
    if (statRankEl) {
      statRankEl.textContent = rank;
      statRankEl.classList.add(`rank-${rank}`);
    }
    if (retryBtn) retryBtn.textContent = "[ ДАЛЕЕ ]";
  } else if (outcome === "won") {
    let rank = "B";
    if (campaignTotalAlerts === 0 && campaignTotalTime <= 155) rank = "S";
    else if (campaignTotalAlerts <= 2) rank = "A";

    if (resultMeta) resultMeta.textContent = "CAMPAIGN COMPLETE // ALL SECTORS ONLINE [3/3]";
    if (resultTitle) {
      resultTitle.textContent = "КОМПЛЕКС KEF-934 СТАБИЛИЗИРОВАН";
      resultTitle.classList.add("win");
    }
    if (resultSubtitle) {
      resultSubtitle.textContent = rank === "S"
        ? "Безупречное скрытное прохождение всех 3 секторов. Реакторы и ядро KEF-934 в норме."
        : rank === "A"
          ? "Отличная операция. Все 3 сектора перезапущены, эвакуация выполнена успешно."
          : "Все 3 сектора пройдены. Станции KEF-934 выведены в штатный режим.";
    }
    if (statRankEl) {
      statRankEl.textContent = rank;
      statRankEl.classList.add(`rank-${rank}`);
    }
    if (retryBtn) retryBtn.textContent = "[ НАЧАТЬ СНАЧАЛА ]";
  } else if (outcome === "sealed") {
    if (resultMeta) resultMeta.textContent = `LOCKDOWN // ${lvl.id} ESCAPE FAILED`;
    if (resultTitle) {
      resultTitle.textContent = "ШЛЮЗ ГЕРМЕТИЗИРОВАН";
      resultTitle.classList.add("fail");
    }
    if (resultSubtitle) resultSubtitle.textContent = "Время эвакуации истекло — сектор полностью заблокирован.";
    if (statRankEl) {
      statRankEl.textContent = "—";
      statRankEl.classList.add("rank-F");
    }
    if (retryBtn) retryBtn.textContent = "[ ПОВТОРИТЬ ]";
  } else {
    if (resultMeta) resultMeta.textContent = `SECURITY BREACH // ${lvl.id} UNIT LOST`;
    if (resultTitle) {
      resultTitle.textContent = "ЮНИТ ОБНАРУЖЕН";
      resultTitle.classList.add("fail");
    }
    if (resultSubtitle) resultSubtitle.textContent = "Патрульный дрон зафиксировал SV-09 вне зоны укрытия.";
    if (statRankEl) {
      statRankEl.textContent = "—";
      statRankEl.classList.add("rank-F");
    }
    if (retryBtn) retryBtn.textContent = "[ ПОВТОРИТЬ ]";
  }
}

function initAmbientWorld(lvl = currentLevel) {
  dustMotes = [];
  for (const lx of lamps) {
    for (let i = 0; i < 8; i++) {
      dustMotes.push({
        lampX: lx,
        x: lx + (Math.random() - 0.5) * 320,
        y: 62 + Math.random() * (GROUND_Y - 82),
        vx: (Math.random() - 0.5) * 10,
        vy: 5 + Math.random() * 10,
        size: 1.0 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  const ventXs = lvl && Array.isArray(lvl.steamVents) ? lvl.steamVents : [330, 870, 1620, 2430];
  steamVents = ventXs.map((vx, i) => ({
    x: vx,
    timer: 1.2 + ((i * 1.37) % 2.9),
    active: 0,
  }));
}

function loadLevel(index, showTitle = false) {
  const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, index));
  currentLevelIndex = safeIdx;
  currentLevel = LEVELS[safeIdx];
  const lvl = currentLevel;

  worldWidth = lvl.worldWidth;
  currentEscapeDuration = lvl.escapeTime;
  faultyLampIndex = Math.min(lvl.faultyLampIdx, lvl.lamps.length - 1);

  buildDeterministicTileArrays(lvl);
  if (typeof glRenderer.setSectorPalette === "function") {
    glRenderer.setSectorPalette(lvl.ambientTint, lvl.clearRGB);
  }

  isPaused = false;
  if (pauseOverlay) pauseOverlay.classList.add("hidden");
  if (pauseBtn) {
    pauseBtn.classList.remove("paused-active");
    pauseBtn.textContent = "[P] ПАУЗА";
  }
  lastTs = performance.now();

  time = 0;
  runTime = 0;
  alertCount = 0;
  shake = 0;
  cameraX = 0;
  camLookAhead = 88;
  hackSoundTimer = 0;
  alarmSoundTimer = 0;
  hitstopTimer = 0;
  escapeMode = false;
  escapeTimer = currentEscapeDuration;
  sirenTimer = 0;
  faultyLampState = { cooldown: 2.4, flickerTimer: 0, brightness: 1 };
  gameState = showTitle ? "title" : "playing"; // title | playing | sector_clear | caught | won | sealed
  particles = [];

  clearHeldInputs();
  if (!showTitle) {
    AudioEngine.resumeAudio();
  }
  if (touchImpulseBtn) touchImpulseBtn.classList.remove("ready");

  if (titleOverlay) titleOverlay.classList.toggle("hidden", !showTitle);
  if (resultOverlay) resultOverlay.classList.add("hidden");

  player = {
    x: 150,
    vx: 0,
    facing: 1,
    width: 96,
    height: 124,
    hiding: false,
    concealed: false,
    isHacking: false,
    animTime: 0,
    alert: 0,
  };

  crates = lvl.crates.map((cx) => ({ x: cx, w: 168, h: 148 }));

  stations = lvl.stations.map((stCfg, i) => ({
    id: stCfg.id || `PUMP ${String.fromCharCode(65 + i)}`,
    x: stCfg.x,
    h: 285,
    progress: 0,
    done: false,
    hacking: false,
    flashTimer: 0,
    flashColor: "orange",
    skillCheck: createStationSkillCheck(lvl),
  }));

  drones = lvl.drones.map((dCfg) => ({
    x: dCfg.x,
    y: dCfg.y || 168,
    minX: dCfg.minX,
    maxX: dCfg.maxX,
    baseSpeed: dCfg.speed,
    speed: dCfg.speed,
    scanSpeed: dCfg.scanSpeed || 4.4,
    dir: dCfg.dir || 1,
    coneW: dCfg.coneW || 220,
    state: "PATROL",
    suspiciousTimer: 0,
    lastSeenX: dCfg.x,
    investigateX: null,
    aimX: dCfg.x + (dCfg.dir || 1) * 65,
    hadContact: false,
  }));

  door = { x: lvl.doorX, w: 170, h: 330, open: false, animProgress: 0 };
  lamps = lvl.lamps.slice();

  updateSectorUI(lvl);
  if (objectiveEl) {
    objectiveEl.classList.remove("escape-alert");
    objectiveEl.textContent = `ЦЕЛЬ: ПЕРЕЗАПУСТИТЬ СТАНЦИИ KEF-934 [0 / ${stations.length}]`;
  }
  if (statusEl) {
    statusEl.textContent = showTitle ? "СТАТУС: ОЖИДАНИЕ" : "СТАТУС: АКТИВЕН";
    statusEl.style.color = showTitle ? "#5ceaea" : "#4ade4a";
  }

  initAmbientWorld(lvl);
}

function resetLevel(showTitle = false) {
  loadLevel(currentLevelIndex, showTitle);
}

function completeStation(st) {
  st.done = true;
  st.hacking = false;
  st.skillCheck.active = false;
  st.flashTimer = 0.95;
  st.flashColor = "orange";
  shake = 10;
  hitstopTimer = 0.05; // 50 мс hitstop при завершении взлома
  AudioEngine.playPressureRelease();
  for (let i = 0; i < 24; i++) {
    spawnParticle(st.x, GROUND_Y - 120, (Math.random() - 0.5) * 240, -45 - Math.random() * 150, i % 3 === 0 ? "#ff9e3b" : "#4ade4a", 0.72, 4, 180);
  }
}

function triggerSkillCheckImpulse() {
  if (gameState !== "playing") return;
  for (const st of stations) {
    const sc = st.skillCheck;
    if (st.done || !st.hacking || !sc.active) continue;

    const inZone = sc.cursor >= sc.zoneStart && sc.cursor <= sc.zoneEnd;
    sc.active = false;

    if (inZone) {
      // Успешный импульс калибровки: +25% прогресса, зелёная вспышка WebGL, искры и подтверждение
      st.progress = Math.min(1, st.progress + 0.25);
      st.flashColor = "green";
      st.flashTimer = 0.68;
      sc.feedbackType = "hit";
      sc.feedbackTimer = 0.55;
      shake = Math.max(shake, 5);
      AudioEngine.playSkillSuccess();
      for (let i = 0; i < 18; i++) {
        spawnParticle(
          st.x + (Math.random() - 0.5) * 32,
          GROUND_Y - 145,
          (Math.random() - 0.5) * 210,
          -50 - Math.random() * 120,
          i % 2 === 0 ? "#4ade4a" : "#5ceaea",
          0.55,
          3.4,
          160
        );
      }
      if (st.progress >= 1) {
        completeStation(st);
      }
    } else {
      // Промах: -12% прогресса, громкое облако пара, красная вспышка и привлечение ближайшего дрона
      st.progress = Math.max(0, st.progress - 0.12);
      st.flashColor = "red";
      st.flashTimer = 0.82;
      sc.feedbackType = "miss";
      sc.feedbackTimer = 0.65;
      shake = Math.max(shake, 9);
      AudioEngine.playSkillFail();

      for (let i = 0; i < 18; i++) {
        spawnParticle(
          st.x + (Math.random() - 0.5) * 52,
          GROUND_Y - 115 + (Math.random() - 0.5) * 36,
          (Math.random() - 0.5) * 140,
          -65 - Math.random() * 95,
          i < 12 ? "rgba(215, 228, 236, 0.45)" : "#ff3b3b",
          0.85 + Math.random() * 0.4,
          i < 12 ? 9 + Math.random() * 7 : 3.5,
          i < 12 ? -18 : 180
        );
      }

      // Ближайший дрон переходит в SUSPICIOUS и смещается в сторону станции
      let nearest = null;
      let bestDist = Infinity;
      for (const d of drones) {
        const dist = Math.abs(d.x - st.x);
        if (dist < bestDist) {
          bestDist = dist;
          nearest = d;
        }
      }
      if (nearest && nearest.state !== "ALERT") {
        nearest.state = "SUSPICIOUS";
        nearest.suspiciousTimer = 2.8;
        nearest.lastSeenX = st.x;
        nearest.investigateX = st.x;
      }
    }
    break;
  }
}

loadLevel(0, true);

function spawnParticle(x, y, vx, vy, color, life, size, gravity = 0) {
  particles.push({ x, y, vx, vy, color, life, maxLife: life, size, gravity });
}

// --- 2D-окклюзия луча дрона (пересечение лучей с прямоугольниками контейнеров) ---
function getCrateOcclusionRect(c) {
  // Точные границы видимой чёрной рамы PROP_CoverCrate.png (с учётом +12 px посадки и ~15 px верхнего прозрачного padding)
  return {
    left: c.x - 71,
    right: c.x + 71,
    top: GROUND_Y - c.h + 27, // GROUND_Y - 121: ровно по верхней кромке чёрной рамы без зазора
    bottom: GROUND_Y + 4,
  };
}

function raySegmentIntersectRect(x0, y0, x1, y1, rect) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  let tMin = 0;
  let tMax = 1;

  if (Math.abs(dx) < 1e-6) {
    if (x0 < rect.left || x0 > rect.right) return null;
  } else {
    let tx1 = (rect.left - x0) / dx;
    let tx2 = (rect.right - x0) / dx;
    if (tx1 > tx2) { const tmp = tx1; tx1 = tx2; tx2 = tmp; }
    tMin = Math.max(tMin, tx1);
    tMax = Math.min(tMax, tx2);
    if (tMin > tMax) return null;
  }

  if (Math.abs(dy) < 1e-6) {
    if (y0 < rect.top || y0 > rect.bottom) return null;
  } else {
    let ty1 = (rect.top - y0) / dy;
    let ty2 = (rect.bottom - y0) / dy;
    if (ty1 > ty2) { const tmp = ty1; ty1 = ty2; ty2 = tmp; }
    tMin = Math.max(tMin, ty1);
    tMax = Math.min(tMax, ty2);
    if (tMin > tMax) return null;
  }

  return tMin >= 0 && tMin <= 1 ? tMin : null;
}

function castRayAgainstCrates(x0, y0, x1, y1) {
  let bestT = 1.0;
  let hitCrate = false;
  for (const c of crates) {
    const rect = getCrateOcclusionRect(c);
    const t = raySegmentIntersectRect(x0, y0, x1, y1, rect);
    if (t !== null && t < bestT) {
      bestT = t;
      hitCrate = true;
    }
  }
  return {
    t: bestT,
    x: x0 + (x1 - x0) * bestT,
    y: y0 + (y1 - y0) * bestT,
    hitCrate,
  };
}

function getDroneLensPos(d) {
  const hover = Math.sin(time * 4 + d.x * 0.01) * 6;
  return {
    x: d.x + d.dir * 26,
    y: d.y + hover + 18,
    hover,
  };
}

function isPointInDroneCone(d, lens, px, py) {
  if (py <= lens.y + 10 || py > GROUND_Y + 2) return false;
  const frac = (py - lens.y) / (GROUND_Y - lens.y);
  const leftGround = d.aimX - d.coneW * 0.5;
  const rightGround = d.aimX + d.coneW * 0.5;
  const leftAtY = lens.x + (leftGround - lens.x) * frac;
  const rightAtY = lens.x + (rightGround - lens.x) * frac;
  return px >= leftAtY && px <= rightAtY;
}

function isPointOccludedFromDrone(lens, px, py) {
  const hit = castRayAgainstCrates(lens.x, lens.y, px, py);
  return hit.hitCrate && hit.t < 0.995;
}

function isPlayerSeenByDrone(d) {
  const lens = getDroneLensPos(d);
  // При приседании [S] проверяем низкие точки (полностью в тени укрытия); стоя — силуэт выше крыши укрытия
  const sampleYs = player.hiding
    ? [GROUND_Y - 38, GROUND_Y - 62]
    : [GROUND_Y - 132, GROUND_Y - 82];

  for (const sy of sampleYs) {
    if (isPointInDroneCone(d, lens, player.x, sy)) {
      if (!isPointOccludedFromDrone(lens, player.x, sy)) {
        return true;
      }
    }
  }
  return false;
}

// --- Логика кадра ---
function update(dt) {
  time += dt;
  shake = Math.max(0, shake - dt * 28);

  // Короткий hitstop (~50 мс) при завершении взлома станции
  if (hitstopTimer > 0) {
    hitstopTimer = Math.max(0, hitstopTimer - dt);
    return;
  }

  // Живой воздух: медленно дрейфующая пыль в конусах ламп
  for (const m of dustMotes) {
    m.x += (m.vx + Math.sin(time * 0.9 + m.phase) * 5) * dt;
    m.y += m.vy * dt;
    if (m.y > GROUND_Y - 12 || Math.abs(m.x - m.lampX) > 210) {
      m.x = m.lampX + (Math.random() - 0.5) * 140;
      m.y = 58 + Math.random() * 45;
    }
  }

  // Редкие выбросы пара вверх из точек пола
  for (const v of steamVents) {
    if (v.active > 0) {
      v.active -= dt;
      if (Math.random() < dt * 18) {
        spawnParticle(
          v.x + (Math.random() - 0.5) * 14,
          GROUND_Y - 2,
          (Math.random() - 0.5) * 16,
          -55 - Math.random() * 45,
          "rgba(185, 212, 224, 0.24)",
          0.95 + Math.random() * 0.45,
          6 + Math.random() * 7,
          -12
        );
      }
    } else {
      v.timer -= dt;
      if (v.timer <= 0) {
        v.active = 0.55 + Math.random() * 0.45;
        v.timer = 2.8 + Math.random() * 3.4;
      }
    }
  }

  // Мерцающая аварийная лампа со вспышкой мелких искр и тихим треском
  if (faultyLampState.flickerTimer > 0) {
    faultyLampState.flickerTimer -= dt;
    faultyLampState.brightness = Math.random() < 0.45 ? 0.14 : 0.95;
    const flx = lamps[faultyLampIndex];
    if (flx !== undefined && Math.random() < dt * 26) {
      spawnParticle(
        flx + (Math.random() - 0.5) * 66,
        56 + Math.random() * 10,
        (Math.random() - 0.5) * 140,
        35 + Math.random() * 80,
        escapeMode ? "#ff9b70" : `rgb(${currentLevel.dustRGB})`,
        0.28 + Math.random() * 0.25,
        1.8 + Math.random() * 1.4,
        320
      );
    }
  } else {
    faultyLampState.brightness = 1;
    faultyLampState.cooldown -= dt;
    if (faultyLampState.cooldown <= 0) {
      faultyLampState.flickerTimer = 0.34 + Math.random() * 0.32;
      faultyLampState.cooldown = 3.2 + Math.random() * 3.6;
      const flx = lamps[faultyLampIndex];
      if (flx !== undefined && Math.abs(flx - (cameraX + canvas.width * 0.5)) < 820) {
        AudioEngine.playSparkCrackle();
      }
    }
  }

  // Частицы обновляем всегда, чтобы искры/пар не замирали
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.vy += (p.gravity || 0) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  // На стартовом экране дроны спокойно патрулируют фон для живой картинки
  if (gameState === "title") {
    for (const d of drones) {
      d.x += d.dir * d.baseSpeed * 0.65 * dt;
      if (d.x > d.maxX) { d.x = d.maxX; d.dir = -1; }
      if (d.x < d.minX) { d.x = d.minX; d.dir = 1; }
      d.aimX = d.x + d.dir * 65;
    }
    return;
  }

  if (gameState !== "playing") return;

  runTime += dt;

  // Движение игрока (клавиатура + сенсорные кнопки)
  const moveLeft = keys["KeyA"] || keys["ArrowLeft"] || touchInput.left;
  const moveRight = keys["KeyD"] || keys["ArrowRight"] || touchInput.right;
  const crouch = keys["KeyS"] || keys["ArrowDown"] || touchInput.hide;
  const interact = keys["KeyE"] || touchInput.hack;

  player.hiding = crouch;
  const maxSpeed = crouch ? 115 : 275;
  let targetVx = 0;
  if (moveLeft) { targetVx = -maxSpeed; player.facing = -1; }
  if (moveRight) { targetVx = maxSpeed; player.facing = 1; }

  player.vx += (targetVx - player.vx) * Math.min(1, dt * 12);
  player.x = Math.max(70, Math.min(door.open ? worldWidth - 90 : door.x - 85, player.x + player.vx * dt));

  // Проверка укрытия за контейнером или в зоне его тени от дрона
  player.concealed = false;
  if (player.hiding) {
    for (const c of crates) {
      const rect = getCrateOcclusionRect(c);
      if (player.x >= rect.left - 8 && player.x <= rect.right + 8) {
        player.concealed = true;
        break;
      }
    }
    if (!player.concealed) {
      for (const d of drones) {
        const lens = getDroneLensPos(d);
        if (isPointOccludedFromDrone(lens, player.x, GROUND_Y - 50)) {
          player.concealed = true;
          break;
        }
      }
    }
  }

  // Взаимодействие со станциями KEF-934 + интерактивный Skill-Check
  let activeHack = false;
  let activeHackProgress = 0;
  let anySkillCheckActive = false;

  for (const st of stations) {
    st.hacking = false;
    const sc = st.skillCheck;
    if (st.flashTimer > 0) {
      st.flashTimer = Math.max(0, st.flashTimer - dt);
    }
    if (sc.feedbackTimer > 0) {
      sc.feedbackTimer = Math.max(0, sc.feedbackTimer - dt);
    }
    if (st.done) {
      sc.active = false;
      if (Math.random() < dt * 7) {
        spawnParticle(st.x + (Math.random() - 0.5) * 60, GROUND_Y - 55, (Math.random() - 0.5) * 18, -32 - Math.random() * 25, "rgba(180,210,220,0.28)", 1.1, 10);
      }
      continue;
    }

    const near = Math.abs(player.x - st.x) < 110;
    if (near && interact && !player.hiding) {
      activeHack = true;
      st.hacking = true;
      if (Math.abs(st.x - player.x) > 8) {
        player.facing = st.x >= player.x ? 1 : -1;
      }
      st.progress = Math.min(1, st.progress + dt * 0.36);
      activeHackProgress = st.progress;

      // Запуск окна калибровки (Skill-Check) 1–2 раза за цикл взлома
      if (!sc.active && sc.triggeredCount < 2 && st.progress >= sc.nextTrigger && st.progress < 0.88) {
        const zoneW = currentLevel.skillCheckWidth;
        sc.active = true;
        sc.cursor = 0.04;
        sc.dir = 1;
        sc.speed = currentLevel.skillCheckSpeed;
        sc.zoneStart = 0.34 + Math.random() * Math.max(0.12, 0.52 - zoneW);
        sc.zoneEnd = sc.zoneStart + zoneW;
        sc.windowTimer = 3.2;
        sc.triggeredCount += 1;
        sc.nextTrigger = sc.triggeredCount === 1 ? 0.62 : 2.0;
      }

      if (sc.active) {
        anySkillCheckActive = true;
        sc.cursor += sc.dir * sc.speed * dt;
        if (sc.cursor >= 0.98) { sc.cursor = 0.98; sc.dir = -1; }
        if (sc.cursor <= 0.02) { sc.cursor = 0.02; sc.dir = 1; }
        sc.windowTimer -= dt;
        if (sc.windowTimer <= 0) {
          sc.active = false;
        }
      }

      if (Math.random() < dt * 28) {
        spawnParticle(
          st.x + (Math.random() - 0.5) * 40,
          GROUND_Y - 140 + (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 130,
          -60 - Math.random() * 90,
          "#ffb347",
          0.35,
          3
        );
      }
      if (st.progress >= 1) {
        completeStation(st);
      }
    } else {
      sc.active = false;
      if (st.progress > 0) {
        st.progress = Math.max(0, st.progress - dt * 0.16);
      }
    }
  }

  player.isHacking = activeHack;

  // Таймеры 3D-анимаций игрока (move_sheet ~10–12 FPS, hack_sheet ~8 FPS; на паузе замирают)
  if (!player.hiding) {
    if (player.isHacking) {
      player.animTime += dt * 8.0;
    } else if (Math.abs(player.vx) > 22) {
      const moveFps = 8.5 + (Math.min(275, Math.abs(player.vx)) / 275) * 3.5;
      player.animTime += dt * moveFps;
    } else {
      player.animTime = 0;
    }
  } else {
    player.animTime = 0;
  }

  if (touchImpulseBtn) {
    touchImpulseBtn.classList.toggle("ready", anySkillCheckActive);
  }

  if (activeHack) {
    hackSoundTimer -= dt;
    if (hackSoundTimer <= 0) {
      AudioEngine.playHackPulse(activeHackProgress);
      hackSoundTimer = 0.15;
    }
  } else {
    hackSoundTimer = 0;
  }

  const doneCount = stations.filter((s) => s.done).length;
  const wasDoorOpen = door.open;
  door.open = doneCount === stations.length;
  if (door.open && !wasDoorOpen) {
    escapeMode = true;
    escapeTimer = currentEscapeDuration;
    sirenTimer = 0.35;
    shake = Math.max(shake, 11);
    AudioEngine.playDoorOpen();
  }

  // Плавная анимация открытия шлюза (6 кадров за ~0.9 сек, фиксация на последнем кадре)
  if (door.open && door.animProgress < 1) {
    door.animProgress = Math.min(1, door.animProgress + dt / 0.90);
  }

  // Фаза EMERGENCY ESCAPE: таймер герметизации + цикличная сирена
  if (escapeMode) {
    escapeTimer = Math.max(0, escapeTimer - dt);
    sirenTimer -= dt;
    if (sirenTimer <= 0) {
      AudioEngine.playSirenPulse();
      sirenTimer = 1.75;
    }
    if (escapeTimer <= 0) {
      door.open = false;
      door.animProgress = 0;
      gameState = "sealed";
      shake = 14;
      AudioEngine.playDoorSeal();
      if (objectiveEl) {
        objectiveEl.textContent = "ШЛЮЗ ГЕРМЕТИЗИРОВАН // 00.0s";
      }
      showResultCard("sealed");
      return;
    }
  }

  // Умные патрульные дроны: PATROL / SUSPICIOUS / ALERT + 2D-окклюзия луча
  const speedMult = escapeMode ? 1.35 : 1.0;
  let spotted = false;
  let anySuspicious = false;

  for (const d of drones) {
    const seesPlayer = isPlayerSeenByDrone(d);

    if (seesPlayer) {
      spotted = true;
      if (d.state !== "ALERT") {
        alertCount += 1;
      }
      d.state = "ALERT";
      d.lastSeenX = player.x;
      d.investigateX = null;
      d.suspiciousTimer = 2.0;
      d.hadContact = true;

      // Ускоряемся в сторону цели
      const dx = player.x - d.x;
      if (Math.abs(dx) > 14) {
        d.dir = dx > 0 ? 1 : -1;
        const chaseSpeed = d.baseSpeed * 1.42 * speedMult;
        d.x += d.dir * chaseSpeed * dt;
        d.x = Math.max(Math.max(180, d.minX - 90), Math.min(Math.min(door.x - 120, d.maxX + 90), d.x));
      }
      d.aimX += (player.x - d.aimX) * Math.min(1, dt * 10);
    } else {
      // Если игрок засветился (alert > 0.15) и успел скрыться — переходим в SUSPICIOUS на 2 сек
      if (d.state === "ALERT") {
        if (player.alert > 0.15) {
          d.state = "SUSPICIOUS";
          d.suspiciousTimer = 2.0;
        } else {
          d.state = "PATROL";
        }
        d.hadContact = false;
      }

      if (d.state === "SUSPICIOUS") {
        anySuspicious = true;
        d.suspiciousTimer -= dt;

        // Если дрон реагирует на шум промаха Skill-Check — плавно смещается к станции
        if (d.investigateX !== null) {
          const idx = d.investigateX - d.x;
          if (Math.abs(idx) > 45) {
            d.dir = idx > 0 ? 1 : -1;
            d.x += d.dir * d.baseSpeed * 0.78 * speedMult * dt;
            d.x = Math.max(180, Math.min(door.x - 120, d.x));
          }
        } else if (Math.abs(d.lastSeenX - d.x) > 10) {
          d.dir = d.lastSeenX >= d.x ? 1 : -1;
        }

        const swayTarget = d.lastSeenX + Math.sin(time * (d.scanSpeed || 4.4) + d.minX) * 42;
        d.aimX += (swayTarget - d.aimX) * Math.min(1, dt * 6);
        if (d.suspiciousTimer <= 0) {
          d.state = "PATROL";
          d.investigateX = null;
        }
      } else {
        d.state = "PATROL";
        d.investigateX = null;
        d.x += d.dir * d.baseSpeed * speedMult * dt;
        if (d.x > d.maxX) { d.x = d.maxX; d.dir = -1; }
        if (d.x < d.minX) { d.x = d.minX; d.dir = 1; }
        const patrolAim = d.x + d.dir * 65;
        d.aimX += (patrolAim - d.aimX) * Math.min(1, dt * 6);
      }
    }
  }

  if (spotted) {
    player.alert = Math.min(1, player.alert + dt * 2.9);
    shake = Math.max(shake, 4 + player.alert * 4);
    alarmSoundTimer -= dt;
    if (alarmSoundTimer <= 0) {
      AudioEngine.playAlarmBeep(player.alert);
      alarmSoundTimer = Math.max(0.085, 0.25 - player.alert * 0.17);
    }
    if (player.alert >= 1) {
      gameState = "caught";
      shake = 12;
      AudioEngine.playCaught();
      showResultCard("caught");
    }
  } else {
    player.alert = Math.max(0, player.alert - dt * 1.5);
    alarmSoundTimer = 0;
  }

  // Прохождение сектора / финал кампании — вход в открытый шлюз
  if (door.open && Math.abs(player.x - door.x) < 55) {
    campaignTotalTime += runTime;
    campaignTotalAlerts += alertCount;
    escapeMode = false;
    if (objectiveEl) objectiveEl.classList.remove("escape-alert");
    AudioEngine.playWin();
    if (currentLevelIndex < LEVELS.length - 1) {
      gameState = "sector_clear";
      showResultCard("sector_clear");
    } else {
      gameState = "won";
      showResultCard("won");
    }
  }

  // Плавное упреждение камеры (look-ahead ~85–105 px в сторону движения игрока)
  const desiredLookAhead = player.facing * (Math.abs(player.vx) > 20 ? 104 : 84);
  camLookAhead += (desiredLookAhead - camLookAhead) * Math.min(1, dt * 3.4);
  const targetCam = Math.max(0, Math.min(worldWidth - canvas.width, player.x + camLookAhead - canvas.width * 0.42));
  cameraX += (targetCam - cameraX) * Math.min(1, dt * 5.8);

  // HUD
  if (spotted) {
    statusEl.textContent = "СТАТУС: ОБНАРУЖЕН!";
    statusEl.style.color = "#ff2222";
  } else if (player.concealed) {
    statusEl.textContent = anySuspicious ? "СТАТУС: В ТЕНИ (ПОИСК)" : "СТАТУС: В УКРЫТИИ";
    statusEl.style.color = "#5ceaea";
  } else if (activeHack) {
    statusEl.textContent = "СТАТУС: СБРОС ДАВЛЕНИЯ...";
    statusEl.style.color = "#4ade4a";
  } else if (anySuspicious) {
    statusEl.textContent = "СТАТУС: ДРОН НАСТОРОЖЕ";
    statusEl.style.color = "#f0c24b";
  } else {
    statusEl.textContent = "СТАТУС: АКТИВЕН";
    statusEl.style.color = "#4ade4a";
  }

  if (escapeMode) {
    objectiveEl.classList.add("escape-alert");
    objectiveEl.textContent = `АВАРИЙНЫЙ ПОБЕГ // ГЕРМЕТИЗАЦИЯ ЧЕРЕЗ ${escapeTimer.toFixed(1)}s →`;
  } else {
    objectiveEl.classList.remove("escape-alert");
    objectiveEl.textContent = door.open
      ? "ШЛЮЗ ОТКРЫТ — ПРОЙДИТЕ К ЭВАКУАЦИОННОЙ ДВЕРИ →"
      : `ЦЕЛЬ: ПЕРЕЗАПУСТИТЬ СТАНЦИИ KEF-934 [${doneCount} / ${stations.length}]`;
  }
}

// --- Сборка динамических источников света (до 24) и WebGL-отрисовка сцены ---
function buildSceneLights(sx, sy) {
  const lights = [];
  const viewMargin = 460;
  const emergencyPulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 6.5));

  // 1) Потолочные лампы (цвет зависит от сектора; в EMERGENCY ESCAPE — пульсирующий красный)
  const [lr, lg, lb] = currentLevel.lampColor;
  for (let idx = 0; idx < lamps.length; idx++) {
    const lx = lamps[idx];
    const scrX = lx - cameraX + sx;
    if (scrX < -viewMargin || scrX > canvas.width + viewMargin) continue;

    const baseFlicker = 0.90 + Math.sin(time * 5 + lx) * 0.06;
    const faultMult = idx === faultyLampIndex ? faultyLampState.brightness : 1;
    const intensity = (escapeMode ? 1.45 * emergencyPulse : 1.25 * baseFlicker) * faultMult;

    lights.push({
      x: scrX,
      y: 64 + sy,
      z: 105,
      radius: 560,
      r: escapeMode ? 1.0 : lr,
      g: escapeMode ? 0.16 : lg,
      b: escapeMode ? 0.14 : lb,
      intensity,
      spot: true,
      dirX: 0,
      dirY: 1,
      innerAngle: 0.42,
      outerAngle: 1.05,
    });

    // Вспышка искр на мерцающей лампе
    if (idx === faultyLampIndex && faultyLampState.flickerTimer > 0 && faultyLampState.brightness > 0.5) {
      lights.push({
        x: scrX,
        y: 68 + sy,
        z: 80,
        radius: 260,
        r: escapeMode ? 1.0 : Math.min(1, lr + 0.28),
        g: escapeMode ? 0.52 : Math.min(1, lg + 0.18),
        b: escapeMode ? 0.32 : Math.min(1, lb + 0.18),
        intensity: 1.15,
        spot: false,
      });
    }
  }

  // 2) Патрульные дроны: направленный луч вдоль сканера + отражённый свет в точке попадания на пол/контейнер
  for (const d of drones) {
    const lens = getDroneLensPos(d);
    const lensScrX = lens.x - cameraX + sx;
    if (lensScrX < -viewMargin || lensScrX > canvas.width + viewMargin) continue;

    let cr = 0.96, cg = 0.18, cb = 0.18;
    let spotInt = 1.65;
    let bounceInt = 1.15;
    if (d.state === "SUSPICIOUS") {
      cr = 0.98; cg = 0.76; cb = 0.28; // #f0c24b
      spotInt = 1.75;
      bounceInt = 1.25;
    } else if (d.state === "ALERT") {
      const aPulse = 0.82 + 0.18 * Math.sin(time * 24);
      cr = 1.0; cg = 0.10; cb = 0.10; // #ff2222
      spotInt = 2.25 * aPulse;
      bounceInt = 1.55 * aPulse;
    }

    const dirX = d.aimX - lens.x;
    const dirY = GROUND_Y - lens.y;
    const halfAng = Math.atan2(d.coneW * 0.52, Math.hypot(dirX, dirY));

    // Направленный луч от линзы дрона
    lights.push({
      x: lensScrX,
      y: lens.y + sy,
      z: 92,
      radius: 560,
      r: cr,
      g: cg,
      b: cb,
      intensity: spotInt,
      spot: true,
      dirX,
      dirY,
      innerAngle: halfAng * 0.62,
      outerAngle: halfAng * 1.15,
    });

    // Точечная подсветка в центральной точке попадания сканера (пол или верх контейнера)
    const centerHit = castRayAgainstCrates(lens.x, lens.y, d.aimX, GROUND_Y);
    lights.push({
      x: centerHit.x - cameraX + sx,
      y: centerHit.y - 10 + sy,
      z: 70,
      radius: 230,
      r: cr,
      g: cg,
      b: cb,
      intensity: bounceInt,
      spot: false,
    });
  }

  // 3) Игрок: компактный циановый свет перед объективом (приглушается при hide [S])
  const pScrX = player.x + player.facing * 42 - cameraX + sx;
  const pScrY = GROUND_Y - (player.hiding ? 48 : 88) + sy;
  lights.push({
    x: pScrX,
    y: pScrY,
    z: 78,
    radius: player.hiding ? 125 : 230,
    r: 0.36,
    g: 0.94,
    b: 0.98,
    intensity: player.hiding ? 0.32 : 1.25,
    spot: false,
  });

  // 4) Станции KEF-934: зелёно-циановое свечение монитора + тёпло-оранжевые вспышки при [E] и сбросе давления
  for (const st of stations) {
    const stScrX = st.x - cameraX + sx;
    if (stScrX < -viewMargin || stScrX > canvas.width + viewMargin) continue;

    const pulse = 0.85 + 0.15 * Math.sin(time * (st.done ? 3 : 6));
    lights.push({
      x: stScrX,
      y: GROUND_Y - 155 + sy,
      z: 95,
      radius: 300,
      r: st.done ? 0.30 : 0.24,
      g: st.done ? 0.95 : 0.88,
      b: st.done ? 0.42 : 0.72,
      intensity: (st.done ? 1.25 : 1.0) * pulse,
      spot: false,
    });

    if (st.flashTimer > 0) {
      const f = Math.min(1, st.flashTimer / 0.85);
      let fr = 1.0, fg = 0.58, fb = 0.16;
      if (st.flashColor === "green") { fr = 0.26; fg = 1.0; fb = 0.52; }
      else if (st.flashColor === "red") { fr = 1.0; fg = 0.14; fb = 0.14; }
      lights.push({
        x: stScrX,
        y: GROUND_Y - 135 + sy,
        z: 100,
        radius: 440,
        r: fr,
        g: fg,
        b: fb,
        intensity: 2.6 * f * f,
        spot: false,
      });
    } else if (st.hacking) {
      const sparkFlicker = 0.75 + 0.55 * Math.sin(time * 42 + st.x) * Math.sin(time * 19);
      lights.push({
        x: stScrX + (Math.random() - 0.5) * 16,
        y: GROUND_Y - 135 + sy,
        z: 86,
        radius: 320,
        r: 1.0,
        g: 0.54,
        b: 0.14,
        intensity: 1.55 * Math.max(0.45, sparkFlicker),
        spot: false,
      });
    }
  }

  // 5) Финальный шлюз: красный индикатор (closed) / зелёный (open)
  const doorScrX = door.x - cameraX + sx;
  if (doorScrX >= -viewMargin && doorScrX <= canvas.width + viewMargin) {
    const dPulse = 0.82 + 0.18 * Math.sin(time * (door.open ? 4 : 7));
    lights.push({
      x: doorScrX,
      y: GROUND_Y - 285 + sy,
      z: 90,
      radius: 310,
      r: door.open ? 0.28 : 0.98,
      g: door.open ? 0.96 : 0.16,
      b: door.open ? 0.36 : 0.16,
      intensity: 1.45 * dPulse,
      spot: false,
    });
    if (door.open) {
      lights.push({
        x: doorScrX,
        y: GROUND_Y - 140 + sy,
        z: 75,
        radius: 260,
        r: 0.25,
        g: 0.92,
        b: 0.38,
        intensity: 1.1,
        spot: false,
      });
    }
  }

  return lights;
}

// --- Дальний индустриальный параллакс-фон (0.3x) за прозрачными окнами ---
function renderFarParallaxBackdrop(sx, sy) {
  const fctx = farBgCtx;
  const W = farBgCanvas.width;
  const H = farBgCanvas.height;
  const halfSx = sx * 0.5;
  const halfSy = sy * 0.5;
  const emergencyPulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 6.5));

  // 1) Градиент глубины комплекса (адаптирован к палитре сектора)
  const skyGrad = fctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0, "#05090e");
  skyGrad.addColorStop(0.45, escapeMode ? "#161016" : currentLevel.farSkyMid);
  skyGrad.addColorStop(0.82, escapeMode ? "#1f1215" : currentLevel.farSkyLow);
  skyGrad.addColorStop(1, "#070c11");
  fctx.fillStyle = skyGrad;
  fctx.fillRect(0, 0, W, H);

  fctx.save();
  fctx.translate(halfSx, halfSy);

  // 2) Сверхдальний слой (0.18x): гигантские цилиндрические резервуары-силосы
  const farShift = cameraX * 0.18 * 0.5;
  const siloSpan = 220;
  const sStart = Math.floor((farShift - 120) / siloSpan);
  const sEnd = Math.ceil((farShift + W + 120) / siloSpan);

  for (let i = sStart; i <= sEnd; i++) {
    const seed = Math.abs(i * 73 + 17) % 5;
    const x = i * siloSpan - farShift + 24;
    const sw = 72 + (seed % 3) * 20;
    const sh = 148 + (seed % 4) * 24;
    const topY = H - 30 - sh;

    // Цилиндрический объём резервуара
    const sGrad = fctx.createLinearGradient(x, 0, x + sw, 0);
    sGrad.addColorStop(0, "#081017");
    sGrad.addColorStop(0.32, "#13222e");
    sGrad.addColorStop(0.72, "#0b151e");
    sGrad.addColorStop(1, "#060b10");
    fctx.fillStyle = sGrad;
    fctx.fillRect(x, topY, sw, sh);

    // Скруглённый купол и обручи силоса
    fctx.beginPath();
    fctx.ellipse(x + sw * 0.5, topY, sw * 0.5, 11, 0, Math.PI, 0);
    fctx.fill();

    fctx.fillStyle = "rgba(5, 9, 13, 0.72)";
    fctx.fillRect(x - 2, topY + 34, sw + 4, 4);
    fctx.fillRect(x - 2, topY + 78, sw + 4, 4);

    // Тонкий контрсвет по левому краю резервуара
    fctx.fillStyle = escapeMode
      ? `rgba(210, 52, 48, ${0.14 + 0.10 * emergencyPulse})`
      : `rgba(${currentLevel.farRimRGB}, 0.14)`;
    fctx.fillRect(x + 2, topY, 2, sh);

    // Редкие медленно мигающие красные габаритные огни на верхушках силосов
    if (seed === 0 || seed === 2 || seed === 4) {
      const bx = x + sw * 0.5;
      const by = topY - 12;
      fctx.fillStyle = "#080d12";
      fctx.fillRect(bx - 1, by, 2, 12);

      const blinkRate = escapeMode ? 5.4 : 1.35;
      const blink = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(time * blinkRate + i * 2.1), 2.2);
      const glowR = escapeMode ? 18 : 13;
      const bGrad = fctx.createRadialGradient(bx, by, 0.5, bx, by, glowR);
      bGrad.addColorStop(0, `rgba(255, 48, 42, ${0.95 * blink})`);
      bGrad.addColorStop(0.35, `rgba(235, 32, 32, ${0.42 * blink})`);
      bGrad.addColorStop(1, "rgba(235, 32, 32, 0)");
      fctx.fillStyle = bGrad;
      fctx.beginPath();
      fctx.arc(bx, by, glowR, 0, Math.PI * 2);
      fctx.fill();

      fctx.fillStyle = `rgba(255, 195, 190, ${0.9 * blink})`;
      fctx.fillRect(bx - 1, by - 1, 2, 2);
    }
  }

  // 3) Основной дальний слой (0.3x): фермы мостовых кранов, колонны и переходы
  const midShift = cameraX * 0.30 * 0.5;
  const colSpan = 260;
  const cStart = Math.floor((midShift - 160) / colSpan);
  const cEnd = Math.ceil((midShift + W + 160) / colSpan);

  // Горизонтальная решётчатая ферма кран-балки
  const trussY = 74;
  const trussH = 22;
  fctx.strokeStyle = "rgba(9, 15, 21, 0.92)";
  fctx.fillStyle = "rgba(8, 13, 19, 0.90)";
  fctx.fillRect(-20, trussY, W + 40, 3);
  fctx.fillRect(-20, trussY + trussH, W + 40, 3);

  fctx.lineWidth = 1.6;
  const diagStep = 24;
  const dStart = Math.floor((midShift - 40) / diagStep);
  const dEnd = Math.ceil((midShift + W + 40) / diagStep);
  fctx.beginPath();
  for (let di = dStart; di <= dEnd; di++) {
    const dx1 = di * diagStep - midShift;
    const dx2 = dx1 + diagStep;
    fctx.moveTo(dx1, trussY + 2);
    fctx.lineTo(dx2, trussY + trussH);
    fctx.moveTo(dx2, trussY + 2);
    fctx.lineTo(dx1, trussY + trussH);
  }
  fctx.stroke();

  // Вертикальные массивные колонны и крановые каретки (0.3x)
  for (let i = cStart; i <= cEnd; i++) {
    const cx = i * colSpan - midShift;
    const cw = 22 + (Math.abs(i * 19) % 2) * 10;

    // Вертикальная несущая колонна комплекса
    fctx.fillStyle = "rgba(7, 12, 17, 0.92)";
    fctx.fillRect(cx, 0, cw, H);
    fctx.fillStyle = escapeMode
      ? `rgba(185, 36, 36, ${0.12 + 0.08 * emergencyPulse})`
      : `rgba(${currentLevel.farRimRGB}, 0.11)`;
    fctx.fillRect(cx + 1, 0, 1.5, H);

    // Поперечные рёбра колонны
    fctx.fillStyle = "rgba(13, 22, 30, 0.85)";
    for (let ry = 42; ry < H; ry += 46) {
      fctx.fillRect(cx - 2, ry, cw + 4, 4);
    }

    // Силуэт крановой тележки с тросами под фермой на каждом втором пролёте
    if (Math.abs(i) % 2 === 1) {
      const tx = cx + colSpan * 0.48;
      fctx.fillStyle = "rgba(8, 13, 19, 0.94)";
      fctx.fillRect(tx - 18, trussY + trussH + 2, 36, 12);
      fctx.strokeStyle = "rgba(14, 24, 32, 0.85)";
      fctx.lineWidth = 1.1;
      fctx.beginPath();
      fctx.moveTo(tx - 6, trussY + trussH + 14);
      fctx.lineTo(tx - 6, trussY + trussH + 58);
      fctx.moveTo(tx + 6, trussY + trussH + 14);
      fctx.lineTo(tx + 6, trussY + trussH + 58);
      fctx.stroke();
      fctx.fillRect(tx - 9, trussY + trussH + 56, 18, 9);

      // Габаритный красный огонёк на кран-балке
      const blinkRate = escapeMode ? 6.2 : 1.7;
      const blink = 0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(time * blinkRate + i * 3.7), 2.0);
      const bGrad = fctx.createRadialGradient(tx, trussY + trussH + 8, 0.5, tx, trussY + trussH + 8, 12);
      bGrad.addColorStop(0, `rgba(255, 42, 42, ${0.9 * blink})`);
      bGrad.addColorStop(1, "rgba(255, 42, 42, 0)");
      fctx.fillStyle = bGrad;
      fctx.beginPath();
      fctx.arc(tx, trussY + trussH + 8, 12, 0, Math.PI * 2);
      fctx.fill();
    }
  }

  fctx.restore();

  // 4) Лёгкий индустриальный туман глубины (в EMERGENCY ESCAPE с тревожным красным подтоном)
  const fogGrad = fctx.createLinearGradient(0, H * 0.25, 0, H);
  fogGrad.addColorStop(0, "rgba(10, 18, 26, 0.08)");
  fogGrad.addColorStop(0.6, escapeMode
    ? `rgba(110, 20, 22, ${0.14 + 0.10 * emergencyPulse})`
    : `rgba(${currentLevel.farFogRGB}, 0.26)`);
  fogGrad.addColorStop(1, "rgba(7, 11, 16, 0.62)");
  fctx.fillStyle = fogGrad;
  fctx.fillRect(0, 0, W, H);
}

// Хелперы выбора активного спрайт-шита и кадра (с безопасным откатом на статичный спрайт)
function getPlayerRenderFrame(forWebGL) {
  const readyFn = (k) => isReady(k) && (!forWebGL || glRenderer.hasSprite(k));
  if (player.hiding) {
    return { key: "playerHide", frameIndex: 0, frameCount: 1, drawH: 91, usesSheet: false };
  }
  if (player.isHacking && readyFn("playerHack")) {
    return { key: "playerHack", frameIndex: Math.floor(player.animTime) % 4, frameCount: 4, drawH: 132, usesSheet: true };
  }
  if (Math.abs(player.vx) > 22 && readyFn("playerMove")) {
    return { key: "playerMove", frameIndex: Math.floor(player.animTime) % 4, frameCount: 4, drawH: 132, usesSheet: true };
  }
  return { key: "playerIdle", frameIndex: 0, frameCount: 1, drawH: 132, usesSheet: false };
}

function getDoorRenderFrame(forWebGL) {
  const readyFn = (k) => isReady(k) && (!forWebGL || glRenderer.hasSprite(k));
  if (readyFn("doorOpenSheet")) {
    const idx = door.open ? Math.min(5, Math.floor(door.animProgress * 5.999)) : 0;
    return { key: "doorOpenSheet", frameIndex: idx, frameCount: 6 };
  }
  return { key: door.open ? "doorOpen" : "doorClosed", frameIndex: 0, frameCount: 1 };
}

function renderWebGLWorld(sx, sy) {
  syncWebGLSprites();
  if (!glRenderer.available) return false;

  const lights = buildSceneLights(sx, sy);
  glRenderer.beginFrame(lights);

  // 0) Дальний индустриальный параллакс-фон (0.3x) за прозрачными окнами стен
  // В режиме [N] NORMAL BUFFER пропускаем дальний фон, чтобы карты нормалей оставались идеально чистыми
  if (renderMode !== 1) {
    renderFarParallaxBackdrop(sx, sy);
    glRenderer.drawBackdropCanvas(farBgCanvas);
  }

  // 1) Фоновая бруталистская стена с детерминированным чередованием вариаций (wall / var1 / var2)
  const wallTileW = 512;
  const wallScroll = cameraX * 0.65;
  const firstWallIdx = Math.floor(wallScroll / wallTileW) - 1;
  const lastWallIdx = Math.ceil((wallScroll + canvas.width) / wallTileW) + 1;
  for (let idx = firstWallIdx; idx <= lastWallIdx; idx++) {
    const x = idx * wallTileW - wallScroll;
    const wallKey = getWallTileKey(idx);
    glRenderer.drawSprite(wallKey, {
      x: x + sx,
      y: GROUND_Y - 512 + sy,
      w: wallTileW,
      h: 512,
      layerZ: -26,
      ambient: [0.18, 0.22, 0.26],
      specStrength: 0.30,
      shininess: 22,
      emissiveBoost: wallKey === "wallVar1" ? 1.15 : 0.0,
    });
  }

  // 2) Бетонный пол с детерминированным чередованием вариаций (floor / floorVar1)
  const floorTileW = 256;
  const firstFloorIdx = Math.floor(cameraX / floorTileW);
  const lastFloorIdx = Math.ceil((cameraX + canvas.width) / floorTileW);
  for (let idx = firstFloorIdx; idx <= lastFloorIdx; idx++) {
    const x = idx * floorTileW;
    const floorKey = getFloorTileKey(idx);
    glRenderer.drawSprite(floorKey, {
      x: x - cameraX + sx,
      y: GROUND_Y - 8 + sy,
      w: floorTileW,
      h: 108,
      layerZ: 0,
      ambient: [0.25, 0.29, 0.34],
      specStrength: 0.36,
      shininess: 26,
      emissiveBoost: 0.0,
    });
  }

  // 3) Потолочные лампы
  for (let idx = 0; idx < lamps.length; idx++) {
    const lx = lamps[idx];
    const scrX = lx - cameraX + sx;
    if (scrX < -160 || scrX > canvas.width + 160) continue;
    const isDimFault = idx === faultyLampIndex && faultyLampState.brightness < 0.5;
    glRenderer.drawSprite("lamp", {
      x: scrX - 76,
      y: 18 + sy,
      w: 152,
      h: 64,
      layerZ: 8,
      ambient: [0.28, 0.32, 0.37],
      specStrength: 0.55,
      shininess: 36,
      emissiveBoost: escapeMode ? 0.30 : (isDimFault ? 0.25 : 1.35),
    });
  }

  // 4) Эвакуационный шлюз (6-кадровый лист ENV_BlastDoor_open_sheet с откатом на статику)
  const doorAnim = getDoorRenderFrame(true);
  if (isReady(doorAnim.key)) {
    const img = sprites[doorAnim.key];
    const frameW = img.naturalWidth / doorAnim.frameCount;
    const w = door.h * (frameW / img.naturalHeight);
    glRenderer.drawSprite(doorAnim.key, {
      x: door.x - w / 2 - cameraX + sx,
      y: GROUND_Y - door.h + 12 + sy,
      w,
      h: door.h,
      frameIndex: doorAnim.frameIndex,
      frameCount: doorAnim.frameCount,
      layerZ: 2,
      ambient: [0.28, 0.32, 0.38],
      specStrength: 0.58,
      shininess: 36,
      emissiveBoost: 1.25,
    });
  }

  // 5) Hero-станции KEF-934 (процедурная Normal Map по фильтру Собеля)
  for (const st of stations) {
    if (!isReady("station")) continue;
    const img = sprites.station;
    const drawH = st.h;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    glRenderer.drawSprite("station", {
      x: st.x - drawW / 2 - cameraX + sx,
      y: GROUND_Y - drawH + 6 + sy,
      w: drawW,
      h: drawH,
      layerZ: 6,
      ambient: [0.30, 0.34, 0.40],
      specStrength: 0.62,
      shininess: 34,
      emissiveBoost: 1.30,
    });
  }

  // 6) Игрок (Service Unit SV-09: move_sheet / hack_sheet / idle / hide с учётом flipX и tilt)
  const pAnim = getPlayerRenderFrame(true);
  const bob = !pAnim.usesSheet && Math.abs(player.vx) > 15 ? Math.sin(time * 16) * 3 : 0;
  const tilt = player.isHacking ? 0 : (player.vx / 275) * 0.06;
  if (isReady(pAnim.key)) {
    const img = sprites[pAnim.key];
    const frameW = img.naturalWidth / pAnim.frameCount;
    const pDrawW = pAnim.drawH * (frameW / img.naturalHeight);
    glRenderer.drawSprite(pAnim.key, {
      anchorX: player.x - cameraX + sx,
      anchorY: GROUND_Y + bob + sy,
      ox: -pDrawW / 2,
      oy: -pAnim.drawH + 11,
      w: pDrawW,
      h: pAnim.drawH,
      frameIndex: pAnim.frameIndex,
      frameCount: pAnim.frameCount,
      flipX: player.facing,
      rotation: tilt,
      layerZ: 10,
      ambient: [0.30, 0.35, 0.40],
      specStrength: 0.64,
      shininess: 38,
      emissiveBoost: player.hiding ? 0.62 : 1.32,
    });
  }

  // 7) Контейнеры-укрытия (поверх игрока, чтобы при приседании он прятался за ними)
  for (const c of crates) {
    if (!isReady("crate")) continue;
    const img = sprites.crate;
    const w = c.h * (img.naturalWidth / img.naturalHeight);
    glRenderer.drawSprite("crate", {
      x: c.x - w / 2 - cameraX + sx,
      y: GROUND_Y - c.h + 12 + sy,
      w,
      h: c.h,
      layerZ: 14,
      ambient: [0.28, 0.33, 0.38],
      specStrength: 0.54,
      shininess: 32,
      emissiveBoost: 1.15,
    });
  }

  // 8) Патрульные дроны (с учётом flipX по d.dir)
  for (const d of drones) {
    if (!isReady("drone")) continue;
    const hover = Math.sin(time * 4 + d.x * 0.01) * 6;
    const img = sprites.drone;
    const h = 96;
    const w = h * (img.naturalWidth / img.naturalHeight);
    glRenderer.drawSprite("drone", {
      anchorX: d.x - cameraX + sx,
      anchorY: d.y + hover + sy,
      ox: -w / 2,
      oy: -h / 2,
      w,
      h,
      flipX: d.dir,
      rotation: 0,
      layerZ: 18,
      ambient: [0.30, 0.34, 0.40],
      specStrength: 0.68,
      shininess: 42,
      emissiveBoost: 1.35,
    });
  }

  // Проход 2 (FBO Post-Process: Bloom + Film Grain + Chromatic Aberration + ACES)
  // Отключается автоматически в режимах [N] NORMAL BUFFER и UNLIT
  let alertIntensity = gameState === "playing" ? player.alert : 0.0;
  if (escapeMode && gameState === "playing") {
    const escPulse = 0.30 + 0.25 * (0.5 + 0.5 * Math.sin(time * 6.5));
    alertIntensity = Math.min(1.0, Math.max(alertIntensity, escPulse));
  }
  glRenderer.endFrame(time, alertIntensity);

  return true;
}

// --- Отрисовка 2D-слоя (VFX поверх WebGL, либо полный 2D-откат при недоступности WebGL) ---
function drawBackground(glActive) {
  if (!glActive) {
    // 2D-откат: рисуем дальний параллакс-фон (0.3x), затем стены с прозрачными окнами и вариациями
    renderFarParallaxBackdrop(0, 0);
    ctx.drawImage(farBgCanvas, 0, 0, canvas.width, canvas.height);

    const wallTileW = 512;
    const wallScroll = cameraX * 0.65;
    const firstWallIdx = Math.floor(wallScroll / wallTileW) - 1;
    const lastWallIdx = Math.ceil((wallScroll + canvas.width) / wallTileW) + 1;

    for (let idx = firstWallIdx; idx <= lastWallIdx; idx++) {
      const x = idx * wallTileW - wallScroll;
      const wallKey = getWallTileKey(idx);
      if (isReady(wallKey)) {
        ctx.drawImage(sprites[wallKey], x, GROUND_Y - 512, wallTileW, 512);
      } else {
        ctx.fillStyle = "#141a20";
        ctx.fillRect(x, 40, wallTileW - 6, GROUND_Y - 40);
        ctx.fillStyle = "#1d252d";
        ctx.fillRect(x + 28, 40, 46, GROUND_Y - 40);
        ctx.fillRect(x + 260, 40, 32, GROUND_Y - 40);
        ctx.fillStyle = "#0e1318";
        ctx.fillRect(x + 110, 140, 120, 260);
        ctx.fillStyle = "rgba(71, 92, 107, 0.25)";
        ctx.fillRect(x, GROUND_Y - 120, wallTileW, 12);
      }
    }
  }

  // Мягкая темная атмосферная дымка (в WebGL LIT 2.5D — чуть мягче, чтобы не глушить нормали и окна)
  if (!glActive || renderMode !== 1) {
    const k = glActive && renderMode === 0 ? 0.36 : 0.85;
    const hazeGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    hazeGrad.addColorStop(0, `rgba(9, 13, 17, ${(0.44 * k).toFixed(3)})`);
    hazeGrad.addColorStop(0.55, `rgba(9, 13, 17, ${(0.34 * k).toFixed(3)})`);
    hazeGrad.addColorStop(1, `rgba(9, 13, 17, ${(0.44 * k).toFixed(3)})`);
    ctx.fillStyle = hazeGrad;
    ctx.fillRect(0, 0, canvas.width, GROUND_Y);
  }
}

function drawFloor(glActive) {
  const tileW = 256;
  const firstIdx = Math.floor(cameraX / tileW);
  const lastIdx = Math.ceil((cameraX + canvas.width) / tileW);
  const startX = firstIdx * tileW;
  const endX = (lastIdx + 1) * tileW;
  if (!glActive) {
    for (let idx = firstIdx; idx <= lastIdx; idx++) {
      const x = idx * tileW;
      const floorKey = getFloorTileKey(idx);
      if (isReady(floorKey)) {
        ctx.drawImage(sprites[floorKey], x, GROUND_Y - 8, tileW, 108);
      } else {
        ctx.fillStyle = "#222930";
        ctx.fillRect(x, GROUND_Y, tileW - 2, 100);
        ctx.fillStyle = "#36414b";
        ctx.fillRect(x, GROUND_Y, tileW - 2, 8);
        ctx.fillStyle = "#14191e";
        ctx.fillRect(x + 30, GROUND_Y + 22, tileW - 60, 12);
      }
    }
  }

  // Легкий затемняющий градиент по стыку верха пола и кромке, смягчающий переходы между тайлами
  if (!glActive || renderMode !== 1) {
    const floorTopGrad = ctx.createLinearGradient(0, GROUND_Y - 10, 0, GROUND_Y + 26);
    floorTopGrad.addColorStop(0, glActive ? "rgba(7, 10, 13, 0.34)" : "rgba(7, 10, 13, 0.58)");
    floorTopGrad.addColorStop(0.42, glActive ? "rgba(7, 10, 13, 0.14)" : "rgba(7, 10, 13, 0.22)");
    floorTopGrad.addColorStop(1, "rgba(7, 10, 13, 0)");
    ctx.fillStyle = floorTopGrad;
    ctx.fillRect(startX, GROUND_Y - 10, endX - startX, 36);

    const floorBotGrad = ctx.createLinearGradient(0, GROUND_Y + 56, 0, canvas.height);
    floorBotGrad.addColorStop(0, "rgba(6, 9, 12, 0)");
    floorBotGrad.addColorStop(1, "rgba(6, 9, 12, 0.55)");
    ctx.fillStyle = floorBotGrad;
    ctx.fillRect(startX, GROUND_Y + 56, endX - startX, canvas.height - (GROUND_Y + 56));
  }
}

function drawLamps(glActive) {
  const emergencyPulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 6.5));
  const coneRGB = currentLevel.lampConeRGB;
  const dustRGB = currentLevel.dustRGB;
  const tubeTint = currentLevel.lampTubeTint;

  for (let idx = 0; idx < lamps.length; idx++) {
    const lx = lamps[idx];
    const baseFlicker = 0.88 + Math.sin(time * 5 + lx) * 0.06;
    const faultMult = idx === faultyLampIndex ? faultyLampState.brightness : 1;
    const intensity = escapeMode ? emergencyPulse * faultMult : baseFlicker * faultMult;

    if (!glActive) {
      if (isReady("lamp")) {
        ctx.drawImage(sprites.lamp, lx - 76, 18, 152, 64);
      } else {
        ctx.fillStyle = "#263038";
        ctx.fillRect(lx - 54, 18, 108, 22);
        ctx.fillStyle = escapeMode ? "#ff2a2a" : `rgb(${coneRGB})`;
        ctx.fillRect(lx - 40, 38, 80, 5);
      }
    }

    if (escapeMode) {
      ctx.fillStyle = `rgba(255, 36, 36, ${0.72 * intensity})`;
      ctx.fillRect(lx - 54, 62, 108, 12);
    } else if (idx === faultyLampIndex && faultMult < 0.5) {
      ctx.fillStyle = "rgba(8, 12, 16, 0.72)";
      ctx.fillRect(lx - 54, 60, 108, 16);
    } else if (tubeTint) {
      ctx.fillStyle = tubeTint;
      ctx.fillRect(lx - 54, 62, 108, 12);
    }

    const cone = ctx.createRadialGradient(lx, 45, 10, lx, 250, 330);
    if (escapeMode) {
      cone.addColorStop(0, `rgba(235, 36, 36, ${0.22 * intensity})`);
      cone.addColorStop(1, "rgba(235, 36, 36, 0)");
    } else {
      cone.addColorStop(0, `rgba(${coneRGB}, ${0.15 * intensity})`);
      cone.addColorStop(1, `rgba(${coneRGB}, 0)`);
    }
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(lx - 42, 42);
    ctx.lineTo(lx + 42, 42);
    ctx.lineTo(lx + 240, GROUND_Y);
    ctx.lineTo(lx - 240, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  // Пылинки, медленно дрейфующие внутри световых конусов
  for (const m of dustMotes) {
    const frac = Math.max(0, Math.min(1, (m.y - 42) / (GROUND_Y - 42)));
    const halfW = 42 + frac * 198;
    const dist = Math.abs(m.x - m.lampX);
    if (dist > halfW) continue;
    const edgeFade = 1 - dist / halfW;
    const isFaulty = m.lampX === lamps[faultyLampIndex];
    const lampAlpha = isFaulty ? faultyLampState.brightness : 1;
    const alpha = (0.12 + 0.24 * edgeFade) * lampAlpha * (escapeMode ? emergencyPulse : 1);
    ctx.fillStyle = escapeMode
      ? `rgba(255, 120, 110, ${alpha})`
      : `rgba(${dustRGB}, ${alpha})`;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawContactShadow(x, y, rx, ry, alpha = 0.6) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const grad = ctx.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx);
  grad.addColorStop(0, `rgba(0, 0, 0, ${alpha})`);
  grad.addColorStop(0.55, `rgba(0, 0, 0, ${alpha * 0.55})`);
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDiegeticHint(x, y, text, accent = "#5ceaea") {
  const floatY = y + Math.sin(time * 4.2 + x * 0.02) * 3.5;
  ctx.save();
  ctx.font = "bold 12px Consolas, monospace";
  const padX = 11;
  const w = Math.max(108, ctx.measureText(text).width + padX * 2);
  const h = 24;
  const bx = x - w / 2;
  const by = floatY - h;

  ctx.fillStyle = "rgba(10, 15, 20, 0.88)";
  ctx.fillRect(bx, by, w, h);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(bx, by, w, h);

  // Маленький указатель вниз
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(x - 5, floatY);
  ctx.lineTo(x + 5, floatY);
  ctx.lineTo(x, floatY + 5);
  ctx.closePath();
  ctx.fill();

  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  ctx.fillText(text, x, by + 16);
  ctx.restore();
}

function drawStations(glActive) {
  for (let sIdx = 0; sIdx < stations.length; sIdx++) {
    const st = stations[sIdx];
    const drawH = st.h;
    let drawW = 190;

    if (isReady("station")) {
      const img = sprites.station;
      drawW = drawH * (img.naturalWidth / img.naturalHeight);
      if (!glActive) {
        drawContactShadow(st.x, GROUND_Y + 2, drawW * 0.44, 11, 0.62);
        ctx.drawImage(img, st.x - drawW / 2, GROUND_Y - drawH + 6, drawW, drawH);
      } else {
        drawContactShadow(st.x, GROUND_Y + 4, drawW * 0.44, 8, 0.46);
      }
    } else if (!glActive) {
      drawContactShadow(st.x, GROUND_Y + 2, 78, 10, 0.55);
      ctx.fillStyle = "#475c6b";
      ctx.fillRect(st.x - 68, GROUND_Y - 250, 136, 250);
      ctx.fillStyle = "#c8c4ba";
      ctx.fillRect(st.x - 52, GROUND_Y - 95, 104, 72);
      ctx.fillStyle = "#4ade4a";
      ctx.fillRect(st.x - 24, GROUND_Y - 190, 48, 34);
    }

    const pulse = 0.55 + Math.sin(time * (st.done ? 3 : 7)) * 0.45;
    const beaconColor = st.done ? `rgba(74, 222, 74, ${0.65 * pulse})` : `rgba(230, 46, 46, ${0.85 * pulse})`;
    const topY = GROUND_Y - drawH + 18;

    for (const offset of [-drawW * 0.18, drawW * 0.14]) {
      const g = ctx.createRadialGradient(st.x + offset, topY, 2, st.x + offset, topY, 34);
      g.addColorStop(0, beaconColor);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(st.x + offset, topY, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    const ringGlow = ctx.createRadialGradient(st.x, GROUND_Y - drawH * 0.45, 10, st.x, GROUND_Y - drawH * 0.45, 110);
    if (st.flashTimer > 0 && st.flashColor === "red") {
      ringGlow.addColorStop(0, "rgba(255, 42, 42, 0.34)");
    } else if (st.flashTimer > 0 && st.flashColor === "green") {
      ringGlow.addColorStop(0, "rgba(74, 222, 74, 0.34)");
    } else if (st.hacking || st.flashTimer > 0) {
      ringGlow.addColorStop(0, "rgba(255, 152, 46, 0.28)");
    } else {
      ringGlow.addColorStop(0, st.done ? "rgba(74,222,74,0.22)" : "rgba(92,234,234,0.18)");
    }
    ringGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ringGlow;
    ctx.fillRect(st.x - 110, GROUND_Y - drawH * 0.45 - 110, 220, 220);

    const dist = Math.abs(player.x - st.x);
    const sc = st.skillCheck;

    // Диегетическая шкала Skill-Check над станцией во время калибровки
    if (!st.done && (sc.active || sc.feedbackTimer > 0)) {
      const barW = 148;
      const barH = 16;
      const bx = st.x - barW / 2;
      const by = GROUND_Y - drawH - 54;

      ctx.save();
      ctx.fillStyle = "rgba(8, 13, 18, 0.92)";
      ctx.fillRect(bx - 4, by - 22, barW + 8, barH + 28);
      ctx.strokeStyle = sc.feedbackTimer > 0
        ? (sc.feedbackType === "hit" ? "#4ade4a" : "#ff3838")
        : "#5ceaea";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(bx - 4, by - 22, barW + 8, barH + 28);

      ctx.textAlign = "center";
      ctx.font = "bold 11px Consolas, monospace";
      if (sc.feedbackTimer > 0) {
        ctx.fillStyle = sc.feedbackType === "hit" ? "#4ade4a" : "#ff3838";
        ctx.fillText(sc.feedbackType === "hit" ? "ИМПУЛЬС +25%!" : "СБОЙ -12%!", st.x, by - 8);
      } else {
        ctx.fillStyle = "#5ceaea";
        ctx.fillText(isTouchDevice ? "[ IMPULSE ] КАЛИБРОВКА" : "[SPACE] ИМПУЛЬС", st.x, by - 8);
      }

      // Фон дорожки
      ctx.fillStyle = "#162029";
      ctx.fillRect(bx, by, barW, barH);

      // Зелёно-циановая целевая зона
      const zx = bx + sc.zoneStart * barW;
      const zw = (sc.zoneEnd - sc.zoneStart) * barW;
      const zGrad = ctx.createLinearGradient(zx, by, zx + zw, by);
      zGrad.addColorStop(0, "rgba(74, 222, 74, 0.85)");
      zGrad.addColorStop(1, "rgba(92, 234, 234, 0.92)");
      ctx.fillStyle = zGrad;
      ctx.fillRect(zx, by + 1, zw, barH - 2);

      // Движущийся бегунок
      if (sc.active) {
        const cx = bx + sc.cursor * barW;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(cx - 2, by - 2, 4, barH + 4);
      }
      ctx.restore();
    } else if (!st.done && gameState === "playing") {
      // Диегетическая подсказка над первой станцией при приближении и над любой станцией рядом
      if (dist < 110) {
        drawDiegeticHint(st.x, GROUND_Y - drawH - 22, isTouchDevice ? `[HACK] ${st.id}` : `[E] ${st.id}`, "#5ceaea");
      } else if (sIdx === 0 && dist < 240) {
        drawDiegeticHint(st.x, GROUND_Y - drawH - 22, isTouchDevice ? "[HACK] ВЗЛОМ" : "[E] ВЗЛОМ", "#5ceaea");
      }
    }

    if (st.progress > 0 && !st.done) {
      ctx.fillStyle = "#11161b";
      ctx.fillRect(st.x - 56, GROUND_Y - drawH - 12, 112, 8);
      ctx.fillStyle = sc.feedbackTimer > 0 && sc.feedbackType === "miss" ? "#ff3838" : "#5ceaea";
      ctx.fillRect(st.x - 56, GROUND_Y - drawH - 12, 112 * st.progress, 8);
    }
  }
}

function drawDoor(glActive) {
  const doorAnim = getDoorRenderFrame(false);
  if (isReady(doorAnim.key)) {
    const img = sprites[doorAnim.key];
    const frameW = img.naturalWidth / doorAnim.frameCount;
    const w = door.h * (frameW / img.naturalHeight);
    if (!glActive) {
      drawContactShadow(door.x, GROUND_Y + 2, w * 0.46, 10, 0.55);
      ctx.drawImage(
        img,
        doorAnim.frameIndex * frameW, 0, frameW, img.naturalHeight,
        door.x - w / 2, GROUND_Y - door.h + 12, w, door.h
      );
    } else {
      drawContactShadow(door.x, GROUND_Y + 4, w * 0.46, 8, 0.42);
    }
  } else if (!glActive) {
    drawContactShadow(door.x, GROUND_Y + 2, door.w * 0.46, 10, 0.5);
    ctx.fillStyle = "#2b353e";
    ctx.fillRect(door.x - door.w / 2, GROUND_Y - door.h, door.w, door.h);
    ctx.fillStyle = door.open ? "#091815" : "#475c6b";
    ctx.fillRect(door.x - door.w / 2 + 18, GROUND_Y - door.h + 24, door.w - 36, door.h - 24);
    ctx.fillStyle = door.open ? "#4ade4a" : "#e62e2e";
    ctx.fillRect(door.x - 36, GROUND_Y - door.h - 14, 72, 10);
  }
}

function drawCrates(glActive) {
  for (let cIdx = 0; cIdx < crates.length; cIdx++) {
    const c = crates[cIdx];
    if (isReady("crate")) {
      const img = sprites.crate;
      const w = c.h * (img.naturalWidth / img.naturalHeight);
      if (!glActive) {
        drawContactShadow(c.x, GROUND_Y + 2, w * 0.46, 10, 0.62);
        ctx.drawImage(img, c.x - w / 2, GROUND_Y - c.h + 12, w, c.h);
      } else {
        drawContactShadow(c.x, GROUND_Y + 4, w * 0.46, 8, 0.46);
      }
    } else if (!glActive) {
      drawContactShadow(c.x, GROUND_Y + 2, c.w * 0.48, 10, 0.55);
      ctx.fillStyle = "#3a4954";
      ctx.fillRect(c.x - c.w / 2, GROUND_Y - c.h, c.w, c.h);
      ctx.fillStyle = "#1c2227";
      ctx.fillRect(c.x - c.w / 2 + 10, GROUND_Y - c.h + 12, c.w - 20, 18);
      ctx.fillStyle = "#d4a72c";
      ctx.fillRect(c.x - c.w / 2 + 12, GROUND_Y - 26, c.w - 24, 10);
    }

    // Диегетическая подсказка над первым контейнером при приближении игрока
    if (cIdx === 0 && gameState === "playing" && !player.concealed && Math.abs(player.x - c.x) < 210) {
      drawDiegeticHint(c.x, GROUND_Y - 140, isTouchDevice ? "[HIDE] УКРЫТИЕ" : "[S] УКРЫТИЕ", "#5ceaea");
    }
  }
}

function drawPlayer(glActive) {
  const pAnim = getPlayerRenderFrame(false);
  const bob = !pAnim.usesSheet && Math.abs(player.vx) > 15 ? Math.sin(time * 16) * 3 : 0;
  const tilt = player.isHacking ? 0 : (player.vx / 275) * 0.06;
  const drawH = pAnim.drawH;

  if (!glActive) {
    drawContactShadow(player.x, GROUND_Y + 2, player.hiding ? 54 : 50, 9, 0.65);

    ctx.save();
    ctx.translate(player.x, GROUND_Y + bob);
    ctx.scale(player.facing, 1);
    ctx.rotate(tilt);

    if (isReady(pAnim.key)) {
      const img = sprites[pAnim.key];
      const frameW = img.naturalWidth / pAnim.frameCount;
      const drawW = drawH * (frameW / img.naturalHeight);
      ctx.drawImage(
        img,
        pAnim.frameIndex * frameW, 0, frameW, img.naturalHeight,
        -drawW / 2, -drawH + 11, drawW, drawH
      );
    } else {
      ctx.fillStyle = "#1a1d20";
      ctx.fillRect(-34, -22, 68, 22);
      ctx.fillStyle = player.concealed ? "#2e3d47" : "#475c6b";
      ctx.fillRect(-28, -drawH + 14, 56, drawH - 34);
      ctx.fillStyle = player.concealed ? "#284c52" : "#5ceaea";
      ctx.fillRect(10, -drawH + 30, 18, 12);
    }
    ctx.restore();
  } else {
    drawContactShadow(player.x, GROUND_Y + 4, player.hiding ? 52 : 48, 7, 0.48);
  }

  if (player.alert > 0.02) {
    ctx.fillStyle = "#1a0c0e";
    ctx.fillRect(player.x - 32, GROUND_Y - drawH - 22, 64, 7);
    ctx.fillStyle = "#e62e2e";
    ctx.fillRect(player.x - 32, GROUND_Y - drawH - 22, 64 * player.alert, 7);
  }
}

function drawDrones(glActive) {
  const RAY_COUNT = 30;

  for (const d of drones) {
    const lens = getDroneLensPos(d);
    const hover = lens.hover;

    // Цвет луча в зависимости от состояния ИИ: PATROL / SUSPICIOUS / ALERT
    let rgb = "230, 46, 46";
    let topAlpha = 0.42;
    let botAlpha = 0.06;
    if (d.state === "SUSPICIOUS") {
      rgb = "240, 194, 75"; // #f0c24b
      topAlpha = 0.44;
      botAlpha = 0.08;
    } else if (d.state === "ALERT") {
      rgb = "255, 34, 34"; // #ff2222
      const pulse = 0.82 + 0.18 * Math.sin(time * 24);
      topAlpha = 0.56 * pulse;
      botAlpha = 0.14 * pulse;
    }

    // 2D-окклюзия конуса сканера: 30 лучей от линзы дрона до GROUND_Y или границы контейнера
    const hits = [];
    for (let i = 0; i <= RAY_COUNT; i++) {
      const f = i / RAY_COUNT;
      const targetX = d.aimX - d.coneW * 0.5 + d.coneW * f;
      hits.push(castRayAgainstCrates(lens.x, lens.y, targetX, GROUND_Y));
    }

    const beamGrad = ctx.createLinearGradient(lens.x, lens.y, d.aimX, GROUND_Y);
    beamGrad.addColorStop(0, `rgba(${rgb}, ${topAlpha})`);
    beamGrad.addColorStop(1, `rgba(${rgb}, ${botAlpha})`);
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(lens.x, lens.y);
    for (const h of hits) {
      ctx.lineTo(h.x, h.y);
    }
    ctx.closePath();
    ctx.fill();

    // Подсветка пола только там, где луч реально дошёл до GROUND_Y (не перекрыт укрытием)
    ctx.lineCap = "round";
    for (let i = 0; i < hits.length - 1; i++) {
      const a = hits[i];
      const b = hits[i + 1];
      if (!a.hitCrate && !b.hitCrate) {
        ctx.strokeStyle = `rgba(${rgb}, ${d.state === "ALERT" ? 0.52 : 0.30})`;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(a.x, GROUND_Y);
        ctx.lineTo(b.x, GROUND_Y);
        ctx.stroke();
      } else if (a.hitCrate && b.hitCrate && Math.abs(a.y - b.y) < 10) {
        // Тонкий блик сканера на кромке укрытия
        ctx.strokeStyle = `rgba(${rgb}, 0.55)`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    if (!glActive) {
      ctx.save();
      ctx.translate(d.x, d.y + hover);
      ctx.scale(d.dir, 1);
      if (isReady("drone")) {
        const img = sprites.drone;
        const h = 96;
        const w = h * (img.naturalWidth / img.naturalHeight);
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
      } else {
        ctx.fillStyle = "#222930";
        ctx.fillRect(-44, -24, 88, 44);
        ctx.fillStyle = "#475c6b";
        ctx.fillRect(-32, -32, 64, 14);
        ctx.fillStyle = d.state === "SUSPICIOUS" ? "#f0c24b" : "#ff2222";
        ctx.beginPath();
        ctx.arc(22, 6, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Индикатор состояния над дроном (SUSPICIOUS / ALERT)
    if (d.state === "SUSPICIOUS" || d.state === "ALERT") {
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "bold 14px Consolas, monospace";
      ctx.fillStyle = d.state === "ALERT" ? "#ff2222" : "#f0c24b";
      ctx.fillText(d.state === "ALERT" ? "[ ! ]" : "[ ? ]", d.x, d.y + hover - 48);
      ctx.restore();
    }
  }
}

function drawForegroundParallax() {
  // Передний план со скоростью 1.25x для ощущения 2.5D-глубины (балки и провисающие кабели)
  const shift = cameraX * 1.25;
  const beamSpacing = 955;
  const beamOffset = 255; // сдвиг влево (~135 px), чтобы первый столб стоял в просвете между игроком и 1-м контейнером
  const startIdx = Math.floor((shift - 260) / beamSpacing);
  const endIdx = Math.ceil((shift + canvas.width + 260) / beamSpacing);

  ctx.save();
  // Провисающие потолочные кабели (темные силуэты, закреплены на балках)
  ctx.strokeStyle = "rgba(5, 8, 11, 0.88)";
  for (let i = startIdx - 1; i <= endIdx; i++) {
    const x1 = i * beamSpacing + beamOffset + 23 - shift;
    const x2 = (i + 1) * beamSpacing + beamOffset + 23 - shift;
    const midX = (x1 + x2) * 0.5;
    const sag1 = 44 + ((Math.abs(i * 37) % 3) * 14);
    const sag2 = sag1 + 18;

    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x1, -6);
    ctx.quadraticCurveTo(midX, sag1, x2, -6);
    ctx.stroke();

    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x1 + 26, -4);
    ctx.quadraticCurveTo(midX - 40, sag2, x2 - 22, -4);
    ctx.stroke();
  }

  // Массивные темные промышленные вертикальные балки на переднем плане
  for (let i = startIdx; i <= endIdx; i++) {
    const bx = i * beamSpacing + beamOffset - shift;
    const bw = 46;

    // Основное тело балки
    ctx.fillStyle = "rgba(6, 9, 12, 0.86)";
    ctx.fillRect(bx, 0, bw, canvas.height);

    // Внутренний продольный паз двутавра
    ctx.fillStyle = "rgba(11, 16, 21, 0.72)";
    ctx.fillRect(bx + 11, 0, bw - 22, canvas.height);

    // Слабый холодный (или аварийный красный) блик на ребре балки
    ctx.fillStyle = escapeMode ? "rgba(180, 35, 35, 0.16)" : "rgba(92, 145, 165, 0.13)";
    ctx.fillRect(bx, 0, 2, canvas.height);
    ctx.fillRect(bx + bw - 2, 0, 2, canvas.height);

    // Заклепки / поперечные стяжки балки
    ctx.fillStyle = "rgba(4, 6, 8, 0.92)";
    for (let ry = 90; ry < canvas.height; ry += 155) {
      ctx.fillRect(bx - 4, ry, bw + 8, 12);
    }
  }
  ctx.restore();
}

function drawParticles() {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawOverlay() {
  const vig = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 260, canvas.width / 2, canvas.height / 2, 760);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.65)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Аварийная красная пульсация краёв при EMERGENCY ESCAPE
  if (escapeMode && gameState === "playing") {
    const ePulse = 0.5 + 0.5 * Math.sin(time * 6.5);
    const eVig = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 320, canvas.width / 2, canvas.height / 2, 760);
    eVig.addColorStop(0, "rgba(230, 24, 24, 0)");
    eVig.addColorStop(1, `rgba(210, 20, 20, ${0.14 + 0.16 * ePulse})`);
    ctx.fillStyle = eVig;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Дублирующий компактный таймер эвакуации вверху кадра
    ctx.save();
    const boxW = 310;
    const bx = canvas.width / 2 - boxW / 2;
    ctx.fillStyle = "rgba(18, 6, 8, 0.84)";
    ctx.fillRect(bx, 14, boxW, 34);
    ctx.strokeStyle = `rgba(255, 42, 42, ${0.55 + 0.45 * ePulse})`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, 14, boxW, 34);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ff3b3b";
    ctx.font = "bold 16px Consolas, monospace";
    ctx.fillText(`ГЕРМЕТИЗАЦИЯ ШЛЮЗА: ${escapeTimer.toFixed(1)}s`, canvas.width / 2, 36);
    ctx.restore();
  }

  // Game Feel: красная виньетка + легкие glitch-полосы пропорционально player.alert
  if (player.alert > 0.03 && gameState === "playing") {
    const a = player.alert;
    const alertVig = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 220, canvas.width / 2, canvas.height / 2, 720);
    alertVig.addColorStop(0, "rgba(255, 20, 20, 0)");
    alertVig.addColorStop(1, `rgba(230, 22, 22, ${0.58 * a})`);
    ctx.fillStyle = alertVig;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Горизонтальные glitch-полосы помех сигнала
    const barCount = Math.ceil(a * 7);
    for (let i = 0; i < barCount; i++) {
      if (Math.random() > 0.35 + a * 0.5) continue;
      const gy = Math.random() * canvas.height;
      const gh = 1.5 + Math.random() * (3 + a * 6);
      ctx.fillStyle = Math.random() < 0.65
        ? `rgba(255, 38, 38, ${0.12 + a * 0.24})`
        : `rgba(92, 234, 234, ${0.08 + a * 0.14})`;
      ctx.fillRect(0, gy, canvas.width, gh);
    }
  }
}

function loop(ts) {
  if (isPaused) {
    // Замораживаем логику и сдвигаем lastTs, сохраняя последний кадр на экране без скачка dt
    lastTs = ts;
    requestAnimationFrame(loop);
    return;
  }

  const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
  lastTs = ts;

  update(dt);

  const sx = (Math.random() - 0.5) * shake;
  const sy = (Math.random() - 0.5) * shake;

  // 1) Нижний слой #glCanvas (WebGL 2.5D Normal-Mapped Lighting)
  const glActive = renderWebGLWorld(sx, sy);

  // 2) Верхний прозрачный слой #gameCanvas (VFX, лучи, пыль, параллакс, HUD-оверлей)
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // В режиме NORMAL BUFFER (renderMode === 1) оставляем чистый буфер нормалей без дымки и лучей
  const showNormalBufferOnly = glActive && renderMode === 1;

  ctx.save();
  ctx.translate(sx, sy);

  if (!showNormalBufferOnly) {
    drawBackground(glActive);

    ctx.save();
    ctx.translate(-cameraX, 0);
    drawFloor(glActive);
    drawLamps(glActive);
    drawDoor(glActive);
    drawStations(glActive);
    drawPlayer(glActive);
    drawCrates(glActive);
    drawDrones(glActive);
    drawParticles();
    ctx.restore();

    drawForegroundParallax();
    drawOverlay();
  } else {
    // Минимальный бейдж режима отладки в Normal Buffer (и экраны конца игры, если нужно)
    ctx.save();
    ctx.fillStyle = "rgba(12, 14, 30, 0.78)";
    ctx.fillRect(14, 14, 290, 28);
    ctx.strokeStyle = "#8080ff";
    ctx.strokeRect(14, 14, 290, 28);
    ctx.fillStyle = "#c8c8ff";
    ctx.font = "bold 12px Consolas, monospace";
    ctx.textAlign = "left";
    ctx.fillText("DEBUG BUFFER: CAMERA-SPACE NORMALS", 24, 32);
    ctx.restore();
  }

  ctx.restore();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

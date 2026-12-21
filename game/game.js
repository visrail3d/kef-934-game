const glCanvas = document.getElementById("glCanvas");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status-text");
const sectorEl = document.getElementById("sector-text");
const dataEl = document.getElementById("data-text");
const objectiveEl = document.getElementById("objective-text");
const muteBtn = document.getElementById("mute-btn");
const renderModeBtn = document.getElementById("render-mode-btn");
const restartBtn = document.getElementById("restart-btn");
const pauseBtn = document.getElementById("pause-btn");
const pingBtn = document.getElementById("ping-btn");

const titleOverlay = document.getElementById("title-overlay");
const titleMetaEl = document.getElementById("title-meta");
const titleHeadingEl = document.getElementById("title-heading");
const titleBriefEl = document.getElementById("title-brief");
const sectorPickBtns = Array.from(document.querySelectorAll(".sector-pick-btn"));
const sectorRecEls = [0, 1, 2].map((i) => document.getElementById(`sector-rec-${i}`));
const resetRecordsBtn = document.getElementById("reset-records-btn");
const startBtn = document.getElementById("start-btn");
const terminalLogEl = document.getElementById("terminal-log");
const terminalLogTagEl = document.getElementById("terminal-log-tag");
const terminalLogTextEl = document.getElementById("terminal-log-text");
const pauseOverlay = document.getElementById("pause-overlay");
const pauseMetaEl = pauseOverlay ? pauseOverlay.querySelector(".terminal-meta") : null;
const resumeBtn = document.getElementById("resume-btn");
const pauseRestartBtn = document.getElementById("pause-restart-btn");
const resultOverlay = document.getElementById("result-overlay");
const resultMeta = document.getElementById("result-meta");
const newRecordBadgeEl = document.getElementById("new-record-badge");
const resultTitle = document.getElementById("result-title");
const resultSubtitle = document.getElementById("result-subtitle");
const statTimeEl = document.getElementById("stat-time");
const statAlertsEl = document.getElementById("stat-alerts");
const statDataEl = document.getElementById("stat-data");
const statRankEl = document.getElementById("stat-rank");
const retryBtn = document.getElementById("retry-btn");

const touchLeftBtn = document.getElementById("touch-left");
const touchRightBtn = document.getElementById("touch-right");
const touchBoostBtn = document.getElementById("touch-boost");
const touchHatchBtn = document.getElementById("touch-hatch");
const touchPingBtn = document.getElementById("touch-ping");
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
    ambientSteamVents: [330, 870, 1620, 2430],
    steamVents: [],
    noisyGrates: [],
    laserGates: [],
    tunnels: [
      { entryX: 1320, exitX: 1740 },
    ],
    dataCores: [
      { x: 820, inTunnel: false },
    ],
    securityCameras: [],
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
    briefing: "Реакторный тракт: 3 станции KEF-934, временные укрытия из паровых клапанов и гремящие решётки на подходах.",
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
    // Контейнеры разнесены так, чтобы паровые клапаны и гремящие решётки работали в основном маршруте
    crates: [430, 1400, 2420, 3340],
    drones: [
      { x: 680, y: 170, minX: 480, maxX: 1180, speed: 138, dir: 1, coneW: 215, scanSpeed: 4.8 },
      { x: 1840, y: 162, minX: 1480, maxX: 2320, speed: 168, dir: -1, coneW: 230, scanSpeed: 5.2 },
      { x: 2960, y: 168, minX: 2500, maxX: 3400, speed: 152, dir: 1, coneW: 225, scanSpeed: 5.0 },
    ],
    lamps: [
      240,
      720,
      1200,
      { x: 1680, faulty: true, offset: 1.5 },
      2160,
      { x: 2640, faulty: true, offset: 5.2 },
      3120,
      3560,
    ],
    ambientSteamVents: [310, 1540, 2560, 3440],
    steamVents: [
      { x: 785, width: 130, cycleTime: 7.4, activeDuration: 3.8, offset: 0.4 },
      { x: 1775, width: 130, cycleTime: 7.2, activeDuration: 3.7, offset: 2.8 },
      { x: 2740, width: 130, cycleTime: 7.6, activeDuration: 3.9, offset: 5.1 },
    ],
    noisyGrates: [
      { x: 985, width: 148 },
      { x: 1975, width: 152 },
      { x: 2930, width: 144 },
    ],
    laserGates: [],
    tunnels: [
      { entryX: 610, exitX: 1055 },
      { entryX: 1600, exitX: 2055 },
    ],
    dataCores: [
      { x: 1835, inTunnel: true },
      { x: 2995, inTunnel: false },
    ],
    securityCameras: [
      { x: 1290, y: 128, minAngle: 1.06, maxAngle: 2.14, sweepSpeed: 0.50, pauseDuration: 0.8, range: 470, panelX: 1415 },
      { x: 2820, y: 128, minAngle: 1.08, maxAngle: 2.08, sweepSpeed: 0.54, pauseDuration: 0.8, range: 475, panelX: 2515 },
    ],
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
    briefing: "Ядро комплекса: 3 станции, лазерные барьеры, камеры и финальный Зал Ядра KEF-934 с прожектором ИИ-надзирателя.",
    worldWidth: 5080,
    doorX: 4880,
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
    // Tension & Release + финальный Зал Ядра KEF-934 (x = 3900..4760) перед выходным шлюзом (4880)
    stations: [
      { id: "CORE A", x: 1140 },
      { id: "CORE B", x: 2320 },
      { id: "CORE C", x: 3420 },
    ],
    crates: [420, 1520, 2740, 3680],
    drones: [
      { x: 760, y: 170, minX: 520, maxX: 1240, speed: 146, dir: 1, coneW: 215, scanSpeed: 5.0 },
      { x: 2120, y: 164, minX: 1700, maxX: 2480, speed: 162, dir: -1, coneW: 225, scanSpeed: 5.4 },
      { x: 3260, y: 168, minX: 2920, maxX: 3540, speed: 160, dir: 1, coneW: 225, scanSpeed: 5.4 },
      { x: 3720, y: 162, minX: 3560, maxX: 3810, speed: 170, dir: -1, coneW: 215, scanSpeed: 5.8 },
    ],
    lamps: [
      240,
      { x: 690, faulty: true, offset: 2.2 },
      1140,
      1590,
      2040,
      2490,
      { x: 2940, faulty: true, offset: 6.0 },
      3390,
      3840,
      4330,
      4780,
    ],
    ambientSteamVents: [310, 1610, 2830, 3780],
    steamVents: [
      { x: 780, width: 132, cycleTime: 7.2, activeDuration: 3.7, offset: 0.8 },
      { x: 2075, width: 132, cycleTime: 7.4, activeDuration: 3.8, offset: 2.5 },
      { x: 3090, width: 132, cycleTime: 7.2, activeDuration: 3.7, offset: 4.3 },
    ],
    noisyGrates: [
      { x: 965, width: 138 },
      { x: 1860, width: 142 },
      { x: 3260, width: 136 },
    ],
    laserGates: [
      { x: 1360, linkedStationIndex: 0, color: "#ff2e63" },
      { x: 2560, linkedStationIndex: 1, color: "#d946ef" },
      { x: 3860, linkedStationIndex: 2, color: "#ff2244" },
    ],
    // Туннели строго между барьерами (не обходят заблокированные заслонки 1360, 2560 и 3860)
    tunnels: [
      { entryX: 1620, exitX: 2010 },
      { entryX: 2840, exitX: 3330 },
    ],
    dataCores: [
      { x: 1030, inTunnel: false },
      { x: 3120, inTunnel: true },
    ],
    securityCameras: [
      { x: 1030, y: 126, minAngle: 1.06, maxAngle: 2.12, sweepSpeed: 0.56, pauseDuration: 0.8, range: 480, panelX: 605 },
      { x: 1930, y: 126, minAngle: 1.05, maxAngle: 2.14, sweepSpeed: 0.58, pauseDuration: 0.8, range: 485, panelX: 1585 },
      { x: 3180, y: 126, minAngle: 1.08, maxAngle: 2.10, sweepSpeed: 0.60, pauseDuration: 0.8, range: 480, panelX: 2810 },
    ],
    coreArena: {
      startX: 3890,
      endX: 4770,
      overseerX: 4330,
      overseerY: 96,
      minAimX: 3925,
      maxAimX: 4735,
      baseSweepSpeed: 255,
      coneW: 235,
      tempDuration: 60.0,
      shields: [
        { x: 4080, minX: 3960, maxX: 4435, speed: 122, dir: 1, w: 124, h: 158 },
        { x: 4580, minX: 4235, maxX: 4700, speed: 138, dir: -1, w: 124, h: 158 },
      ],
      valves: [
        { id: "VALVE 01", x: 4020 },
        { id: "VALVE 02", x: 4330 },
        { id: "VALVE 03", x: 4640 },
      ],
    },
    faultyLampIdx: 4,
    escapeTime: 16.0,
    skillCheckWidth: 0.14,
    skillCheckSpeed: 1.72,
    sRankTime: 86,
    wallPattern: ["wallVar2", "wall", "wallVar1", "wallVar2", "wall", "wallVar1", "wall", "wallVar2", "wallVar1"],
    floorPattern: ["floorVar1", "floor", "floor", "floorVar1", "floor", "floorVar1", "floor", "floorVar1", "floor"],
  },
];

// Атмосферные терминальные логи KEF-934 (привязаны к станциям и Data Cores по секторам)
const TERMINAL_LOGS = {
  0: {
    stations: [
      "СБОЙ ОХЛАЖДЕНИЯ KEF-934: Контур давления перегрет. Персонал сектора 09 переведён на экстренную эвакуацию.",
      "ПРОТОКОЛ ИЗОЛЯЦИИ: Шлюз разблокирован на ограниченный цикл. Немедленно покиньте зону до герметизации.",
    ],
    cores: [
      "АРХИВ #09-A: «Клапаны сброса заблокированы изнутри. Автоматика не слушается — остаётся ручной перезапуск.»",
    ],
  },
  1: {
    stations: [
      "РЕАКТОРНЫЙ ТРАКТ: Критическая перегрузка магистралей А–С. Паровые клапаны сброса работают на пределе.",
      "ОХРАННЫЙ КОНТУР: Патрульные дроны и настенные камеры переведены в автономный боевой режим.",
      "БЛОКИРОВКА ШЛЮЗА 10: Проход открыт. Внимание — охранная система активировала сквозной термоскан.",
    ],
    cores: [
      "КАБЕЛЬНЫЙ ЛОГ #10-A: «ИИ-надзиратель заглушил внешнюю связь. Кабельные люки — единственный слепой путь.»",
      "АРХИВ #10-B: «Перегрев поддерживается намеренно: система блокирует доступ к ядру сектора 11.»",
    ],
  },
  2: {
    stations: [
      "ЯДРО СИСТЕМЫ: Контур изолирован ИИ-надзирателем. Первый силовой барьер снят принудительным сбросом.",
      "ДИАГНОСТИКА КОНТУРА: Юнит SV-09 — последний активный сервисный бот, способный перезагрузить KEF-934.",
      "СБРОС ЯДРА ЗАВЕРШЁН: ИИ-надзиратель запустил финальную герметизацию. Прорвитесь к эвакуационному шлюзу!",
    ],
    cores: [
      "СЕКРЕТНЫЙ ЛОГ #11-A: «Надзиратель изолировал персонал снаружи ради “сохранности” ядра. Выбора не осталось.»",
      "ФИНАЛЬНАЯ ЗАПИСЬ #11-B: «SV-09, после сброса CORE C протокол перезагрузки спасёт весь комплекс.»",
    ],
  },
};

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

  let ambientLP = null;
  let suspPulseGain = null;
  let musicStepTimer = 0;
  let musicStepIdx = 0;

  function startAmbientHum() {
    // Базовый слой (Стелс): два слегка расстроенных осциллятора 55 Гц и 55.4 Гц -> LowPass ~160 Гц + медленная модуляция
    const droneBaseGain = actx.createGain();
    droneBaseGain.gain.value = 0.095;

    ambientLP = actx.createBiquadFilter();
    ambientLP.type = "lowpass";
    ambientLP.frequency.value = 160;
    ambientLP.Q.value = 2.0;

    const oscA = actx.createOscillator();
    oscA.type = "sawtooth";
    oscA.frequency.value = 55.0;

    const oscB = actx.createOscillator();
    oscB.type = "triangle";
    oscB.frequency.value = 55.4;

    const oscAGain = actx.createGain();
    oscAGain.gain.value = 0.42;
    const oscBGain = actx.createGain();
    oscBGain.gain.value = 0.65;

    // Медленная модуляция громкости (дыхание комплекса ~0.14 Гц)
    const slowLfo = actx.createOscillator();
    slowLfo.type = "sine";
    slowLfo.frequency.value = 0.14;
    const slowLfoDepth = actx.createGain();
    slowLfoDepth.gain.value = 0.024;
    slowLfo.connect(slowLfoDepth);
    slowLfoDepth.connect(droneBaseGain.gain);

    oscA.connect(oscAGain);
    oscB.connect(oscBGain);
    oscAGain.connect(ambientLP);
    oscBGain.connect(ambientLP);
    ambientLP.connect(droneBaseGain);
    droneBaseGain.connect(masterGain);

    // Слой настороженности (SUSPICIOUS): тревожная низкая пульсация ~2 Гц (подмешивается плавно)
    const suspOsc = actx.createOscillator();
    suspOsc.type = "sawtooth";
    suspOsc.frequency.value = 73.42; // D2 dark tension

    const suspLP = actx.createBiquadFilter();
    suspLP.type = "lowpass";
    suspLP.frequency.value = 220;

    const suspModGain = actx.createGain();
    suspModGain.gain.value = 0.5;

    const suspLfo = actx.createOscillator();
    suspLfo.type = "sine";
    suspLfo.frequency.value = 2.0; // ~2 Гц пульсация
    const suspLfoDepth = actx.createGain();
    suspLfoDepth.gain.value = 0.48;
    suspLfo.connect(suspLfoDepth);
    suspLfoDepth.connect(suspModGain.gain);

    suspPulseGain = actx.createGain();
    suspPulseGain.gain.value = 0.0001;

    suspOsc.connect(suspLP);
    suspLP.connect(suspModGain);
    suspModGain.connect(suspPulseGain);
    suspPulseGain.connect(masterGain);

    // Тихий фоновый поток вентиляции
    const ventSrc = actx.createBufferSource();
    ventSrc.buffer = noiseBuffer;
    ventSrc.loop = true;

    const ventFilter = actx.createBiquadFilter();
    ventFilter.type = "bandpass";
    ventFilter.frequency.value = 260;
    ventFilter.Q.value = 1.6;

    const ventGain = actx.createGain();
    ventGain.gain.value = 0.022;

    ventSrc.connect(ventFilter);
    ventFilter.connect(ventGain);
    ventGain.connect(masterGain);

    oscA.start();
    oscB.start();
    slowLfo.start();
    suspOsc.start();
    suspLfo.start();
    ventSrc.start();
  }

  function playChaseBassStep(stepIdx) {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const notes = [55.0, 55.0, 65.41, 55.0, 55.0, 49.0, 55.0, 61.74];
    const freq = notes[stepIdx % notes.length];
    const accent = stepIdx % 2 === 0;

    // Жёсткий индустриальный низкочастотный пульс (~130 BPM)
    const osc = actx.createOscillator();
    const lp = actx.createBiquadFilter();
    const g = actx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.92, now + 0.16);

    lp.type = "lowpass";
    lp.frequency.setValueAtTime(accent ? 440 : 280, now);
    lp.frequency.exponentialRampToValueAtTime(115, now + 0.16);
    lp.Q.value = 2.8;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(accent ? 0.115 : 0.072, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.19);

    // Лёгкий индустриальный металлический перкуссионный щелчок на слабую долю
    if (!accent && noiseBuffer) {
      const tick = actx.createBufferSource();
      tick.buffer = noiseBuffer;
      const hp = actx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.value = 1850;
      hp.Q.value = 2.5;
      const tg = actx.createGain();
      tg.gain.setValueAtTime(0.001, now);
      tg.gain.linearRampToValueAtTime(0.032, now + 0.004);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      tick.connect(hp);
      hp.connect(tg);
      tg.connect(masterGain);
      tick.start(now, Math.random() * 1.1, 0.05);
    }
  }

  function updateMusic(dt, mode, bpmOverride) {
    if (!unlocked || !actx || !ambientLP || !suspPulseGain) return;
    const now = actx.currentTime;

    if (mode === "alert") {
      const bpm = bpmOverride || 130;
      ambientLP.frequency.setTargetAtTime(bpm > 132 ? 560 : 460, now, 0.18);
      suspPulseGain.gain.setTargetAtTime(bpm > 132 ? 0.085 : 0.055, now, 0.22);
      musicStepTimer -= dt;
      if (musicStepTimer <= 0) {
        musicStepTimer = 60 / bpm / 2;
        playChaseBassStep(musicStepIdx++);
      }
    } else if (mode === "suspicious") {
      ambientLP.frequency.setTargetAtTime(340, now, 0.35);
      suspPulseGain.gain.setTargetAtTime(0.082, now, 0.28);
      musicStepTimer = Math.min(musicStepTimer, 0.05);
    } else {
      ambientLP.frequency.setTargetAtTime(160, now, 0.45);
      suspPulseGain.gain.setTargetAtTime(0.0001, now, 0.35);
      musicStepTimer = 0;
      musicStepIdx = 0;
    }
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

  function playRadioPing() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;

    // Основной электронный сонар-пинг
    const osc = actx.createOscillator();
    const g = actx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1280, now);
    osc.frequency.exponentialRampToValueAtTime(1780, now + 0.055);
    osc.frequency.exponentialRampToValueAtTime(960, now + 0.28);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.36);

    // Короткий высокочастотный отклик-эхо
    const echo = actx.createOscillator();
    const eg = actx.createGain();
    echo.type = "triangle";
    echo.frequency.setValueAtTime(1920, now + 0.09);
    echo.frequency.exponentialRampToValueAtTime(1320, now + 0.32);
    eg.gain.setValueAtTime(0.001, now + 0.09);
    eg.gain.linearRampToValueAtTime(0.075, now + 0.11);
    eg.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    echo.connect(eg);
    eg.connect(masterGain);
    echo.start(now + 0.09);
    echo.stop(now + 0.38);
  }

  function playBoostNoise() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;

    // Механический глухой удар гусениц на форсаже
    const osc = actx.createOscillator();
    const g = actx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.exponentialRampToValueAtTime(64, now + 0.12);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.15);

    const clank = actx.createBufferSource();
    clank.buffer = noiseBuffer;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1450;
    bp.Q.value = 1.6;
    const cg = actx.createGain();
    cg.gain.setValueAtTime(0.001, now);
    cg.gain.linearRampToValueAtTime(0.06, now + 0.008);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    clank.connect(bp);
    bp.connect(cg);
    cg.connect(masterGain);
    clank.start(now, Math.random() * 1.2, 0.1);
  }

  function playSteamTelegraph(isStarting) {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;

    // Короткий щелчок клапана + предупреждающее шипение пара
    const click = actx.createOscillator();
    const cg = actx.createGain();
    click.type = "triangle";
    click.frequency.setValueAtTime(isStarting ? 420 : 300, now);
    click.frequency.exponentialRampToValueAtTime(isStarting ? 620 : 170, now + 0.05);
    cg.gain.setValueAtTime(0.001, now);
    cg.gain.linearRampToValueAtTime(0.055, now + 0.006);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    click.connect(cg);
    cg.connect(masterGain);
    click.start(now);
    click.stop(now + 0.065);

    const hiss = actx.createBufferSource();
    hiss.buffer = noiseBuffer;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(isStarting ? 1900 : 2700, now);
    bp.frequency.exponentialRampToValueAtTime(isStarting ? 3400 : 950, now + 0.32);
    bp.Q.value = 1.8;
    const hg = actx.createGain();
    hg.gain.setValueAtTime(0.001, now);
    hg.gain.linearRampToValueAtTime(0.08, now + 0.04);
    hg.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    hiss.connect(bp);
    bp.connect(hg);
    hg.connect(masterGain);
    hiss.start(now, Math.random() * 1.1, 0.36);
  }

  function playSteamBurst() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const hiss = actx.createBufferSource();
    hiss.buffer = noiseBuffer;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2400, now);
    bp.frequency.exponentialRampToValueAtTime(780, now + 0.55);
    bp.Q.value = 0.85;
    const hg = actx.createGain();
    hg.gain.setValueAtTime(0.001, now);
    hg.gain.linearRampToValueAtTime(0.11, now + 0.035);
    hg.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    hiss.connect(bp);
    bp.connect(hg);
    hg.connect(masterGain);
    hiss.start(now, Math.random() * 0.8, 0.6);
  }

  function playGrateClang(isBoosted) {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const vol = isBoosted ? 0.14 : 0.095;

    // Металлический звонкий лязг решётки (два расстроенных обертона + полосовой шум)
    [315, 592].forEach((freq, i) => {
      const osc = actx.createOscillator();
      const g = actx.createGain();
      osc.type = i === 0 ? "triangle" : "square";
      const f0 = freq * (isBoosted ? 1.12 : 1.0) * (0.95 + Math.random() * 0.1);
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.62, now + 0.14);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol * (i === 0 ? 1.0 : 0.42), now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.16);
    });

    const rattle = actx.createBufferSource();
    rattle.buffer = noiseBuffer;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = isBoosted ? 2750 : 2150;
    bp.Q.value = 3.2;
    const rg = actx.createGain();
    rg.gain.setValueAtTime(0.001, now);
    rg.gain.linearRampToValueAtTime(vol * 0.9, now + 0.006);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    rattle.connect(bp);
    bp.connect(rg);
    rg.connect(masterGain);
    rattle.start(now, Math.random() * 1.2, 0.12);
  }

  function playLaserGateOff() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;

    // Затухание силового поля + подтверждающий тон снятия блокировки
    const sweep = actx.createOscillator();
    const sg = actx.createGain();
    sweep.type = "sawtooth";
    sweep.frequency.setValueAtTime(520, now);
    sweep.frequency.exponentialRampToValueAtTime(68, now + 0.42);
    const lp = actx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1400, now);
    lp.frequency.exponentialRampToValueAtTime(220, now + 0.42);
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.16, now + 0.02);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    sweep.connect(lp);
    lp.connect(sg);
    sg.connect(masterGain);
    sweep.start(now);
    sweep.stop(now + 0.46);

    [660, 990].forEach((freq, i) => {
      const t = now + 0.12 + i * 0.08;
      const osc = actx.createOscillator();
      const g = actx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  function playLaserShock() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;

    // Резкий электрический разряд при касании активного барьера
    const osc = actx.createOscillator();
    const g = actx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(84, now + 0.22);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.26);

    const zap = actx.createBufferSource();
    zap.buffer = noiseBuffer;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(3200, now);
    bp.Q.value = 1.4;
    const zg = actx.createGain();
    zg.gain.setValueAtTime(0.20, now);
    zg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    zap.connect(bp);
    bp.connect(zg);
    zg.connect(masterGain);
    zap.start(now, Math.random() * 1.1, 0.18);
  }

  function playShortCircuit() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;

    // Короткое замыкание светильника: треск дуги + резкий спад гула балласта
    const buzz = actx.createOscillator();
    const bg = actx.createGain();
    buzz.type = "sawtooth";
    buzz.frequency.setValueAtTime(120, now);
    buzz.frequency.exponentialRampToValueAtTime(48, now + 0.38);
    bg.gain.setValueAtTime(0.001, now);
    bg.gain.linearRampToValueAtTime(0.095, now + 0.015);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    buzz.connect(bg);
    bg.connect(masterGain);
    buzz.start(now);
    buzz.stop(now + 0.44);

    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.085 + Math.random() * 0.03;
      const src = actx.createBufferSource();
      src.buffer = noiseBuffer;
      const bp = actx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 2800 + Math.random() * 2400;
      bp.Q.value = 2.6;
      const g = actx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      src.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      src.start(t, Math.random() * 1.4, 0.06);
    }
  }

  function playHatchToggle(entering) {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;

    // Тяжёлый металлический затвор люка + пневматический сдвиг
    const thump = actx.createOscillator();
    const tg = actx.createGain();
    thump.type = "triangle";
    thump.frequency.setValueAtTime(entering ? 190 : 120, now);
    thump.frequency.exponentialRampToValueAtTime(entering ? 52 : 210, now + 0.16);
    tg.gain.setValueAtTime(0.001, now);
    tg.gain.linearRampToValueAtTime(0.18, now + 0.012);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    thump.connect(tg);
    tg.connect(masterGain);
    thump.start(now);
    thump.stop(now + 0.24);

    const clack = actx.createBufferSource();
    clack.buffer = noiseBuffer;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(entering ? 1200 : 1850, now);
    bp.Q.value = 2.4;
    const cg = actx.createGain();
    cg.gain.setValueAtTime(0.001, now);
    cg.gain.linearRampToValueAtTime(0.14, now + 0.01);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    clack.connect(bp);
    bp.connect(cg);
    cg.connect(masterGain);
    clack.start(now, Math.random() * 1.1, 0.16);
  }

  function playDataCorePickup() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    // Чистый цифровой аккорд подбора секретного Data Core
    [587.33, 880.0, 1174.66, 1760.0].forEach((freq, idx) => {
      const t = now + idx * 0.055;
      const osc = actx.createOscillator();
      const g = actx.createGain();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.125, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  function playRelayTrip() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;

    // Щелчок силового реле + затухание питания камеры
    const click = actx.createBufferSource();
    click.buffer = noiseBuffer;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2200;
    bp.Q.value = 2.8;
    const cg = actx.createGain();
    cg.gain.setValueAtTime(0.001, now);
    cg.gain.linearRampToValueAtTime(0.16, now + 0.006);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    click.connect(bp);
    bp.connect(cg);
    cg.connect(masterGain);
    click.start(now, Math.random() * 1.1, 0.09);

    const drop = actx.createOscillator();
    const dg = actx.createGain();
    drop.type = "triangle";
    drop.frequency.setValueAtTime(460, now + 0.02);
    drop.frequency.exponentialRampToValueAtTime(88, now + 0.34);
    dg.gain.setValueAtTime(0.001, now + 0.02);
    dg.gain.linearRampToValueAtTime(0.11, now + 0.04);
    dg.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    drop.connect(dg);
    dg.connect(masterGain);
    drop.start(now + 0.02);
    drop.stop(now + 0.38);
  }

  function playTeletypeTick() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const g = actx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(1380 + Math.random() * 240, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.018, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.02);
  }

  function playOverloadStart() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;

    // Глубокий индустриальный гул пробуждения ИИ-надзирателя + аварийный сигнал
    const horn = actx.createOscillator();
    const lp = actx.createBiquadFilter();
    const g = actx.createGain();
    horn.type = "sawtooth";
    horn.frequency.setValueAtTime(110, now);
    horn.frequency.exponentialRampToValueAtTime(55, now + 1.15);
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(520, now);
    lp.frequency.exponentialRampToValueAtTime(190, now + 1.15);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    horn.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    horn.start(now);
    horn.stop(now + 1.25);

    [440, 330, 440].forEach((freq, idx) => {
      const t = now + 0.14 + idx * 0.16;
      const osc = actx.createOscillator();
      const og = actx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, t);
      og.gain.setValueAtTime(0.001, t);
      og.gain.linearRampToValueAtTime(0.075, t + 0.01);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(og);
      og.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  function playOverseerBeamBuzz(level) {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const lp = actx.createBiquadFilter();
    const g = actx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(175 + level * 290, now);
    lp.type = "lowpass";
    lp.frequency.value = 1100 + level * 900;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14 + level * 0.08, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  function playValvePurge() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;

    // Громкий пневматический сброс давления теплового клапана Ядра
    const blast = actx.createBufferSource();
    blast.buffer = noiseBuffer;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2800, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.85);
    bp.Q.value = 0.8;
    const bg = actx.createGain();
    bg.gain.setValueAtTime(0.001, now);
    bg.gain.linearRampToValueAtTime(0.32, now + 0.025);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
    blast.connect(bp);
    bp.connect(bg);
    bg.connect(masterGain);
    blast.start(now);
    blast.stop(now + 0.92);

    // Охлаждающий гармонический импульс подтверждения
    [523.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = now + 0.08 + i * 0.075;
      const osc = actx.createOscillator();
      const g = actx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.13, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.30);
    });
  }

  updateMuteUI();
  return {
    unlock,
    toggleMute,
    pauseAudio,
    resumeAudio,
    updateMusic,
    playHackPulse,
    playPressureRelease,
    playAlarmBeep,
    playDoorOpen,
    playCaught,
    playWin,
    playSparkCrackle,
    playShortCircuit,
    playSirenPulse,
    playDoorSeal,
    playSkillSuccess,
    playSkillFail,
    playRadioPing,
    playBoostNoise,
    playSteamTelegraph,
    playSteamBurst,
    playGrateClang,
    playLaserGateOff,
    playLaserShock,
    playHatchToggle,
    playDataCorePickup,
    playRelayTrip,
    playTeletypeTick,
    playOverloadStart,
    playOverseerBeamBuzz,
    playValvePurge,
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

if (pingBtn) {
  pingBtn.addEventListener("click", () => {
    AudioEngine.unlock();
    triggerRadioPing();
    pingBtn.blur();
  });
}

// --- Сенсорное управление и клавиатура ---
const keys = {};
const touchInput = { left: false, right: false, hide: false, hack: false, boost: false };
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

if (touchHideBtn) {
  touchHideBtn.addEventListener("pointerdown", () => {
    if (gameState === "playing" && !isPaused && !player.inTunnel && !escapeMode) {
      tryEnterTunnelHatch();
    }
  });
}

if (touchBoostBtn) {
  touchBoostBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    AudioEngine.unlock();
    touchInput.boost = !touchInput.boost;
    touchBoostBtn.classList.toggle("active", touchInput.boost);
  });
  touchBoostBtn.addEventListener("contextmenu", (e) => e.preventDefault());
}

if (touchHatchBtn) {
  touchHatchBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    AudioEngine.unlock();
    tryToggleTunnelHatch();
  });
  touchHatchBtn.addEventListener("contextmenu", (e) => e.preventDefault());
}

if (touchPingBtn) {
  touchPingBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    AudioEngine.unlock();
    triggerRadioPing();
  });
  touchPingBtn.addEventListener("contextmenu", (e) => e.preventDefault());
}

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

if (sectorPickBtns.length > 0) {
  sectorPickBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.level);
      if (Number.isInteger(idx) && idx >= 0 && idx < LEVELS.length) {
        loadLevel(idx, true);
      }
      btn.blur();
    });
  });
}

let resetConfirmTimer = null;
if (resetRecordsBtn) {
  resetRecordsBtn.addEventListener("click", () => {
    if (!resetRecordsBtn.classList.contains("confirming")) {
      resetRecordsBtn.classList.add("confirming");
      resetRecordsBtn.textContent = "[ ПОДТВЕРДИТЬ СБРОС? ]";
      if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
      resetConfirmTimer = setTimeout(() => {
        resetRecordsBtn.classList.remove("confirming");
        resetRecordsBtn.textContent = "[ СБРОС ПРОГРЕССА ]";
      }, 4000);
    } else {
      if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
      clearRecords();
      resetRecordsBtn.classList.remove("confirming");
      resetRecordsBtn.textContent = "[ ПРОГРЕСС СБРОШЕН ]";
      setTimeout(() => {
        if (resetRecordsBtn && !resetRecordsBtn.classList.contains("confirming")) {
          resetRecordsBtn.textContent = "[ СБРОС ПРОГРЕССА ]";
        }
      }, 1800);
    }
    resetRecordsBtn.blur();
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
    if (e.code === "KeyQ" && !e.repeat) {
      e.preventDefault();
      triggerRadioPing();
    }
    if ((e.code === "KeyS" || e.code === "ArrowDown") && !e.repeat) {
      if (!player.inTunnel && tryEnterTunnelHatch()) {
        e.preventDefault();
      }
    }
    if ((e.code === "KeyW" || e.code === "ArrowUp" || e.code === "KeyE") && !e.repeat) {
      if (player.inTunnel && tryExitTunnelHatch()) {
        e.preventDefault();
      }
    }
  }

  if (e.code === "KeyR" && !e.repeat) {
    if (gameState === "won") {
      campaignStartLevel = 0;
      campaignTotalTime = 0;
      campaignTotalAlerts = 0;
      campaignCoresCollected = 0;
      campaignCoresTotal = recalcCampaignCoreTotal(0);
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
let campaignStartLevel = 0;
let campaignTotalTime = 0;
let campaignTotalAlerts = 0;
let campaignCoresCollected = 0;
let campaignCoresTotal = 5;
let sectorCoresCollected = 0;
let sectorCoresTotal = 1;

const PING_COOLDOWN = 7.0;
const PING_RADIUS = 520;
const NOISE_RADIUS = 245;
const NOISE_INTERVAL = 0.45;
const GRATE_NOISE_INTERVAL = 0.40;
const GRATE_NOISE_NORMAL = 210;
const GRATE_NOISE_BOOST = 340;

let player, stations, crates, drones, door, lamps, particles, dustMotes, ambientSteamVents, steamValves, noisyGrates, laserGates, tunnels, dataCores, floatingPopups, securityCameras, coreOverload;
let lastOutcomeNewRecord = false;
let campaignHadNewRecord = false;

// --- Сохранение рекордов по секторам в localStorage ('kef934_records_v2') ---
const RECORDS_STORAGE_KEY = "kef934_records_v2";
const RANK_ORDER = { B: 1, A: 2, S: 3, "S+": 4 };

function createDefaultRecords() {
  return {
    0: { cleared: false, bestTime: null, bestRank: null, bestCores: 0 },
    1: { cleared: false, bestTime: null, bestRank: null, bestCores: 0 },
    2: { cleared: false, bestTime: null, bestRank: null, bestCores: 0 },
  };
}

let sectorRecords = loadRecords();

function loadRecords() {
  const base = createDefaultRecords();
  try {
    const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    for (let i = 0; i < LEVELS.length; i++) {
      const entry = parsed && (parsed[i] || parsed[String(i)]);
      if (entry && typeof entry === "object") {
        base[i] = {
          cleared: !!entry.cleared,
          bestTime: typeof entry.bestTime === "number" && isFinite(entry.bestTime) ? entry.bestTime : null,
          bestRank: typeof entry.bestRank === "string" ? entry.bestRank : null,
          bestCores: typeof entry.bestCores === "number" ? Math.max(0, Math.floor(entry.bestCores)) : 0,
        };
      }
    }
  } catch (_) {
    // Игнорируем ограничения localStorage
  }
  return base;
}

function saveRecords() {
  try {
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(sectorRecords));
  } catch (_) {
    // Игнорируем ограничения localStorage
  }
}

function formatRecordTime(seconds) {
  const totalSec = Math.max(0, Math.round(seconds));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function renderSectorRecordsUI() {
  for (let i = 0; i < LEVELS.length; i++) {
    const el = sectorRecEls[i];
    if (!el) continue;
    const rec = sectorRecords[i];
    const totalCores = Array.isArray(LEVELS[i].dataCores) ? LEVELS[i].dataCores.length : 0;
    if (rec && rec.cleared && rec.bestTime !== null) {
      el.textContent = `${formatRecordTime(rec.bestTime)} · РАНГ ${rec.bestRank || "B"} · DATA ${rec.bestCores}/${totalCores}`;
      el.classList.add("has-record");
    } else {
      el.textContent = "НЕТ ДАННЫХ";
      el.classList.remove("has-record");
    }
  }
}

function clearRecords() {
  sectorRecords = createDefaultRecords();
  try {
    localStorage.removeItem(RECORDS_STORAGE_KEY);
  } catch (_) {}
  renderSectorRecordsUI();
}

function recordSectorClear(levelIdx, timeSec, rank, cores) {
  const rec = sectorRecords[levelIdx] || { cleared: false, bestTime: null, bestRank: null, bestCores: 0 };
  let isNew = false;

  if (!rec.cleared) {
    rec.cleared = true;
    rec.bestTime = timeSec;
    rec.bestRank = rank;
    rec.bestCores = cores;
    isNew = true;
  } else {
    if (rec.bestTime === null || timeSec < rec.bestTime - 0.05) {
      rec.bestTime = timeSec;
      isNew = true;
    }
    if ((RANK_ORDER[rank] || 0) > (RANK_ORDER[rec.bestRank] || 0)) {
      rec.bestRank = rank;
      isNew = true;
    }
    if (cores > (rec.bestCores || 0)) {
      rec.bestCores = cores;
      isNew = true;
    }
  }

  sectorRecords[levelIdx] = rec;
  saveRecords();
  renderSectorRecordsUI();
  return isNew;
}

// --- Терминальные логи (неблокирующая строка телетайпа внизу экрана) ---
const terminalLogState = {
  fullText: "",
  shownChars: 0,
  charAccum: 0,
  tickAccum: 0,
  timer: 0,
  visible: false,
};

function hideTerminalLog() {
  terminalLogState.timer = 0;
  terminalLogState.visible = false;
  if (terminalLogEl) terminalLogEl.classList.remove("visible", "gold");
}

function triggerTerminalLog(tag, text, isGold = false) {
  if (!text) return;
  terminalLogState.fullText = text;
  terminalLogState.shownChars = 0;
  terminalLogState.charAccum = 0;
  terminalLogState.tickAccum = 0;
  terminalLogState.timer = 5.6;
  terminalLogState.visible = true;
  if (terminalLogTagEl) terminalLogTagEl.textContent = tag || "LOG // KEF-934";
  if (terminalLogTextEl) terminalLogTextEl.textContent = "";
  if (terminalLogEl) {
    terminalLogEl.classList.toggle("gold", !!isGold);
    terminalLogEl.classList.add("visible");
  }
}

function updateTerminalLog(dt) {
  if (!terminalLogState.visible) return;
  terminalLogState.timer -= dt;

  if (terminalLogState.shownChars < terminalLogState.fullText.length) {
    terminalLogState.charAccum += dt * 58;
    const step = Math.floor(terminalLogState.charAccum);
    if (step > 0) {
      terminalLogState.charAccum -= step;
      terminalLogState.shownChars = Math.min(terminalLogState.fullText.length, terminalLogState.shownChars + step);
      if (terminalLogTextEl) {
        terminalLogTextEl.textContent = terminalLogState.fullText.slice(0, terminalLogState.shownChars);
      }
      terminalLogState.tickAccum += step;
      if (terminalLogState.tickAccum >= 3) {
        terminalLogState.tickAccum = 0;
        AudioEngine.playTeletypeTick();
      }
    }
  }

  if (terminalLogState.timer <= 0) {
    hideTerminalLog();
  }
}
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
let pingCooldown = 0;
let pingFlashTimer = 0;
let pingFlashX = 0;
let pingFlashY = 0;
let pingUsedInSector = false;
let boostNoiseTimer = 0;
let grateNoiseTimer = 0.08;
let radioWaves = [];
let thermalWarnTimer = 0;
let lastPingHudText = "";
let lastFrameLights = [];

function clearHeldInputs() {
  for (const k of Object.keys(keys)) keys[k] = false;
  touchInput.left = false;
  touchInput.right = false;
  touchInput.hide = false;
  touchInput.hack = false;
  touchInput.boost = false;
  [touchLeftBtn, touchRightBtn, touchHideBtn, touchHackBtn, touchBoostBtn].forEach((b) => {
    if (b) b.classList.remove("active");
  });
}

function updatePingUI(force = false) {
  const ready = pingCooldown <= 0.01;
  const secs = Math.ceil(pingCooldown);
  const hudText = ready ? "[Q] ИМПУЛЬС: ГОТОВ" : `[Q] ИМПУЛЬС: ${secs}s`;
  if (!force && hudText === lastPingHudText) return;
  lastPingHudText = hudText;

  if (pingBtn) {
    pingBtn.textContent = hudText;
    pingBtn.classList.toggle("ping-ready", ready);
    pingBtn.classList.toggle("ping-cd", !ready);
  }
  if (touchPingBtn) {
    touchPingBtn.textContent = ready ? "PING" : `${secs}s`;
    touchPingBtn.classList.toggle("cooldown", !ready);
  }
}

function updateDataHUD() {
  if (!dataEl) return;
  dataEl.textContent = `DATA [${sectorCoresCollected}/${sectorCoresTotal}]`;
  dataEl.classList.toggle("all-collected", sectorCoresTotal > 0 && sectorCoresCollected >= sectorCoresTotal);
}

function recalcCampaignCoreTotal(startIdx) {
  let sum = 0;
  for (let i = startIdx; i < LEVELS.length; i++) {
    sum += Array.isArray(LEVELS[i].dataCores) ? LEVELS[i].dataCores.length : 0;
  }
  return sum;
}

function findNearHatch(x) {
  if (!tunnels) return null;
  for (const t of tunnels) {
    if (Math.abs(x - t.entryX) <= 38) {
      return { tunnel: t, hatchX: t.entryX, isEntry: true };
    }
    if (Math.abs(x - t.exitX) <= 38) {
      return { tunnel: t, hatchX: t.exitX, isEntry: false };
    }
  }
  return null;
}

function isCoreOverloadActive() {
  return !!(coreOverload && coreOverload.phase === "active");
}

function isCoreStabilized() {
  return !!(coreOverload && coreOverload.phase === "stabilized");
}

function getShieldRect(s) {
  return {
    left: s.x - s.w * 0.5,
    right: s.x + s.w * 0.5,
    top: GROUND_Y - s.h,
    bottom: GROUND_Y,
  };
}

function castRayAgainstShields(x0, y0, x1, y1) {
  let bestT = 1.0;
  let hitShield = false;
  if (coreOverload && coreOverload.shields) {
    for (const s of coreOverload.shields) {
      const rect = getShieldRect(s);
      const t = raySegmentIntersectRect(x0, y0, x1, y1, rect);
      if (t !== null && t < bestT) {
        bestT = t;
        hitShield = true;
      }
    }
  }
  return {
    t: bestT,
    x: x0 + (x1 - x0) * bestT,
    y: y0 + (y1 - y0) * bestT,
    hitShield,
  };
}

function isPlayerHitByOverseer() {
  if (!isCoreOverloadActive() || !coreOverload) return false;
  if (player.x < coreOverload.startX - 40 || player.x > coreOverload.endX + 40) return false;

  const ox = coreOverload.overseerX;
  const oy = coreOverload.overseerY;
  const sampleYs = player.hiding
    ? [GROUND_Y - 34, GROUND_Y - 58]
    : [GROUND_Y - 56, GROUND_Y - 104];

  for (const sy of sampleYs) {
    const frac = (sy - oy) / (GROUND_Y - oy);
    if (frac <= 0 || frac > 1.02) continue;
    const leftAtY = ox + (coreOverload.aimX - coreOverload.coneW * 0.5 - ox) * frac;
    const rightAtY = ox + (coreOverload.aimX + coreOverload.coneW * 0.5 - ox) * frac;
    if (player.x >= leftAtY && player.x <= rightAtY) {
      // В фазе CORE_OVERLOAD от прожектора защищают ТОЛЬКО движущиеся защитные экраны
      const hit = castRayAgainstShields(ox, oy, player.x, sy);
      if (!hit.hitShield || hit.t >= 0.995) {
        return true;
      }
    }
  }
  return false;
}

function tryEnterTunnelHatch() {
  if (gameState !== "playing" || isPaused || player.inTunnel || player.tunnelActionLock > 0) return false;
  if (escapeMode || isCoreOverloadActive()) return false;
  const near = findNearHatch(player.x);
  if (!near) return false;

  player.inTunnel = true;
  player.activeTunnel = near.tunnel;
  player.x = near.hatchX;
  player.vx = 0;
  player.hiding = false;
  player.isHacking = false;
  player.boosting = false;
  player.concealed = true;
  player.tunnelActionLock = 0.28;
  AudioEngine.playHatchToggle(true);

  for (let i = 0; i < 10; i++) {
    spawnParticle(
      near.hatchX + (Math.random() - 0.5) * 32,
      GROUND_Y - 2,
      (Math.random() - 0.5) * 80,
      -20 - Math.random() * 45,
      i % 2 === 0 ? "#5ceaea" : "rgba(180,205,220,0.45)",
      0.34,
      2.6,
      140
    );
  }
  return true;
}

function tryExitTunnelHatch() {
  if (gameState !== "playing" || isPaused || !player.inTunnel || !player.activeTunnel || player.tunnelActionLock > 0) return false;
  const t = player.activeTunnel;
  let exitX = null;
  if (Math.abs(player.x - t.entryX) <= 38) exitX = t.entryX;
  else if (Math.abs(player.x - t.exitX) <= 38) exitX = t.exitX;
  if (exitX === null) return false;

  player.inTunnel = false;
  player.activeTunnel = null;
  player.x = exitX;
  player.vx = 0;
  player.hiding = false;
  player.tunnelActionLock = 0.28;
  AudioEngine.playHatchToggle(false);

  for (let i = 0; i < 10; i++) {
    spawnParticle(
      exitX + (Math.random() - 0.5) * 32,
      GROUND_Y - 4,
      (Math.random() - 0.5) * 90,
      -35 - Math.random() * 55,
      i % 2 === 0 ? "#5ceaea" : "rgba(180,205,220,0.45)",
      0.36,
      2.6,
      160
    );
  }
  return true;
}

function tryToggleTunnelHatch() {
  if (player.inTunnel) return tryExitTunnelHatch();
  return tryEnterTunnelHatch();
}

function triggerRadioPing() {
  if (gameState !== "playing" || isPaused || pingCooldown > 0) return;

  pingCooldown = PING_COOLDOWN;
  pingUsedInSector = true;
  const originX = player.x;
  const originY = player.inTunnel ? GROUND_Y - 10 : GROUND_Y - (player.hiding ? 46 : 84);

  pingFlashTimer = 0.48;
  pingFlashX = originX;
  pingFlashY = originY;

  // Две концентрические циановые радио-волны (работают даже из укрытия [S])
  radioWaves.push({
    x: originX,
    y: originY,
    r: 18,
    maxR: PING_RADIUS,
    life: 0.72,
    maxLife: 0.72,
    kind: "ping",
  });
  radioWaves.push({
    x: originX,
    y: originY,
    r: 6,
    maxR: PING_RADIUS * 0.76,
    life: 0.56,
    maxLife: 0.56,
    kind: "pingInner",
  });

  AudioEngine.playRadioPing();
  for (let i = 0; i < 14; i++) {
    const ang = (Math.PI * 2 * i) / 14;
    spawnParticle(
      originX,
      originY,
      Math.cos(ang) * (85 + Math.random() * 55),
      Math.sin(ang) * (85 + Math.random() * 55),
      "#5ceaea",
      0.34 + Math.random() * 0.16,
      2.4
    );
  }

  // Ближайший дрон в радиусе действия слышит импульс и переходит в SUSPICIOUS на ~2.6 сек
  let nearest = null;
  let bestDist = Infinity;
  for (const d of drones) {
    if (d.state === "ALERT") continue;
    const dist = Math.abs(d.x - originX);
    if (dist <= PING_RADIUS && dist < bestDist) {
      bestDist = dist;
      nearest = d;
    }
  }
  if (nearest) {
    nearest.state = "SUSPICIOUS";
    nearest.suspiciousTimer = 2.6;
    nearest.lastSeenX = originX;
    nearest.investigateX = originX;
    nearest.alertMarkerTimer = 1.25;
    nearest.alertMarkerText = "СИГНАЛ?";
    nearest.alertMarkerColor = "#5ceaea";
  }

  updatePingUI(true);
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

function hexToRgbNorm(hex) {
  const clean = (hex || "#ff2e63").replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) || 255;
  const g = parseInt(clean.slice(2, 4), 16) || 46;
  const b = parseInt(clean.slice(4, 6), 16) || 99;
  return { r: r / 255, g: g / 255, b: b / 255, css: `${r}, ${g}, ${b}` };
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
  if (titleMetaEl) {
    titleMetaEl.textContent = `TERMINAL LINK // ${lvl.id} // UNIT SV-09`;
  }
  if (titleHeadingEl) {
    titleHeadingEl.innerHTML = `<span class="nowrap">KEF-934</span> // ${lvl.id}`;
  }
  if (titleBriefEl) {
    titleBriefEl.textContent = lvl.briefing;
  }
  if (sectorPickBtns.length > 0) {
    sectorPickBtns.forEach((btn) => {
      const idx = Number(btn.dataset.level);
      btn.classList.toggle("active", idx === currentLevelIndex);
    });
  }
  renderSectorRecordsUI();
}

function startGame() {
  AudioEngine.unlock();
  if (titleOverlay) titleOverlay.classList.add("hidden");
  if (resultOverlay) resultOverlay.classList.add("hidden");
  campaignStartLevel = currentLevelIndex;
  campaignTotalTime = 0;
  campaignTotalAlerts = 0;
  campaignCoresCollected = 0;
  campaignCoresTotal = recalcCampaignCoreTotal(campaignStartLevel);
  campaignHadNewRecord = false;
  lastOutcomeNewRecord = false;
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
    campaignStartLevel = 0;
    campaignTotalTime = 0;
    campaignTotalAlerts = 0;
    campaignCoresCollected = 0;
    campaignCoresTotal = recalcCampaignCoreTotal(0);
    loadLevel(0, false);
  } else {
    loadLevel(currentLevelIndex, false);
  }
}

function computeSectorRank(lvl, timeSec, alerts, coresFound, coresTotal) {
  if (coresTotal > 0 && coresFound >= coresTotal && alerts === 0) return "S+";
  if (alerts === 0 && timeSec <= lvl.sRankTime) return "S";
  if (alerts <= 1) return "A";
  return "B";
}

function rankToClass(rank) {
  return rank === "S+" ? "rank-Splus" : `rank-${rank}`;
}

function showResultCard(outcome) {
  if (!resultOverlay) return;
  hideTerminalLog();
  resultOverlay.classList.remove("hidden");
  if (titleOverlay) titleOverlay.classList.add("hidden");

  const lvl = currentLevel;
  const isCampaignWin = outcome === "won";
  const displayTime = isCampaignWin ? campaignTotalTime : runTime;
  const displayAlerts = isCampaignWin ? campaignTotalAlerts : alertCount;
  const displayCores = isCampaignWin
    ? `${campaignCoresCollected} / ${campaignCoresTotal}`
    : `${sectorCoresCollected} / ${sectorCoresTotal}`;

  if (statTimeEl) statTimeEl.textContent = `${displayTime.toFixed(1)}s`;
  if (statAlertsEl) statAlertsEl.textContent = String(displayAlerts);
  if (statDataEl) statDataEl.textContent = displayCores;

  if (resultTitle) {
    resultTitle.classList.remove("win", "fail");
  }
  if (statRankEl) {
    statRankEl.classList.remove("rank-Splus", "rank-S", "rank-A", "rank-B", "rank-F");
  }
  if (newRecordBadgeEl) {
    newRecordBadgeEl.classList.add("hidden");
  }

  if (outcome === "sector_clear") {
    const nextLvl = LEVELS[currentLevelIndex + 1];
    const rank = computeSectorRank(lvl, runTime, alertCount, sectorCoresCollected, sectorCoresTotal);
    const rankClass = rankToClass(rank);
    if (newRecordBadgeEl && lastOutcomeNewRecord) {
      newRecordBadgeEl.classList.remove("hidden");
    }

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
      statRankEl.classList.add(rankClass);
    }
    if (retryBtn) retryBtn.textContent = "[ ДАЛЕЕ ]";
  } else if (outcome === "won") {
    let rank = "B";
    const allCoresFound = campaignCoresTotal > 0 && campaignCoresCollected >= campaignCoresTotal;
    if (allCoresFound && campaignTotalAlerts <= 1) {
      rank = "S+";
    } else if (campaignTotalAlerts === 0 && campaignTotalTime <= 155) {
      rank = "S";
    } else if (campaignTotalAlerts <= 2) {
      rank = "A";
    }
    const rankClass = rankToClass(rank);
    if (newRecordBadgeEl && (lastOutcomeNewRecord || campaignHadNewRecord)) {
      newRecordBadgeEl.classList.remove("hidden");
    }

    if (resultMeta) resultMeta.textContent = "CAMPAIGN COMPLETE // ALL SECTORS ONLINE [3/3]";
    if (resultTitle) {
      resultTitle.textContent = "КОМПЛЕКС KEF-934 СТАБИЛИЗИРОВАН";
      resultTitle.classList.add("win");
    }
    if (resultSubtitle) {
      resultSubtitle.textContent = rank === "S+"
        ? "Элитный протокол! Все секретные Data Cores извлечены с минимальным следом."
        : rank === "S"
          ? "Безупречное скрытное прохождение. Реакторы и ядро KEF-934 в норме."
          : rank === "A"
            ? "Отличная операция. Станции перезапущены, эвакуация выполнена успешно."
            : "Комплекс пройден. Станции KEF-934 выведены в штатный режим.";
    }
    if (statRankEl) {
      statRankEl.textContent = rank;
      statRankEl.classList.add(rankClass);
    }
    if (retryBtn) retryBtn.textContent = "[ НАЧАТЬ СНАЧАЛА ]";
  } else if (outcome === "overheated") {
    if (resultMeta) resultMeta.textContent = `CORE MELTDOWN // ${lvl.id} CRITICAL`;
    if (resultTitle) {
      resultTitle.textContent = "КРИТИЧЕСКИЙ ПЕРЕГРЕВ ЯДРА";
      resultTitle.classList.add("fail");
    }
    if (resultSubtitle) resultSubtitle.textContent = "Температура Ядра KEF-934 достигла 100% — Зал Ядра уничтожен.";
    if (statRankEl) {
      statRankEl.textContent = "—";
      statRankEl.classList.add("rank-F");
    }
    if (retryBtn) retryBtn.textContent = "[ ПОВТОРИТЬ ]";
  } else if (outcome === "overseer") {
    if (resultMeta) resultMeta.textContent = `OVERSEER LOCK // ${lvl.id} UNIT DESTROYED`;
    if (resultTitle) {
      resultTitle.textContent = "ЮНИТ УНИЧТОЖЕН";
      resultTitle.classList.add("fail");
    }
    if (resultSubtitle) resultSubtitle.textContent = "Прожектор ИИ-надзирателя зафиксировал SV-09 вне тени защитных экранов.";
    if (statRankEl) {
      statRankEl.textContent = "—";
      statRankEl.classList.add("rank-F");
    }
    if (retryBtn) retryBtn.textContent = "[ ПОВТОРИТЬ ]";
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
  for (const lamp of lamps) {
    const lx = lamp.x;
    for (let i = 0; i < 8; i++) {
      dustMotes.push({
        lampRef: lamp,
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

  const ventXs = lvl && Array.isArray(lvl.ambientSteamVents) ? lvl.ambientSteamVents : [330, 870, 1620, 2430];
  ambientSteamVents = ventXs.map((vx, i) => ({
    x: vx,
    timer: 1.2 + ((i * 1.37) % 2.9),
    active: 0,
  }));

  const valveCfgs = lvl && Array.isArray(lvl.steamVents) ? lvl.steamVents : [];
  steamValves = valveCfgs.map((vc) => ({
    x: vc.x,
    width: vc.width || 128,
    cycleTime: vc.cycleTime || 7.4,
    activeDuration: vc.activeDuration || 3.8,
    offset: vc.offset || 0,
    isActive: false,
    isPreTelegraph: false,
    isEndTelegraph: false,
    density: 0,
    lastStage: "idle",
  }));

  const grateCfgs = lvl && Array.isArray(lvl.noisyGrates) ? lvl.noisyGrates : [];
  noisyGrates = grateCfgs.map((gc) => ({
    x: gc.x,
    width: gc.width || 148,
    rattleTimer: 0,
  }));

  const gateCfgs = lvl && Array.isArray(lvl.laserGates) ? lvl.laserGates : [];
  laserGates = gateCfgs.map((gc) => ({
    x: gc.x,
    linkedStationIndex: gc.linkedStationIndex,
    color: gc.color || "#ff2e63",
    rgb: hexToRgbNorm(gc.color || "#ff2e63"),
    active: true,
    power: 1.0,
    shockTimer: 0,
    shockCooldown: 0,
    deactMsgTimer: 0,
  }));

  const tunnelCfgs = lvl && Array.isArray(lvl.tunnels) ? lvl.tunnels : [];
  tunnels = tunnelCfgs.map((tc) => ({
    entryX: Math.min(tc.entryX, tc.exitX),
    exitX: Math.max(tc.entryX, tc.exitX),
  }));

  const coreCfgs = lvl && Array.isArray(lvl.dataCores) ? lvl.dataCores : [];
  dataCores = coreCfgs.map((dc, i) => ({
    x: dc.x,
    inTunnel: !!dc.inTunnel,
    collected: false,
    bobPhase: i * 1.7,
    index: i,
  }));
  sectorCoresCollected = 0;
  sectorCoresTotal = dataCores.length;
  floatingPopups = [];

  const camCfgs = lvl && Array.isArray(lvl.securityCameras) ? lvl.securityCameras : [];
  securityCameras = camCfgs.map((cc, i) => ({
    x: cc.x,
    y: cc.y || 128,
    minAngle: cc.minAngle,
    maxAngle: cc.maxAngle,
    sweepSpeed: cc.sweepSpeed || 0.54,
    pauseDuration: cc.pauseDuration !== undefined ? cc.pauseDuration : 0.8,
    range: cc.range || 475,
    panelX: cc.panelX,
    angle: (cc.minAngle + cc.maxAngle) * 0.5,
    dir: i % 2 === 0 ? 1 : -1,
    pauseTimer: 0.3,
    disabledTimer: 0,
    hackProgress: 0,
    hackingPanel: false,
    seeingPlayer: false,
    coneHalfAngle: 0.24,
  }));

  const arenaCfg = lvl && lvl.coreArena ? lvl.coreArena : null;
  if (arenaCfg) {
    coreOverload = {
      phase: "inactive", // inactive | active | stabilized
      startX: arenaCfg.startX,
      endX: arenaCfg.endX,
      overseerX: arenaCfg.overseerX,
      overseerY: arenaCfg.overseerY,
      minAimX: arenaCfg.minAimX,
      maxAimX: arenaCfg.maxAimX,
      aimX: arenaCfg.overseerX,
      aimDir: 1,
      baseSweepSpeed: arenaCfg.baseSweepSpeed || 255,
      coneW: arenaCfg.coneW || 235,
      temp: 0,
      tempRate: 100 / (arenaCfg.tempDuration || 60.0),
      searchlightHit: false,
      beamBuzzTimer: 0,
      overseerShortTimer: 0,
      shields: arenaCfg.shields.map((s) => ({
        x: s.x,
        minX: s.minX,
        maxX: s.maxX,
        speed: s.speed,
        dir: s.dir || 1,
        w: s.w || 124,
        h: s.h || 158,
      })),
      valves: arenaCfg.valves.map((v) => ({
        id: v.id,
        x: v.x,
        progress: 0,
        purged: false,
        hacking: false,
        flashTimer: 0,
      })),
    };
  } else {
    coreOverload = null;
  }

  hideTerminalLog();
  updateDataHUD();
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
  pingCooldown = 0;
  pingFlashTimer = 0;
  pingUsedInSector = false;
  boostNoiseTimer = 0.12;
  grateNoiseTimer = 0.08;
  radioWaves = [];
  thermalWarnTimer = 0;
  gameState = showTitle ? "title" : "playing"; // title | playing | sector_clear | caught | won | sealed
  particles = [];

  clearHeldInputs();
  updatePingUI(true);
  if (!showTitle) {
    AudioEngine.resumeAudio();
  }
  if (touchImpulseBtn) touchImpulseBtn.classList.remove("ready");
  if (touchHatchBtn) touchHatchBtn.classList.remove("ready");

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
    inSteam: false,
    inDarkness: false,
    inTunnel: false,
    activeTunnel: null,
    tunnelActionLock: 0,
    onGrate: false,
    isHacking: false,
    boosting: false,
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
    forcedAlertTimer: 0,
    alertMarkerTimer: 0,
    alertMarkerText: "",
    alertMarkerColor: "#f0c24b",
  }));

  door = { x: lvl.doorX, w: 170, h: 330, open: false, animProgress: 0 };
  lamps = lvl.lamps.map((entry, idx) => {
    const isObj = typeof entry === "object" && entry !== null;
    const isFaulty = isObj ? !!entry.faulty : false;
    return {
      x: isObj ? entry.x : entry,
      faulty: isFaulty,
      offset: isObj && entry.offset !== undefined ? entry.offset : idx * 2.1,
      sparkMinor: idx === faultyLampIndex && !isFaulty,
      brightness: 1.0,
      isDark: false,
      isShorting: false,
      lastStage: "on",
    };
  });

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
  const stIdx = stations.indexOf(st);
  const sectorLogs = TERMINAL_LOGS[currentLevelIndex];
  if (sectorLogs && sectorLogs.stations && sectorLogs.stations[stIdx]) {
    triggerTerminalLog(`LOG // ${currentLevel.id} // ${st.id}`, sectorLogs.stations[stIdx], false);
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
  // В подпольном туннеле робот полностью скрыт от сканеров сверху
  if (player.inTunnel) {
    return false;
  }
  // В стелс-фазе плотное облако пара или темнота под погасшей лампой (при [S]) скрывают от обычного сканера
  if (!escapeMode && (player.inSteam || player.inDarkness)) {
    return false;
  }

  const lens = getDroneLensPos(d);
  // При приседании [S] проверяем низкие точки (полностью в тени укрытия); стоя — силуэт выше крыши укрытия
  const sampleYs = player.hiding
    ? [GROUND_Y - 38, GROUND_Y - 62]
    : [GROUND_Y - 132, GROUND_Y - 82];

  for (const sy of sampleYs) {
    if (isPointInDroneCone(d, lens, player.x, sy)) {
      // В фазе EMERGENCY ESCAPE дроны ведут сквозное тепловое сканирование (укрытия не защищают)
      if (escapeMode || !isPointOccludedFromDrone(lens, player.x, sy)) {
        return true;
      }
    }
  }
  return false;
}

function isPlayerSeenByCamera(cam) {
  if (cam.disabledTimer > 0 || player.inTunnel) return false;
  if (!escapeMode && (player.inSteam || player.inDarkness)) return false;

  const sampleYs = player.hiding
    ? [GROUND_Y - 38, GROUND_Y - 62]
    : [GROUND_Y - 132, GROUND_Y - 82];

  for (const sy of sampleYs) {
    const dx = player.x - cam.x;
    const dy = sy - cam.y;
    const dist = Math.hypot(dx, dy);
    if (dist > cam.range) continue;
    const ang = Math.atan2(dy, dx);
    if (Math.abs(ang - cam.angle) <= cam.coneHalfAngle) {
      if (escapeMode || !isPointOccludedFromDrone({ x: cam.x, y: cam.y }, player.x, sy)) {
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
  updateTerminalLog(dt);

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

  // Редкие декоративные выбросы пара вверх из точек пола
  for (const v of ambientSteamVents) {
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

  // Интерактивные паровые клапаны (временные укрытия с телеграфом за ~1 сек)
  for (const sv of steamValves) {
    const phase = ((time + sv.offset) % sv.cycleTime + sv.cycleTime) % sv.cycleTime;
    const isActive = phase < sv.activeDuration;
    const isEndTelegraph = isActive && phase >= sv.activeDuration - 1.0;
    const isPreTelegraph = !isActive && phase >= sv.cycleTime - 1.0;

    sv.isActive = isActive;
    sv.isEndTelegraph = isEndTelegraph;
    sv.isPreTelegraph = isPreTelegraph;

    const stage = isEndTelegraph ? "endWarn" : isActive ? "active" : isPreTelegraph ? "preWarn" : "idle";
    const nearCam = Math.abs(sv.x - (cameraX + canvas.width * 0.5)) < 860;
    if (stage !== sv.lastStage) {
      if (nearCam && gameState === "playing") {
        if (stage === "preWarn") AudioEngine.playSteamTelegraph(true);
        else if (stage === "endWarn") AudioEngine.playSteamTelegraph(false);
        else if (stage === "active") AudioEngine.playSteamBurst();
      }
      sv.lastStage = stage;
    }

    const targetDensity = isActive ? (isEndTelegraph ? 0.68 : 1.0) : (isPreTelegraph ? 0.22 : 0.0);
    sv.density += (targetDensity - sv.density) * Math.min(1, dt * 6.5);

    if (nearCam) {
      if (isActive && Math.random() < dt * (isEndTelegraph ? 16 : 30)) {
        const tint = sampleDynamicLightRGB(sv.x, GROUND_Y - 95);
        spawnParticle(
          sv.x + (Math.random() - 0.5) * (sv.width * 0.72),
          GROUND_Y - 6,
          (Math.random() - 0.5) * 26,
          -95 - Math.random() * 65,
          `rgba(${tint.r}, ${tint.g}, ${tint.b}, ${isEndTelegraph ? 0.22 : 0.34})`,
          0.95 + Math.random() * 0.55,
          12 + Math.random() * 14,
          -18
        );
      } else if (isPreTelegraph && Math.random() < dt * 16) {
        // Тонкая струйка-телеграф за 1 секунду до основного выброса
        spawnParticle(
          sv.x + (Math.random() - 0.5) * 22,
          GROUND_Y - 4,
          (Math.random() - 0.5) * 14,
          -75 - Math.random() * 45,
          "rgba(220, 238, 245, 0.34)",
          0.55 + Math.random() * 0.25,
          4 + Math.random() * 4,
          -10
        );
      }
    }
  }

  for (const g of noisyGrates) {
    if (g.rattleTimer > 0) g.rattleTimer = Math.max(0, g.rattleTimer - dt);
  }

  // Лазерные заслонки: синхронизация со станциями, затухание и редкие искры эмиттеров
  for (const lg of laserGates) {
    if (lg.shockTimer > 0) lg.shockTimer = Math.max(0, lg.shockTimer - dt);
    if (lg.shockCooldown > 0) lg.shockCooldown = Math.max(0, lg.shockCooldown - dt);
    if (lg.deactMsgTimer > 0) lg.deactMsgTimer = Math.max(0, lg.deactMsgTimer - dt);

    const linkedDone = stations[lg.linkedStationIndex] && stations[lg.linkedStationIndex].done;
    if (lg.active && (linkedDone || escapeMode || isCoreOverloadActive() || isCoreStabilized())) {
      lg.active = false;
      lg.deactMsgTimer = 2.6;
      if (gameState === "playing") {
        AudioEngine.playLaserGateOff();
      }
      for (let i = 0; i < 16; i++) {
        spawnParticle(
          lg.x + (Math.random() - 0.5) * 20,
          100 + Math.random() * (GROUND_Y - 115),
          (Math.random() - 0.5) * 140,
          (Math.random() - 0.5) * 80,
          i % 2 === 0 ? lg.color : "#4ade4a",
          0.42 + Math.random() * 0.25,
          2.6,
          90
        );
      }
    }

    if (lg.active) {
      lg.power = Math.min(1, lg.power + dt * 4);
      const nearCam = Math.abs(lg.x - (cameraX + canvas.width * 0.5)) < 850;
      if (nearCam && Math.random() < dt * 7) {
        const fromTop = Math.random() < 0.5;
        spawnParticle(
          lg.x + (Math.random() - 0.5) * 18,
          fromTop ? 94 : GROUND_Y - 12,
          (Math.random() - 0.5) * 90,
          fromTop ? 40 + Math.random() * 60 : -45 - Math.random() * 60,
          Math.random() < 0.5 ? lg.color : "#ffe2f0",
          0.26 + Math.random() * 0.2,
          2.0,
          190
        );
      }
    } else if (lg.power > 0) {
      lg.power = Math.max(0, lg.power - dt * 1.9);
    }
  }

  // Короткое замыкание неисправных ламп (цикл 9 сек: 6с свет -> 0.7с мерцание/искры -> 2.3с полная темнота)
  if (faultyLampState.flickerTimer > 0) {
    faultyLampState.flickerTimer -= dt;
    faultyLampState.brightness = Math.random() < 0.45 ? 0.14 : 0.95;
  } else {
    faultyLampState.brightness = 1;
    faultyLampState.cooldown -= dt;
    if (faultyLampState.cooldown <= 0) {
      faultyLampState.flickerTimer = 0.34 + Math.random() * 0.32;
      faultyLampState.cooldown = 3.2 + Math.random() * 3.6;
      const minorLamp = lamps.find((l) => l.sparkMinor);
      if (minorLamp && Math.abs(minorLamp.x - (cameraX + canvas.width * 0.5)) < 820) {
        AudioEngine.playSparkCrackle();
      }
    }
  }

  for (const lamp of lamps) {
    const nearCam = Math.abs(lamp.x - (cameraX + canvas.width * 0.5)) < 840;
    if (lamp.faulty && !escapeMode) {
      const cycle = ((time + lamp.offset) % 9.0 + 9.0) % 9.0;
      if (cycle < 6.0) {
        lamp.brightness = 1.0;
        lamp.isShorting = false;
        lamp.isDark = false;
        lamp.lastStage = "on";
      } else if (cycle < 6.7) {
        lamp.isShorting = true;
        lamp.isDark = false;
        lamp.brightness = Math.random() < 0.48 ? 0.08 : 1.35;
        if (lamp.lastStage !== "short") {
          lamp.lastStage = "short";
          if (nearCam && gameState === "playing") {
            AudioEngine.playShortCircuit();
          }
        }
        // Сноп золотистых искр при коротком замыкании
        if (nearCam && Math.random() < dt * 44) {
          spawnParticle(
            lamp.x + (Math.random() - 0.5) * 70,
            54 + Math.random() * 12,
            (Math.random() - 0.5) * 190,
            40 + Math.random() * 110,
            Math.random() < 0.65 ? "#ffd166" : "#fff1b8",
            0.34 + Math.random() * 0.28,
            2.0 + Math.random() * 1.6,
            340
          );
        }
      } else {
        lamp.brightness = 0.0;
        lamp.isShorting = false;
        lamp.isDark = true;
        lamp.lastStage = "dark";
      }
    } else if (lamp.sparkMinor) {
      lamp.brightness = faultyLampState.brightness;
      lamp.isShorting = faultyLampState.flickerTimer > 0;
      lamp.isDark = false;
      if (nearCam && lamp.isShorting && Math.random() < dt * 26) {
        spawnParticle(
          lamp.x + (Math.random() - 0.5) * 66,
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
      lamp.brightness = 1.0;
      lamp.isShorting = false;
      lamp.isDark = false;
      lamp.lastStage = "on";
    }
  }

  // Частицы и радио-/акустические волны обновляем всегда, чтобы VFX не замирали
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.vy += (p.gravity || 0) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (let i = radioWaves.length - 1; i >= 0; i--) {
    const w = radioWaves[i];
    w.life -= dt;
    const progress = 1 - Math.max(0, w.life / w.maxLife);
    w.r = 12 + (w.maxR - 12) * (1 - Math.pow(1 - progress, 2.2));
    if (w.life <= 0) radioWaves.splice(i, 1);
  }
  if (pingFlashTimer > 0) pingFlashTimer = Math.max(0, pingFlashTimer - dt);
  if (thermalWarnTimer > 0) thermalWarnTimer = Math.max(0, thermalWarnTimer - dt);
  if (player.tunnelActionLock > 0) player.tunnelActionLock = Math.max(0, player.tunnelActionLock - dt);

  for (let i = floatingPopups.length - 1; i >= 0; i--) {
    const fp = floatingPopups[i];
    fp.y -= 24 * dt;
    fp.life -= dt;
    if (fp.life <= 0) floatingPopups.splice(i, 1);
  }

  // На стартовом экране дроны и настенные камеры спокойно сканируют фон для живой картинки
  if (gameState === "title") {
    for (const d of drones) {
      d.x += d.dir * d.baseSpeed * 0.65 * dt;
      if (d.x > d.maxX) { d.x = d.maxX; d.dir = -1; }
      if (d.x < d.minX) { d.x = d.minX; d.dir = 1; }
      d.aimX = d.x + d.dir * 65;
    }
    for (const cam of securityCameras) {
      if (cam.pauseTimer > 0) {
        cam.pauseTimer -= dt;
      } else {
        cam.angle += cam.dir * cam.sweepSpeed * 0.7 * dt;
        if (cam.angle >= cam.maxAngle) { cam.angle = cam.maxAngle; cam.dir = -1; cam.pauseTimer = cam.pauseDuration; }
        if (cam.angle <= cam.minAngle) { cam.angle = cam.minAngle; cam.dir = 1; cam.pauseTimer = cam.pauseDuration; }
      }
    }
    return;
  }

  if (gameState !== "playing") {
    AudioEngine.updateMusic(dt, "stealth");
    return;
  }

  runTime += dt;

  // Кулдаун радио-импульса [Q]
  if (pingCooldown > 0) {
    pingCooldown = Math.max(0, pingCooldown - dt);
    updatePingUI();
  }

  // Движение игрока (клавиатура + сенсорные кнопки) — на поверхности или в подпольном туннеле
  const moveLeft = keys["KeyA"] || keys["ArrowLeft"] || touchInput.left;
  const moveRight = keys["KeyD"] || keys["ArrowRight"] || touchInput.right;
  const crouch = keys["KeyS"] || keys["ArrowDown"] || touchInput.hide;
  const interact = keys["KeyE"] || touchInput.hack;
  const boostHeld = keys["ShiftLeft"] || keys["ShiftRight"] || touchInput.boost;
  const isMoving = moveLeft || moveRight;

  // Контекстная мобильная кнопка [ ЛЮК ]
  if (touchHatchBtn) {
    let canHatch = false;
    if (player.inTunnel && player.activeTunnel) {
      const t = player.activeTunnel;
      canHatch = Math.abs(player.x - t.entryX) <= 38 || Math.abs(player.x - t.exitX) <= 38;
      if (canHatch) touchHatchBtn.textContent = "ЛЮК ↑";
    } else if (!escapeMode && !isCoreOverloadActive() && findNearHatch(player.x)) {
      canHatch = true;
      touchHatchBtn.textContent = "ЛЮК ↓";
    }
    touchHatchBtn.classList.toggle("ready", canHatch);
  }

  if (player.inTunnel && player.activeTunnel) {
    // Подпольный кабельный канал: 75% скорости, без [Shift] и взлома [E], строго между entryX и exitX
    player.hiding = false;
    player.boosting = false;
    player.isHacking = false;
    player.inSteam = false;
    player.inDarkness = false;
    player.onGrate = false;
    player.concealed = true;

    const tunnelSpeed = 275 * 0.75;
    let targetVx = 0;
    if (moveLeft) { targetVx = -tunnelSpeed; player.facing = -1; }
    if (moveRight) { targetVx = tunnelSpeed; player.facing = 1; }
    player.vx += (targetVx - player.vx) * Math.min(1, dt * 13);
    player.x = Math.max(
      player.activeTunnel.entryX,
      Math.min(player.activeTunnel.exitX, player.x + player.vx * dt)
    );
  } else {
    player.hiding = crouch;
    let maxSpeed = 275;
    player.boosting = false;

    if (escapeMode) {
      // В фазе EMERGENCY ESCAPE ограничитель скорости снят (+35% постоянно, без Shift)
      if (crouch) {
        maxSpeed = 135;
        thermalWarnTimer = 0.75;
      } else if (boostHeld && isMoving) {
        maxSpeed = 435;
        player.boosting = true;
      } else {
        maxSpeed = 275 * 1.35;
      }
    } else if (isCoreOverloadActive()) {
      // В фазе CORE_OVERLOAD ограничитель скорости снят (+30% постоянно, без Shift)
      if (crouch) {
        maxSpeed = 145;
      } else if (boostHeld && isMoving) {
        maxSpeed = 435;
        player.boosting = true;
      } else {
        maxSpeed = 275 * 1.30;
      }
    } else {
      if (crouch) {
        maxSpeed = 115;
      } else if (boostHeld && isMoving) {
        // Ускорение [Shift]: +60% скорости, но создаёт акустический шум
        maxSpeed = 275 * 1.60;
        player.boosting = true;
      }
    }

    let targetVx = 0;
    if (moveLeft) { targetVx = -maxSpeed; player.facing = -1; }
    if (moveRight) { targetVx = maxSpeed; player.facing = 1; }

    player.vx += (targetVx - player.vx) * Math.min(1, dt * (player.boosting || escapeMode ? 14 : 12));
    const prevPlayerX = player.x;
    player.x = Math.max(70, Math.min(door.open ? worldWidth - 90 : door.x - 85, player.x + player.vx * dt));

    // Физическая коллизия с активными лазерными заслонками (отталкивающий импульс + ALERT ближайшего дрона)
    for (const lg of laserGates) {
      if (!lg.active) continue;
      const barrierHalfW = 36;
      const hitLeft = prevPlayerX <= lg.x && player.x > lg.x - barrierHalfW;
      const hitRight = prevPlayerX > lg.x && player.x < lg.x + barrierHalfW;
      if (hitLeft || hitRight) {
        const pushDir = hitRight ? 1 : -1;
        player.x = lg.x + pushDir * (barrierHalfW + 8);
        if (lg.shockCooldown <= 0) {
          player.vx = pushDir * 340;
          lg.shockTimer = 0.55;
          lg.shockCooldown = 0.95;
          shake = Math.max(shake, 11);
          player.alert = Math.min(0.85, player.alert + 0.28);
          AudioEngine.playLaserShock();

          for (let i = 0; i < 18; i++) {
            spawnParticle(
              lg.x + pushDir * 10,
              GROUND_Y - 55 + (Math.random() - 0.5) * 70,
              pushDir * (80 + Math.random() * 140),
              -40 - Math.random() * 110,
              i % 2 === 0 ? lg.color : "#ffffff",
              0.35 + Math.random() * 0.22,
              2.8,
              210
            );
          }

          // Переводим ближайшего дрона в ALERT
          let nearest = null;
          let bestDist = Infinity;
          for (const d of drones) {
            const dist = Math.abs(d.x - lg.x);
            if (dist < bestDist) {
              bestDist = dist;
              nearest = d;
            }
          }
          if (nearest) {
            if (nearest.state !== "ALERT") {
              alertCount += 1;
            }
            nearest.state = "ALERT";
            nearest.forcedAlertTimer = 1.6;
            nearest.lastSeenX = player.x;
            nearest.investigateX = player.x;
            nearest.suspiciousTimer = 2.6;
            nearest.alertMarkerTimer = 1.35;
            nearest.alertMarkerText = "БАРЬЕР!";
            nearest.alertMarkerColor = "#ff2e63";
          }
        } else {
          player.vx = pushDir * Math.max(120, Math.abs(player.vx) * 0.4);
        }
      }
    }
  }

  // Автоматический подбор секретных Data Cores (на поверхности или внутри туннеля)
  for (const dc of dataCores) {
    if (dc.collected) continue;
    const sameLayer = dc.inTunnel ? player.inTunnel : !player.inTunnel;
    if (sameLayer && Math.abs(player.x - dc.x) < (dc.inTunnel ? 38 : 42)) {
      dc.collected = true;
      sectorCoresCollected += 1;
      updateDataHUD();
      AudioEngine.playDataCorePickup();

      const py = dc.inTunnel ? GROUND_Y + 38 : GROUND_Y - 56;
      floatingPopups.push({
        x: dc.x,
        y: dc.inTunnel ? GROUND_Y - 22 : py - 24,
        text: "DATA CORE ПОЛУЧЕН",
        color: "#ffd966",
        life: 1.65,
        maxLife: 1.65,
      });

      const sectorLogs = TERMINAL_LOGS[currentLevelIndex];
      if (sectorLogs && sectorLogs.cores && sectorLogs.cores[dc.index]) {
        triggerTerminalLog(`DATA LOG // ${currentLevel.id}`, sectorLogs.cores[dc.index], true);
      }

      for (let i = 0; i < 22; i++) {
        const ang = (Math.PI * 2 * i) / 22;
        const spd = 65 + Math.random() * 115;
        spawnParticle(
          dc.x,
          py,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd - 25,
          i % 2 === 0 ? "#ffd966" : "#5ceaea",
          0.45 + Math.random() * 0.3,
          3.0,
          90
        );
      }
    }
  }

  // Акустический шум при ускорении [Shift] (каждые ~0.45 сек, радиус ~245 px)
  if (player.boosting && Math.abs(player.vx) > 300) {
    if (Math.random() < dt * 22) {
      spawnParticle(
        player.x - player.facing * 26 + (Math.random() - 0.5) * 14,
        GROUND_Y - 6 - Math.random() * 14,
        -player.facing * (45 + Math.random() * 65),
        -15 - Math.random() * 35,
        Math.random() < 0.5 ? "#ffbe6b" : "rgba(255, 240, 210, 0.7)",
        0.26 + Math.random() * 0.16,
        2.0 + Math.random() * 1.4,
        120
      );
    }

    boostNoiseTimer -= dt;
    if (boostNoiseTimer <= 0) {
      boostNoiseTimer = NOISE_INTERVAL;
      const noiseX = player.x;
      radioWaves.push({
        x: noiseX,
        y: GROUND_Y - 12,
        r: 14,
        maxR: NOISE_RADIUS,
        life: 0.52,
        maxLife: 0.52,
        kind: "noise",
      });
      AudioEngine.playBoostNoise();

      // Дроны в радиусе акустического кольца настораживаются и поворачиваются к источнику шума
      for (const d of drones) {
        if (d.state === "ALERT") continue;
        if (Math.abs(d.x - noiseX) <= NOISE_RADIUS) {
          d.state = "SUSPICIOUS";
          d.suspiciousTimer = Math.max(d.suspiciousTimer, 2.3);
          d.lastSeenX = noiseX;
          d.investigateX = noiseX;
          d.alertMarkerTimer = 1.05;
          d.alertMarkerText = "ШУМ!";
          d.alertMarkerColor = "#ff9d42";
        }
      }
    }
  } else {
    boostNoiseTimer = Math.min(boostNoiseTimer, 0.12);
    // Лёгкий эффект форсажа в фазе EMERGENCY ESCAPE даже без Shift
    if (escapeMode && !crouch && Math.abs(player.vx) > 220 && Math.random() < dt * 16) {
      spawnParticle(
        player.x - player.facing * 24 + (Math.random() - 0.5) * 10,
        GROUND_Y - 10 - Math.random() * 24,
        -player.facing * (55 + Math.random() * 55),
        -10 - Math.random() * 24,
        Math.random() < 0.6 ? "#5ceaea" : "#ff6b4a",
        0.24 + Math.random() * 0.14,
        2.2,
        40
      );
    }
  }

  // Гремящие металлические решётки на полу (акустические зоны — только на поверхности)
  player.onGrate = false;
  let activeGrate = null;
  if (!player.inTunnel) {
    for (const g of noisyGrates) {
      if (Math.abs(player.x - g.x) <= g.width * 0.5) {
        player.onGrate = true;
        activeGrate = g;
        break;
      }
    }
  }
  if (activeGrate && Math.abs(player.vx) > 25) {
    grateNoiseTimer -= dt;
    if (grateNoiseTimer <= 0) {
      grateNoiseTimer = GRATE_NOISE_INTERVAL;
      const noiseR = player.boosting ? GRATE_NOISE_BOOST : GRATE_NOISE_NORMAL;
      const noiseX = player.x;
      activeGrate.rattleTimer = 0.24;

      // Чтобы не было двойного наложения колец с [Shift] в тот же кадр
      if (player.boosting) {
        boostNoiseTimer = Math.max(boostNoiseTimer, 0.28);
      }

      radioWaves.push({
        x: noiseX,
        y: GROUND_Y - 10,
        r: 14,
        maxR: noiseR,
        life: 0.56,
        maxLife: 0.56,
        kind: "noise",
      });
      AudioEngine.playGrateClang(player.boosting);

      for (let i = 0; i < (player.boosting ? 7 : 4); i++) {
        spawnParticle(
          noiseX + (Math.random() - 0.5) * 34,
          GROUND_Y - 3,
          (Math.random() - 0.5) * 90,
          -30 - Math.random() * 55,
          "#ffb85c",
          0.22 + Math.random() * 0.14,
          1.9,
          240
        );
      }

      // Дроны в радиусе шума (вне ALERT) настораживаются и летят проверять решётку
      for (const d of drones) {
        if (d.state === "ALERT") continue;
        if (Math.abs(d.x - noiseX) <= noiseR) {
          d.state = "SUSPICIOUS";
          d.suspiciousTimer = Math.max(d.suspiciousTimer, 2.4);
          d.lastSeenX = noiseX;
          d.investigateX = noiseX;
          d.alertMarkerTimer = 1.1;
          d.alertMarkerText = "ЛЯЗГ!";
          d.alertMarkerColor = "#ff9d42";
        }
      }
    }
  } else {
    grateNoiseTimer = Math.min(grateNoiseTimer, 0.08);
  }

  // Проверка укрытия: туннель, контейнер, тень дрона, активный пар или темнота под погасшей лампой
  // В фазе EMERGENCY ESCAPE укрытия, пар и темнота перестают защищать (термоскан дронов)
  if (!player.inTunnel) {
    player.inSteam = false;
    for (const sv of steamValves) {
      if (sv.isActive && Math.abs(player.x - sv.x) <= sv.width * 0.54) {
        player.inSteam = true;
        break;
      }
    }

    player.inDarkness = false;
    if (!escapeMode && player.hiding) {
      for (const lamp of lamps) {
        if (lamp.faulty && lamp.isDark && Math.abs(player.x - lamp.x) <= 130) {
          player.inDarkness = true;
          break;
        }
      }
    }

    player.concealed = false;
    if (!escapeMode && !isCoreOverloadActive()) {
      if (player.inSteam || player.inDarkness) {
        player.concealed = true;
      } else if (player.hiding) {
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
    } else if (player.inSteam && escapeMode) {
      thermalWarnTimer = 0.75;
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

    const near = !player.inTunnel && Math.abs(player.x - st.x) < 110;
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

  // Быстрый взлом электрощитков камер ([E] ~1.0 сек без skill-check -> обесточивание камеры на 14 сек)
  for (const cam of securityCameras) {
    cam.hackingPanel = false;
    if (cam.disabledTimer > 0) {
      cam.disabledTimer = Math.max(0, cam.disabledTimer - dt);
      cam.hackProgress = 0;
      continue;
    }

    const nearPanel = !player.inTunnel && !player.hiding && !escapeMode && Math.abs(player.x - cam.panelX) < 76;
    if (nearPanel && interact && !activeHack) {
      activeHack = true;
      cam.hackingPanel = true;
      if (Math.abs(cam.panelX - player.x) > 8) {
        player.facing = cam.panelX >= player.x ? 1 : -1;
      }
      cam.hackProgress = Math.min(1, cam.hackProgress + dt / 1.0);
      activeHackProgress = cam.hackProgress;

      if (Math.random() < dt * 22) {
        spawnParticle(
          cam.panelX + (Math.random() - 0.5) * 24,
          GROUND_Y - 96 + (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 110,
          -40 - Math.random() * 75,
          "#ffd166",
          0.32,
          2.6,
          190
        );
      }

      if (cam.hackProgress >= 1) {
        cam.disabledTimer = 14.0;
        cam.hackProgress = 0;
        cam.hackingPanel = false;
        cam.seeingPlayer = false;
        shake = Math.max(shake, 5);
        AudioEngine.playRelayTrip();
        floatingPopups.push({
          x: cam.panelX,
          y: GROUND_Y - 134,
          text: "КАМЕРА ОБЕСТОЧЕНА (14s)",
          color: "#5ceaea",
          life: 1.5,
          maxLife: 1.5,
        });
        for (let i = 0; i < 16; i++) {
          const sx = i < 10 ? cam.panelX : cam.x;
          const sy = i < 10 ? GROUND_Y - 98 : cam.y + 8;
          spawnParticle(
            sx + (Math.random() - 0.5) * 20,
            sy,
            (Math.random() - 0.5) * 150,
            -30 - Math.random() * 90,
            i % 2 === 0 ? "#ffd166" : "#5ceaea",
            0.42,
            2.8,
            210
          );
        }
      }
    } else if (cam.hackProgress > 0) {
      cam.hackProgress = Math.max(0, cam.hackProgress - dt * 0.45);
    }
  }

  // Сброс 3 тепловых клапанов Ядра в фазе CORE_OVERLOAD ([E] ~1.2 сек без skill-check)
  if (isCoreOverloadActive() && coreOverload) {
    for (const v of coreOverload.valves) {
      v.hacking = false;
      if (v.flashTimer > 0) v.flashTimer = Math.max(0, v.flashTimer - dt);
      if (v.purged) continue;

      const nearValve = !player.inTunnel && Math.abs(player.x - v.x) < 84;
      if (nearValve && interact && !activeHack) {
        activeHack = true;
        v.hacking = true;
        if (Math.abs(v.x - player.x) > 8) {
          player.facing = v.x >= player.x ? 1 : -1;
        }
        v.progress = Math.min(1, v.progress + dt / 1.2);
        activeHackProgress = v.progress;

        if (Math.random() < dt * 26) {
          spawnParticle(
            v.x + (Math.random() - 0.5) * 34,
            GROUND_Y - 78 + (Math.random() - 0.5) * 26,
            (Math.random() - 0.5) * 120,
            -55 - Math.random() * 85,
            "#ff9b3d",
            0.34,
            2.8,
            190
          );
        }

        if (v.progress >= 1) {
          v.purged = true;
          v.hacking = false;
          v.flashTimer = 0.9;
          coreOverload.temp = Math.max(0, coreOverload.temp - 12);
          shake = Math.max(shake, 12);
          AudioEngine.playValvePurge();

          floatingPopups.push({
            x: v.x,
            y: GROUND_Y - 148,
            text: "КЛАПАН СБРОШЕН (-12% ТЕМП.)",
            color: "#5ceaea",
            life: 1.7,
            maxLife: 1.7,
          });

          // Мощный вертикальный выброс пара при сбросе теплового клапана
          for (let i = 0; i < 32; i++) {
            spawnParticle(
              v.x + (Math.random() - 0.5) * 44,
              GROUND_Y - 40 - Math.random() * 60,
              (Math.random() - 0.5) * 110,
              -120 - Math.random() * 190,
              i % 3 === 0 ? "#5ceaea" : "rgba(220, 238, 246, 0.55)",
              0.85 + Math.random() * 0.55,
              i % 3 === 0 ? 3.8 : 11 + Math.random() * 10,
              -22
            );
          }
        }
      } else if (v.progress > 0) {
        v.progress = Math.max(0, v.progress - dt * 0.22);
      }
    }
  }

  player.isHacking = activeHack;

  // Таймеры 3D-анимаций игрока (move_sheet ускоряется при Shift/форсаже; hack_sheet ~8 FPS)
  if (!player.hiding) {
    if (player.isHacking) {
      player.animTime += dt * 8.0;
    } else if (Math.abs(player.vx) > 22) {
      const moveFps = 8.5 + (Math.min(440, Math.abs(player.vx)) / 275) * 4.5;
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

  if (coreOverload) {
    // SECTOR 11: после взлома 3 станций запускается кульминация CORE_OVERLOAD (Зал Ядра)
    if (doneCount === stations.length && coreOverload.phase === "inactive") {
      coreOverload.phase = "active";
      coreOverload.temp = 0;
      shake = Math.max(shake, 13);
      if (player.inTunnel && player.activeTunnel) {
        const t = player.activeTunnel;
        player.x = Math.abs(player.x - t.entryX) < Math.abs(player.x - t.exitX) ? t.entryX : t.exitX;
        player.inTunnel = false;
        player.activeTunnel = null;
      }
      for (const cam of securityCameras) {
        cam.disabledTimer = 0;
        cam.hackProgress = 0;
        cam.hackingPanel = false;
      }
      AudioEngine.playOverloadStart();
      triggerTerminalLog(
        "OVERSEER AI // ПРОТОКОЛ ЛИКВИДАЦИИ",
        "ПРОТОКОЛ ЛИКВИДАЦИИ // СБРОСЬТЕ 3 ТЕПЛОВЫХ КЛАПАНА ЯДРА",
        true
      );
    }

    // Движение 2 бронированных защитных экранов в Зале Ядра
    if (coreOverload.phase === "active" || coreOverload.phase === "inactive") {
      const shSpeedMult = coreOverload.phase === "active" ? 1.0 : 0.45;
      for (const s of coreOverload.shields) {
        s.x += s.dir * s.speed * shSpeedMult * dt;
        if (s.x >= s.maxX) { s.x = s.maxX; s.dir = -1; }
        if (s.x <= s.minX) { s.x = s.minX; s.dir = 1; }
      }
    }

    if (coreOverload.phase === "active") {
      const purgedCount = coreOverload.valves.filter((v) => v.purged).length;

      // Развязка: все 3 клапана сброшены -> Ядро стабилизировано, шлюз открывается
      if (purgedCount >= coreOverload.valves.length) {
        coreOverload.phase = "stabilized";
        coreOverload.searchlightHit = false;
        coreOverload.overseerShortTimer = 1.5;
        door.open = true;
        shake = Math.max(shake, 12);
        AudioEngine.playShortCircuit();
        AudioEngine.playDoorOpen();
        triggerTerminalLog(
          "KEF-934 // CORE STABILIZED",
          "ЯДРО KEF-934 СТАБИЛИЗИРОВАНО // ПРОЖЕКТОР ОБЕСТОЧЕН — ШЛЮЗ ЭВАКУАЦИИ ОТКРЫТ",
          false
        );
        for (let i = 0; i < 34; i++) {
          spawnParticle(
            coreOverload.overseerX + (Math.random() - 0.5) * 70,
            coreOverload.overseerY + 12,
            (Math.random() - 0.5) * 260,
            20 + Math.random() * 160,
            i % 2 === 0 ? "#ffd166" : "#ff3b6b",
            0.45 + Math.random() * 0.45,
            3.2,
            320
          );
        }
      } else {
        // Прожектор ИИ-надзирателя ускоряется на +20% после каждого сброшенного клапана
        const sweepMult = 1.0 + purgedCount * 0.20;
        coreOverload.aimX += coreOverload.aimDir * coreOverload.baseSweepSpeed * sweepMult * dt;
        if (coreOverload.aimX >= coreOverload.maxAimX) {
          coreOverload.aimX = coreOverload.maxAimX;
          coreOverload.aimDir = -1;
        } else if (coreOverload.aimX <= coreOverload.minAimX) {
          coreOverload.aimX = coreOverload.minAimX;
          coreOverload.aimDir = 1;
        }

        // Рост температуры Ядра (0% -> 100% за ~60 сек)
        coreOverload.temp = Math.min(100, coreOverload.temp + coreOverload.tempRate * dt);
        if (coreOverload.temp >= 100) {
          gameState = "caught";
          shake = 16;
          AudioEngine.playDoorSeal();
          showResultCard("overheated");
          return;
        }
      }
    } else if (coreOverload.phase === "stabilized") {
      coreOverload.temp = Math.max(22, coreOverload.temp - dt * 26);
      if (coreOverload.overseerShortTimer > 0) {
        coreOverload.overseerShortTimer = Math.max(0, coreOverload.overseerShortTimer - dt);
        if (Math.random() < dt * 24) {
          spawnParticle(
            coreOverload.overseerX + (Math.random() - 0.5) * 56,
            coreOverload.overseerY + 10,
            (Math.random() - 0.5) * 180,
            30 + Math.random() * 110,
            "#ffd166",
            0.35,
            2.4,
            320
          );
        }
      }
    }
  } else {
    // Стандартная фаза EMERGENCY ESCAPE для SECTOR 09 и SECTOR 10 (без изменений)
    door.open = doneCount === stations.length;
    if (door.open && !wasDoorOpen) {
      escapeMode = true;
      escapeTimer = currentEscapeDuration;
      sirenTimer = 0.35;
      shake = Math.max(shake, 11);
      if (player.inTunnel && player.activeTunnel) {
        const t = player.activeTunnel;
        player.x = Math.abs(player.x - t.entryX) < Math.abs(player.x - t.exitX) ? t.entryX : t.exitX;
        player.inTunnel = false;
        player.activeTunnel = null;
      }
      for (const cam of securityCameras) {
        cam.disabledTimer = 0;
        cam.hackProgress = 0;
        cam.hackingPanel = false;
      }
      AudioEngine.playDoorOpen();
    }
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
    if (d.alertMarkerTimer > 0) {
      d.alertMarkerTimer = Math.max(0, d.alertMarkerTimer - dt);
    }
    if (d.forcedAlertTimer > 0) {
      d.forcedAlertTimer = Math.max(0, d.forcedAlertTimer - dt);
    }
    const seesPlayer = isPlayerSeenByDrone(d);

    if (seesPlayer) {
      spotted = true;
      if (d.state !== "ALERT") {
        alertCount += 1;
      }
      d.state = "ALERT";
      d.forcedAlertTimer = 0;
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
    } else if (d.state === "ALERT" && d.forcedAlertTimer > 0) {
      // Принудительный ALERT от срабатывания лазерного барьера: дрон быстро летит к точке удара
      const dx = d.lastSeenX - d.x;
      if (Math.abs(dx) > 22) {
        d.dir = dx > 0 ? 1 : -1;
        d.x += d.dir * d.baseSpeed * 1.32 * speedMult * dt;
        d.x = Math.max(180, Math.min(door.x - 120, d.x));
      }
      d.aimX += (d.lastSeenX - d.aimX) * Math.min(1, dt * 9);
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

  // Стационарные настенные камеры: плавный свип с паузой на краях; не реагируют на [Q]/[Shift]/решётки
  for (const cam of securityCameras) {
    cam.seeingPlayer = false;
    if (cam.disabledTimer > 0) continue;

    const camSpeedMult = escapeMode ? 1.35 : 1.0;
    if (cam.pauseTimer > 0) {
      cam.pauseTimer -= dt;
    } else {
      cam.angle += cam.dir * cam.sweepSpeed * camSpeedMult * dt;
      if (cam.angle >= cam.maxAngle) {
        cam.angle = cam.maxAngle;
        cam.dir = -1;
        cam.pauseTimer = cam.pauseDuration / camSpeedMult;
      } else if (cam.angle <= cam.minAngle) {
        cam.angle = cam.minAngle;
        cam.dir = 1;
        cam.pauseTimer = cam.pauseDuration / camSpeedMult;
      }
    }

    if (isPlayerSeenByCamera(cam)) {
      cam.seeingPlayer = true;
      spotted = true;

      // Ближайший дрон немедленно стягивается на точку обнаружения камеры
      let nearest = null;
      let bestDist = Infinity;
      for (const d of drones) {
        const dist = Math.abs(d.x - player.x);
        if (dist < bestDist) {
          bestDist = dist;
          nearest = d;
        }
      }
      if (nearest) {
        if (nearest.state !== "ALERT") {
          alertCount += 1;
        }
        nearest.state = "ALERT";
        nearest.forcedAlertTimer = Math.max(nearest.forcedAlertTimer, 1.5);
        nearest.lastSeenX = player.x;
        nearest.investigateX = player.x;
        nearest.suspiciousTimer = 2.4;
        nearest.alertMarkerTimer = 1.1;
        nearest.alertMarkerText = "КАМЕРА!";
        nearest.alertMarkerColor = "#ff2e63";
      }
    }
  }

  // Проверка попадания игрока под прожектор ИИ-надзирателя (CORE_OVERLOAD)
  let hitByOverseer = false;
  if (isCoreOverloadActive() && coreOverload) {
    hitByOverseer = isPlayerHitByOverseer();
    coreOverload.searchlightHit = hitByOverseer;
  }

  if (hitByOverseer) {
    // Быстрый захват цели прожектором (~0.65 сек на открытом месте) + резкий гул и тряска
    player.alert = Math.min(1, player.alert + dt / 0.65);
    shake = Math.max(shake, 7 + player.alert * 7);
    coreOverload.beamBuzzTimer -= dt;
    if (coreOverload.beamBuzzTimer <= 0) {
      AudioEngine.playOverseerBeamBuzz(player.alert);
      coreOverload.beamBuzzTimer = 0.11;
    }
    if (player.alert >= 1) {
      gameState = "caught";
      shake = 15;
      AudioEngine.playCaught();
      showResultCard("overseer");
      return;
    }
  } else if (spotted) {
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
    if (coreOverload) coreOverload.beamBuzzTimer = 0;
  }

  // Прохождение сектора / финал кампании — вход в открытый шлюз
  if (door.open && !player.inTunnel && Math.abs(player.x - door.x) < 55) {
    campaignTotalTime += runTime;
    campaignTotalAlerts += alertCount;
    campaignCoresCollected += sectorCoresCollected;
    escapeMode = false;
    if (objectiveEl) objectiveEl.classList.remove("escape-alert");

    const sectorRank = computeSectorRank(currentLevel, runTime, alertCount, sectorCoresCollected, sectorCoresTotal);
    lastOutcomeNewRecord = recordSectorClear(currentLevelIndex, runTime, sectorRank, sectorCoresCollected);
    if (lastOutcomeNewRecord) campaignHadNewRecord = true;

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

  // Адаптивный процедурный дарк-эмбиент (Стелс / SUSPICIOUS / ALERT, EMERGENCY ESCAPE и CORE_OVERLOAD)
  const overloadActive = isCoreOverloadActive();
  const musicMode = (spotted || hitByOverseer || escapeMode || overloadActive || player.alert > 0.35)
    ? "alert"
    : (anySuspicious ? "suspicious" : "stealth");
  const overloadBpm = overloadActive && coreOverload.temp > 75 ? 138 : 130;
  AudioEngine.updateMusic(dt, musicMode, overloadBpm);

  // HUD
  if (hitByOverseer) {
    statusEl.textContent = "СТАТУС: ЗАХВАТ ПРОЖЕКТОРОМ!";
    statusEl.style.color = "#ff2244";
  } else if (spotted) {
    statusEl.textContent = "СТАТУС: ОБНАРУЖЕН!";
    statusEl.style.color = "#ff2222";
  } else if (overloadActive) {
    statusEl.textContent = `СТАТУС: ЯДРО ${Math.round(coreOverload.temp)}% (+30%)`;
    statusEl.style.color = coreOverload.temp > 75 ? "#ff3b3b" : "#ff9b3d";
  } else if (isCoreStabilized()) {
    statusEl.textContent = "СТАТУС: ЯДРО В НОРМЕ";
    statusEl.style.color = "#5ceaea";
  } else if (escapeMode && thermalWarnTimer > 0) {
    statusEl.textContent = "СТАТУС: ТЕРМОСКАН — БЕГИ!";
    statusEl.style.color = "#ff3838";
  } else if (escapeMode) {
    statusEl.textContent = "СТАТУС: ФОРСАЖ (+35%)";
    statusEl.style.color = "#ffb347";
  } else if (player.inTunnel) {
    statusEl.textContent = "СТАТУС: В ТУННЕЛЕ";
    statusEl.style.color = "#5ceaea";
  } else if (player.inSteam) {
    statusEl.textContent = "СТАТУС: СКРЫТ В ПАРУ";
    statusEl.style.color = "#7ef4f4";
  } else if (player.inDarkness) {
    statusEl.textContent = "СТАТУС: СКРЫТ В ТЕМНОТЕ";
    statusEl.style.color = "#93c5fd";
  } else if (player.concealed) {
    statusEl.textContent = anySuspicious ? "СТАТУС: В ТЕНИ (ПОИСК)" : "СТАТУС: В УКРЫТИИ";
    statusEl.style.color = "#5ceaea";
  } else if (player.boosting) {
    statusEl.textContent = "СТАТУС: УСКОРЕНИЕ (ШУМ)";
    statusEl.style.color = "#f0c24b";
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

  if (overloadActive) {
    const purgedCount = coreOverload.valves.filter((v) => v.purged).length;
    objectiveEl.classList.add("escape-alert");
    objectiveEl.textContent = `ПЕРЕГРУЗКА ЯДРА: ${Math.round(coreOverload.temp)}% // КЛАПАНЫ [${purgedCount} / ${coreOverload.valves.length}]`;
  } else if (isCoreStabilized()) {
    objectiveEl.classList.remove("escape-alert");
    objectiveEl.textContent = "ЯДРО СТАБИЛИЗИРОВАНО — ПРОЙДИТЕ К ЭВАКУАЦИОННОМУ ШЛЮЗУ →";
  } else if (escapeMode) {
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

  // 1) Потолочные лампы (цвет зависит от сектора; при коротком замыкании гаснут до 0)
  const [lr, lg, lb] = currentLevel.lampColor;
  for (let idx = 0; idx < lamps.length; idx++) {
    const lamp = lamps[idx];
    const lx = lamp.x;
    const scrX = lx - cameraX + sx;
    if (scrX < -viewMargin || scrX > canvas.width + viewMargin) continue;

    if (!escapeMode && lamp.isDark) continue;

    const baseFlicker = 0.90 + Math.sin(time * 5 + lx) * 0.06;
    const faultMult = escapeMode ? 1.0 : lamp.brightness;
    const intensity = (escapeMode ? 1.45 * emergencyPulse : 1.25 * baseFlicker) * faultMult;

    if (intensity > 0.02) {
      const inArena = coreOverload && lx >= coreOverload.startX - 80;
      let r = escapeMode ? 1.0 : lr;
      let g = escapeMode ? 0.16 : lg;
      let b = escapeMode ? 0.14 : lb;
      let lampInt = intensity;

      if (inArena && isCoreOverloadActive()) {
        r = 1.0; g = 0.24; b = 0.18;
        lampInt = 1.38 * emergencyPulse;
      } else if (inArena && isCoreStabilized()) {
        r = 0.34; g = 0.90; b = 0.96;
        lampInt = 1.25 * baseFlicker;
      }

      lights.push({
        x: scrX,
        y: 64 + sy,
        z: 105,
        radius: 560,
        r,
        g,
        b,
        intensity: lampInt,
        spot: true,
        dirX: 0,
        dirY: 1,
        innerAngle: 0.42,
        outerAngle: 1.05,
      });
    }

    // Вспышка золотистых искр при коротком замыкании или мерцании лампы
    if (!escapeMode && lamp.isShorting && lamp.brightness > 0.5) {
      lights.push({
        x: scrX,
        y: 68 + sy,
        z: 82,
        radius: lamp.faulty ? 310 : 260,
        r: lamp.faulty ? 1.0 : Math.min(1, lr + 0.28),
        g: lamp.faulty ? 0.80 : Math.min(1, lg + 0.18),
        b: lamp.faulty ? 0.34 : Math.min(1, lb + 0.18),
        intensity: lamp.faulty ? 1.55 : 1.15,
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

    // Точечная подсветка в центральной точке попадания сканера (в термоскане проходит сквозь укрытия)
    const centerHit = escapeMode
      ? { x: d.aimX, y: GROUND_Y, hitCrate: false }
      : castRayAgainstCrates(lens.x, lens.y, d.aimX, GROUND_Y);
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

  // 3) Игрок: на поверхности — свет перед объективом; в туннеле — мягкий циановый свет из-под решёток
  if (player.inTunnel) {
    lights.push({
      x: player.x - cameraX + sx,
      y: GROUND_Y + 14 + sy,
      z: 56,
      radius: 195,
      r: 0.34,
      g: 0.94,
      b: 0.98,
      intensity: 1.05,
      spot: false,
    });
  } else {
    const pScrX = player.x + player.facing * 42 - cameraX + sx;
    const pScrY = GROUND_Y - (player.hiding ? 48 : 88) + sy;
    lights.push({
      x: pScrX,
      y: pScrY,
      z: 78,
      radius: player.hiding ? 125 : (player.boosting || escapeMode ? 270 : 230),
      r: player.boosting ? 0.62 : 0.36,
      g: player.boosting ? 0.90 : 0.94,
      b: 0.98,
      intensity: player.hiding ? 0.32 : (player.boosting || escapeMode ? 1.50 : 1.25),
      spot: false,
    });
  }

  if (pingFlashTimer > 0) {
    const pf = pingFlashTimer / 0.48;
    lights.push({
      x: pingFlashX - cameraX + sx,
      y: pingFlashY + sy,
      z: 105,
      radius: 440,
      r: 0.32,
      g: 0.96,
      b: 1.0,
      intensity: 2.4 * pf * pf,
      spot: false,
    });
  }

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

  // 6) Лазерные заслонки (локальный источник света WebGL, отбрасывающий блики на стены и нормали)
  for (const lg of laserGates) {
    if (lg.power <= 0.03 && lg.shockTimer <= 0) continue;
    const lgScrX = lg.x - cameraX + sx;
    if (lgScrX < -viewMargin || lgScrX > canvas.width + viewMargin) continue;

    const pulse = 0.86 + 0.14 * Math.sin(time * 18 + lg.x * 0.03);
    const shockBoost = lg.shockTimer > 0 ? 1.9 * (lg.shockTimer / 0.55) : 0;
    lights.push({
      x: lgScrX,
      y: GROUND_Y - 190 + sy,
      z: 95,
      radius: lg.shockTimer > 0 ? 460 : 340,
      r: lg.rgb.r,
      g: lg.rgb.g,
      b: lg.rgb.b,
      intensity: 1.55 * pulse * lg.power + shockBoost,
      spot: false,
    });
  }

  // 7) Секретные Data Cores (тёпло-циановый блик на рельефе карт нормалей)
  for (const dc of dataCores) {
    if (dc.collected) continue;
    const dcScrX = dc.x - cameraX + sx;
    if (dcScrX < -viewMargin || dcScrX > canvas.width + viewMargin) continue;
    const shimmer = 0.5 + 0.5 * Math.sin(time * 4.5 + dc.bobPhase);
    lights.push({
      x: dcScrX,
      y: (dc.inTunnel ? GROUND_Y + 26 : GROUND_Y - 56) + sy,
      z: dc.inTunnel ? 52 : 76,
      radius: dc.inTunnel ? 175 : 220,
      r: 0.48 + 0.48 * shimmer,
      g: 0.88 + 0.08 * shimmer,
      b: 0.96 - 0.54 * shimmer,
      intensity: (dc.inTunnel ? 0.92 : 1.15) + 0.18 * shimmer,
      spot: false,
    });
  }

  // 8) Стационарные настенные камеры (локальный WebGL-свет в конусе обзора)
  for (const cam of securityCameras) {
    if (cam.disabledTimer > 0) continue;
    const camScrX = cam.x - cameraX + sx;
    if (camScrX < -viewMargin || camScrX > canvas.width + viewMargin) continue;
    const isRed = cam.seeingPlayer || escapeMode;
    lights.push({
      x: camScrX,
      y: cam.y + sy,
      z: 86,
      radius: cam.range + 40,
      r: isRed ? 1.0 : 0.98,
      g: isRed ? 0.14 : 0.72,
      b: isRed ? 0.14 : 0.22,
      intensity: cam.seeingPlayer ? 1.95 : (escapeMode ? 1.45 : 1.15),
      spot: true,
      dirX: Math.cos(cam.angle),
      dirY: Math.sin(cam.angle),
      innerAngle: cam.coneHalfAngle * 0.58,
      outerAngle: cam.coneHalfAngle * 1.12,
    });
  }

  // 9) Зал Ядра (SECTOR 11): прожектор ИИ-надзирателя + 3 тепловых клапана
  if (coreOverload) {
    const ovScrX = coreOverload.overseerX - cameraX + sx;
    if (coreOverload.phase === "active" && ovScrX >= -640 && ovScrX <= canvas.width + 640) {
      const dirX = coreOverload.aimX - coreOverload.overseerX;
      const dirY = GROUND_Y - coreOverload.overseerY;
      const halfAng = Math.atan2(coreOverload.coneW * 0.54, Math.hypot(dirX, dirY));
      const ovPulse = 0.88 + 0.12 * Math.sin(time * 16);

      lights.push({
        x: ovScrX,
        y: coreOverload.overseerY + sy,
        z: 108,
        radius: 700,
        r: 1.0,
        g: 0.12,
        b: 0.34,
        intensity: (coreOverload.searchlightHit ? 2.75 : 2.30) * ovPulse,
        spot: true,
        dirX,
        dirY,
        innerAngle: halfAng * 0.58,
        outerAngle: halfAng * 1.12,
      });

      const centerHit = castRayAgainstShields(
        coreOverload.overseerX,
        coreOverload.overseerY,
        coreOverload.aimX,
        GROUND_Y
      );
      lights.push({
        x: centerHit.x - cameraX + sx,
        y: centerHit.y - 12 + sy,
        z: 74,
        radius: 260,
        r: 1.0,
        g: 0.16,
        b: 0.36,
        intensity: 1.45 * ovPulse,
        spot: false,
      });
    }

    for (const v of coreOverload.valves) {
      const vScrX = v.x - cameraX + sx;
      if (vScrX < -viewMargin || vScrX > canvas.width + viewMargin) continue;
      const vPulse = 0.82 + 0.18 * Math.sin(time * (v.purged ? 3 : 8) + v.x * 0.02);
      const isCalm = v.purged || coreOverload.phase === "stabilized";
      lights.push({
        x: vScrX,
        y: GROUND_Y - 78 + sy,
        z: 84,
        radius: 260,
        r: isCalm ? 0.32 : 1.0,
        g: isCalm ? 0.94 : 0.46,
        b: isCalm ? 0.96 : 0.10,
        intensity: (isCalm ? 1.05 : 1.55) * vPulse + (v.flashTimer > 0 ? 1.6 * v.flashTimer : 0),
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

// Сборка прямоугольников-окклюдеров (до 16) для 2.5D-теней на задней стене (контейнеры, SV-09, станции)
function buildShadowCasters(sx, sy) {
  const casters = [];
  const margin = 260;

  // Игрок SV-09 (в туннеле под полом не отбрасывает тень на верхнюю стену)
  if (!player.inTunnel) {
    const pH = player.hiding ? 74 : 112;
    const pW = player.hiding ? 66 : 58;
    const pScrX = player.x - pW * 0.5 - cameraX + sx;
    if (pScrX > -margin && pScrX < canvas.width + margin) {
      casters.push({ x: pScrX, y: GROUND_Y - pH + sy, w: pW, h: pH });
    }
  }

  // Укрытия-контейнеры
  for (const c of crates) {
    const rect = getCrateOcclusionRect(c);
    const scrX = rect.left - cameraX + sx;
    if (scrX + (rect.right - rect.left) < -margin || scrX > canvas.width + margin) continue;
    casters.push({
      x: scrX,
      y: rect.top + sy,
      w: rect.right - rect.left,
      h: rect.bottom - rect.top,
    });
    if (casters.length >= 16) return casters;
  }

  // Станции KEF-934
  for (const st of stations) {
    const scrX = st.x - 62 - cameraX + sx;
    if (scrX + 124 < -margin || scrX > canvas.width + margin) continue;
    casters.push({
      x: scrX,
      y: GROUND_Y - 252 + sy,
      w: 124,
      h: 252,
    });
    if (casters.length >= 16) return casters;
  }

  // Движущиеся защитные экраны Зала Ядра (отбрасывают 2.5D-тени на заднюю стену)
  if (coreOverload && coreOverload.shields) {
    for (const s of coreOverload.shields) {
      const rect = getShieldRect(s);
      const scrX = rect.left - cameraX + sx;
      if (scrX + s.w < -margin || scrX > canvas.width + margin) continue;
      casters.push({
        x: scrX,
        y: rect.top + sy,
        w: s.w,
        h: s.h,
      });
      if (casters.length >= 16) return casters;
    }
  }

  return casters;
}

function renderWebGLWorld(sx, sy) {
  syncWebGLSprites();
  const lights = buildSceneLights(sx, sy);
  lastFrameLights = lights;
  if (!glRenderer.available) return false;

  const shadowCasters = renderMode === 0 ? buildShadowCasters(sx, sy) : [];
  glRenderer.beginFrame(lights, shadowCasters);

  // 0) Дальний индустриальный параллакс-фон (0.3x) за прозрачными окнами стен
  // В режиме [N] NORMAL BUFFER пропускаем дальний фон, чтобы карты нормалей оставались идеально чистыми
  if (renderMode !== 1) {
    renderFarParallaxBackdrop(sx, sy);
    glRenderer.drawBackdropCanvas(farBgCanvas);
  }

  // 1) Фоновая бруталистская стена с детерминированным чередованием вариаций и 2.5D-тенями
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
      isBackgroundWall: true,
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
    const lamp = lamps[idx];
    const lx = lamp.x;
    const scrX = lx - cameraX + sx;
    if (scrX < -160 || scrX > canvas.width + 160) continue;
    const isDimFault = !escapeMode && (lamp.isDark || lamp.brightness < 0.5);
    glRenderer.drawSprite("lamp", {
      x: scrX - 76,
      y: 18 + sy,
      w: 152,
      h: 64,
      layerZ: 8,
      ambient: [0.28, 0.32, 0.37],
      specStrength: 0.55,
      shininess: 36,
      emissiveBoost: escapeMode ? 0.30 : (lamp.isDark ? 0.0 : (isDimFault ? 0.22 : 1.35)),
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

  // 6) Игрок (Service Unit SV-09: скрыт на поверхности, пока находится в подпольном туннеле)
  if (!player.inTunnel) {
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
  if (isCoreOverloadActive() && gameState === "playing") {
    const heatFactor = Math.max(0, (coreOverload.temp - 65) / 35) * 0.45;
    const beamSpike = coreOverload.searchlightHit ? 0.92 : 0.0;
    alertIntensity = Math.min(1.0, Math.max(alertIntensity, heatFactor, beamSpike));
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
    const lamp = lamps[idx];
    const lx = lamp.x;
    const baseFlicker = 0.88 + Math.sin(time * 5 + lx) * 0.06;
    const faultMult = escapeMode ? 1.0 : lamp.brightness;
    const intensity = escapeMode ? emergencyPulse : baseFlicker * faultMult;

    if (!glActive) {
      if (isReady("lamp")) {
        ctx.drawImage(sprites.lamp, lx - 76, 18, 152, 64);
      } else {
        ctx.fillStyle = "#263038";
        ctx.fillRect(lx - 54, 18, 108, 22);
        ctx.fillStyle = escapeMode ? "#ff2a2a" : (lamp.isDark ? "#1a2026" : `rgb(${coneRGB})`);
        ctx.fillRect(lx - 40, 38, 80, 5);
      }
    }

    if (escapeMode) {
      ctx.fillStyle = `rgba(255, 36, 36, ${0.72 * intensity})`;
      ctx.fillRect(lx - 54, 62, 108, 12);
    } else if (lamp.isDark) {
      // Погасшая лампа: затемняем плафон и рисуем глубокую теневую зону укрытия на полу
      ctx.fillStyle = "rgba(6, 9, 13, 0.92)";
      ctx.fillRect(lx - 54, 60, 108, 16);

      const darkPool = ctx.createRadialGradient(lx, GROUND_Y - 12, 18, lx, GROUND_Y - 12, 145);
      darkPool.addColorStop(0, "rgba(3, 5, 9, 0.64)");
      darkPool.addColorStop(0.68, "rgba(4, 7, 12, 0.36)");
      darkPool.addColorStop(1, "rgba(4, 7, 12, 0)");
      ctx.fillStyle = darkPool;
      ctx.fillRect(lx - 150, GROUND_Y - 155, 300, 165);
    } else if (lamp.isShorting && faultMult < 0.5) {
      ctx.fillStyle = "rgba(8, 12, 16, 0.78)";
      ctx.fillRect(lx - 54, 60, 108, 16);
    } else if (tubeTint) {
      ctx.fillStyle = tubeTint;
      ctx.fillRect(lx - 54, 62, 108, 12);
    }

    if (!escapeMode && lamp.isDark) continue;

    const inArena = coreOverload && lx >= coreOverload.startX - 80;
    const cone = ctx.createRadialGradient(lx, 45, 10, lx, 250, 330);
    if (escapeMode || (inArena && isCoreOverloadActive())) {
      cone.addColorStop(0, `rgba(235, 36, 46, ${0.22 * (inArena ? emergencyPulse : intensity)})`);
      cone.addColorStop(1, "rgba(235, 36, 46, 0)");
    } else if (inArena && isCoreStabilized()) {
      cone.addColorStop(0, `rgba(92, 234, 234, ${0.16 * intensity})`);
      cone.addColorStop(1, "rgba(92, 234, 234, 0)");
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
    const lampAlpha = escapeMode ? emergencyPulse : (m.lampRef ? m.lampRef.brightness : 1);
    if (lampAlpha <= 0.02) continue;
    const frac = Math.max(0, Math.min(1, (m.y - 42) / (GROUND_Y - 42)));
    const halfW = 42 + frac * 198;
    const dist = Math.abs(m.x - m.lampX);
    if (dist > halfW) continue;
    const edgeFade = 1 - dist / halfW;
    const alpha = (0.12 + 0.24 * edgeFade) * lampAlpha;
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
      // Диегетическая подсказка над станциями (в SECTOR 11 — подсказка о снятии лазерного барьера)
      const unlocksGate = laserGates.some((lg) => lg.active && lg.linkedStationIndex === sIdx);
      if (unlocksGate && dist < 240) {
        drawDiegeticHint(
          st.x,
          GROUND_Y - drawH - 22,
          isTouchDevice ? "[HACK] ВЗЛОМ ОТКЛЮЧАЕТ БАРЬЕР" : "[E] ВЗЛОМ ОТКЛЮЧАЕТ БАРЬЕР",
          "#ff5ca8"
        );
      } else if (dist < 110) {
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

    // Диегетическая подсказка над первым контейнером при приближении игрока (в стелс-фазе)
    if (cIdx === 0 && gameState === "playing" && !escapeMode && !player.concealed && Math.abs(player.x - c.x) < 210) {
      drawDiegeticHint(c.x, GROUND_Y - 140, isTouchDevice ? "[HIDE] УКРЫТИЕ" : "[S] УКРЫТИЕ", "#5ceaea");
    }
  }
}

function drawPlayer(glActive) {
  if (player.inTunnel) return;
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

  // Эффект ускорения / форсажа (лёгкие линии скорости за корпусом)
  if ((player.boosting || (escapeMode && !player.hiding)) && Math.abs(player.vx) > 220) {
    ctx.save();
    const trailColor = player.boosting ? "rgba(255, 188, 92, 0.42)" : "rgba(92, 234, 234, 0.36)";
    ctx.strokeStyle = trailColor;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const ly = GROUND_Y - 26 - i * 28 + Math.sin(time * 24 + i) * 3;
      const len = 26 + ((i * 17) % 24);
      const sx = player.x - player.facing * (34 + i * 8);
      ctx.beginPath();
      ctx.moveTo(sx, ly);
      ctx.lineTo(sx - player.facing * len, ly);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (player.alert > 0.02) {
    ctx.fillStyle = "#1a0c0e";
    ctx.fillRect(player.x - 32, GROUND_Y - drawH - 22, 64, 7);
    ctx.fillStyle = "#e62e2e";
    ctx.fillRect(player.x - 32, GROUND_Y - drawH - 22, 64 * player.alert, 7);
  }

  // Предупреждение о неэффективности укрытий при термоскане в EMERGENCY ESCAPE
  if (escapeMode && thermalWarnTimer > 0 && gameState === "playing") {
    drawDiegeticHint(player.x, GROUND_Y - drawH - 42, "УКРЫТИЕ НЕЭФФЕКТИВНО // ТЕРМОСКАН", "#ff3b3b");
  } else if (!escapeMode && player.inSteam && gameState === "playing" && player.alert <= 0.02) {
    drawDiegeticHint(player.x, GROUND_Y - drawH - 34, "СКРЫТ В ПАРУ", "#7ef4f4");
  } else if (!escapeMode && player.inDarkness && gameState === "playing" && player.alert <= 0.02) {
    drawDiegeticHint(player.x, GROUND_Y - drawH - 34, "СКРЫТ В ТЕМНОТЕ", "#93c5fd");
  }
}

function drawDrones(glActive) {
  const RAY_COUNT = 30;

  for (let dIdx = 0; dIdx < drones.length; dIdx++) {
    const d = drones[dIdx];
    const lens = getDroneLensPos(d);
    const hover = lens.hover;

    // Цвет луча в зависимости от состояния ИИ: PATROL / SUSPICIOUS / ALERT (+ термоскан в EMERGENCY ESCAPE)
    let rgb = escapeMode ? "255, 42, 34" : "230, 46, 46";
    let topAlpha = escapeMode ? 0.48 : 0.42;
    let botAlpha = escapeMode ? 0.14 : 0.06;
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

    // В стелс-фазе — 2D-окклюзия по контейнерам; в EMERGENCY ESCAPE — сквозной термоскан до GROUND_Y
    const hits = [];
    for (let i = 0; i <= RAY_COUNT; i++) {
      const f = i / RAY_COUNT;
      const targetX = d.aimX - d.coneW * 0.5 + d.coneW * f;
      hits.push(
        escapeMode
          ? { x: targetX, y: GROUND_Y, t: 1, hitCrate: false }
          : castRayAgainstCrates(lens.x, lens.y, targetX, GROUND_Y)
      );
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

    // Визуальные полосы термоскана в EMERGENCY ESCAPE
    if (escapeMode) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 96, 64, 0.24)";
      ctx.lineWidth = 1.5;
      const scanFrac = (time * 1.4 + dIdx * 0.37) % 1;
      const sy = lens.y + (GROUND_Y - lens.y) * scanFrac;
      const halfSpan = d.coneW * 0.5 * scanFrac;
      const cx = lens.x + (d.aimX - lens.x) * scanFrac;
      ctx.beginPath();
      ctx.moveTo(cx - halfSpan, sy);
      ctx.lineTo(cx + halfSpan, sy);
      ctx.stroke();
      ctx.restore();
    }

    // Подсветка пола только там, где луч реально дошёл до GROUND_Y (не перекрыт укрытием)
    ctx.lineCap = "round";
    for (let i = 0; i < hits.length - 1; i++) {
      const a = hits[i];
      const b = hits[i + 1];
      if (!a.hitCrate && !b.hitCrate) {
        ctx.strokeStyle = `rgba(${rgb}, ${d.state === "ALERT" || escapeMode ? 0.52 : 0.30})`;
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

    // Индикатор реакции дрона на радио-приманку [Q] или шум ускорения [Shift]
    if (d.alertMarkerTimer > 0 && gameState === "playing") {
      drawDiegeticHint(d.x, d.y + hover - 78, d.alertMarkerText, d.alertMarkerColor || "#f0c24b");
    } else if (
      currentLevelIndex === 0 &&
      dIdx === 0 &&
      !pingUsedInSector &&
      !escapeMode &&
      gameState === "playing" &&
      player.x > 240 &&
      player.x < 840
    ) {
      // Диегетическая подсказка в начале SECTOR 09 при приближении к первому дрону
      drawDiegeticHint(d.x, d.y + hover - 76, isTouchDevice ? "[PING] ОТВЛЕЧЬ ДРОНА" : "[Q] ОТВЛЕЧЬ ДРОНА", "#5ceaea");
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

// Сэмплинг ближайших динамических WebGL-источников света для подсветки пара и металлических решёток
function sampleDynamicLightRGB(worldX, worldY) {
  const scrX = worldX - cameraX;
  const [ar, ag, ab] = currentLevel.ambientTint;
  let r = 0.56 * ar;
  let g = 0.62 * ag;
  let b = 0.68 * ab;

  for (let i = 0; i < lastFrameLights.length; i++) {
    const l = lastFrameLights[i];
    const dx = scrX - l.x;
    const dy = worldY - l.y;
    const dist = Math.hypot(dx, dy);
    if (dist >= l.radius) continue;

    let att = 1 - dist / l.radius;
    att = att * att;
    if (l.spot) {
      const len = Math.max(1, dist);
      const dirLen = Math.hypot(l.dirX || 0, l.dirY || 1) || 1;
      const cosA = (dx * (l.dirX || 0) + dy * (l.dirY || 1)) / (len * dirLen);
      const cosOuter = Math.cos(l.outerAngle || 1.05);
      if (cosA <= cosOuter) continue;
      const cosInner = Math.cos(l.innerAngle || 0.45);
      const spotFactor = Math.min(1, Math.max(0, (cosA - cosOuter) / Math.max(0.01, cosInner - cosOuter)));
      att *= spotFactor;
    }

    const w = att * l.intensity * 0.52;
    r += l.r * w;
    g += l.g * w;
    b += l.b * w;
  }

  return {
    r: Math.min(255, Math.round(r * 215)),
    g: Math.min(255, Math.round(g * 215)),
    b: Math.min(255, Math.round(b * 215)),
  };
}

// Гремящие металлические решётки на полу (акустические зоны в SECTOR 10 / 11)
function drawNoisyGrates() {
  if (!noisyGrates || noisyGrates.length === 0) return;

  for (let gIdx = 0; gIdx < noisyGrates.length; gIdx++) {
    const g = noisyGrates[gIdx];
    const left = g.x - g.width * 0.5;
    if (left + g.width < cameraX - 80 || left > cameraX + canvas.width + 80) continue;

    const rattleY = g.rattleTimer > 0 ? Math.sin(time * 95) * 1.4 : 0;
    const topY = GROUND_Y - 3 + rattleY;
    const plateH = 18;
    const tint = sampleDynamicLightRGB(g.x, GROUND_Y - 12);

    ctx.save();

    // Тёмное углубление под решёткой
    ctx.fillStyle = "rgba(6, 9, 12, 0.92)";
    ctx.fillRect(left - 2, topY + 2, g.width + 4, plateH + 2);

    // Металлическая рама секции
    const frameGrad = ctx.createLinearGradient(left, topY, left, topY + plateH);
    frameGrad.addColorStop(0, `rgb(${Math.min(255, Math.round(tint.r * 0.55))}, ${Math.min(255, Math.round(tint.g * 0.55))}, ${Math.min(255, Math.round(tint.b * 0.55))})`);
    frameGrad.addColorStop(0.45, "#232a30");
    frameGrad.addColorStop(1, "#12161a");
    ctx.fillStyle = frameGrad;
    ctx.fillRect(left, topY, g.width, plateH);

    // Жёлто-чёрные предупреждающие кромки слева и справа
    const stripW = 14;
    for (const sx of [left, left + g.width - stripW]) {
      ctx.fillStyle = "#d4a72c";
      ctx.fillRect(sx, topY, stripW, plateH);
      ctx.fillStyle = "#14181c";
      for (let sy = 0; sy < plateH; sy += 6) {
        ctx.fillRect(sx, topY + sy, stripW, 2.5);
      }
    }

    // Щели металлической решётки + тонкие металлические блики
    const innerL = left + stripW + 4;
    const innerR = left + g.width - stripW - 4;
    for (let x = innerL; x < innerR - 4; x += 9) {
      ctx.fillStyle = "#080b0e";
      ctx.fillRect(x, topY + 3, 5, plateH - 6);
      ctx.fillStyle = `rgba(${tint.r}, ${tint.g}, ${tint.b}, 0.38)`;
      ctx.fillRect(x + 5, topY + 2, 2, plateH - 4);
    }

    // Верхний острый блик металла, чтобы решётка читалась заранее
    const sheen = ctx.createLinearGradient(left, topY, left + g.width, topY);
    sheen.addColorStop(0, "rgba(255, 220, 140, 0.15)");
    sheen.addColorStop(0.5, `rgba(${tint.r}, ${tint.g}, ${tint.b}, ${g.rattleTimer > 0 ? 0.85 : 0.58})`);
    sheen.addColorStop(1, "rgba(255, 220, 140, 0.15)");
    ctx.fillStyle = sheen;
    ctx.fillRect(left + 2, topY, g.width - 4, 2.2);

    ctx.restore();

    // Диегетическая подсказка в SECTOR 10 при первом приближении к гремящей решётке
    if (
      currentLevelIndex === 1 &&
      gIdx === 0 &&
      gameState === "playing" &&
      !escapeMode &&
      Math.abs(player.x - g.x) < 250
    ) {
      drawDiegeticHint(g.x, GROUND_Y - 52, "РЕШЁТКА — ШУМ ПРИ ДВИЖЕНИИ", "#f0c24b");
    }
  }
}

// Паровые клапаны (временные укрытия с WebGL-подсвеченным плотным паром и телеграфом)
function drawSteamValves() {
  if (!steamValves || steamValves.length === 0) return;

  for (let vIdx = 0; vIdx < steamValves.length; vIdx++) {
    const sv = steamValves[vIdx];
    if (sv.x + sv.width < cameraX - 120 || sv.x - sv.width > cameraX + canvas.width + 120) continue;

    const tint = sampleDynamicLightRGB(sv.x, GROUND_Y - 90);
    const valveW = 76;
    const valveL = sv.x - valveW * 0.5;

    ctx.save();

    // 1) Металлический напольный вентиль / решётка выпуска пара
    ctx.fillStyle = "#171d22";
    ctx.fillRect(valveL, GROUND_Y - 12, valveW, 16);
    ctx.strokeStyle = "#3a4b58";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(valveL, GROUND_Y - 12, valveW, 16);

    // Выпускные прорези клапана
    ctx.fillStyle = "#080b0e";
    for (let sx = valveL + 8; sx < valveL + valveW - 18; sx += 11) {
      ctx.fillRect(sx, GROUND_Y - 9, 7, 10);
    }

    // Боковой индикатор давления на вентиле
    const ledBlink = 0.5 + 0.5 * Math.sin(time * 14);
    let ledColor = "rgba(110, 42, 42, 0.7)";
    if (sv.isPreTelegraph || sv.isEndTelegraph) {
      ledColor = `rgba(245, 194, 68, ${0.45 + 0.55 * ledBlink})`;
    } else if (sv.isActive) {
      ledColor = escapeMode ? "rgba(255, 66, 52, 0.9)" : "rgba(92, 234, 234, 0.95)";
    }
    ctx.fillStyle = ledColor;
    ctx.fillRect(valveL + valveW - 12, GROUND_Y - 8, 7, 7);

    // 2) Телеграфная тонкая струйка за ~1 секунду до старта
    if (sv.isPreTelegraph && !sv.isActive) {
      const jetH = 68 + Math.sin(time * 28 + vIdx) * 14;
      const jetGrad = ctx.createLinearGradient(sv.x, GROUND_Y - 10, sv.x, GROUND_Y - 10 - jetH);
      jetGrad.addColorStop(0, `rgba(${tint.r}, ${tint.g}, ${tint.b}, 0.55)`);
      jetGrad.addColorStop(1, `rgba(${tint.r}, ${tint.g}, ${tint.b}, 0)`);
      ctx.fillStyle = jetGrad;
      ctx.beginPath();
      ctx.moveTo(sv.x - 10, GROUND_Y - 10);
      ctx.lineTo(sv.x + 10, GROUND_Y - 10);
      ctx.lineTo(sv.x + 22, GROUND_Y - 10 - jetH);
      ctx.lineTo(sv.x - 22, GROUND_Y - 10 - jetH);
      ctx.closePath();
      ctx.fill();
    }

    // 3) Плотная слоистая паровая завеса (подсвечена ближайшим WebGL-светом)
    if (sv.density > 0.04) {
      const flicker = sv.isEndTelegraph ? (0.68 + 0.32 * Math.sin(time * 18)) : 1.0;
      const d = sv.density * flicker;
      const cloudH = 198 * Math.min(1, 0.35 + d * 0.72);
      const halfW = sv.width * 0.54;

      // Базовый вертикальный объём столба пара
      const colGrad = ctx.createLinearGradient(sv.x, GROUND_Y - 6, sv.x, GROUND_Y - cloudH - 20);
      colGrad.addColorStop(0, `rgba(${tint.r}, ${tint.g}, ${tint.b}, ${0.56 * d})`);
      colGrad.addColorStop(0.55, `rgba(${tint.r}, ${tint.g}, ${tint.b}, ${0.44 * d})`);
      colGrad.addColorStop(1, `rgba(${tint.r}, ${tint.g}, ${tint.b}, 0)`);
      ctx.fillStyle = colGrad;
      ctx.fillRect(sv.x - halfW * 0.85, GROUND_Y - cloudH, halfW * 1.7, cloudH - 6);

      // Слоистые клубы пара, поднимающиеся вверх
      const puffCount = 9;
      for (let i = 0; i < puffCount; i++) {
        const cycle = ((time * 0.68 + i / puffCount + vIdx * 0.23) % 1);
        const py = GROUND_Y - 16 - cycle * (cloudH + 10);
        const px = sv.x + Math.sin(time * 2.1 + i * 1.9 + vIdx) * (halfW * 0.42);
        const pr = (26 + cycle * 32) * (0.75 + 0.25 * d);
        const puffAlpha = Math.sin(cycle * Math.PI) * 0.48 * d;
        if (puffAlpha <= 0.01) continue;

        const pg = ctx.createRadialGradient(px, py, pr * 0.15, px, py, pr);
        pg.addColorStop(0, `rgba(${Math.min(255, tint.r + 32)}, ${Math.min(255, tint.g + 32)}, ${Math.min(255, tint.b + 32)}, ${puffAlpha})`);
        pg.addColorStop(0.65, `rgba(${tint.r}, ${tint.g}, ${tint.b}, ${puffAlpha * 0.52})`);
        pg.addColorStop(1, `rgba(${tint.r}, ${tint.g}, ${tint.b}, 0)`);
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // Диегетическая подсказка в SECTOR 10 при первом приближении к паровому клапану
    if (
      currentLevelIndex === 1 &&
      vIdx === 0 &&
      gameState === "playing" &&
      !escapeMode &&
      !player.inSteam &&
      Math.abs(player.x - sv.x) < 260
    ) {
      drawDiegeticHint(sv.x, GROUND_Y - 175, "ПАР — ВРЕМЕННОЕ УКРЫТИЕ", "#7ef4f4");
    }
  }
}

// Лазерные заслонки в SECTOR 11 (потолочный/напольный эмиттеры + 3 пульсирующие нити)
function drawLaserGates() {
  if (!laserGates || laserGates.length === 0) return;

  for (const lg of laserGates) {
    if (lg.x < cameraX - 120 || lg.x > cameraX + canvas.width + 120) continue;

    const topY = 76;
    const botY = GROUND_Y - 12;
    const emW = 48;

    ctx.save();

    // Потолочный эмиттер
    ctx.fillStyle = "#161c22";
    ctx.fillRect(lg.x - emW * 0.5, topY - 18, emW, 24);
    ctx.strokeStyle = "#3c4b58";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(lg.x - emW * 0.5, topY - 18, emW, 24);

    // Напольный эмиттер
    ctx.fillStyle = "#161c22";
    ctx.fillRect(lg.x - emW * 0.5, botY - 4, emW, 18);
    ctx.strokeRect(lg.x - emW * 0.5, botY - 4, emW, 18);

    // Индикаторы статуса на эмиттерах (активен: цвет барьера, отключён: зелёный)
    const ledCol = lg.active ? lg.color : "#4ade4a";
    ctx.fillStyle = ledCol;
    ctx.fillRect(lg.x - 15, topY - 9, 30, 5);
    ctx.fillRect(lg.x - 15, botY + 3, 30, 5);

    // Активный или затухающий пучок из 3 параллельных лазерных нитей
    if (lg.power > 0.02) {
      const p = lg.power;
      const shockBoost = lg.shockTimer > 0 ? 1.45 : 1.0;

      // Общий мягкий световой шлейф барьера
      const auraGrad = ctx.createLinearGradient(lg.x - 24, 0, lg.x + 24, 0);
      auraGrad.addColorStop(0, `rgba(${lg.rgb.css}, 0)`);
      auraGrad.addColorStop(0.5, `rgba(${lg.rgb.css}, ${Math.min(0.85, 0.34 * p * shockBoost)})`);
      auraGrad.addColorStop(1, `rgba(${lg.rgb.css}, 0)`);
      ctx.fillStyle = auraGrad;
      ctx.fillRect(lg.x - 24, topY + 4, 48, botY - topY - 6);

      // 3 параллельные лазерные нити с индивидуальной высокочастотной пульсацией
      const offsets = [-10, 0, 10];
      for (let i = 0; i < offsets.length; i++) {
        const bx = lg.x + offsets[i];
        const flicker = (0.78 + 0.22 * Math.sin(time * 26 + i * 2.3 + lg.x * 0.05)) * p;
        const jitterX = lg.shockTimer > 0 ? (Math.random() - 0.5) * 4 : 0;

        ctx.strokeStyle = `rgba(${lg.rgb.css}, ${Math.min(1, 0.88 * flicker * shockBoost)})`;
        ctx.lineWidth = i === 1 ? 4.2 : 2.8;
        ctx.beginPath();
        ctx.moveTo(bx + jitterX, topY + 6);
        ctx.lineTo(bx - jitterX, botY - 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 236, 248, ${Math.min(1, 0.85 * flicker)})`;
        ctx.lineWidth = i === 1 ? 1.5 : 1.0;
        ctx.beginPath();
        ctx.moveTo(bx + jitterX, topY + 6);
        ctx.lineTo(bx - jitterX, botY - 2);
        ctx.stroke();
      }
    }

    ctx.restore();

    // Диегетические сообщения над заслонкой
    if (lg.deactMsgTimer > 0 && gameState === "playing") {
      drawDiegeticHint(lg.x, GROUND_Y - 220, "БАРЬЕР ДЕАКТИВИРОВАН", "#4ade4a");
    } else if (lg.active && gameState === "playing" && Math.abs(player.x - lg.x) < 220) {
      const st = stations[lg.linkedStationIndex];
      const label = st ? `БАРЬЕР // ВЗЛОМАЙТЕ ${st.id}` : "БАРЬЕР АКТИВЕН";
      drawDiegeticHint(lg.x, GROUND_Y - 220, label, lg.color);
    }
  }
}

// Подпольные кабельные туннели и напольные люки
function drawTunnels() {
  if (!tunnels || tunnels.length === 0) return;

  for (const t of tunnels) {
    if (t.exitX < cameraX - 140 || t.entryX > cameraX + canvas.width + 140) continue;

    const chanTop = GROUND_Y + 18;
    const chanH = 42;
    const chanW = t.exitX - t.entryX;
    const playerInThis = player.inTunnel && player.activeTunnel === t;

    ctx.save();

    // 1) Узкий технический кабельный канал под полом между entryX и exitX
    ctx.fillStyle = "#06090d";
    ctx.fillRect(t.entryX - 24, chanTop, chanW + 48, chanH);

    // Продольные тёмные силовые кабели внутри канала
    ctx.strokeStyle = "#16202a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(t.entryX - 20, chanTop + 12);
    ctx.lineTo(t.exitX + 20, chanTop + 12);
    ctx.moveTo(t.entryX - 20, chanTop + 31);
    ctx.lineTo(t.exitX + 20, chanTop + 31);
    ctx.stroke();

    // Подсветка канала вокруг робота, если он едет под полом
    if (playerInThis) {
      const pGlow = ctx.createRadialGradient(player.x, chanTop + chanH * 0.5, 4, player.x, chanTop + chanH * 0.5, 110);
      pGlow.addColorStop(0, "rgba(92, 234, 234, 0.34)");
      pGlow.addColorStop(0.6, "rgba(92, 234, 234, 0.10)");
      pGlow.addColorStop(1, "rgba(92, 234, 234, 0)");
      ctx.fillStyle = pGlow;
      ctx.fillRect(t.entryX - 24, chanTop, chanW + 48, chanH);

      // Компактный силуэт робота и светящийся циановый окуляр внутри канала
      const rx = player.x;
      const ry = chanTop + chanH * 0.54;
      ctx.fillStyle = "#1c2630";
      ctx.fillRect(rx - 22, ry - 11, 44, 20);
      ctx.strokeStyle = "#3a5060";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(rx - 22, ry - 11, 44, 20);

      // Светящийся циановый окуляр в направлении движения
      const eyeX = rx + player.facing * 12;
      ctx.fillStyle = "#5ceaea";
      ctx.fillRect(eyeX - 5, ry - 5, 10, 6);
      const eyeGlow = ctx.createRadialGradient(eyeX, ry - 2, 1, eyeX, ry - 2, 20);
      eyeGlow.addColorStop(0, "rgba(92, 234, 234, 0.78)");
      eyeGlow.addColorStop(1, "rgba(92, 234, 234, 0)");
      ctx.fillStyle = eyeGlow;
      ctx.beginPath();
      ctx.arc(eyeX, ry - 2, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // Полупрозрачные решётки перекрытия сверху канала
    ctx.strokeStyle = "rgba(42, 58, 70, 0.65)";
    ctx.lineWidth = 2;
    for (let x = t.entryX + 28; x < t.exitX - 24; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, chanTop);
      ctx.lineTo(x, chanTop + chanH);
      ctx.stroke();
    }

    // Верхняя и нижняя рамки кабельного канала
    ctx.strokeStyle = escapeMode ? "rgba(230, 46, 46, 0.45)" : (playerInThis ? "rgba(92, 234, 234, 0.65)" : "rgba(62, 86, 102, 0.65)");
    ctx.lineWidth = 1.6;
    ctx.strokeRect(t.entryX - 24, chanTop, chanW + 48, chanH);

    // 2) Индустриальные люки на поверхности пола в точках entryX и exitX
    const hatchLed = escapeMode ? "#ff2e2e" : "#5ceaea";
    for (const hx of [t.entryX, t.exitX]) {
      const hW = 68;
      const hL = hx - hW * 0.5;

      // Шахта спуска от пола к каналу
      ctx.fillStyle = "#090e13";
      ctx.fillRect(hx - 24, GROUND_Y + 4, 48, chanTop - GROUND_Y);

      // Металлическая крышка/рама люка на уровне GROUND_Y
      ctx.fillStyle = "#1c242b";
      ctx.fillRect(hL, GROUND_Y - 5, hW, 13);
      ctx.strokeStyle = escapeMode ? "#a82828" : "#406072";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(hL, GROUND_Y - 5, hW, 13);

      // Циановые (или красные в EMERGENCY ESCAPE) боковые индикаторы люка
      ctx.fillStyle = hatchLed;
      ctx.fillRect(hL + 5, GROUND_Y - 2, 8, 6);
      ctx.fillRect(hL + hW - 13, GROUND_Y - 2, 8, 6);

      // Центральная риска / ручка затвора
      ctx.fillStyle = "#0b1015";
      ctx.fillRect(hx - 14, GROUND_Y - 2, 28, 6);

      // Диегетические подсказки над люками
      if (gameState === "playing") {
        const dist = Math.abs(player.x - hx);
        if (!player.inTunnel && dist <= 48) {
          if (escapeMode) {
            drawDiegeticHint(hx, GROUND_Y - 46, "ЛЮКИ ЗАБЛОКИРОВАНЫ", "#ff3838");
          } else {
            drawDiegeticHint(
              hx,
              GROUND_Y - 46,
              isTouchDevice ? "[ЛЮК / HIDE] В ЛЮК" : "[S] СПУСТИТЬСЯ В ЛЮК",
              "#5ceaea"
            );
          }
        } else if (playerInThis && dist <= 46) {
          drawDiegeticHint(
            hx,
            GROUND_Y - 46,
            isTouchDevice ? "[ЛЮК] ВЫЙТИ ИЗ ЛЮКА" : "[W] / [E] ВЫЙТИ ИЗ ЛЮКА",
            "#5ceaea"
          );
        }
      }
    }

    ctx.restore();
  }
}

// Секретные Data Cores (вращающиеся цианово-золотые модули данных)
function drawDataCores() {
  if (!dataCores || dataCores.length === 0) return;

  for (const dc of dataCores) {
    if (dc.collected) continue;
    if (dc.x < cameraX - 100 || dc.x > cameraX + canvas.width + 100) continue;

    const bob = Math.sin(time * 3.4 + dc.bobPhase) * (dc.inTunnel ? 2.5 : 6.0);
    const cy = (dc.inTunnel ? GROUND_Y + 39 : GROUND_Y - 58) + bob;
    const spin = Math.cos(time * 3.2 + dc.bobPhase);
    const shimmer = 0.5 + 0.5 * Math.sin(time * 5.2 + dc.bobPhase);
    const scale = dc.inTunnel ? 0.78 : 1.0;

    ctx.save();
    ctx.translate(dc.x, cy);
    ctx.scale(scale, scale);

    // Внешнее цианово-золотое свечение капсулы
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    halo.addColorStop(0, `rgba(255, 224, 102, ${0.46 + 0.22 * shimmer})`);
    halo.addColorStop(0.5, `rgba(92, 234, 234, ${0.26 + 0.14 * (1 - shimmer)})`);
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();

    // Защитные металлические колпачки капсулы сверху и снизу
    ctx.fillStyle = "#222c34";
    ctx.strokeStyle = "#5ceaea";
    ctx.lineWidth = 1.2;
    ctx.fillRect(-9, -18, 18, 5);
    ctx.strokeRect(-9, -18, 18, 5);
    ctx.fillRect(-9, 13, 18, 5);
    ctx.strokeRect(-9, 13, 18, 5);

    // Вращающийся ромб-кристалл данных внутри
    const halfW = 4 + Math.abs(spin) * 7;
    const crystalGrad = ctx.createLinearGradient(0, -13, 0, 13);
    crystalGrad.addColorStop(0, "#5ceaea");
    crystalGrad.addColorStop(0.5, "#ffe270");
    crystalGrad.addColorStop(1, "#5ceaea");
    ctx.fillStyle = crystalGrad;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(halfW, 0);
    ctx.lineTo(0, 13);
    ctx.lineTo(-halfW, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.0;
    ctx.stroke();

    ctx.restore();
  }
}

function drawFloatingPopups() {
  if (!floatingPopups || floatingPopups.length === 0) return;
  ctx.save();
  ctx.textAlign = "center";
  ctx.font = "bold 12px Consolas, monospace";
  for (const fp of floatingPopups) {
    const a = Math.min(1, (fp.life / fp.maxLife) * 1.6);
    ctx.globalAlpha = Math.max(0, a);
    const tw = ctx.measureText(fp.text).width;
    const bw = tw + 18;
    ctx.fillStyle = "rgba(10, 16, 22, 0.88)";
    ctx.fillRect(fp.x - bw * 0.5, fp.y - 14, bw, 22);
    ctx.strokeStyle = fp.color;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(fp.x - bw * 0.5, fp.y - 14, bw, 22);
    ctx.fillStyle = fp.color;
    ctx.fillText(fp.text, fp.x, fp.y + 1);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// Стационарные настенные камеры, электрощитки и соединительные кабели
function drawSecurityCameras() {
  if (!securityCameras || securityCameras.length === 0) return;
  const RAY_COUNT = 20;

  for (const cam of securityCameras) {
    const minX = Math.min(cam.x, cam.panelX);
    const maxX = Math.max(cam.x, cam.panelX);
    if (maxX < cameraX - 240 || minX > cameraX + canvas.width + 240) continue;

    const isOff = cam.disabledTimer > 0;
    const isRed = !isOff && (cam.seeingPlayer || escapeMode);
    const panelY = GROUND_Y - 102;
    const conduitY = Math.min(cam.y - 10, 108);

    ctx.save();

    // 1) Тонкая тёмно-янтарная кабельная линия от щитка до камеры (диегетическая связь)
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = isOff
      ? "rgba(68, 78, 86, 0.45)"
      : (isRed ? "rgba(255, 56, 56, 0.72)" : "rgba(218, 152, 46, 0.72)");
    ctx.beginPath();
    ctx.moveTo(cam.panelX, panelY - 18);
    ctx.lineTo(cam.panelX, conduitY);
    ctx.lineTo(cam.x, conduitY);
    ctx.lineTo(cam.x, cam.y - 6);
    ctx.stroke();

    // 2) Настенный электрощиток (panelX)
    const pW = 36;
    const pH = 44;
    ctx.fillStyle = "#192026";
    ctx.fillRect(cam.panelX - pW * 0.5, panelY - pH * 0.5, pW, pH);
    ctx.strokeStyle = isOff ? "#36454f" : "#9c7026";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cam.panelX - pW * 0.5, panelY - pH * 0.5, pW, pH);

    // Рубильник и статус-диод щитка
    ctx.fillStyle = "#0b0f13";
    ctx.fillRect(cam.panelX - 10, panelY - 8, 20, 18);
    ctx.fillStyle = isOff ? "#5ceaea" : (isRed ? "#ff3333" : "#f0b43c");
    ctx.fillRect(cam.panelX - 8, panelY - 17, 16, 5);

    // Прогресс-бар быстрого взлома щитка (~1.0 сек)
    if (cam.hackProgress > 0 && !isOff) {
      ctx.fillStyle = "#0d1217";
      ctx.fillRect(cam.panelX - 30, panelY - 36, 60, 7);
      ctx.fillStyle = "#f0c24b";
      ctx.fillRect(cam.panelX - 30, panelY - 36, 60 * cam.hackProgress, 7);
    }

    // Компактный таймер перезагрузки над щитком, пока камера обесточена
    if (isOff) {
      ctx.textAlign = "center";
      ctx.font = "bold 11px Consolas, monospace";
      ctx.fillStyle = "#5ceaea";
      ctx.fillText(`OFF ${Math.ceil(cam.disabledTimer)}s`, cam.panelX, panelY - 29);
    } else if (
      gameState === "playing" &&
      !escapeMode &&
      !player.inTunnel &&
      Math.abs(player.x - cam.panelX) < 120
    ) {
      drawDiegeticHint(
        cam.panelX,
        panelY - 40,
        isTouchDevice ? "[HACK] ОБЕСТОЧИТЬ КАМЕРУ" : "[E] ОБЕСТОЧИТЬ КАМЕРУ",
        "#f0c24b"
      );
    }

    // 3) Конус обзора камеры (2D raycast-обрезка по контейнерам в стелс-фазе)
    if (!isOff) {
      const rgb = isRed ? "255, 38, 38" : "240, 178, 56";
      const hits = [];
      for (let i = 0; i <= RAY_COUNT; i++) {
        const f = i / RAY_COUNT;
        const a = cam.angle - cam.coneHalfAngle + cam.coneHalfAngle * 2 * f;
        const dx = Math.cos(a);
        const dy = Math.sin(a);
        let maxDist = cam.range;
        if (dy > 0.01) {
          maxDist = Math.min(maxDist, (GROUND_Y - cam.y) / dy);
        }
        const tx = cam.x + dx * maxDist;
        const ty = cam.y + dy * maxDist;
        hits.push(
          escapeMode
            ? { x: tx, y: ty, t: 1, hitCrate: false }
            : castRayAgainstCrates(cam.x, cam.y, tx, ty)
        );
      }

      const endX = cam.x + Math.cos(cam.angle) * cam.range;
      const endY = Math.min(GROUND_Y, cam.y + Math.sin(cam.angle) * cam.range);
      const coneGrad = ctx.createLinearGradient(cam.x, cam.y, endX, endY);
      coneGrad.addColorStop(0, `rgba(${rgb}, ${cam.seeingPlayer ? 0.50 : 0.34})`);
      coneGrad.addColorStop(1, `rgba(${rgb}, 0.03)`);
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(cam.x, cam.y);
      for (const h of hits) ctx.lineTo(h.x, h.y);
      ctx.closePath();
      ctx.fill();

      // Контурные лучи по краям конуса
      ctx.strokeStyle = `rgba(${rgb}, 0.38)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cam.x, cam.y);
      ctx.lineTo(hits[0].x, hits[0].y);
      ctx.moveTo(cam.x, cam.y);
      ctx.lineTo(hits[hits.length - 1].x, hits[hits.length - 1].y);
      ctx.stroke();
    }

    // 4) Бруталистский настенный корпус камеры с поворотной головкой и LED
    ctx.fillStyle = "#1d252c";
    ctx.fillRect(cam.x - 14, cam.y - 14, 28, 12);
    ctx.strokeStyle = "#3c4d5a";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(cam.x - 14, cam.y - 14, 28, 12);

    ctx.save();
    ctx.translate(cam.x, cam.y);
    ctx.rotate(isOff ? 1.57 : cam.angle);
    ctx.fillStyle = "#26313a";
    ctx.fillRect(-6, -9, 26, 18);
    ctx.strokeStyle = "#485c6b";
    ctx.strokeRect(-6, -9, 26, 18);
    ctx.fillStyle = "#0e1318";
    ctx.fillRect(16, -6, 6, 12);
    // Светодиод камеры (янтарный — патруль, красный — тревога, тусклый — обесточена)
    ctx.fillStyle = isOff ? "#394650" : (isRed ? "#ff2626" : "#f0b43c");
    ctx.beginPath();
    ctx.arc(10, -4, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (isOff) {
      ctx.textAlign = "center";
      ctx.font = "bold 11px Consolas, monospace";
      ctx.fillStyle = "#5ceaea";
      ctx.fillText(`REBOOT ${Math.ceil(cam.disabledTimer)}s`, cam.x, cam.y - 20);
    }

    ctx.restore();
  }
}

// Зал Ядра (SECTOR 11) — задний план арены: рельсы щитов и 3 тепловых клапана
function drawCoreArena() {
  if (!coreOverload) return;
  if (coreOverload.endX < cameraX - 200 || coreOverload.startX > cameraX + canvas.width + 200) return;

  const isActive = coreOverload.phase === "active";
  const isCalm = coreOverload.phase === "stabilized";

  ctx.save();

  // Напольная рельсовая направляющая для 2 бронированных экранов
  ctx.fillStyle = "#12171c";
  ctx.fillRect(coreOverload.startX + 20, GROUND_Y - 7, coreOverload.endX - coreOverload.startX - 40, 10);
  ctx.strokeStyle = isCalm ? "rgba(92, 234, 234, 0.45)" : "rgba(255, 76, 98, 0.45)";
  ctx.lineWidth = 1.4;
  ctx.strokeRect(coreOverload.startX + 20, GROUND_Y - 7, coreOverload.endX - coreOverload.startX - 40, 10);

  // Маркировка Зала Ядра на стене
  ctx.textAlign = "center";
  ctx.font = "bold 11px Consolas, monospace";
  ctx.fillStyle = isCalm ? "rgba(92, 234, 234, 0.55)" : "rgba(255, 118, 86, 0.58)";
  ctx.fillText("CORE HALL // KEF-934 THERMAL REGULATOR", coreOverload.overseerX, 152);

  // 3 тепловых клапана Ядра
  for (const v of coreOverload.valves) {
    const calmValve = v.purged || isCalm;
    const pulse = 0.65 + 0.35 * Math.sin(time * (calmValve ? 3 : 8) + v.x * 0.03);

    // Массивный корпус теплового клапана на полу
    ctx.fillStyle = "#1a2229";
    ctx.fillRect(v.x - 28, GROUND_Y - 104, 56, 104);
    ctx.strokeStyle = calmValve ? "#478b96" : "#b85c24";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(v.x - 28, GROUND_Y - 104, 56, 104);

    // Верхняя труба и вентиль сброса
    ctx.fillStyle = "#11161b";
    ctx.fillRect(v.x - 16, GROUND_Y - 118, 32, 16);
    ctx.fillStyle = calmValve ? "#5ceaea" : "#ff7b29";
    ctx.fillRect(v.x - 18, GROUND_Y - 86, 36, 12);

    // Тепловое / циановое свечение индикатора клапана
    const g = ctx.createRadialGradient(v.x, GROUND_Y - 78, 4, v.x, GROUND_Y - 78, 62);
    if (calmValve) {
      g.addColorStop(0, `rgba(92, 234, 234, ${0.42 * pulse})`);
      g.addColorStop(1, "rgba(92, 234, 234, 0)");
    } else {
      g.addColorStop(0, `rgba(255, 122, 42, ${0.58 * pulse})`);
      g.addColorStop(1, "rgba(255, 122, 42, 0)");
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(v.x, GROUND_Y - 78, 62, 0, Math.PI * 2);
    ctx.fill();

    // Подпись клапана
    ctx.fillStyle = calmValve ? "#7ef4f4" : "#ffd18a";
    ctx.font = "bold 10px Consolas, monospace";
    ctx.fillText(v.id, v.x, GROUND_Y - 56);

    // Прогресс-бар сброса давления (~1.2 сек)
    if (v.progress > 0 && !v.purged) {
      ctx.fillStyle = "#0e1318";
      ctx.fillRect(v.x - 38, GROUND_Y - 134, 76, 8);
      ctx.fillStyle = "#5ceaea";
      ctx.fillRect(v.x - 38, GROUND_Y - 134, 76 * v.progress, 8);
    }

    // Диегетическая подсказка на активных клапанах
    if (isActive && !v.purged && gameState === "playing" && Math.abs(player.x - v.x) < 135) {
      drawDiegeticHint(
        v.x,
        GROUND_Y - 146,
        isTouchDevice ? `[HACK] СБРОС ${v.id}` : `[E] СБРОС ${v.id}`,
        "#ff9b3d"
      );
    }
  }

  ctx.restore();
}

// Зал Ядра (SECTOR 11) — передний план арены: движущиеся экраны + узел и прожектор ИИ-надзирателя
function drawCoreArenaForeground() {
  if (!coreOverload) return;
  if (coreOverload.endX < cameraX - 240 || coreOverload.startX > cameraX + canvas.width + 240) return;

  const isActive = coreOverload.phase === "active";
  const isCalm = coreOverload.phase === "stabilized";
  const ox = coreOverload.overseerX;
  const oy = coreOverload.overseerY;

  ctx.save();

  // 1) Прожектор ИИ-надзирателя с 2D raycast-обрезкой по движущимся защитным экранам
  if (isActive) {
    const RAY_COUNT = 34;
    const hits = [];
    for (let i = 0; i <= RAY_COUNT; i++) {
      const f = i / RAY_COUNT;
      const tx = coreOverload.aimX - coreOverload.coneW * 0.5 + coreOverload.coneW * f;
      hits.push(castRayAgainstShields(ox, oy, tx, GROUND_Y));
    }

    const pulse = 0.86 + 0.14 * Math.sin(time * 20);
    const beamGrad = ctx.createLinearGradient(ox, oy, coreOverload.aimX, GROUND_Y);
    beamGrad.addColorStop(0, `rgba(255, 28, 78, ${(coreOverload.searchlightHit ? 0.68 : 0.54) * pulse})`);
    beamGrad.addColorStop(0.7, `rgba(235, 24, 68, ${0.26 * pulse})`);
    beamGrad.addColorStop(1, `rgba(235, 24, 68, ${0.08 * pulse})`);
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    for (const h of hits) ctx.lineTo(h.x, h.y);
    ctx.closePath();
    ctx.fill();

    // Подсветка пола и кромок щитов от прожектора
    ctx.lineCap = "round";
    for (let i = 0; i < hits.length - 1; i++) {
      const a = hits[i];
      const b = hits[i + 1];
      if (!a.hitShield && !b.hitShield) {
        ctx.strokeStyle = `rgba(255, 36, 86, ${0.55 * pulse})`;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(a.x, GROUND_Y);
        ctx.lineTo(b.x, GROUND_Y);
        ctx.stroke();
      } else if (a.hitShield && b.hitShield && Math.abs(a.y - b.y) < 12) {
        ctx.strokeStyle = "rgba(255, 120, 150, 0.85)";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  // 2) 2 тяжёлых бронированных защитных экрана на рельсах (перекрывают игрока при укрытии)
  for (const s of coreOverload.shields) {
    const r = getShieldRect(s);
    drawContactShadow(s.x, GROUND_Y + 3, s.w * 0.48, 8, 0.52);

    // Основная бронеплита со скосом
    const plateGrad = ctx.createLinearGradient(r.left, r.top, r.right, r.bottom);
    plateGrad.addColorStop(0, "#3b4c5a");
    plateGrad.addColorStop(0.5, "#24303a");
    plateGrad.addColorStop(1, "#141a20");
    ctx.fillStyle = plateGrad;
    ctx.fillRect(r.left, r.top, s.w, s.h - 10);

    // Тёмные рёбра жёсткости и каретка рельсы снизу
    ctx.strokeStyle = isCalm ? "#5ceaea" : "#6b8294";
    ctx.lineWidth = 2;
    ctx.strokeRect(r.left, r.top, s.w, s.h - 10);

    ctx.fillStyle = "#10151a";
    ctx.fillRect(r.left + 12, r.top + 18, s.w - 24, s.h - 56);
    ctx.fillStyle = "#d4a72c";
    ctx.fillRect(r.left + 10, GROUND_Y - 24, s.w - 20, 8);
    ctx.fillStyle = "#181f26";
    ctx.fillRect(r.left + 6, GROUND_Y - 12, s.w - 12, 12);

    // Индикатор укрытия наверху щита
    ctx.fillStyle = isCalm ? "#5ceaea" : "#4ade4a";
    ctx.fillRect(s.x - 18, r.top + 5, 36, 4);
  }

  // 3) Массивный потолочный узел ИИ-надзирателя
  ctx.fillStyle = "#131920";
  ctx.fillRect(ox - 68, 22, 136, 62);
  ctx.strokeStyle = isActive ? "#ff2e63" : (isCalm ? "#3d6b75" : "#445868");
  ctx.lineWidth = 2;
  ctx.strokeRect(ox - 68, 22, 136, 62);

  // Поворотный объектив прожектора ИИ
  const aimAng = isActive ? Math.atan2(GROUND_Y - oy, coreOverload.aimX - ox) : Math.PI * 0.5;
  ctx.save();
  ctx.translate(ox, oy - 6);
  ctx.rotate(aimAng - Math.PI * 0.5);
  ctx.fillStyle = "#1e2730";
  ctx.fillRect(-24, -10, 48, 28);
  ctx.strokeStyle = "#4d6170";
  ctx.strokeRect(-24, -10, 48, 28);
  ctx.fillStyle = isActive ? "#ff2656" : (isCalm ? "#1e2a30" : "#6f3b8f");
  ctx.beginPath();
  ctx.arc(0, 12, 11, 0, Math.PI * 2);
  ctx.fill();
  if (isActive) {
    ctx.fillStyle = "#ffd6e0";
    ctx.beginPath();
    ctx.arc(0, 12, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

function drawRadioWaves() {
  if (radioWaves.length === 0) return;
  ctx.save();
  for (const w of radioWaves) {
    const a = Math.max(0, w.life / w.maxLife);
    if (w.kind === "ping" || w.kind === "pingInner") {
      // Расширяющееся циановое кольцо радио-импульса [Q]
      ctx.strokeStyle = w.kind === "ping"
        ? `rgba(92, 234, 234, ${0.82 * a})`
        : `rgba(180, 250, 255, ${0.58 * a})`;
      ctx.lineWidth = w.kind === "ping" ? 2.6 : 1.6;
      ctx.setLineDash(w.kind === "ping" ? [14, 8] : []);
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx.stroke();

      // Лёгкий внутренний световой ореол волны
      if (w.kind === "ping") {
        ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(92, 234, 234, ${0.22 * a})`;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (w.kind === "noise") {
      // Тонкое оранжево-белое акустическое кольцо шума от ускорения [Shift]
      ctx.setLineDash([]);
      ctx.strokeStyle = `rgba(255, 198, 128, ${0.72 * a})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(w.x, GROUND_Y - 4, w.r, Math.min(48, w.r * 0.24), 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 245, 225, ${0.42 * a})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r * 0.72, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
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

  // Панель перегрузки Ядра (SECTOR 11 CORE_OVERLOAD)
  if (isCoreOverloadActive() && gameState === "playing") {
    const temp = coreOverload.temp;
    const isCrit = temp > 75;
    const ePulse = 0.5 + 0.5 * Math.sin(time * (isCrit ? 11 : 6.5));

    const heatVig = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 310, canvas.width / 2, canvas.height / 2, 760);
    heatVig.addColorStop(0, "rgba(255, 42, 62, 0)");
    heatVig.addColorStop(1, `rgba(220, 26, 48, ${(isCrit ? 0.24 : 0.11) + (isCrit ? 0.18 : 0.08) * ePulse})`);
    ctx.fillStyle = heatVig;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    const boxW = 390;
    const bx = canvas.width / 2 - boxW / 2;
    ctx.fillStyle = "rgba(18, 6, 12, 0.88)";
    ctx.fillRect(bx, 12, boxW, 56);
    ctx.strokeStyle = isCrit ? `rgba(255, 42, 62, ${0.6 + 0.4 * ePulse})` : "#ff7b29";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(bx, 12, boxW, 56);

    const purgedCount = coreOverload.valves.filter((v) => v.purged).length;
    ctx.textAlign = "center";
    ctx.fillStyle = isCrit ? "#ff3b52" : "#ff9b3d";
    ctx.font = "bold 14px Consolas, monospace";
    ctx.fillText(`ПЕРЕГРУЗКА ЯДРА: ${Math.round(temp)}%  //  КЛАПАНЫ [${purgedCount} / 3]`, canvas.width / 2, 31);

    // Полоса температуры Ядра (0% -> 100%)
    const barX = bx + 20;
    const barY = 40;
    const barW = boxW - 110;
    ctx.fillStyle = "#1e1218";
    ctx.fillRect(barX, barY, barW, 10);
    const tGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    tGrad.addColorStop(0, "#ff9b3d");
    tGrad.addColorStop(0.7, "#ff3b3b");
    tGrad.addColorStop(1, "#ff1e62");
    ctx.fillStyle = tGrad;
    ctx.fillRect(barX, barY, barW * (temp / 100), 10);

    // 3 индикатора тепловых клапанов справа от полосы
    for (let i = 0; i < coreOverload.valves.length; i++) {
      const vx = barX + barW + 14 + i * 22;
      ctx.fillStyle = coreOverload.valves[i].purged ? "#5ceaea" : "#ff6b2b";
      ctx.fillRect(vx, barY, 16, 10);
    }

    ctx.fillStyle = "#d4c2c8";
    ctx.font = "10px Consolas, monospace";
    ctx.fillText("УКРЫВАЙТЕСЬ ЗА ДВИЖУЩИМИСЯ ЭКРАНАМИ // [E] СБРОС КЛАПАНОВ", canvas.width / 2, 62);
    ctx.restore();
  }

  // Аварийная красная пульсация краёв при EMERGENCY ESCAPE
  if (escapeMode && gameState === "playing") {
    const ePulse = 0.5 + 0.5 * Math.sin(time * 6.5);
    const eVig = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 320, canvas.width / 2, canvas.height / 2, 760);
    eVig.addColorStop(0, "rgba(230, 24, 24, 0)");
    eVig.addColorStop(1, `rgba(210, 20, 20, ${0.14 + 0.16 * ePulse})`);
    ctx.fillStyle = eVig;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Дублирующий компактный таймер эвакуации + уведомление о термоскане и форсаже
    ctx.save();
    const boxW = 370;
    const bx = canvas.width / 2 - boxW / 2;
    ctx.fillStyle = "rgba(18, 6, 8, 0.86)";
    ctx.fillRect(bx, 12, boxW, 50);
    ctx.strokeStyle = `rgba(255, 42, 42, ${0.55 + 0.45 * ePulse})`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, 12, boxW, 50);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ff3b3b";
    ctx.font = "bold 16px Consolas, monospace";
    ctx.fillText(`ГЕРМЕТИЗАЦИЯ ШЛЮЗА: ${escapeTimer.toFixed(1)}s`, canvas.width / 2, 33);
    ctx.fillStyle = "#ffb347";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.fillText("ФОРСАЖ +35% // ТЕРМОСКАН (УКРЫТИЯ ОТКЛЮЧЕНЫ)", canvas.width / 2, 51);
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
    drawNoisyGrates();
    drawTunnels();
    drawDataCores();
    drawLamps(glActive);
    drawDoor(glActive);
    drawStations(glActive);
    drawCoreArena();
    drawSecurityCameras();
    drawLaserGates();
    drawPlayer(glActive);
    drawSteamValves();
    drawCrates(glActive);
    drawCoreArenaForeground();
    drawDrones(glActive);
    drawRadioWaves();
    drawParticles();
    drawFloatingPopups();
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

const glCanvas = document.getElementById("glCanvas");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status-text");
const hpHudEl = document.getElementById("hp-hud");
const hpTextEl = document.getElementById("hp-text");
const hpFillEl = document.getElementById("hp-fill");
const hpLagEl = document.getElementById("hp-lag");
const sectorEl = document.getElementById("sector-text");
const dataEl = document.getElementById("data-text");
const objectiveEl = document.getElementById("objective-text");
const muteBtn = document.getElementById("mute-btn");
const muteValEl = document.getElementById("mute-val");
const renderModeBtn = document.getElementById("render-mode-btn");
const renderModeValEl = document.getElementById("render-mode-val");
const restartBtn = document.getElementById("restart-btn");
const pauseBtn = document.getElementById("pause-btn");
const pingBtn = document.getElementById("ping-btn");
const pingRingFillEl = document.getElementById("ping-ring-fill");
const PING_RING_CIRCUMFERENCE = 2 * Math.PI * 14;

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
const touchPingBtn = document.getElementById("touch-ping");
const touchHideBtn = document.getElementById("touch-hide");
const touchHackBtn = document.getElementById("touch-hack");
const portraitHintEl = document.getElementById("portrait-hint");

const PPM = 128; // 128 pixels = 1 meter (единый масштаб с Blender SKILL.md)
let worldWidth = 2800;
const BASE_GROUND_Y = 540;
const CORRIDOR_HEIGHT = 480;

// --- Автоподгрузка спрайтов и карт нормалей (*_N.png) из game/assets/sprites/ ---
const ASSET_VERSION = '6';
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
  wallConduit: "assets/sprites/ENV_Wall_Conduit.png",
  wallOchrePipes: "assets/sprites/ENV_Wall_OchrePipes.png",
  doorClosed: "assets/sprites/ENV_BlastDoor_closed.png",
  doorOpen: "assets/sprites/ENV_BlastDoor_open.png",
  doorOpenSheet: "assets/sprites/ENV_BlastDoor_open_sheet.png",
  crate: "assets/sprites/PROP_CoverCrate.png",
  lamp: "assets/sprites/PROP_OverheadLamp.png",
  controlPanel: "assets/sprites/PROP_ControlPanel_sheet.png",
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
  wallConduit: "assets/sprites/ENV_Wall_Conduit_N.png",
  wallOchrePipes: "assets/sprites/ENV_Wall_OchrePipes_N.png",
  doorClosed: "assets/sprites/ENV_BlastDoor_closed_N.png",
  doorOpen: "assets/sprites/ENV_BlastDoor_open_N.png",
  doorOpenSheet: "assets/sprites/ENV_BlastDoor_open_sheet_N.png",
  crate: "assets/sprites/PROP_CoverCrate_N.png",
  lamp: "assets/sprites/PROP_OverheadLamp_N.png",
  controlPanel: "assets/sprites/PROP_ControlPanel_sheet_N.png",
};

// --- Конфигурация кампании из 3 секторов (v2.5: многоуровневый рельеф floorProfile) ---
const LEVELS = [
  {
    id: "SECTOR 09",
    title: "SECTOR 09 // ВХОДНОЙ ШЛЮЗ",
    briefing: "Перезапусти 4 станции KEF-934: 2 в стартовом коридоре, затем поднимись по рампе на обзорный пролёт и спустись в подземелье к шлюзу.",
    worldWidth: 4680,
    doorX: 4480,
    // Настенные 2.5D-панели PROP_ControlPanel_sheet (только на плоских сегментах, 1-я видна сразу на старте)
    wallPanels: [
      { x: 295, stateMode: "escape_off", label: "SEC-09 ENTRY" },
      { x: 1035, stateMode: "station", linkedIndex: 0, label: "PUMP A CTRL" },
      { x: 1335, stateMode: "faulty_lamp", linkedIndex: 2, label: "AUX RELAY" },
      { x: 2740, stateMode: "escape_off", label: "UPPER DECK" },
      { x: 4602, stateMode: "door", label: "GATE CTRL" },
    ],
    // Ровный старт (0) -> подъём (-130) на верхний пролёт -> длинный спуск в подземелье (+140)
    floorProfile: [
      { x: 0, y: 0 },
      { x: 2040, y: 0 },
      { x: 2360, y: -130 },
      { x: 2900, y: -130 },
      { x: 3440, y: 140 },
      { x: 4680, y: 140 },
    ],
    lightingTheme: "cold_workshop",
    lampColor: [0.64, 0.92, 0.99],
    lampConeRGB: "152, 228, 244",
    dustRGB: "198, 240, 248",
    lampTubeTint: "rgba(196, 244, 255, 0.72)",
    ambientTint: [0.76, 0.88, 1.14],
    clearRGB: [0.010, 0.015, 0.032],
    rimColor: [0.54, 0.88, 1.0],
    hazeColor: [0.018, 0.030, 0.058],
    ugHazeColor: [0.012, 0.022, 0.044],
    lampSpotInner: 0.36,
    lampSpotOuter: 0.96,
    microFlickerLamps: [1, 7],
    volumetricShafts: [
      { x: 340, width: 185, slant: 175, alpha: 0.175, rgb: "156, 228, 246" },
      { x: 890, width: 205, slant: 185, alpha: 0.165, rgb: "148, 224, 244" },
      { x: 1460, width: 190, slant: 180, alpha: 0.170, rgb: "154, 228, 246" },
      { x: 1960, width: 175, slant: 170, alpha: 0.155, rgb: "145, 220, 242" },
      { x: 2560, width: 200, slant: 180, alpha: 0.175, rgb: "162, 232, 248" },
      { x: 3740, width: 140, slant: 95, alpha: 0.115, rgb: "126, 206, 232", underground: true },
      { x: 4220, width: 145, slant: 95, alpha: 0.115, rgb: "126, 206, 232", underground: true },
    ],
    farSkyMid: "#060d18",
    farSkyLow: "#181312",
    farRimRGB: "112, 202, 226",
    farFogRGB: "10, 22, 36",
    badgeClass: "",
    stations: [
      { id: "PUMP A", x: 1180 },
      { id: "PUMP B", x: 1740 },
      { id: "PUMP C", x: 3760 },
      { id: "PUMP D", x: 4140 },
    ],
    crates: [460, 890, 1470, 1930, 2480, 3560, 3960, 4280],
    drones: [
      { x: 680, minX: 460, maxX: 1120, speed: 125, dir: 1, coneW: 210, scanSpeed: 4.4 },
      { x: 2680, minX: 2440, maxX: 2860, speed: 138, dir: -1, coneW: 215, scanSpeed: 4.6 },
      { x: 3920, minX: 3560, maxX: 4320, speed: 150, dir: 1, coneW: 225, scanSpeed: 4.8 },
    ],
    lamps: [240, 740, 1240, 1740, 2200, 2640, 3160, 3640, 4100, 4480],
    ambientSteamVents: [330, 870, 1600, 2580, 3650, 4340],
    steamVents: [],
    noisyGrates: [],
    laserGates: [],
    // Подпольный туннель строго на плоском сегменте (y = 0)
    tunnels: [
      { entryX: 1290, exitX: 1620 },
    ],
    dataCores: [
      { x: 820, inTunnel: false },
    ],
    securityCameras: [],
    faultyLampIdx: 2,
    escapeTime: 22.0,
    skillCheckWidth: 0.20,
    skillCheckSpeed: 1.32,
    sRankTime: 62,
    wallPattern: ["wall", "wallOchrePipes", "wallConduit", "wallVar1", "wallOchrePipes", "wallVar2", "wallConduit", "wall", "wallOchrePipes", "wallVar1"],
    floorPattern: ["floor", "floorVar1", "floor", "floor", "floorVar1", "floor", "floorVar1", "floor", "floor", "floorVar1", "floor", "floor"],
  },
  {
    id: "SECTOR 10",
    title: "SECTOR 10 // РЕАКТОРНЫЙ КОРИДОР",
    briefing: "Спуск в глубокую реакторную шахту с паром и камерами, затем затяжной подъём на верхнюю галерею к шлюзу.",
    worldWidth: 4240,
    doorX: 4040,
    // Настенные 2.5D-панели вдоль реакторного коридора и верхней галереи (плюс 2 щитка камер)
    wallPanels: [
      { x: 215, stateMode: "escape_off", label: "SHAFT ENTRY" },
      { x: 1120, stateMode: "station", linkedIndex: 0, label: "REACTOR A" },
      { x: 2045, stateMode: "faulty_lamp", linkedIndex: 4, label: "RELAY-04" },
      { x: 4165, stateMode: "door", label: "GATE CTRL" },
    ],
    // Старт (0) -> спуск в глубокую шахту (+160) -> затяжной подъём на верхнюю галерею (-110)
    floorProfile: [
      { x: 0, y: 0 },
      { x: 480, y: 0 },
      { x: 820, y: 160 },
      { x: 2740, y: 160 },
      { x: 3280, y: -110 },
      { x: 4240, y: -110 },
    ],
    lightingTheme: "amber_industrial",
    lampColor: [0.95, 0.64, 0.24],
    lampConeRGB: "217, 138, 54",
    dustRGB: "242, 188, 114",
    lampTubeTint: "rgba(232, 154, 64, 0.78)",
    ambientTint: [0.92, 0.80, 0.72],
    clearRGB: [0.016, 0.015, 0.022],
    rimColor: [0.92, 0.58, 0.22],
    hazeColor: [0.092, 0.056, 0.028],
    ugHazeColor: [0.016, 0.028, 0.052],
    lampSpotInner: 0.40,
    lampSpotOuter: 1.02,
    microFlickerLamps: [2, 6],
    volumetricShafts: [
      { x: 260, width: 220, slant: 135, alpha: 0.165, rgb: "217, 138, 54", mullionBars: true },
      { x: 1080, width: 210, slant: 120, alpha: 0.130, rgb: "217, 138, 54", mullionBars: true },
      { x: 1680, width: 220, slant: 125, alpha: 0.135, rgb: "217, 138, 54", mullionBars: true },
      { x: 2420, width: 215, slant: 120, alpha: 0.130, rgb: "217, 138, 54", mullionBars: true },
      { x: 3440, width: 235, slant: 145, alpha: 0.175, rgb: "228, 148, 60", mullionBars: true },
      { x: 3920, width: 220, slant: 140, alpha: 0.165, rgb: "224, 144, 58", mullionBars: true },
    ],
    farSkyMid: "#1e140a",
    farSkyLow: "#2e1c0c",
    farRimRGB: "217, 138, 54",
    farFogRGB: "68, 42, 16",
    badgeClass: "sector-amber",
    stations: [
      { id: "REACTOR A", x: 1460 },
      { id: "REACTOR B", x: 2480 },
      { id: "REACTOR C", x: 3740 },
    ],
    crates: [360, 920, 1740, 2650, 3330, 3860],
    drones: [
      { x: 1120, minX: 960, maxX: 1540, speed: 138, dir: 1, coneW: 215, scanSpeed: 4.8 },
      { x: 2200, minX: 1820, maxX: 2580, speed: 165, dir: -1, coneW: 228, scanSpeed: 5.2 },
      { x: 3600, minX: 3400, maxX: 3940, speed: 150, dir: 1, coneW: 220, scanSpeed: 5.0 },
    ],
    lamps: [
      240,
      650,
      1140,
      1600,
      { x: 2020, faulty: true, offset: 1.5 },
      2500,
      3010,
      { x: 3480, faulty: true, offset: 5.2 },
      3980,
    ],
    ambientSteamVents: [310, 1580, 2600, 3440],
    steamVents: [
      { x: 1120, width: 130, cycleTime: 7.4, activeDuration: 3.8, offset: 0.4 },
      { x: 2110, width: 130, cycleTime: 7.2, activeDuration: 3.7, offset: 2.8 },
      { x: 3542, width: 120, cycleTime: 7.6, activeDuration: 3.9, offset: 5.1 },
    ],
    // Гремящие решётки строго на плоских сегментах (+160 и -110)
    noisyGrates: [
      { x: 1310, width: 144 },
      { x: 2310, width: 148 },
      { x: 3630, width: 132 },
    ],
    laserGates: [],
    // Подпольные туннели строго на плоском сегменте шахты (+160)
    tunnels: [
      { entryX: 1000, exitX: 1385 },
      { entryX: 1965, exitX: 2385 },
    ],
    dataCores: [
      { x: 2145, inTunnel: true },
      { x: 3675, inTunnel: false },
    ],
    // Электрощитки камер (panelX) вынесены на открытые участки стены без перекрытия контейнерами
    securityCameras: [
      { x: 1620, minAngle: 1.06, maxAngle: 2.14, sweepSpeed: 0.50, pauseDuration: 0.8, range: 470, panelX: 1875 },
      { x: 3560, minAngle: 1.08, maxAngle: 2.08, sweepSpeed: 0.54, pauseDuration: 0.8, range: 475, panelX: 3458 },
    ],
    faultyLampIdx: 4,
    escapeTime: 22.0,
    skillCheckWidth: 0.18,
    skillCheckSpeed: 1.56,
    sRankTime: 68,
    wallPattern: ["wallConduit", "wall", "wallOchrePipes", "wallVar2", "wallOchrePipes", "wallConduit", "wallVar1", "wallOchrePipes", "wall"],
    floorPattern: ["floor", "floor", "floorVar1", "floor", "floorVar1", "floorVar1", "floor", "floor", "floorVar1", "floor"],
  },
  {
    id: "SECTOR 11",
    title: "SECTOR 11 // ЯДРО СИСТЕМЫ",
    briefing: "Старт на верхнем ярусе, ступенчатый спуск сквозь лазерные барьеры и камеры в глубокий подземный Зал Ядра KEF-934.",
    worldWidth: 5320,
    doorX: 5120,
    // Настенные 2.5D-панели по маршруту (плюс 3 щитка камер и 3 пульта клапанов Зала Ядра)
    wallPanels: [
      { x: 270, stateMode: "escape_off", label: "UPPER TIER" },
      { x: 750, stateMode: "faulty_lamp", linkedIndex: 1, label: "GRID-01" },
      { x: 2360, stateMode: "station", linkedIndex: 1, label: "CORE B AUX" },
      { x: 3560, stateMode: "faulty_lamp", linkedIndex: 7, label: "SUB-GRID" },
      { x: 5245, stateMode: "door", label: "EXIT LOCK" },
    ],
    // Верхний ярус (-100) -> спуск (+35) -> спуск в глубокий подземный Зал Ядра (+170, строго горизонтальный)
    floorProfile: [
      { x: 0, y: -100 },
      { x: 1460, y: -100 },
      { x: 1740, y: 35 },
      { x: 2940, y: 35 },
      { x: 3220, y: 170 },
      { x: 5320, y: 170 },
    ],
    lightingTheme: "emergency_corridor",
    lampColor: [0.74, 0.90, 1.0],
    lampConeRGB: "172, 218, 242",
    dustRGB: "208, 226, 240",
    lampTubeTint: "rgba(204, 236, 255, 0.76)",
    ambientTint: [0.76, 0.82, 1.02],
    clearRGB: [0.012, 0.015, 0.028],
    rimColor: [0.96, 0.24, 0.30],
    hazeColor: [0.026, 0.022, 0.042],
    ugHazeColor: [0.048, 0.015, 0.026],
    lampSpotInner: 0.20,
    lampSpotOuter: 0.56,
    microFlickerLamps: [2, 8],
    emergencyBeacons: [480, 1280, 2060, 2860, 3680, 4340, 4820],
    volumetricShafts: [
      { x: 520, width: 120, slant: 32, alpha: 0.115, rgb: "172, 218, 244", narrowFluoro: true },
      { x: 1880, width: 120, slant: 32, alpha: 0.115, rgb: "172, 218, 244", narrowFluoro: true },
      { x: 3340, width: 118, slant: 28, alpha: 0.110, rgb: "172, 218, 244", narrowFluoro: true },
      { x: 4580, width: 160, slant: 0, alpha: 0.125, rgb: "235, 42, 58", corePulse: true },
    ],
    farSkyMid: "#120d14",
    farSkyLow: "#1e0e14",
    farRimRGB: "226, 52, 58",
    farFogRGB: "54, 18, 24",
    badgeClass: "sector-violet",
    stations: [
      { id: "CORE A", x: 1140 },
      { id: "CORE B", x: 2620 },
      { id: "CORE C", x: 3940 },
    ],
    crates: [420, 1790, 3275],
    drones: [
      { x: 760, minX: 520, maxX: 1240, speed: 146, dir: 1, coneW: 215, scanSpeed: 5.0 },
      { x: 2380, minX: 1980, maxX: 2740, speed: 162, dir: -1, coneW: 225, scanSpeed: 5.4 },
      { x: 3680, minX: 3440, maxX: 4040, speed: 164, dir: 1, coneW: 225, scanSpeed: 5.6 },
    ],
    lamps: [
      240,
      { x: 690, faulty: true, offset: 2.2 },
      1140,
      1600,
      2080,
      2580,
      3080,
      { x: 3480, faulty: true, offset: 6.0 },
      3960,
      4580,
      5020,
    ],
    ambientSteamVents: [310, 1890, 3370, 4050],
    steamVents: [
      { x: 780, width: 132, cycleTime: 7.2, activeDuration: 3.7, offset: 0.8 },
      { x: 2385, width: 132, cycleTime: 7.4, activeDuration: 3.8, offset: 2.5 },
      { x: 3620, width: 132, cycleTime: 7.2, activeDuration: 3.7, offset: 4.3 },
    ],
    // Гремящие решётки строго на плоских ярусах (-100, +35, +170)
    noisyGrates: [
      { x: 965, width: 138 },
      { x: 2160, width: 142 },
      { x: 3780, width: 136 },
    ],
    laserGates: [
      { x: 1360, linkedStationIndex: 0, color: "#ff2e63" },
      { x: 2840, linkedStationIndex: 1, color: "#d946ef" },
      { x: 4120, linkedStationIndex: 2, color: "#ff2244" },
    ],
    // Туннели строго на плоских сегментах между барьерами (не обходят 1360, 2840 и 4120)
    tunnels: [
      { entryX: 1990, exitX: 2320 },
      { entryX: 3480, exitX: 3860 },
    ],
    dataCores: [
      { x: 1030, inTunnel: false },
      { x: 3650, inTunnel: true },
    ],
    // Электрощитки камер (panelX) вынесены на открытые участки стены без перекрытия контейнерами
    securityCameras: [
      { x: 1030, minAngle: 1.06, maxAngle: 2.12, sweepSpeed: 0.56, pauseDuration: 0.8, range: 480, panelX: 605 },
      { x: 2220, minAngle: 1.05, maxAngle: 2.14, sweepSpeed: 0.58, pauseDuration: 0.8, range: 485, panelX: 1916 },
      { x: 3720, minAngle: 1.08, maxAngle: 2.10, sweepSpeed: 0.60, pauseDuration: 0.8, range: 480, panelX: 3402 },
    ],
    // Строго ровный подземный Зал Ядра (y = +170, x = 4150..5010)
    coreArena: {
      startX: 4150,
      endX: 5010,
      overseerX: 4580,
      minAimX: 4185,
      maxAimX: 4975,
      baseSweepSpeed: 255,
      coneW: 235,
      tempDuration: 60.0,
      shields: [
        { x: 4320, minX: 4220, maxX: 4685, speed: 122, dir: 1, w: 124, h: 158 },
        { x: 4820, minX: 4485, maxX: 4940, speed: 138, dir: -1, w: 124, h: 158 },
      ],
      valves: [
        { id: "VALVE 01", x: 4280 },
        { id: "VALVE 02", x: 4580 },
        { id: "VALVE 03", x: 4880 },
      ],
    },
    faultyLampIdx: 4,
    escapeTime: 16.0,
    skillCheckWidth: 0.14,
    skillCheckSpeed: 1.72,
    sRankTime: 92,
    wallPattern: ["wallVar2", "wallOchrePipes", "wallConduit", "wall", "wallOchrePipes", "wallVar1", "wallConduit", "wall", "wallOchrePipes", "wallVar2"],
    floorPattern: ["floorVar1", "floor", "floor", "floorVar1", "floor", "floorVar1", "floor", "floorVar1", "floor"],
  },
];

// --- Быстрые функции многоуровневого рельефа (floorProfile) ---
function getFloorOffsetY(x) {
  const prof = currentLevel && currentLevel.floorProfile;
  if (!prof || prof.length === 0) return 0;
  if (x <= prof[0].x) return prof[0].y;
  const last = prof[prof.length - 1];
  if (x >= last.x) return last.y;
  for (let i = 0; i < prof.length - 1; i++) {
    const a = prof[i];
    const b = prof[i + 1];
    if (x >= a.x && x <= b.x) {
      const span = b.x - a.x;
      if (span <= 0.0001) return a.y;
      return a.y + (b.y - a.y) * ((x - a.x) / span);
    }
  }
  return last.y;
}

function getGroundY(x) {
  return BASE_GROUND_Y + getFloorOffsetY(x);
}

function getGroundAngle(x) {
  const prof = currentLevel && currentLevel.floorProfile;
  if (!prof || prof.length < 2) return 0;
  if (x <= prof[0].x || x >= prof[prof.length - 1].x) return 0;
  for (let i = 0; i < prof.length - 1; i++) {
    const a = prof[i];
    const b = prof[i + 1];
    if (x >= a.x && x <= b.x) {
      const dx = b.x - a.x;
      if (dx <= 0.0001) return 0;
      return Math.atan2(b.y - a.y, dx);
    }
  }
  return 0;
}

function getCeilingY(x) {
  return getGroundY(x) - CORRIDOR_HEIGHT;
}

function isUnderground(x) {
  return getFloorOffsetY(x) > 60;
}

// Атмосферные терминальные логи KEF-934 (привязаны к станциям и Data Cores по секторам)
const TERMINAL_LOGS = {
  0: {
    stations: [
      "СБОЙ ОХЛАЖДЕНИЯ KEF-934: Контур давления перегрет. Персонал сектора 09 переведён на экстренную эвакуацию.",
      "ВЕРХНИЙ ЯРУС: Магистраль А/В стабилизирована. Поднимитесь по рампе на обзорный пролёт и спуститесь в подземелье.",
      "ПОДЗЕМНЫЙ КОНТУР: Нижние насосы C–D перегружены. Фиксируется повышенная влажность и утечка конденсата.",
      "ПРОТОКОЛ ИЗОЛЯЦИИ: Все 4 станции сектора 09 перезапущены. Шлюз открыт — немедленно эвакуируйтесь!",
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
  const wallCount = Math.ceil((lvl.worldWidth + 1024) / 512) + 4;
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

// Офскрин-канвасы для дальнего параллакс-фона (0.3x):
// 1) farBgSoftCanvas (уменьшенный) убирает векторную резкость вентиляторов и ферм (мягкий depth-of-field)
// 2) farBgCanvas (640x320) принимает размытый задник + плотную индиго-дымку + мутное стекло и inset AO окон
const farBgCanvas = document.createElement("canvas");
farBgCanvas.width = 640;
farBgCanvas.height = 320;
const farBgCtx = farBgCanvas.getContext("2d");

const farBgSoftCanvas = document.createElement("canvas");
farBgSoftCanvas.width = 224;
farBgSoftCanvas.height = 112;
const farBgSoftCtx = farBgSoftCanvas.getContext("2d");

// --- Этап 2: процедурные офскрин-текстуры для объёмного дыма/пара и шума сканеров (0 внешних ассетов) ---
function createProceduralSteamPuffs(count = 3, size = 84) {
  const puffs = [];
  for (let pIdx = 0; pIdx < count; pIdx++) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const half = size * 0.5;
    let seed = (pIdx + 1) * 137.41;
    const rand = () => {
      seed = (seed * 16807.13 + 0.517) % 2147483647;
      return (seed % 1000) / 1000;
    };

    // Многослойные асимметричные мягкие доли облака вместо плоского круга
    const lobes = 11;
    for (let i = 0; i < lobes; i++) {
      const ang = (i / lobes) * Math.PI * 2 + rand() * 0.55;
      const dist = (i === 0 ? 0 : 0.10 + rand() * 0.24) * size;
      const lx = half + Math.cos(ang) * dist;
      const ly = half + Math.sin(ang) * dist;
      const lr = (0.18 + rand() * 0.16) * size;
      const grad = g.createRadialGradient(lx, ly, lr * 0.08, lx, ly, lr);
      const peak = i === 0 ? 0.34 : 0.20 + rand() * 0.14;
      grad.addColorStop(0, `rgba(255, 255, 255, ${peak.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(235, 242, 248, ${(peak * 0.48).toFixed(3)})`);
      grad.addColorStop(1, "rgba(220, 232, 240, 0)");
      g.fillStyle = grad;
      g.beginPath();
      g.arc(lx, ly, lr, 0, Math.PI * 2);
      g.fill();
    }

    // Модуляция мягким клеточным шумом для волокнистой фактуры пара
    const imgData = g.getImageData(0, 0, size, size);
    const d = imgData.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const a = d[idx + 3];
        if (a === 0) continue;
        const nx = (x / size) * 6.28318 + pIdx * 1.9;
        const ny = (y / size) * 6.28318 + pIdx * 2.7;
        const n1 = Math.sin(nx * 2.1 + Math.cos(ny * 1.7)) * 0.5 + 0.5;
        const n2 = Math.cos(ny * 3.4 - Math.sin(nx * 2.8)) * 0.5 + 0.5;
        const mod = 0.62 + 0.38 * (n1 * 0.6 + n2 * 0.4);
        const dx = (x - half) / half;
        const dy = (y - half) / half;
        const radialFade = Math.max(0, 1 - (dx * dx + dy * dy));
        d[idx + 3] = Math.min(255, Math.round(a * mod * Math.pow(radialFade, 0.45)));
      }
    }
    g.putImageData(imgData, 0, 0);
    puffs.push(c);
  }
  return puffs;
}

function createProceduralBeamNoise(size = 128) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  const imgData = g.createImageData(size, size);
  const d = imgData.data;
  for (let y = 0; y < size; y++) {
    const v = (y / size) * Math.PI * 2;
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      // Бесшовная (periodic) слоистая пыль и лёгкие вертикальные волокна луча
      const wisp =
        0.48 * (Math.sin(u * 3 + Math.sin(v * 2) * 1.4) * 0.5 + 0.5) +
        0.32 * (Math.cos(v * 4 + Math.sin(u * 2 + v)) * 0.5 + 0.5) +
        0.20 * (Math.sin((u - v) * 6) * 0.5 + 0.5);
      const speck = Math.pow(
        Math.max(0, Math.sin(u * 9 + 1.3) * Math.cos(v * 7 + 0.7) * Math.sin((u + v) * 5)),
        3.0
      );
      const alpha = Math.min(1, Math.max(0, (wisp - 0.36) * 0.58 + speck * 0.85));
      const idx = (y * size + x) * 4;
      d[idx] = 255;
      d[idx + 1] = 255;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(alpha * 255);
    }
  }
  g.putImageData(imgData, 0, 0);
  return c;
}

const steamPuffSprites = createProceduralSteamPuffs(3, 84);
const steamTintCanvas = document.createElement("canvas");
steamTintCanvas.width = 84;
steamTintCanvas.height = 84;
const steamTintCtx = steamTintCanvas.getContext("2d");
const beamNoiseCanvas = createProceduralBeamNoise(128);
let beamNoisePattern = null;

function drawTintedSteamPuff(targetCtx, spriteIdx, x, y, radius, rotation, r, g, b, alpha) {
  if (alpha <= 0.006 || radius <= 1) return;
  const sprite = steamPuffSprites[spriteIdx % steamPuffSprites.length];
  const sz = steamTintCanvas.width;

  steamTintCtx.globalCompositeOperation = "source-over";
  steamTintCtx.clearRect(0, 0, sz, sz);
  steamTintCtx.drawImage(sprite, 0, 0);
  steamTintCtx.globalCompositeOperation = "source-in";
  steamTintCtx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  steamTintCtx.fillRect(0, 0, sz, sz);
  steamTintCtx.globalCompositeOperation = "source-over";

  targetCtx.save();
  targetCtx.globalAlpha = Math.max(0, Math.min(1, alpha));
  targetCtx.translate(x, y);
  targetCtx.rotate(rotation);
  targetCtx.drawImage(steamTintCanvas, -radius, -radius, radius * 2, radius * 2);
  targetCtx.restore();
}

const sprites = {};
for (const [key, src] of Object.entries(spriteFiles)) {
  const img = new Image();
  img.src = `${src}?v=${ASSET_VERSION}`;
  sprites[key] = img;
}

const normalSprites = {};
for (const [key, src] of Object.entries(normalFiles)) {
  const img = new Image();
  img.src = `${src}?v=${ASSET_VERSION}`;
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

function isCompactMobileHUD() {
  return window.innerWidth <= 768 || window.innerHeight <= 520;
}

function updateRenderModeUI() {
  if (!renderModeBtn) return;
  if (!glRenderer.available) {
    if (renderModeValEl) {
      renderModeValEl.textContent = "2D FALLBACK";
    } else {
      renderModeBtn.textContent = "[N] 2D FALLBACK";
    }
    renderModeBtn.classList.remove("debug-normal", "debug-unlit");
    renderModeBtn.classList.add("muted");
    return;
  }
  renderModeBtn.classList.remove("muted", "debug-normal", "debug-unlit");
  if (renderModeValEl) {
    renderModeValEl.textContent = RENDER_MODE_LABELS[renderMode];
  } else {
    renderModeBtn.textContent = `[N] РЕЖИМ: ${RENDER_MODE_LABELS[renderMode]}`;
  }
  if (renderMode === 1) renderModeBtn.classList.add("debug-normal");
  if (renderMode === 2) renderModeBtn.classList.add("debug-unlit");
}

function cycleRenderMode() {
  if (!glRenderer.available) return;
  renderMode = (renderMode + 1) % 3;
  glRenderer.setDebugMode(renderMode);
  updateRenderModeUI();
  if (typeof isPaused !== "undefined" && isPaused) {
    resizeForceDraw = true;
  }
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
    if (muteValEl) {
      muteValEl.textContent = muted ? "ВЫКЛ" : "ВКЛ";
    } else {
      muteBtn.textContent = muted ? "[M] ЗВУК: ВЫКЛ" : "[M] ЗВУК: ВКЛ";
    }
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

  function playDamageImpact(heavy = true) {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;

    // Металлический удар + короткий ЭМИ-спад
    const burst = actx.createBufferSource();
    burst.buffer = noiseBuffer;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(heavy ? 1150 : 1650, now);
    bp.frequency.exponentialRampToValueAtTime(240, now + 0.24);
    bp.Q.value = 1.6;
    const bg = actx.createGain();
    bg.gain.setValueAtTime(0.001, now);
    bg.gain.linearRampToValueAtTime(heavy ? 0.30 : 0.20, now + 0.008);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    burst.connect(bp);
    bp.connect(bg);
    bg.connect(masterGain);
    burst.start(now, Math.random() * 0.8, 0.28);

    const emp = actx.createOscillator();
    const eg = actx.createGain();
    emp.type = "sawtooth";
    emp.frequency.setValueAtTime(heavy ? 240 : 320, now);
    emp.frequency.exponentialRampToValueAtTime(48, now + 0.28);
    eg.gain.setValueAtTime(0.001, now);
    eg.gain.linearRampToValueAtTime(heavy ? 0.20 : 0.14, now + 0.01);
    eg.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
    emp.connect(eg);
    eg.connect(masterGain);
    emp.start(now);
    emp.stop(now + 0.32);
  }

  function playHealPulse() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    [440, 659.25, 880].forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = actx.createOscillator();
      const g = actx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.095, t + 0.014);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  function playLowHpBeep() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const g = actx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(510, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.08);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.036, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.105);
  }

  function playBrakeClick() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const g = actx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.065);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.065, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.08);

    if (noiseBuffer) {
      const grit = actx.createBufferSource();
      grit.buffer = noiseBuffer;
      const bp = actx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(980, now);
      bp.Q.value = 2.0;
      const ng = actx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.032, now + 0.005);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      grit.connect(bp);
      bp.connect(ng);
      ng.connect(masterGain);
      grit.start(now, Math.random() * 1.2, 0.06);
    }
  }

  function playTunnelBump() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const g = actx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(112, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.08);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.007);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  function playSkillCue() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    [920, 1280].forEach((freq, idx) => {
      const t = now + idx * 0.042;
      const osc = actx.createOscillator();
      const g = actx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.095, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  function playPingDeny() {
    if (!unlocked || muted || !actx) return;
    const now = actx.currentTime;
    [270, 210].forEach((freq, idx) => {
      const t = now + idx * 0.048;
      const osc = actx.createOscillator();
      const g = actx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.055);
    });
  }

  updateMuteUI();
  return {
    unlock,
    toggleMute,
    updateMuteUI,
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
    playDamageImpact,
    playHealPulse,
    playLowHpBeep,
    playBrakeClick,
    playTunnelBump,
    playSkillCue,
    playPingDeny,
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

// --- Сенсорное управление (Pointer Events + мультитач) и клавиатура ---
const keys = {};
const touchInput = { left: false, right: false, hide: false, hack: false, boost: false };
const touchPointerSets = { left: new Set(), right: new Set(), hide: new Set(), hack: new Set(), boost: new Set() };
let isTouchDevice = false;

window.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "touch" && !isTouchDevice) {
    isTouchDevice = true;
    document.body.classList.add("touch-active");
  }
}, { passive: true });

window.addEventListener("touchstart", () => {
  if (!isTouchDevice) {
    isTouchDevice = true;
    document.body.classList.add("touch-active");
  }
}, { passive: true, once: true });

if (portraitHintEl) {
  const dismissHint = (e) => {
    e.preventDefault();
    portraitHintEl.classList.add("dismissed");
  };
  portraitHintEl.addEventListener("click", dismissHint);
  portraitHintEl.addEventListener("pointerdown", dismissHint);
}

// Предотвращаем случайный зум по двойному тапу и контекстное меню на игровой области
const frameEl = document.querySelector(".frame");
if (frameEl) {
  frameEl.addEventListener("contextmenu", (e) => e.preventDefault());
  frameEl.addEventListener("dblclick", (e) => e.preventDefault());
}

function bindTouchHold(btn, prop, onDownExtra) {
  if (!btn) return;
  const activeIds = touchPointerSets[prop];
  const syncState = () => {
    const pressed = activeIds.size > 0;
    touchInput[prop] = pressed;
    btn.classList.toggle("active", pressed);
  };
  const onDown = (e) => {
    e.preventDefault();
    if (e.pointerType === "touch" && !isTouchDevice) {
      isTouchDevice = true;
      document.body.classList.add("touch-active");
    }
    AudioEngine.unlock();
    activeIds.add(e.pointerId);
    try { btn.setPointerCapture(e.pointerId); } catch (_) {}
    syncState();
    if (onDownExtra) onDownExtra(e);
  };
  const onRelease = (e) => {
    if (e) {
      e.preventDefault();
      activeIds.delete(e.pointerId);
    } else {
      activeIds.clear();
    }
    syncState();
  };
  const onLeave = (e) => {
    // При активном setPointerCapture уход пальца не срывает удержание; без capture — корректно отпускаем
    try {
      if (btn.hasPointerCapture && btn.hasPointerCapture(e.pointerId)) return;
    } catch (_) {}
    activeIds.delete(e.pointerId);
    syncState();
  };
  btn.addEventListener("pointerdown", onDown);
  btn.addEventListener("pointerup", onRelease);
  btn.addEventListener("pointercancel", onRelease);
  btn.addEventListener("pointerleave", onLeave);
  btn.addEventListener("lostpointercapture", onRelease);
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
}

// Левая зона (движение + ускорение Shift)
bindTouchHold(touchLeftBtn, "left");
bindTouchHold(touchRightBtn, "right");
bindTouchHold(touchBoostBtn, "boost");

// Правая зона (действия: PING, HIDE/EXIT, HACK + Skill-Check)
bindTouchHold(touchHideBtn, "hide", () => {
  if (gameState !== "playing" || isPaused) return;
  if (player && player.inTunnel) {
    tryExitTunnelHatch();
  } else if (!escapeMode) {
    tryEnterTunnelHatch();
  }
});

bindTouchHold(touchHackBtn, "hack", () => {
  if (gameState !== "playing" || isPaused) return;
  const activeSc = stations && stations.some((st) => !st.done && st.skillCheck && st.skillCheck.active);
  if (activeSc) {
    triggerSkillCheckImpulse();
  } else if (player && player.inTunnel) {
    tryExitTunnelHatch();
  }
});

if (touchPingBtn) {
  const onPingDown = (e) => {
    e.preventDefault();
    if (e.pointerType === "touch" && !isTouchDevice) {
      isTouchDevice = true;
      document.body.classList.add("touch-active");
    }
    AudioEngine.unlock();
    touchPingBtn.classList.add("active");
    triggerRadioPing();
  };
  const onPingUp = (e) => {
    if (e) e.preventDefault();
    touchPingBtn.classList.remove("active");
  };
  touchPingBtn.addEventListener("pointerdown", onPingDown);
  touchPingBtn.addEventListener("pointerup", onPingUp);
  touchPingBtn.addEventListener("pointercancel", onPingUp);
  touchPingBtn.addEventListener("pointerleave", onPingUp);
  touchPingBtn.addEventListener("contextmenu", (e) => e.preventDefault());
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
    if (e.code === "KeyN" && !e.repeat) cycleRenderMode();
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
      if (player && player.inTunnel) {
        tryExitTunnelHatch();
      } else {
        triggerSkillCheckImpulse();
      }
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
      campaignDamageTaken = 0;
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
let campaignDamageTaken = 0;
let campaignCoresCollected = 0;
let campaignCoresTotal = 5;
let sectorCoresCollected = 0;
let sectorCoresTotal = 1;

const PING_COOLDOWN = 7.0;
const PING_MISS_COOLDOWN = 3.0;
const PING_RADIUS = 520;
const ALERT_THRESHOLD = 0.38;
const HATCH_INTERACT_RADIUS = 48;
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
let cameraX, cameraY, camLookAhead, time, runTime, alertCount, gameState, shake;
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
let dataFlashTimer = 0;
let dataFlashX = 0;
let dataFlashY = 0;
let boostNoiseTimer = 0;
let grateNoiseTimer = 0.08;
let brakeDustCooldown = 0;
let tunnelWallBumpCooldown = 0;
let radioWaves = [];
let pingDecoys = [];
let empArcs = [];
let thermalWarnTimer = 0;
let lastPingHudText = "";
let lastFrameLights = [];

function triggerHudClassPulse(el, cls, durationMs = 450) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  if (el._pulseTimer) clearTimeout(el._pulseTimer);
  el._pulseTimer = setTimeout(() => {
    el.classList.remove(cls);
    el._pulseTimer = null;
  }, durationMs);
}

function clearHeldInputs() {
  for (const k of Object.keys(keys)) keys[k] = false;
  touchInput.left = false;
  touchInput.right = false;
  touchInput.hide = false;
  touchInput.hack = false;
  touchInput.boost = false;
  for (const s of Object.values(touchPointerSets)) s.clear();
  [touchLeftBtn, touchRightBtn, touchHideBtn, touchHackBtn, touchBoostBtn, touchPingBtn].forEach((b) => {
    if (b) b.classList.remove("active");
  });
}

function updateCompactHUDButtons() {
  updateRenderModeUI();
  AudioEngine.updateMuteUI();
}

function updatePingUI(force = false) {
  const ready = pingCooldown <= 0.01;
  const secs = Math.ceil(pingCooldown);
  const ratio = ready ? 1 : Math.max(0, Math.min(1, 1 - pingCooldown / PING_COOLDOWN));

  if (pingRingFillEl) {
    const dashOffset = PING_RING_CIRCUMFERENCE * (1 - ratio);
    pingRingFillEl.style.strokeDashoffset = dashOffset.toFixed(2);
  }

  const stateKey = ready ? "ready" : `cd_${secs}`;
  if (!force && stateKey === lastPingHudText) return;
  lastPingHudText = stateKey;

  if (pingBtn) {
    pingBtn.classList.toggle("ping-ready", ready);
    pingBtn.classList.toggle("ping-cd", !ready);
    pingBtn.setAttribute("aria-label", ready ? "Радио-импульс [Q]: готов" : `Радио-импульс [Q]: ${secs}s`);
  }
  if (touchPingBtn) {
    touchPingBtn.textContent = ready ? "PING" : `${secs}s`;
    touchPingBtn.classList.toggle("cooldown", !ready);
  }
}

function updateDataHUD() {
  if (!dataEl) return;
  dataEl.textContent = `DATA ${sectorCoresCollected}/${sectorCoresTotal}`;
  dataEl.classList.toggle("all-collected", sectorCoresTotal > 0 && sectorCoresCollected >= sectorCoresTotal);
}

let lastStatusKey = "";
function setStatusBadge(text, variant = "") {
  if (!statusEl) return;
  const key = `${text}|${variant}`;
  if (key === lastStatusKey) return;
  lastStatusKey = key;

  if (!text) {
    statusEl.textContent = "";
    statusEl.className = "hud-status-badge hidden";
    return;
  }
  statusEl.textContent = text;
  statusEl.className = variant ? `hud-status-badge status-${variant}` : "hud-status-badge";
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
    if (Math.abs(x - t.entryX) <= HATCH_INTERACT_RADIUS) {
      return { tunnel: t, hatchX: t.entryX, isEntry: true };
    }
    if (Math.abs(x - t.exitX) <= HATCH_INTERACT_RADIUS) {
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
  const gy = getGroundY(s.x);
  return {
    left: s.x - s.w * 0.5,
    right: s.x + s.w * 0.5,
    top: gy - s.h,
    bottom: gy,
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
  const pgy = getGroundY(player.x);
  const agy = getGroundY(coreOverload.aimX);
  const sampleYs = player.hiding
    ? [pgy - 34, pgy - 58]
    : [pgy - 56, pgy - 104];

  for (const sy of sampleYs) {
    const frac = (sy - oy) / Math.max(10, agy - oy);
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

  const hatchGy = getGroundY(near.hatchX);
  for (let i = 0; i < 10; i++) {
    spawnParticle(
      near.hatchX + (Math.random() - 0.5) * 32,
      hatchGy - 2,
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
  if (Math.abs(player.x - t.entryX) <= HATCH_INTERACT_RADIUS) exitX = t.entryX;
  else if (Math.abs(player.x - t.exitX) <= HATCH_INTERACT_RADIUS) exitX = t.exitX;
  if (exitX === null) return false;

  player.inTunnel = false;
  player.activeTunnel = null;
  player.x = exitX;
  player.vx = 0;
  player.hiding = false;
  player.tunnelActionLock = 0.28;
  AudioEngine.playHatchToggle(false);

  const exitGy = getGroundY(exitX);
  for (let i = 0; i < 10; i++) {
    spawnParticle(
      exitX + (Math.random() - 0.5) * 32,
      exitGy - 4,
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
  if (gameState !== "playing" || isPaused) return;
  if (pingCooldown > 0) {
    AudioEngine.playPingDeny();
    triggerHudClassPulse(pingBtn, "ping-shake", 260);
    triggerHudClassPulse(touchPingBtn, "ping-shake", 260);
    return;
  }

  pingUsedInSector = true;
  const originX = player.x;
  const originGy = getGroundY(originX);
  const originY = player.inTunnel ? originGy - 10 : originGy - (player.hiding ? 46 : 84);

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
    pingCooldown = PING_COOLDOWN;
    nearest.state = "SUSPICIOUS";
    nearest.suspiciousTimer = 2.6;
    nearest.lastSeenX = originX;
    nearest.investigateX = originX;
    nearest.alertMarkerTimer = 1.25;
    nearest.alertMarkerText = "СИГНАЛ?";
    nearest.alertMarkerColor = "#5ceaea";

    pingDecoys.push({
      x: originX,
      y: originGy,
      life: 2.6,
      maxLife: 2.6,
      echoLife: 0.58,
      echoMaxLife: 0.58,
      targetDrone: nearest,
    });
  } else {
    pingCooldown = PING_MISS_COOLDOWN;
    floatingPopups.push({
      x: originX,
      y: originGy - (player.hiding ? 92 : 132),
      text: "НЕТ ЦЕЛЕЙ В РАДИУСЕ",
      color: "#8fa4b0",
      life: 1.05,
      maxLife: 1.05,
    });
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
  }
  updateCompactHUDButtons();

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
    const shortId = lvl.id.replace("SECTOR", "SEC");
    sectorEl.textContent = `${shortId} [${currentLevelIndex + 1}/${LEVELS.length}]`;
    sectorEl.classList.remove("sector-amber", "sector-violet");
    if (lvl.badgeClass) sectorEl.classList.add(lvl.badgeClass);
  }
  document.title = `KEF-934 // ${lvl.id}`;
  if (pauseMetaEl) {
    pauseMetaEl.textContent = `DIAGNOSTICS // ${lvl.id} // SV-09`;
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
  campaignDamageTaken = 0;
  campaignCoresCollected = 0;
  campaignCoresTotal = recalcCampaignCoreTotal(campaignStartLevel);
  campaignHadNewRecord = false;
  lastOutcomeNewRecord = false;
  gameState = "playing";
  runTime = 0;
  alertCount = 0;
  setStatusBadge("");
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

function computeSectorRank(lvl, timeSec, alerts, coresFound, coresTotal, hpPct = 100, dmgTaken = 0) {
  const noDamage = dmgTaken <= 0 && hpPct >= 100;
  if (coresTotal > 0 && coresFound >= coresTotal && alerts === 0 && noDamage) return "S+";
  if (alerts === 0 && noDamage && timeSec <= lvl.sRankTime) return "S";
  if (alerts <= 1 && (noDamage || hpPct >= 50)) return "A";
  return "B";
}

function rankToClass(rank) {
  return rank === "S+" ? "rank-Splus" : `rank-${rank}`;
}

function showResultCard(outcome, reasonDetail = "") {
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
    const hpPct = player ? Math.round((player.hp / player.maxHp) * 100) : 100;
    const dmgTaken = player ? player.damageTaken : 0;
    const rank = computeSectorRank(lvl, runTime, alertCount, sectorCoresCollected, sectorCoresTotal, hpPct, dmgTaken);
    const rankClass = rankToClass(rank);
    if (newRecordBadgeEl && lastOutcomeNewRecord) {
      newRecordBadgeEl.classList.remove("hidden");
    }

    if (resultMeta) resultMeta.textContent = `SECTOR CLEAR // ${lvl.id} ONLINE [${currentLevelIndex + 1}/${LEVELS.length}] // HP ${hpPct}%`;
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
    if (allCoresFound && campaignTotalAlerts === 0 && campaignDamageTaken <= 0) {
      rank = "S+";
    } else if (campaignTotalAlerts === 0 && campaignDamageTaken <= 0 && campaignTotalTime <= 185) {
      rank = "S";
    } else if (campaignTotalAlerts <= 2 && campaignDamageTaken <= 60) {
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
        ? "Элитный протокол! Все Data Cores извлечены без единого повреждения корпуса."
        : rank === "S"
          ? "Безупречное скрытное прохождение без урона. Реакторы и ядро KEF-934 в норме."
          : rank === "A"
            ? "Отличная операция. Станции перезапущены, эвакуация выполнена успешно."
            : "Комплекс пройден. Станции KEF-934 выведены в штатный режим.";
    }
    if (statRankEl) {
      statRankEl.textContent = rank;
      statRankEl.classList.add(rankClass);
    }
    if (retryBtn) retryBtn.textContent = "[ НАЧАТЬ СНАЧАЛА ]";
  } else if (outcome === "hull_destroyed") {
    if (resultMeta) resultMeta.textContent = `HULL FAILURE // ${lvl.id} // INTEGRITY 0%`;
    if (resultTitle) {
      resultTitle.textContent = "КОРПУС РАЗРУШЕН // ЦЕЛОСТНОСТЬ 0%";
      resultTitle.classList.add("fail");
    }
    if (resultSubtitle) {
      resultSubtitle.textContent = reasonDetail
        ? `Критическое повреждение корпуса (${reasonDetail}). Нажмите [R] для быстрого рестарта.`
        : "Целостность корпуса SV-09 упала до 0%. Нажмите [R] для быстрого рестарта.";
    }
    if (statRankEl) {
      statRankEl.textContent = "—";
      statRankEl.classList.add("rank-F");
    }
    if (retryBtn) retryBtn.textContent = "[ ПОВТОРИТЬ ]";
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
    const ceilY = getCeilingY(lx);
    for (let i = 0; i < 14; i++) {
      dustMotes.push({
        lampRef: lamp,
        lampX: lx,
        x: lx + (Math.random() - 0.5) * 340,
        y: ceilY + 12 + Math.random() * (CORRIDOR_HEIGHT - 24),
        vx: (Math.random() - 0.5) * 11,
        vy: 5 + Math.random() * 11,
        size: 1.0 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  // Медленно дрейфующие пылинки в объёмных лучах (Sector 09 диагональные god-rays / Sector 10 янтарная пыль)
  const shafts = lvl && Array.isArray(lvl.volumetricShafts) ? lvl.volumetricShafts : [];
  for (let sIdx = 0; sIdx < shafts.length; sIdx++) {
    const sh = shafts[sIdx];
    const moteCount = lvl.lightingTheme === "amber_industrial" ? 18 : 16;
    for (let i = 0; i < moteCount; i++) {
      const fracY = Math.random();
      const ceilY = getCeilingY(sh.x);
      const gy = getGroundY(sh.x);
      const span = Math.max(120, gy - ceilY);
      const cx = sh.x + sh.slant * fracY;
      dustMotes.push({
        shaftRef: sh,
        shaftIdx: sIdx,
        lampX: sh.x,
        x: cx + (Math.random() - 0.5) * sh.width * 0.9,
        y: ceilY + fracY * span,
        vx: (sh.slant > 40 ? 6 : 2) + (Math.random() - 0.5) * 9,
        vy: 4 + Math.random() * 8,
        size: 1.1 + Math.random() * 2.1,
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
    y: getGroundY(cc.x) - 412,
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
      overseerY: getGroundY(arenaCfg.overseerX) - 444,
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
    glRenderer.setSectorPalette(lvl.ambientTint, lvl.clearRGB, lvl.rimColor, lvl.hazeColor);
  }

  isPaused = false;
  if (pauseOverlay) pauseOverlay.classList.add("hidden");
  if (pauseBtn) {
    pauseBtn.classList.remove("paused-active");
  }
  updateCompactHUDButtons();
  lastTs = performance.now();

  time = 0;
  runTime = 0;
  alertCount = 0;
  shake = 0;
  cameraX = 0;
  cameraY = getGroundY(150) - 518;
  camLookAhead = 26;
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
  dataFlashTimer = 0;
  boostNoiseTimer = 0.12;
  grateNoiseTimer = 0.08;
  brakeDustCooldown = 0;
  tunnelWallBumpCooldown = 0;
  radioWaves = [];
  pingDecoys = [];
  empArcs = [];
  thermalWarnTimer = 0;
  gameState = showTitle ? "title" : "playing"; // title | playing | sector_clear | caught | won | sealed
  particles = [];

  clearHeldInputs();
  updatePingUI(true);
  if (!showTitle) {
    AudioEngine.resumeAudio();
  }
  if (touchHackBtn) touchHackBtn.classList.remove("skill-ready");
  if (touchHideBtn) {
    touchHideBtn.textContent = "HIDE";
    touchHideBtn.classList.remove("tunnel-exit");
  }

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
    angle: getGroundAngle(150),
    prevVx: 0,
    tiltAngle: 0,
    animTime: 0,
    alert: 0,
    hp: 100,
    maxHp: 100,
    hpLag: 100,
    invulnTimer: 0,
    lastDamageFlash: 0,
    damageTaken: 0,
    overseerBurnAccum: 0,
    lowHpSparkTimer: 0.4,
    lowHpBeepTimer: 0.6,
  };
  updateHpHUD();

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
    y: getGroundY(dCfg.x) - 372,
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
    const microList = Array.isArray(lvl.microFlickerLamps) ? lvl.microFlickerLamps : [];
    const hasMicroFlicker = !isFaulty && microList.includes(idx);
    return {
      x: isObj ? entry.x : entry,
      faulty: isFaulty,
      microFlicker: hasMicroFlicker,
      flickerSeed: idx * 3.71 + safeIdx * 1.93,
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
    objectiveEl.textContent = `KEF-934 0/${stations.length}`;
  }
  setStatusBadge("");

  initAmbientWorld(lvl);
}

function resetLevel(showTitle = false) {
  loadLevel(currentLevelIndex, showTitle);
}

function updateHpHUD() {
  if (!player) return;
  const pct = Math.max(0, Math.min(100, (player.hp / Math.max(1, player.maxHp)) * 100));
  const lagPct = Math.max(pct, Math.min(100, (player.hpLag / Math.max(1, player.maxHp)) * 100));
  if (hpTextEl) hpTextEl.textContent = `${Math.ceil(pct)}`;
  if (hpFillEl) hpFillEl.style.width = `${pct.toFixed(1)}%`;
  if (hpLagEl) hpLagEl.style.width = `${lagPct.toFixed(1)}%`;
  if (hpHudEl) {
    hpHudEl.classList.toggle("hp-warn", pct < 40 && pct >= 20);
    hpHudEl.classList.toggle("hp-crit", pct < 20);
  }
}

function damagePlayer(amount, sourceLabel = "", knockbackDir = 0, ignoreInvuln = false) {
  if (gameState !== "playing" || !player || player.hp <= 0 || amount <= 0) return false;
  if (!ignoreInvuln && player.invulnTimer > 0) return false;

  player.hp = Math.max(0, player.hp - amount);
  player.damageTaken += amount;
  player.lastDamageFlash = Math.min(1.0, Math.max(player.lastDamageFlash, ignoreInvuln ? 0.58 : 0.96));

  if (!ignoreInvuln) {
    player.invulnTimer = 1.4;
    hitstopTimer = Math.max(hitstopTimer, 0.045);
    AudioEngine.playDamageImpact(amount >= 25);
    triggerHudClassPulse(hpHudEl, "hp-hit-shake", 300);
  }

  if (knockbackDir !== 0 && !player.inTunnel) {
    player.vx = knockbackDir * 320;
  }

  shake = Math.max(shake, ignoreInvuln ? 6.5 : 11);

  const pGy = getGroundY(player.x);
  const sparkCount = ignoreInvuln ? 3 : 16;
  for (let i = 0; i < sparkCount; i++) {
    spawnParticle(
      player.x + (Math.random() - 0.5) * 34,
      pGy - (player.hiding ? 44 : 74) + (Math.random() - 0.5) * 30,
      (knockbackDir !== 0 ? knockbackDir * 95 : 0) + (Math.random() - 0.5) * 190,
      -50 - Math.random() * 140,
      i % 3 === 0 ? "#ff3848" : (i % 2 === 0 ? "#ffd166" : "#ffffff"),
      0.34 + Math.random() * 0.24,
      2.7,
      230
    );
  }

  if (!ignoreInvuln) {
    floatingPopups.push({
      x: player.x,
      y: pGy - (player.hiding ? 96 : 138),
      text: `-${Math.round(amount)} HP`,
      color: "#ff3b4b",
      life: 1.05,
      maxLife: 1.05,
    });
  } else {
    player.overseerBurnAccum += amount;
    if (player.overseerBurnAccum >= 10) {
      const shown = Math.round(player.overseerBurnAccum);
      player.overseerBurnAccum -= shown;
      floatingPopups.push({
        x: player.x + (Math.random() - 0.5) * 24,
        y: pGy - (player.hiding ? 96 : 138),
        text: `-${shown} HP`,
        color: "#ff2e63",
        life: 0.78,
        maxLife: 0.78,
      });
    }
  }

  updateHpHUD();

  if (player.hp <= 0) {
    player.hp = 0;
    updateHpHUD();
    gameState = "caught";
    shake = 14;
    AudioEngine.playCaught();
    showResultCard("hull_destroyed", sourceLabel);
    return true;
  }
  return false;
}

function healPlayer(amount) {
  if (!player || player.hp <= 0 || amount <= 0) return;
  const actual = Math.min(player.maxHp - player.hp, amount);
  player.hp = Math.min(player.maxHp, player.hp + amount);
  player.hpLag = Math.max(player.hpLag, player.hp);
  updateHpHUD();

  if (actual > 0) {
    AudioEngine.playHealPulse();
    const pGy = getGroundY(player.x);
    floatingPopups.push({
      x: player.x,
      y: pGy - (player.hiding ? 98 : 142),
      text: `+${Math.round(actual)} HP`,
      color: "#5ceaea",
      life: 1.25,
      maxLife: 1.25,
    });
    for (let i = 0; i < 12; i++) {
      spawnParticle(
        player.x + (Math.random() - 0.5) * 44,
        pGy - 48 - Math.random() * 44,
        (Math.random() - 0.5) * 65,
        -35 - Math.random() * 65,
        i % 2 === 0 ? "#5ceaea" : "#4ade4a",
        0.55,
        2.6,
        -25
      );
    }
  }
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
  healPlayer(20);
  triggerHudClassPulse(objectiveEl, "tele-flash", 500);
  const stGy = getGroundY(st.x);
  for (let i = 0; i < 24; i++) {
    spawnParticle(st.x, stGy - 120, (Math.random() - 0.5) * 240, -45 - Math.random() * 150, i % 3 === 0 ? "#ff9e3b" : "#4ade4a", 0.72, 4, 180);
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
    const nearStation = !player.inTunnel && !player.hiding && Math.abs(player.x - st.x) < 96;
    if (st.done || (!st.hacking && !nearStation) || !sc.active) continue;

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
      const stGy = getGroundY(st.x);
      for (let i = 0; i < 18; i++) {
        spawnParticle(
          st.x + (Math.random() - 0.5) * 32,
          stGy - 145,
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

      const stGy = getGroundY(st.x);
      for (let i = 0; i < 18; i++) {
        spawnParticle(
          st.x + (Math.random() - 0.5) * 52,
          stGy - 115 + (Math.random() - 0.5) * 36,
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
  particles.push({ kind: "spark", x, y, vx, vy, color, life, maxLife: life, size, gravity });
}

function spawnSteamParticle(x, y, vx, vy, opts = {}) {
  const life = opts.life !== undefined ? opts.life : 1.05 + Math.random() * 0.5;
  const startSize = opts.startSize !== undefined ? opts.startSize : 11 + Math.random() * 8;
  const endSize = opts.endSize !== undefined ? opts.endSize : startSize * (1.85 + Math.random() * 0.65);
  particles.push({
    kind: "steam",
    x,
    y,
    vx,
    vy,
    life,
    maxLife: life,
    size: startSize,
    startSize,
    endSize,
    gravity: opts.gravity !== undefined ? opts.gravity : -14,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 1.45,
    baseAlpha: opts.alpha !== undefined ? opts.alpha : 0.34,
    spriteIdx: Math.floor(Math.random() * steamPuffSprites.length),
    tintR: opts.r,
    tintG: opts.g,
    tintB: opts.b,
    dynamicLight: opts.dynamicLight !== false,
  });
}

// --- 2D-окклюзия луча дрона (пересечение лучей с прямоугольниками контейнеров) ---
function getCrateOcclusionRect(c) {
  // Точные границы видимой чёрной рамы PROP_CoverCrate.png (с учётом +12 px посадки и ~15 px верхнего прозрачного padding)
  const gy = getGroundY(c.x);
  return {
    left: c.x - 71,
    right: c.x + 71,
    top: gy - c.h + 27, // gy - 121: ровно по верхней кромке чёрной рамы без зазора
    bottom: gy + 4,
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
  const aimGy = getGroundY(d.aimX);
  if (py <= lens.y + 10 || py > aimGy + 8) return false;
  const frac = (py - lens.y) / Math.max(10, aimGy - lens.y);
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
  const pgy = getGroundY(player.x);
  // При приседании [S] проверяем низкие точки (полностью в тени укрытия); стоя — силуэт выше крыши укрытия
  const sampleYs = player.hiding
    ? [pgy - 38, pgy - 62]
    : [pgy - 132, pgy - 82];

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

  const pgy = getGroundY(player.x);
  const sampleYs = player.hiding
    ? [pgy - 38, pgy - 62]
    : [pgy - 132, pgy - 82];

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

  // Живой воздух: медленно дрейфующая пыль в конусах ламп и диагональных объёмных лучах
  for (const m of dustMotes) {
    m.x += (m.vx + Math.sin(time * 0.85 + m.phase) * 5.5) * dt;
    m.y += (m.vy + Math.cos(time * 0.65 + m.phase) * 1.8) * dt;
    if (m.shaftRef) {
      const sh = m.shaftRef;
      const mGy = getGroundY(sh.x + sh.slant * 0.5);
      const mCeil = getCeilingY(sh.x);
      const span = Math.max(120, mGy - mCeil);
      const frac = Math.max(0, Math.min(1, (m.y - mCeil) / span));
      const cx = sh.x + sh.slant * frac;
      if (m.y > mGy - 10 || Math.abs(m.x - cx) > sh.width * 0.72) {
        const rf = Math.random() * 0.25;
        m.x = sh.x + sh.slant * rf + (Math.random() - 0.5) * sh.width * 0.75;
        m.y = mCeil + rf * span + 6;
      }
    } else {
      const mGy = getGroundY(m.lampX);
      const mCeil = mGy - CORRIDOR_HEIGHT;
      if (m.y > mGy - 12 || Math.abs(m.x - m.lampX) > 210) {
        m.x = m.lampX + (Math.random() - 0.5) * 140;
        m.y = mCeil + 8 + Math.random() * 45;
      }
    }
  }

  // Атмосфера подземелья: редкие падающие капли конденсата с потолка при y > 60
  if (Math.random() < dt * 5.5) {
    const dripX = cameraX + 60 + Math.random() * (canvas.width - 120);
    if (isUnderground(dripX)) {
      const ceilY = getCeilingY(dripX);
      spawnParticle(
        dripX,
        ceilY + 6,
        (Math.random() - 0.5) * 6,
        140 + Math.random() * 70,
        "rgba(145, 208, 228, 0.58)",
        1.15,
        1.7,
        360
      );
    }
  }

  // Редкие декоративные выбросы объёмного пара вверх из точек пола
  for (const v of ambientSteamVents) {
    if (v.active > 0) {
      v.active -= dt;
      if (Math.random() < dt * 11) {
        spawnSteamParticle(
          v.x + (Math.random() - 0.5) * 14,
          getGroundY(v.x) - 4,
          (Math.random() - 0.5) * 18,
          -48 - Math.random() * 38,
          {
            life: 1.05 + Math.random() * 0.55,
            startSize: 12 + Math.random() * 7,
            endSize: 28 + Math.random() * 14,
            alpha: 0.30,
            gravity: -10,
          }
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

    sv.phase = phase;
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
      const svGy = getGroundY(sv.x);
      if (isActive && Math.random() < dt * (isEndTelegraph ? 10 : 18)) {
        spawnSteamParticle(
          sv.x + (Math.random() - 0.5) * (sv.width * 0.68),
          svGy - 8,
          (Math.random() - 0.5) * 28,
          -88 - Math.random() * 58,
          {
            life: 1.05 + Math.random() * 0.55,
            startSize: 18 + Math.random() * 12,
            endSize: 44 + Math.random() * 20,
            alpha: isEndTelegraph ? 0.26 : 0.40,
            gravity: -16,
          }
        );
      } else if (isPreTelegraph && Math.random() < dt * 11) {
        // Тонкая струйка-телеграф за 1 секунду до основного выброса
        spawnSteamParticle(
          sv.x + (Math.random() - 0.5) * 20,
          svGy - 5,
          (Math.random() - 0.5) * 14,
          -72 - Math.random() * 42,
          {
            life: 0.60 + Math.random() * 0.25,
            startSize: 7 + Math.random() * 4,
            endSize: 16 + Math.random() * 7,
            alpha: 0.34,
            gravity: -10,
          }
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
      const lgGy = getGroundY(lg.x);
      const lgTop = lgGy - CORRIDOR_HEIGHT + 34;
      for (let i = 0; i < 16; i++) {
        spawnParticle(
          lg.x + (Math.random() - 0.5) * 20,
          lgTop + Math.random() * (lgGy - lgTop - 15),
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
        const lgGy = getGroundY(lg.x);
        const lgTop = lgGy - CORRIDOR_HEIGHT + 34;
        spawnParticle(
          lg.x + (Math.random() - 0.5) * 18,
          fromTop ? lgTop : lgGy - 12,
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
            getCeilingY(lamp.x) + 6 + Math.random() * 12,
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
          getCeilingY(lamp.x) + 8 + Math.random() * 10,
          (Math.random() - 0.5) * 140,
          35 + Math.random() * 80,
          escapeMode ? "#ff9b70" : `rgb(${currentLevel.dustRGB})`,
          0.28 + Math.random() * 0.25,
          1.8 + Math.random() * 1.4,
          320
        );
      }
    } else if (lamp.microFlicker && !escapeMode) {
      // Органичное микро-мерцание балласта строго на 1–2 выбранных лампах сектора (без утомительного строба)
      const s = lamp.flickerSeed || 1.7;
      const slowGate = Math.sin(time * 0.72 + s) * Math.sin(time * 1.19 + s * 1.7);
      let b = 0.99;
      if (slowGate > 0.64) {
        const microWave = Math.sin(time * 23.0 + s) * 0.55 + Math.sin(time * 37.3 + s * 2.3) * 0.45;
        const dip = microWave < -0.25 ? (0.74 + (microWave + 1.0) * 0.16) : 0.96;
        b = dip;
      } else {
        b = 0.97 + 0.03 * Math.sin(time * 2.8 + s);
      }
      lamp.brightness = Math.max(0.68, Math.min(1.02, b));
      lamp.isShorting = false;
      lamp.isDark = false;
      lamp.lastStage = "on";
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
    if (p.kind === "steam") {
      p.vx *= Math.max(0, 1 - dt * 0.65);
      p.rotation += (p.rotSpeed || 0) * dt;
      const age = 1 - Math.max(0, p.life / p.maxLife);
      p.size = p.startSize + (p.endSize - p.startSize) * Math.pow(age, 0.75);
    }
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
  if (dataFlashTimer > 0) dataFlashTimer = Math.max(0, dataFlashTimer - dt);
  if (brakeDustCooldown > 0) brakeDustCooldown = Math.max(0, brakeDustCooldown - dt);
  if (tunnelWallBumpCooldown > 0) tunnelWallBumpCooldown = Math.max(0, tunnelWallBumpCooldown - dt);
  if (thermalWarnTimer > 0) thermalWarnTimer = Math.max(0, thermalWarnTimer - dt);
  if (player.tunnelActionLock > 0) player.tunnelActionLock = Math.max(0, player.tunnelActionLock - dt);

  for (let i = pingDecoys.length - 1; i >= 0; i--) {
    const pd = pingDecoys[i];
    pd.life -= dt;
    if (pd.echoLife > 0) pd.echoLife = Math.max(0, pd.echoLife - dt);
    if (pd.life <= 0 || (pd.targetDrone && pd.targetDrone.state === "PATROL" && pd.echoLife <= 0)) {
      pingDecoys.splice(i, 1);
    }
  }
  for (let i = empArcs.length - 1; i >= 0; i--) {
    empArcs[i].life -= dt;
    if (empArcs[i].life <= 0) empArcs.splice(i, 1);
  }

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
      d.y += (getGroundY(d.x) - 372 - d.y) * Math.min(1, dt * 6);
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

  // Контекстное обновление кнопки [ HIDE ] -> [ EXIT ] внутри подпольного туннеля
  if (touchHideBtn) {
    if (player.inTunnel) {
      if (touchHideBtn.textContent !== "EXIT") touchHideBtn.textContent = "EXIT";
      touchHideBtn.classList.add("tunnel-exit");
    } else {
      if (touchHideBtn.textContent !== "HIDE") touchHideBtn.textContent = "HIDE";
      touchHideBtn.classList.remove("tunnel-exit");
    }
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
    const tunnelRate = targetVx === 0 ? 20 : 13;
    player.vx += (targetVx - player.vx) * Math.min(1, dt * tunnelRate);
    const nextTunnelX = player.x + player.vx * dt;
    if (nextTunnelX < player.activeTunnel.entryX || nextTunnelX > player.activeTunnel.exitX) {
      const clampedX = Math.max(player.activeTunnel.entryX, Math.min(player.activeTunnel.exitX, nextTunnelX));
      if (Math.abs(player.vx) > 65 && tunnelWallBumpCooldown <= 0) {
        tunnelWallBumpCooldown = 0.45;
        AudioEngine.playTunnelBump();
        const tGy = getGroundY(clampedX);
        for (let i = 0; i < 4; i++) {
          spawnParticle(
            clampedX,
            tGy + 38 + (Math.random() - 0.5) * 14,
            -Math.sign(player.vx) * (25 + Math.random() * 40),
            (Math.random() - 0.5) * 35,
            "rgba(140, 196, 212, 0.55)",
            0.24,
            1.8,
            60
          );
        }
      }
      player.x = clampedX;
      player.vx = 0;
    } else {
      player.x = nextTunnelX;
    }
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
    if (player.isHacking && interact && targetVx !== 0) {
      targetVx *= 0.42;
    }

    // Физика ощущения веса на склонах: в гору ~0.88x, под гору ~1.12x
    const slopeAng = getGroundAngle(player.x);
    const climbingUphill = targetVx !== 0 && Math.abs(slopeAng) > 0.04 && (targetVx > 0 ? 1 : -1) * slopeAng < 0;
    if (targetVx !== 0 && Math.abs(slopeAng) > 0.04) {
      if (climbingUphill) targetVx *= 0.88; // подъём вверх
      else targetVx *= 1.12; // спуск вниз
    }

    // Разделённая физика гусениц SV-09: весомый разгон (11/14) vs хлёсткое торможение (22) и реверс (26)
    const isBraking = targetVx === 0 && Math.abs(player.vx) > 8;
    const isReversing = targetVx !== 0 && Math.abs(player.vx) > 25 && Math.sign(targetVx) !== Math.sign(player.vx);
    const moveRate = isReversing
      ? 26
      : (isBraking ? 22 : (player.boosting || escapeMode ? 14 : 11));

    if ((isBraking || isReversing) && Math.abs(player.vx) > 220 && brakeDustCooldown <= 0) {
      brakeDustCooldown = 0.34;
      AudioEngine.playBrakeClick();
      const brakeDir = Math.sign(player.vx);
      const bGy = getGroundY(player.x);
      for (let i = 0; i < 4; i++) {
        spawnParticle(
          player.x + brakeDir * (18 + Math.random() * 10),
          bGy - 3 - Math.random() * 5,
          brakeDir * (35 + Math.random() * 55),
          -18 - Math.random() * 34,
          i === 0 ? "#ffd18a" : "rgba(182, 206, 220, 0.52)",
          0.22 + Math.random() * 0.12,
          2.0,
          180
        );
      }
    }

    // Искры/пыль тяги гусениц при подъёме по крутой рампе
    if (climbingUphill && Math.abs(slopeAng) > 0.20 && Math.abs(player.vx) > 85 && Math.random() < dt * 11) {
      const climbDir = Math.sign(player.vx);
      const cGy = getGroundY(player.x - climbDir * 18);
      spawnParticle(
        player.x - climbDir * (18 + Math.random() * 10),
        cGy - 3,
        -climbDir * (40 + Math.random() * 50),
        -12 - Math.random() * 28,
        Math.random() < 0.38 ? "#ffb86c" : "rgba(176, 198, 212, 0.45)",
        0.22 + Math.random() * 0.14,
        1.8,
        160
      );
    }

    player.vx += (targetVx - player.vx) * Math.min(1, dt * moveRate);
    const prevPlayerX = player.x;
    player.x = Math.max(70, Math.min(door.open ? worldWidth - 90 : door.x - 85, player.x + player.vx * dt));

    // Плавная интерполяция угла наклона робота вдоль профиля рампы + едва заметный инерционный наклон при разгоне/торможении
    const targetAngle = Math.max(-0.52, Math.min(0.52, getGroundAngle(player.x)));
    player.angle += (targetAngle - player.angle) * Math.min(1, dt * 10);

    const accelX = dt > 0.001 ? (player.vx - (player.prevVx || 0)) / dt : 0;
    player.prevVx = player.vx;
    const rawTilt = (player.isHacking || player.hiding)
      ? 0
      : (player.vx / 275) * 0.026 + (accelX / 2500) * 0.062;
    const targetTilt = Math.max(-0.085, Math.min(0.085, rawTilt));
    player.tiltAngle = (player.tiltAngle || 0) + (targetTilt - (player.tiltAngle || 0)) * Math.min(1, dt * 11.5);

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
          const destroyedByLaser = damagePlayer(25, "ЛАЗЕРНЫЙ БАРЬЕР", pushDir, false);
          if (destroyedByLaser) return;

          const lgGy = getGroundY(lg.x);
          for (let i = 0; i < 18; i++) {
            spawnParticle(
              lg.x + pushDir * 10,
              lgGy - 55 + (Math.random() - 0.5) * 70,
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

  // Автоматический подбор секретных Data Cores (с мягким магнитным втягиванием в радиусе 76 px)
  for (const dc of dataCores) {
    if (dc.collected) continue;
    const sameLayer = dc.inTunnel ? player.inTunnel : !player.inTunnel;
    const dist = Math.abs(player.x - dc.x);
    if (sameLayer && dist < 76) {
      dc.x += (player.x - dc.x) * Math.min(1, dt * 14);
    }
    if (sameLayer && Math.abs(player.x - dc.x) < (dc.inTunnel ? 38 : 42)) {
      dc.collected = true;
      sectorCoresCollected += 1;
      updateDataHUD();
      triggerHudClassPulse(dataEl, "tele-flash", 480);
      AudioEngine.playDataCorePickup();

      const dcGy = getGroundY(dc.x);
      const py = dc.inTunnel ? dcGy + 38 : dcGy - 56;
      dataFlashTimer = 0.52;
      dataFlashX = dc.x;
      dataFlashY = py;
      hitstopTimer = Math.max(hitstopTimer, 0.035);
      shake = Math.max(shake, 4.5);

      floatingPopups.push({
        x: dc.x,
        y: dc.inTunnel ? dcGy - 22 : py - 24,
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
  const playerGy = getGroundY(player.x);
  if (player.boosting && Math.abs(player.vx) > 300) {
    if (Math.random() < dt * 22) {
      spawnParticle(
        player.x - player.facing * 26 + (Math.random() - 0.5) * 14,
        playerGy - 6 - Math.random() * 14,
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
        y: playerGy - 12,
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
    // Лёгкий эффект форсажа в фазе EMERGENCY ESCAPE / CORE_OVERLOAD даже без Shift
    if ((escapeMode || isCoreOverloadActive()) && !crouch && !player.inTunnel && Math.abs(player.vx) > 220 && Math.random() < dt * 16) {
      spawnParticle(
        player.x - player.facing * 24 + (Math.random() - 0.5) * 10,
        playerGy - 10 - Math.random() * 24,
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
        y: playerGy - 10,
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
          playerGy - 3,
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
      // Привязка к визуальной плотности пара (sv.density >= 0.42) даёт честный grace-буфер при рассеивании облака
      if (sv.density >= 0.42 && Math.abs(player.x - sv.x) <= sv.width * 0.56) {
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
            if (isPointOccludedFromDrone(lens, player.x, playerGy - 50)) {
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
      if (Math.random() < dt * 4.5) {
        spawnSteamParticle(
          st.x + (Math.random() - 0.5) * 56,
          getGroundY(st.x) - 58,
          (Math.random() - 0.5) * 16,
          -30 - Math.random() * 24,
          {
            life: 1.15 + Math.random() * 0.45,
            startSize: 12 + Math.random() * 6,
            endSize: 28 + Math.random() * 12,
            alpha: 0.28,
            gravity: -8,
          }
        );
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
        sc.releaseGrace = 0.65;
        sc.triggeredCount += 1;
        sc.nextTrigger = sc.triggeredCount === 1 ? 0.62 : 2.0;
        AudioEngine.playSkillCue();
      }

      if (sc.active) {
        sc.releaseGrace = 0.65;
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
          getGroundY(st.x) - 140 + (Math.random() - 0.5) * 30,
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
      // Короткое окно (0.65 сек) позволяет мобильному игроку отпустить [HACK] и тапнуть по [HACK] в зелёной зоне
      if (sc.active && near && !player.inTunnel && !player.hiding && (sc.releaseGrace || 0) > 0) {
        sc.releaseGrace -= dt;
        anySkillCheckActive = true;
        sc.cursor += sc.dir * sc.speed * dt;
        if (sc.cursor >= 0.98) { sc.cursor = 0.98; sc.dir = -1; }
        if (sc.cursor <= 0.02) { sc.cursor = 0.02; sc.dir = 1; }
        sc.windowTimer -= dt;
        if (sc.windowTimer <= 0 || sc.releaseGrace <= 0) {
          sc.active = false;
        }
      } else {
        sc.active = false;
      }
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

      const panelGy = getGroundY(cam.panelX);
      if (Math.random() < dt * 22) {
        spawnParticle(
          cam.panelX + (Math.random() - 0.5) * 26,
          panelGy - 105 + (Math.random() - 0.5) * 24,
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
          y: panelGy - 156,
          text: "КАМЕРА ОБЕСТОЧЕНА (14s)",
          color: "#5ceaea",
          life: 1.5,
          maxLife: 1.5,
        });
        for (let i = 0; i < 16; i++) {
          const sx = i < 10 ? cam.panelX : cam.x;
          const sy = i < 10 ? panelGy - 105 : cam.y + 8;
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

        const vGy = getGroundY(v.x);
        if (Math.random() < dt * 26) {
          spawnParticle(
            v.x + (Math.random() - 0.5) * 34,
            vGy - 78 + (Math.random() - 0.5) * 26,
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
            y: vGy - 148,
            text: "КЛАПАН СБРОШЕН (-12% ТЕМП.)",
            color: "#5ceaea",
            life: 1.7,
            maxLife: 1.7,
          });

          // Мощный вертикальный выброс пара при сбросе теплового клапана
          for (let i = 0; i < 32; i++) {
            spawnParticle(
              v.x + (Math.random() - 0.5) * 44,
              vGy - 40 - Math.random() * 60,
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

  if (touchHackBtn) {
    touchHackBtn.classList.toggle("skill-ready", anySkillCheckActive);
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
        objectiveEl.textContent = "ШЛЮЗ 0.0s";
      }
      showResultCard("sealed");
      return;
    }
  }

  // Умные патрульные дроны: PATROL / SUSPICIOUS / ALERT + 2D-окклюзия луча
  const speedMult = escapeMode ? 1.35 : 1.0;
  let spotted = false;
  let spottedByDrone = null;
  let spottedByCamera = null;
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
      spottedByDrone = d;
      const escalateToAlert = escapeMode || d.state === "ALERT" || player.alert >= ALERT_THRESHOLD;
      if (escalateToAlert) {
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
      } else {
        // 1-я стадия обнаружения: настороженность без мгновенного штрафа alertCount за однокадровое касание
        anySuspicious = true;
        d.state = "SUSPICIOUS";
        d.lastSeenX = player.x;
        d.investigateX = player.x;
        d.suspiciousTimer = Math.max(d.suspiciousTimer, 2.2);
        if (Math.abs(player.x - d.x) > 14) {
          d.dir = player.x >= d.x ? 1 : -1;
        }
        d.aimX += (player.x - d.aimX) * Math.min(1, dt * 9);
      }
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
    // Плавное следование дрона за локальной высотой рельефа
    d.y += (getGroundY(d.x) - 372 - d.y) * Math.min(1, dt * 7);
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
      spottedByCamera = cam;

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
        const camAlertEscalated = escapeMode || nearest.state === "ALERT" || player.alert >= ALERT_THRESHOLD;
        if (camAlertEscalated) {
          if (nearest.state !== "ALERT") {
            alertCount += 1;
          }
          nearest.state = "ALERT";
          nearest.forcedAlertTimer = Math.max(nearest.forcedAlertTimer, 1.5);
          nearest.alertMarkerText = "КАМЕРА!";
          nearest.alertMarkerColor = "#ff2e63";
        } else {
          nearest.state = "SUSPICIOUS";
          nearest.alertMarkerText = "ЗАСВЕТ?";
          nearest.alertMarkerColor = "#f0c24b";
        }
        nearest.lastSeenX = player.x;
        nearest.investigateX = player.x;
        nearest.suspiciousTimer = 2.4;
        nearest.alertMarkerTimer = 1.1;
      }
    }
  }

  // Проверка попадания игрока под прожектор ИИ-надзирателя (CORE_OVERLOAD)
  let hitByOverseer = false;
  if (isCoreOverloadActive() && coreOverload) {
    hitByOverseer = isPlayerHitByOverseer();
    coreOverload.searchlightHit = hitByOverseer;
  }

  // Обновление таймеров целостности, неуязвимости, лаг-бара урона и диегетических искр при низком HP
  player.invulnTimer = Math.max(0, player.invulnTimer - dt);
  player.lastDamageFlash = Math.max(0, player.lastDamageFlash - dt * 2.3);
  if (player.hpLag > player.hp) {
    player.hpLag = Math.max(player.hp, player.hpLag - dt * 36);
    updateHpHUD();
  } else if (player.hpLag < player.hp) {
    player.hpLag = player.hp;
    updateHpHUD();
  }

  if (player.hp > 0 && player.hp < 50 && !player.inTunnel) {
    player.lowHpSparkTimer -= dt;
    if (player.lowHpSparkTimer <= 0) {
      const pGy = getGroundY(player.x);
      const count = player.hp <= 25 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        spawnParticle(
          player.x + (Math.random() - 0.5) * 32,
          pGy - (player.hiding ? 44 : 74) + (Math.random() - 0.5) * 26,
          (Math.random() - 0.5) * 95,
          -45 - Math.random() * 80,
          i === 0 ? "#ffd166" : "#ff8844",
          0.32 + Math.random() * 0.2,
          2.2,
          230
        );
      }
      player.lowHpSparkTimer = player.hp <= 25
        ? (0.18 + Math.random() * 0.16)
        : (0.65 + Math.random() * 0.48);
    }
  }
  if (player.hp > 0 && player.hp <= 25) {
    player.lowHpBeepTimer -= dt;
    if (player.lowHpBeepTimer <= 0) {
      AudioEngine.playLowHpBeep();
      player.lowHpBeepTimer = 1.35;
    }
  } else {
    player.lowHpBeepTimer = 0.45;
  }

  if (hitByOverseer) {
    // Непрерывный термический урон (~40 HP/сек, ignoreInvuln = true) под прямым лучом ИИ-надзирателя
    player.alert = Math.min(1, player.alert + dt * 2.2);
    shake = Math.max(shake, 7 + player.alert * 6);
    coreOverload.beamBuzzTimer -= dt;
    if (coreOverload.beamBuzzTimer <= 0) {
      AudioEngine.playOverseerBeamBuzz(Math.max(0.45, 1 - player.hp / player.maxHp));
      coreOverload.beamBuzzTimer = 0.11;
    }
    const destroyedByOverseer = damagePlayer(40 * dt, "ПРОЖЕКТОР НАДЗИРАТЕЛЯ", 0, true);
    if (destroyedByOverseer) return;
  } else if (spotted) {
    player.overseerBurnAccum = 0;
    const alertFillRate = escapeMode ? 2.2 : 1.45;
    if (player.invulnTimer <= 0.35) {
      player.alert = Math.min(1, player.alert + dt * alertFillRate);
    }
    shake = Math.max(shake, 2.5 + player.alert * 4.5);
    alarmSoundTimer -= dt;
    if (alarmSoundTimer <= 0) {
      AudioEngine.playAlarmBeep(player.alert);
      alarmSoundTimer = Math.max(0.095, 0.27 - player.alert * 0.17);
    }
    if (player.alert >= 1 && player.invulnTimer <= 0) {
      const pTargetY = getGroundY(player.x) - (player.hiding ? 44 : 78);
      if (spottedByDrone) {
        const lens = getDroneLensPos(spottedByDrone);
        empArcs.push({ x0: lens.x, y0: lens.y, x1: player.x, y1: pTargetY, color: "#ff3344", life: 0.24, maxLife: 0.24 });
        const pushDir = player.x >= spottedByDrone.x ? 1 : -1;
        const destroyed = damagePlayer(35, "ЭМИ-ИМПУЛЬС ДРОНА", pushDir, false);
        if (destroyed) return;
        player.alert = 0;
        spottedByDrone.alertMarkerTimer = 0.9;
        spottedByDrone.alertMarkerText = "ЭМИ -35!";
        spottedByDrone.alertMarkerColor = "#ff2222";
      } else if (spottedByCamera) {
        empArcs.push({ x0: spottedByCamera.x, y0: spottedByCamera.y, x1: player.x, y1: pTargetY, color: "#ff5c44", life: 0.22, maxLife: 0.22 });
        const pushDir = player.x >= spottedByCamera.x ? 1 : -1;
        const destroyed = damagePlayer(15, "РАЗРЯД КАМЕРЫ", pushDir, false);
        if (destroyed) return;
        player.alert = 0;
      } else {
        const destroyed = damagePlayer(35, "ОХРАННЫЙ СКАНЕР", 0, false);
        if (destroyed) return;
        player.alert = 0;
      }
    }
  } else {
    player.overseerBurnAccum = 0;
    player.alert = Math.max(0, player.alert - dt * 1.5);
    alarmSoundTimer = 0;
    if (coreOverload) coreOverload.beamBuzzTimer = 0;
  }

  // Прохождение сектора / финал кампании — вход в открытый шлюз
  if (door.open && !player.inTunnel && Math.abs(player.x - door.x) < 55) {
    campaignTotalTime += runTime;
    campaignTotalAlerts += alertCount;
    campaignDamageTaken += player.damageTaken;
    campaignCoresCollected += sectorCoresCollected;
    escapeMode = false;
    if (objectiveEl) objectiveEl.classList.remove("escape-alert");

    const hpPct = Math.round((player.hp / Math.max(1, player.maxHp)) * 100);
    const sectorRank = computeSectorRank(currentLevel, runTime, alertCount, sectorCoresCollected, sectorCoresTotal, hpPct, player.damageTaken);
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

  // 2D-камера: плавное упреждение по X (~40–60 px в сторону движения) и вертикальное слежение за рельефом
  const speedRatio = Math.min(1, Math.abs(player.vx) / 340);
  const desiredLookAhead = Math.abs(player.vx) > 14
    ? Math.sign(player.vx) * (42 + speedRatio * 18)
    : player.facing * 24;
  camLookAhead += (desiredLookAhead - camLookAhead) * Math.min(1, dt * 3.8);
  const targetCamX = Math.max(0, Math.min(worldWidth - canvas.width, player.x + camLookAhead - canvas.width * 0.48));
  cameraX += (targetCamX - cameraX) * Math.min(1, dt * 5.8);

  const curGy = getGroundY(player.x);
  const aheadGy = getGroundY(player.x + player.facing * 130);
  const slopeLeadY = (aheadGy - curGy) * 0.35;
  const targetCamY = curGy + slopeLeadY - 518;
  cameraY += (targetCamY - cameraY) * Math.min(1, dt * 5.2);

  // Адаптивный процедурный дарк-эмбиент (Стелс / SUSPICIOUS / ALERT, EMERGENCY ESCAPE и CORE_OVERLOAD)
  const overloadActive = isCoreOverloadActive();
  const musicMode = (spotted || hitByOverseer || escapeMode || overloadActive || player.alert > 0.35)
    ? "alert"
    : (anySuspicious ? "suspicious" : "stealth");
  const overloadBpm = overloadActive && coreOverload.temp > 75 ? 138 : 130;
  AudioEngine.updateMusic(dt, musicMode, overloadBpm);

  // Минималистичный угловой HUD: бейдж статуса показывается ТОЛЬКО когда статус != АКТИВЕН
  if (hitByOverseer) {
    setStatusBadge("ЗАХВАТ ПРОЖЕКТОРОМ", "danger");
  } else if (spotted) {
    setStatusBadge("ОБНАРУЖЕН", "danger");
  } else if (overloadActive) {
    setStatusBadge(`ЯДРО ${Math.round(coreOverload.temp)}%`, coreOverload.temp > 75 ? "danger" : "warn");
  } else if (isCoreStabilized()) {
    setStatusBadge("ЯДРО В НОРМЕ", "stealth");
  } else if (escapeMode && thermalWarnTimer > 0) {
    setStatusBadge("ТЕРМОСКАН", "danger");
  } else if (escapeMode) {
    setStatusBadge("ФОРСАЖ +35%", "warn");
  } else if (player.inTunnel) {
    setStatusBadge("В ТУННЕЛЕ", "stealth");
  } else if (player.inSteam) {
    setStatusBadge("СКРЫТ В ПАРУ", "stealth");
  } else if (player.inDarkness) {
    setStatusBadge("В ТЕМНОТЕ", "stealth");
  } else if (player.concealed) {
    setStatusBadge(anySuspicious ? "УКРЫТИЕ · ПОИСК" : "УКРЫТИЕ", "stealth");
  } else if (player.boosting) {
    setStatusBadge("ШУМ · БЕГ", "warn");
  } else if (activeHack) {
    setStatusBadge("ВЗЛОМ", "stealth");
  } else if (anySuspicious) {
    setStatusBadge("ПОИСК", "warn");
  } else {
    setStatusBadge("");
  }

  if (objectiveEl) {
    if (overloadActive) {
      const purgedCount = coreOverload.valves.filter((v) => v.purged).length;
      objectiveEl.classList.add("escape-alert");
      objectiveEl.textContent = `CORE ${Math.round(coreOverload.temp)}% · ${purgedCount}/${coreOverload.valves.length}`;
    } else if (isCoreStabilized()) {
      objectiveEl.classList.remove("escape-alert");
      objectiveEl.textContent = "ШЛЮЗ ОТКРЫТ →";
    } else if (escapeMode) {
      objectiveEl.classList.add("escape-alert");
      objectiveEl.textContent = `ШЛЮЗ ${escapeTimer.toFixed(1)}s`;
    } else {
      objectiveEl.classList.remove("escape-alert");
      objectiveEl.textContent = door.open
        ? "ШЛЮЗ ОТКРЫТ →"
        : `KEF-934 ${doneCount}/${stations.length}`;
    }
  }
}

// --- Сборка динамических источников света (до 24) и WebGL-отрисовка сцены ---
function buildSceneLights(sx, sy) {
  const lights = [];
  const viewMargin = 460;
  const emergencyPulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 6.5));
  const overloadActive = isCoreOverloadActive();
  const overloadSlowPulse = overloadActive
    ? (0.62 + 0.38 * (0.5 + 0.5 * Math.sin(time * (coreOverload && coreOverload.temp > 75 ? 5.6 : 3.2))))
    : 1.0;

  // 1) Потолочные лампы (уникальная оптика и спектр для каждого сектора; микро-мерцание только на 1–2 выбранных)
  const [lr, lg, lb] = currentLevel.lampColor;
  const spotInner = currentLevel.lampSpotInner !== undefined ? currentLevel.lampSpotInner : 0.40;
  const spotOuter = currentLevel.lampSpotOuter !== undefined ? currentLevel.lampSpotOuter : 1.02;
  const isEmergencyCorridor = currentLevel.lightingTheme === "emergency_corridor";

  for (let idx = 0; idx < lamps.length; idx++) {
    const lamp = lamps[idx];
    const lx = lamp.x;
    const scrX = lx - cameraX + sx;
    if (scrX < -viewMargin || scrX > canvas.width + viewMargin) continue;

    if (!escapeMode && lamp.isDark) continue;

    const faultMult = escapeMode ? 1.0 : lamp.brightness;
    const baseLevel = isEmergencyCorridor ? 1.48 : 1.36;
    const intensity = (escapeMode ? 1.55 * emergencyPulse : baseLevel) * faultMult;

    if (intensity > 0.02) {
      const inArena = coreOverload && lx >= coreOverload.startX - 80;
      let r = escapeMode ? 1.0 : lr;
      let g = escapeMode ? 0.14 : lg;
      let b = escapeMode ? 0.14 : lb;
      let lampInt = intensity;

      if (inArena && overloadActive) {
        // Плавная пульсация аварийного света при Core Overload
        r = 1.0; g = 0.20; b = 0.18;
        lampInt = 1.46 * overloadSlowPulse;
      } else if (overloadActive && isEmergencyCorridor) {
        // В остальном коридоре Sector 11 люминесцентный свет мягко дышит в такт перегрузке
        lampInt *= (0.76 + 0.24 * overloadSlowPulse);
      } else if (inArena && isCoreStabilized()) {
        r = 0.36; g = 0.92; b = 0.98;
        lampInt = 1.32;
      }

      const lampLightY = getCeilingY(lx) + 4 - cameraY + sy;
      lights.push({
        x: scrX,
        y: lampLightY,
        z: isEmergencyCorridor ? 96 : 108,
        radius: isEmergencyCorridor ? 540 : 590,
        r,
        g,
        b,
        intensity: lampInt,
        spot: true,
        dirX: 0,
        dirY: 1,
        innerAngle: spotInner,
        outerAngle: spotOuter,
      });
    }

    // Вспышка золотистых искр при коротком замыкании или мерцании лампы
    if (!escapeMode && lamp.isShorting && lamp.brightness > 0.5) {
      lights.push({
        x: scrX,
        y: getCeilingY(lx) + 8 - cameraY + sy,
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

  // 1b) Секторные акцентные источники: янтарный контровой свет в Sector 10 и красные аварийные рефлексы в Sector 11
  if (currentLevel.lightingTheme === "amber_industrial" && Array.isArray(currentLevel.volumetricShafts)) {
    for (const sh of currentLevel.volumetricShafts) {
      const shScrX = sh.x + sh.slant * 0.45 - cameraX + sx;
      if (shScrX < -viewMargin || shScrX > canvas.width + viewMargin) continue;
      const ug = Math.max(0, Math.min(1, (getFloorOffsetY(sh.x) - 35) / 85));
      const warmWeight = 1.0 - ug * 0.52;
      lights.push({
        x: shScrX,
        y: getGroundY(sh.x) - 210 - cameraY + sy,
        z: 42,
        radius: 360,
        r: 0.92,
        g: 0.56,
        b: 0.20,
        intensity: 0.72 * warmWeight,
        spot: false,
      });
    }
  } else if (isEmergencyCorridor && Array.isArray(currentLevel.emergencyBeacons)) {
    for (let bIdx = 0; bIdx < currentLevel.emergencyBeacons.length; bIdx++) {
      const bx = currentLevel.emergencyBeacons[bIdx];
      const bScrX = bx - cameraX + sx;
      if (bScrX < -viewMargin || bScrX > canvas.width + viewMargin) continue;
      const beaconWave = overloadActive
        ? (0.55 + 0.45 * Math.sin(time * 4.2 + bIdx * 0.85))
        : (0.42 + 0.58 * Math.pow(0.5 + 0.5 * Math.sin(time * 2.15 + bIdx * 1.6), 1.6));
      lights.push({
        x: bScrX,
        y: getGroundY(bx) - 185 - cameraY + sy,
        z: 66,
        radius: overloadActive ? 340 : 285,
        r: 0.98,
        g: 0.12,
        b: 0.16,
        intensity: (overloadActive ? 1.25 : 0.88) * beaconWave,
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

    const aimGy = getGroundY(d.aimX);
    const dirX = d.aimX - lens.x;
    const dirY = aimGy - lens.y;
    const halfAng = Math.atan2(d.coneW * 0.52, Math.hypot(dirX, dirY));

    // Направленный луч от линзы дрона
    lights.push({
      x: lensScrX,
      y: lens.y - cameraY + sy,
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
      ? { x: d.aimX, y: aimGy, hitCrate: false }
      : castRayAgainstCrates(lens.x, lens.y, d.aimX, aimGy);
    lights.push({
      x: centerHit.x - cameraX + sx,
      y: centerHit.y - 10 - cameraY + sy,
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
  const pGy = getGroundY(player.x);
  if (player.inTunnel) {
    lights.push({
      x: player.x - cameraX + sx,
      y: pGy + 14 - cameraY + sy,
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
    const pScrY = pGy - (player.hiding ? 48 : 88) - cameraY + sy;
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

  if (player.lastDamageFlash > 0.05) {
    const df = player.lastDamageFlash;
    lights.push({
      x: player.x - cameraX + sx,
      y: pGy - 72 - cameraY + sy,
      z: 96,
      radius: 360,
      r: 1.0,
      g: 0.20,
      b: 0.14,
      intensity: 2.2 * df,
      spot: false,
    });
  }

  if (pingFlashTimer > 0) {
    const pf = pingFlashTimer / 0.48;
    lights.push({
      x: pingFlashX - cameraX + sx,
      y: pingFlashY - cameraY + sy,
      z: 105,
      radius: 440,
      r: 0.32,
      g: 0.96,
      b: 1.0,
      intensity: 2.4 * pf * pf,
      spot: false,
    });
  }

  if (dataFlashTimer > 0) {
    const df = dataFlashTimer / 0.52;
    lights.push({
      x: dataFlashX - cameraX + sx,
      y: dataFlashY - cameraY + sy,
      z: 96,
      radius: 380,
      r: 1.0,
      g: 0.84,
      b: 0.36,
      intensity: 2.35 * df * df,
      spot: false,
    });
  }

  // 4) Станции KEF-934: зелёно-циановое свечение монитора + тёпло-оранжевые вспышки при [E] и сбросе давления
  for (const st of stations) {
    const stScrX = st.x - cameraX + sx;
    if (stScrX < -viewMargin || stScrX > canvas.width + viewMargin) continue;
    const stGy = getGroundY(st.x);

    const pulse = 0.85 + 0.15 * Math.sin(time * (st.done ? 3 : 6));
    lights.push({
      x: stScrX,
      y: stGy - 155 - cameraY + sy,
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
        y: stGy - 135 - cameraY + sy,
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
        y: stGy - 135 - cameraY + sy,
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

  // 5) Финальный шлюз: красный индикатор (closed) / зелёный (open) + настенный терминал шлюза (SECTOR 09)
  const doorScrX = door.x - cameraX + sx;
  if (doorScrX >= -viewMargin && doorScrX <= canvas.width + viewMargin) {
    const doorGy = getGroundY(door.x);
    const dPulse = 0.82 + 0.18 * Math.sin(time * (door.open ? 4 : 7));
    lights.push({
      x: doorScrX,
      y: doorGy - 285 - cameraY + sy,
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
        y: doorGy - 140 - cameraY + sy,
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

  if (currentLevel.wallPanels) {
    for (const wp of currentLevel.wallPanels) {
      const wpScrX = wp.x - cameraX + sx;
      if (wpScrX < -120 || wpScrX > canvas.width + 120) continue;
      if (!isWallPanelOff(wp)) {
        const wpPulse = 0.88 + 0.12 * Math.sin(time * 4.0 + wp.x * 0.02);
        lights.push({
          x: wpScrX,
          y: getGroundY(wp.x) - 105 - cameraY + sy,
          z: 56,
          radius: 175,
          r: 0.26,
          g: 0.90,
          b: 0.98,
          intensity: 1.02 * wpPulse,
          spot: false,
        });
      }
    }
  }

  // 6) Лазерные заслонки (локальный источник света WebGL, отбрасывающий блики на стены и нормали)
  for (const lg of laserGates) {
    if (lg.power <= 0.03 && lg.shockTimer <= 0) continue;
    const lgScrX = lg.x - cameraX + sx;
    if (lgScrX < -viewMargin || lgScrX > canvas.width + viewMargin) continue;
    const lgGy = getGroundY(lg.x);

    const pulse = 0.86 + 0.14 * Math.sin(time * 18 + lg.x * 0.03);
    const shockBoost = lg.shockTimer > 0 ? 1.9 * (lg.shockTimer / 0.55) : 0;
    lights.push({
      x: lgScrX,
      y: lgGy - 190 - cameraY + sy,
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
    const dcGy = getGroundY(dc.x);
    const shimmer = 0.5 + 0.5 * Math.sin(time * 4.5 + dc.bobPhase);
    lights.push({
      x: dcScrX,
      y: (dc.inTunnel ? dcGy + 26 : dcGy - 56) - cameraY + sy,
      z: dc.inTunnel ? 52 : 76,
      radius: dc.inTunnel ? 175 : 220,
      r: 0.48 + 0.48 * shimmer,
      g: 0.88 + 0.08 * shimmer,
      b: 0.96 - 0.54 * shimmer,
      intensity: (dc.inTunnel ? 0.92 : 1.15) + 0.18 * shimmer,
      spot: false,
    });
  }

  // 8) Стационарные настенные камеры (конус обзора + локальный циановый свет активного щитка PROP_ControlPanel)
  for (const cam of securityCameras) {
    if (cam.disabledTimer > 0) continue;
    const camScrX = cam.x - cameraX + sx;
    if (camScrX >= -viewMargin && camScrX <= canvas.width + viewMargin) {
      const isRed = cam.seeingPlayer || escapeMode;
      lights.push({
        x: camScrX,
        y: cam.y - cameraY + sy,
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

    const panelScrX = cam.panelX - cameraX + sx;
    if (panelScrX >= -140 && panelScrX <= canvas.width + 140) {
      const pPulse = 0.88 + 0.12 * Math.sin(time * 4.2 + cam.panelX * 0.02);
      lights.push({
        x: panelScrX,
        y: getGroundY(cam.panelX) - 105 - cameraY + sy,
        z: 56,
        radius: 175,
        r: 0.26,
        g: 0.90,
        b: 0.98,
        intensity: 1.05 * pPulse,
        spot: false,
      });
    }
  }

  // 9) Зал Ядра (SECTOR 11): прожектор ИИ-надзирателя + 3 тепловых клапана
  if (coreOverload) {
    const ovScrX = coreOverload.overseerX - cameraX + sx;
    if (coreOverload.phase === "active" && ovScrX >= -640 && ovScrX <= canvas.width + 640) {
      const ovGy = getGroundY(coreOverload.aimX);
      const dirX = coreOverload.aimX - coreOverload.overseerX;
      const dirY = ovGy - coreOverload.overseerY;
      const halfAng = Math.atan2(coreOverload.coneW * 0.54, Math.hypot(dirX, dirY));
      const ovPulse = 0.88 + 0.12 * Math.sin(time * 16);

      lights.push({
        x: ovScrX,
        y: coreOverload.overseerY - cameraY + sy,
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
        ovGy
      );
      lights.push({
        x: centerHit.x - cameraX + sx,
        y: centerHit.y - 12 - cameraY + sy,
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
      const vGy = getGroundY(v.x);
      const vPulse = 0.82 + 0.18 * Math.sin(time * (v.purged ? 3 : 8) + v.x * 0.02);
      const isCalm = v.purged || coreOverload.phase === "stabilized";
      lights.push({
        x: vScrX,
        y: vGy - 78 - cameraY + sy,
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

  // 10) Тёплый янтарно-оранжевый отблеск снизу из шахты под полом (если есть свободные слоты света)
  if (lights.length <= 21) {
    const ugPulse = 0.88 + 0.12 * Math.sin(time * 1.6);
    const ugSlots = [0.22, 0.52, 0.82];
    for (let uIdx = 0; uIdx < ugSlots.length && lights.length < 24; uIdx++) {
      const wx = cameraX + canvas.width * ugSlots[uIdx];
      const gy = getGroundY(wx);
      const wave = 0.85 + 0.15 * Math.sin(time * 2.1 + uIdx * 2.1);
      lights.push({
        x: wx - cameraX + sx,
        y: gy + 44 - cameraY + sy,
        z: 58,
        radius: 260,
        r: escapeMode ? 1.0 : 1.0,
        g: escapeMode ? 0.24 : 0.44,
        b: escapeMode ? 0.08 : 0.09,
        intensity: (escapeMode ? 0.72 : 0.54) * ugPulse * wave,
        spot: false,
      });
    }
  }

  return lights;
}

// --- Дальний индустриальный параллакс-фон (0.3x) за прозрачными окнами и жалюзи ---
function renderFarParallaxBackdrop(sx, sy) {
  const fctx = farBgCtx;
  const sctx = farBgSoftCtx;
  const W = farBgCanvas.width;
  const H = farBgCanvas.height;
  const sW = farBgSoftCanvas.width;
  const sH = farBgSoftCanvas.height;
  const softScaleX = sW / W;
  const softScaleY = sH / H;
  const halfSx = sx * 0.5;
  const halfSy = sy * 0.5;
  const emergencyPulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 6.5));

  // === ЭТАП A: Предрендер глубокой шахты, вентиляторов и ферм на уменьшенный offscreen-canvas (убираем векторную резкость) ===
  sctx.save();
  sctx.setTransform(softScaleX, 0, 0, softScaleY, 0, 0);

  // 1) Глубокий холодный градиент шахты с приглушённым тёплым отсветом только в самом низу
  const skyGrad = sctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0.00, "#040812");
  skyGrad.addColorStop(0.48, escapeMode ? "#120a10" : "#07101d");
  skyGrad.addColorStop(0.80, escapeMode ? "#1e0e0e" : "#0d141e");
  skyGrad.addColorStop(1.00, escapeMode ? "#2a100c" : "#1c1311");
  sctx.fillStyle = skyGrad;
  sctx.fillRect(0, 0, W, H);

  sctx.save();
  const farShiftY = Math.max(-36, Math.min(36, -cameraY * 0.14 * 0.5));
  sctx.translate(halfSx, halfSy + farShiftY);

  // 1b) Глубокий параллакс (0.15x): гигантские медленно вращающиеся промышленные вентиляторы (мягкие силуэты без обводок)
  const fanShift = cameraX * 0.15 * 0.5;
  const fanSpan = 235;
  const fStart = Math.floor((fanShift - 180) / fanSpan);
  const fEnd = Math.ceil((fanShift + W + 180) / fanSpan);

  for (let i = fStart; i <= fEnd; i++) {
    const fx = i * fanSpan - fanShift + 92;
    const fy = H * 0.44 + ((Math.abs(i * 31) % 3) - 1) * 10;
    const fanR = 96 + (Math.abs(i * 17) % 2) * 16;
    const bladeCount = 6;
    const spinDir = i % 2 === 0 ? 1 : -1;
    const fanAngle = time * (0.20 + (Math.abs(i) % 2) * 0.04) * spinDir + i * 1.1;

    // Очень мягкое, сильно приглушённое тёплое пятно только в нижней глубине за турбиной
    const backGlow = sctx.createRadialGradient(fx, fy + fanR * 0.55, fanR * 0.08, fx, fy + fanR * 0.36, fanR * 1.45);
    if (escapeMode) {
      backGlow.addColorStop(0.00, `rgba(195, 58, 32, ${(0.28 + 0.10 * emergencyPulse).toFixed(3)})`);
      backGlow.addColorStop(0.45, "rgba(110, 26, 22, 0.12)");
      backGlow.addColorStop(1.00, "rgba(8, 12, 22, 0)");
    } else {
      backGlow.addColorStop(0.00, "rgba(204, 96, 36, 0.24)");
      backGlow.addColorStop(0.42, "rgba(128, 56, 26, 0.11)");
      backGlow.addColorStop(0.76, "rgba(28, 48, 72, 0.08)");
      backGlow.addColorStop(1.00, "rgba(6, 12, 22, 0)");
    }
    sctx.fillStyle = backGlow;
    sctx.beginPath();
    sctx.arc(fx, fy + fanR * 0.36, fanR * 1.45, 0, Math.PI * 2);
    sctx.fill();

    // Кольцевой кожух вытяжной шахты (мягкий тёмный силуэт без светлых обводок)
    sctx.save();
    sctx.strokeStyle = "rgba(4, 7, 14, 0.78)";
    sctx.lineWidth = 16;
    sctx.beginPath();
    sctx.arc(fx, fy, fanR, 0, Math.PI * 2);
    sctx.stroke();

    // Массивные вращающиеся лопасти-силуэты (без резких контрастных контуров и stroke)
    sctx.translate(fx, fy);
    sctx.rotate(fanAngle);
    for (let b = 0; b < bladeCount; b++) {
      sctx.save();
      sctx.rotate((b / bladeCount) * Math.PI * 2);
      sctx.fillStyle = "rgba(4, 7, 14, 0.84)";
      sctx.beginPath();
      sctx.moveTo(14, -7);
      sctx.lineTo(fanR - 6, -22);
      sctx.lineTo(fanR - 3, 16);
      sctx.lineTo(14, 9);
      sctx.closePath();
      sctx.fill();
      sctx.restore();
    }

    // Тяжёлая центральная ступица-кок турбины (глухой силуэт без светлой обводки)
    const hubGrad = sctx.createRadialGradient(-3, -3, 2, 0, 0, 23);
    hubGrad.addColorStop(0, "#0c1422");
    hubGrad.addColorStop(0.6, "#060a14");
    hubGrad.addColorStop(1, "#04070e");
    sctx.fillStyle = hubGrad;
    sctx.beginPath();
    sctx.arc(0, 0, 22, 0, Math.PI * 2);
    sctx.fill();
    sctx.restore();
  }

  // 2) Сверхдальний слой (0.18x): мягкие силуэты гигантских резервуаров-силосов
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

    const sGrad = sctx.createLinearGradient(x, 0, x + sw, 0);
    sGrad.addColorStop(0, "#060b14");
    sGrad.addColorStop(0.35, "#0d1826");
    sGrad.addColorStop(0.75, "#08101b");
    sGrad.addColorStop(1, "#050911");
    sctx.fillStyle = sGrad;
    sctx.fillRect(x, topY, sw, sh);

    sctx.beginPath();
    sctx.ellipse(x + sw * 0.5, topY, sw * 0.5, 11, 0, Math.PI, 0);
    sctx.fill();

    // Редкие приглушённые красные габаритные огни в глубине тумана
    if (seed === 0 || seed === 2 || seed === 4) {
      const bx = x + sw * 0.5;
      const by = topY - 10;
      const blinkRate = escapeMode ? 5.4 : 1.35;
      const blink = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(time * blinkRate + i * 2.1), 2.2);
      const glowR = escapeMode ? 18 : 14;
      const bGrad = sctx.createRadialGradient(bx, by, 1, bx, by, glowR);
      bGrad.addColorStop(0, `rgba(235, 48, 42, ${(0.55 * blink).toFixed(3)})`);
      bGrad.addColorStop(0.45, `rgba(190, 28, 28, ${(0.22 * blink).toFixed(3)})`);
      bGrad.addColorStop(1, "rgba(190, 28, 28, 0)");
      sctx.fillStyle = bGrad;
      sctx.beginPath();
      sctx.arc(bx, by, glowR, 0, Math.PI * 2);
      sctx.fill();
    }
  }

  // 2b) Сектор 10: мягкое приглушённое янтарное свечение в глубине реакторной шахты
  if (currentLevel.lightingTheme === "amber_industrial" && !escapeMode) {
    const winSpan = 195;
    const winShift = cameraX * 0.24 * 0.5;
    const wStart = Math.floor((winShift - 120) / winSpan);
    const wEnd = Math.ceil((winShift + W + 120) / winSpan);
    for (let i = wStart; i <= wEnd; i++) {
      const wx = i * winSpan - winShift + 30;
      const ww = 92;
      const wy = 46;
      const wh = H - 86;
      const wGrad = sctx.createRadialGradient(wx + ww * 0.5, wy + wh * 0.56, 12, wx + ww * 0.5, wy + wh * 0.56, wh * 0.78);
      wGrad.addColorStop(0, "rgba(218, 134, 48, 0.26)");
      wGrad.addColorStop(0.5, "rgba(175, 92, 30, 0.12)");
      wGrad.addColorStop(1, "rgba(175, 92, 30, 0)");
      sctx.fillStyle = wGrad;
      sctx.fillRect(wx - 28, wy - 12, ww + 56, wh + 24);
    }
  }

  // 3) Основной дальний слой (0.3x): приглушённые силуэты мостовых кранов и колонн (без резких контуров)
  const midShift = cameraX * 0.30 * 0.5;
  const colSpan = 260;
  const cStart = Math.floor((midShift - 160) / colSpan);
  const cEnd = Math.ceil((midShift + W + 160) / colSpan);

  // Мягкая горизонтальная балка-ферма (приглушённый силуэт в тумане)
  const trussY = 74;
  const trussH = 22;
  sctx.fillStyle = "rgba(6, 10, 18, 0.64)";
  sctx.fillRect(-20, trussY, W + 40, 4);
  sctx.fillRect(-20, trussY + trussH, W + 40, 4);

  sctx.strokeStyle = "rgba(7, 11, 19, 0.46)";
  sctx.lineWidth = 2.4;
  const diagStep = 28;
  const dStart = Math.floor((midShift - 40) / diagStep);
  const dEnd = Math.ceil((midShift + W + 40) / diagStep);
  sctx.beginPath();
  for (let di = dStart; di <= dEnd; di++) {
    const dx1 = di * diagStep - midShift;
    const dx2 = dx1 + diagStep;
    sctx.moveTo(dx1, trussY + 2);
    sctx.lineTo(dx2, trussY + trussH);
    sctx.moveTo(dx2, trussY + 2);
    sctx.lineTo(dx1, trussY + trussH);
  }
  sctx.stroke();

  // Вертикальные массивные колонны комплекса (мягкие силуэты без резкой светлой обводки)
  for (let i = cStart; i <= cEnd; i++) {
    const cx = i * colSpan - midShift;
    const cw = 22 + (Math.abs(i * 19) % 2) * 10;

    sctx.fillStyle = "rgba(5, 9, 16, 0.72)";
    sctx.fillRect(cx, 0, cw, H);

    if (Math.abs(i) % 2 === 1) {
      const tx = cx + colSpan * 0.48;
      sctx.fillStyle = "rgba(6, 10, 17, 0.72)";
      sctx.fillRect(tx - 18, trussY + trussH + 2, 36, 12);
    }
  }

  sctx.restore();
  sctx.restore();

  // === ЭТАП B: Переносим мягкий предрендер на farBgCanvas с лёгким blur + накрываем плотной холодной индиго-дымкой (65–80%) ===
  fctx.save();
  fctx.clearRect(0, 0, W, H);
  fctx.imageSmoothingEnabled = true;
  if ("imageSmoothingQuality" in fctx) fctx.imageSmoothingQuality = "high";
  if ("filter" in fctx) fctx.filter = "blur(1.8px)";
  fctx.drawImage(farBgSoftCanvas, -4, -4, W + 8, H + 8);
  if ("filter" in fctx) fctx.filter = "none";
  fctx.restore();

  // Плотная холодная индиго-дымка (68–76%), превращающая вентилятор в далёкий тёмный силуэт в густом тумане
  const mistVeil = fctx.createLinearGradient(0, 0, 0, H);
  if (escapeMode) {
    mistVeil.addColorStop(0.00, "rgba(10, 8, 16, 0.74)");
    mistVeil.addColorStop(0.55, `rgba(28, 12, 18, ${(0.70 + 0.06 * emergencyPulse).toFixed(3)})`);
    mistVeil.addColorStop(1.00, "rgba(22, 10, 14, 0.66)");
  } else {
    mistVeil.addColorStop(0.00, "rgba(5, 10, 20, 0.76)");
    mistVeil.addColorStop(0.52, "rgba(8, 15, 28, 0.72)");
    mistVeil.addColorStop(0.84, "rgba(11, 18, 30, 0.66)");
    mistVeil.addColorStop(1.00, "rgba(14, 18, 26, 0.64)");
  }
  fctx.fillStyle = mistVeil;
  fctx.fillRect(0, 0, W, H);

  // Мягкое размытое тёплое пятно в самой нижней глубине за окнами (едва пробивается сквозь туман)
  const lowWarmHaze = fctx.createLinearGradient(0, H * 0.56, 0, H);
  lowWarmHaze.addColorStop(0.00, "rgba(180, 74, 24, 0)");
  lowWarmHaze.addColorStop(0.65, escapeMode ? "rgba(175, 42, 24, 0.11)" : "rgba(172, 74, 24, 0.10)");
  lowWarmHaze.addColorStop(1.00, escapeMode ? "rgba(210, 52, 26, 0.22)" : "rgba(195, 86, 28, 0.18)");
  fctx.fillStyle = lowWarmHaze;
  fctx.fillRect(0, H * 0.56, W, H * 0.44);

  // 5) Подземная атмосфера (y > 60): закрываем открытые окна за стенами глухой подземной кладкой и трубами
  const isAmberSector = currentLevel.lightingTheme === "amber_industrial";
  const isEmergSector = currentLevel.lightingTheme === "emergency_corridor";
  const stripW = 8;
  const pipeShift = cameraX * 0.42 * 0.5;
  for (let px = 0; px < W; px += stripW) {
    const wx = cameraX + ((px + stripW * 0.5) / W) * canvas.width;
    const offY = getFloorOffsetY(wx);
    if (offY <= 26) continue;
    const ugAlpha = Math.min(1, (offY - 26) / 42);

    fctx.save();
    fctx.globalAlpha = ugAlpha;
    fctx.fillStyle = isAmberSector ? "#060c14" : (isEmergSector ? "#0a070c" : "#060a0f");
    fctx.fillRect(px, 0, stripW + 1, H);

    fctx.fillStyle = isAmberSector ? "rgba(18, 34, 48, 0.72)" : "rgba(15, 22, 30, 0.72)";
    for (let row = 24; row < H; row += 34) {
      fctx.fillRect(px, row, stripW + 1, 2);
    }

    const pPhase = (((px + pipeShift) % 72) + 72) % 72;
    if (pPhase < 14) {
      fctx.fillStyle = pPhase < 5 ? (isAmberSector ? "#132638" : "#121e2a") : "#090f16";
      fctx.fillRect(px, 0, stripW + 1, H);
    }
    fctx.restore();
  }

  // === ЭТАП C: Вписываем оконные проёмы и жалюзи в 3D-раму (мутное промышленное стекло + глубокая внутренняя тень AO) ===
  // Рисуется на farBgCanvas строго ПОЗАДИ непрозрачной 3D-рамы и прутьев стены, поэтому идеально маскируется по проёмам.
  const wallTileW = 512;
  const wallTileH = 556;
  const firstWallIdx = Math.floor(cameraX / wallTileW) - 1;
  const lastWallIdx = Math.ceil((cameraX + canvas.width) / wallTileW) + 1;

  for (let idx = firstWallIdx; idx <= lastWallIdx; idx++) {
    const wallKey = getWallTileKey(idx);
    if (wallKey !== "wall" && wallKey !== "wallVar1" && wallKey !== "wallVar2") continue;

    const worldLeft = idx * wallTileW;
    const midX = worldLeft + wallTileW * 0.5;
    const maxGy = Math.max(getGroundY(worldLeft), getGroundY(midX), getGroundY(worldLeft + wallTileW));
    const tx = (worldLeft - cameraX + sx) * 0.5;
    const ty = (maxGy + 24 - wallTileH - cameraY + sy) * 0.5;
    const tw = wallTileW * 0.5;
    const th = wallTileH * 0.5;

    // 1) Основное переплётное окно (u0: 0.156, v0: 0.219, uw: 0.297, vh: 0.406)
    const wx = tx + tw * 0.156 - 2;
    const wy = ty + th * 0.219 - 2;
    const ww = tw * 0.297 + 4;
    const wh = th * 0.406 + 4;

    if (wx + ww > 0 && wx < W && wy + wh > 0 && wy < H) {
      fctx.save();
      fctx.beginPath();
      fctx.rect(wx, wy, ww, wh);
      fctx.clip();

      // 1a) Едва заметный слой мутного промышленного стекла (холодный градиент сверху вниз)
      const glassGrad = fctx.createLinearGradient(wx, wy, wx, wy + wh);
      glassGrad.addColorStop(0.00, "rgba(124, 174, 202, 0.14)");
      glassGrad.addColorStop(0.42, "rgba(62, 98, 126, 0.05)");
      glassGrad.addColorStop(1.00, "rgba(10, 18, 30, 0.20)");
      fctx.fillStyle = glassGrad;
      fctx.fillRect(wx, wy, ww, wh);

      // 1b) Пара тонких мягких диагональных бликов на стекле
      const sheenA = fctx.createLinearGradient(wx, wy, wx + ww, wy + wh * 0.72);
      sheenA.addColorStop(0.00, "rgba(182, 226, 244, 0)");
      sheenA.addColorStop(0.28, "rgba(182, 226, 244, 0.075)");
      sheenA.addColorStop(0.38, "rgba(182, 226, 244, 0)");
      sheenA.addColorStop(0.56, "rgba(164, 214, 236, 0.050)");
      sheenA.addColorStop(0.68, "rgba(164, 214, 236, 0)");
      sheenA.addColorStop(1.00, "rgba(164, 214, 236, 0)");
      fctx.fillStyle = sheenA;
      fctx.fillRect(wx, wy, ww, wh);

      // 1c) Слабая грязь и запылённость по углам стекла
      const grime = fctx.createRadialGradient(
        wx + ww * 0.5, wy + wh * 0.48, Math.min(ww, wh) * 0.18,
        wx + ww * 0.5, wy + wh * 0.50, Math.hypot(ww, wh) * 0.58
      );
      grime.addColorStop(0.00, "rgba(4, 8, 14, 0)");
      grime.addColorStop(0.62, "rgba(4, 8, 14, 0.16)");
      grime.addColorStop(1.00, "rgba(3, 6, 12, 0.58)");
      fctx.fillStyle = grime;
      fctx.fillRect(wx, wy, ww, wh);

      // 1d) Глубокая мягкая внутренняя тень (Inset AO) по периметру рамы — рама бросает тень вглубь проёма
      const aoTop = fctx.createLinearGradient(0, wy, 0, wy + wh * 0.34);
      aoTop.addColorStop(0.00, "rgba(2, 4, 9, 0.94)");
      aoTop.addColorStop(0.40, "rgba(2, 4, 9, 0.54)");
      aoTop.addColorStop(1.00, "rgba(2, 4, 9, 0)");
      fctx.fillStyle = aoTop;
      fctx.fillRect(wx, wy, ww, wh * 0.34);

      const aoBot = fctx.createLinearGradient(0, wy + wh, 0, wy + wh * 0.78);
      aoBot.addColorStop(0.00, "rgba(2, 4, 9, 0.80)");
      aoBot.addColorStop(0.45, "rgba(2, 4, 9, 0.32)");
      aoBot.addColorStop(1.00, "rgba(2, 4, 9, 0)");
      fctx.fillStyle = aoBot;
      fctx.fillRect(wx, wy + wh * 0.78, ww, wh * 0.22);

      const aoLeft = fctx.createLinearGradient(wx, 0, wx + ww * 0.26, 0);
      aoLeft.addColorStop(0.00, "rgba(2, 4, 9, 0.84)");
      aoLeft.addColorStop(0.48, "rgba(2, 4, 9, 0.34)");
      aoLeft.addColorStop(1.00, "rgba(2, 4, 9, 0)");
      fctx.fillStyle = aoLeft;
      fctx.fillRect(wx, wy, ww * 0.26, wh);

      const aoRight = fctx.createLinearGradient(wx + ww, 0, wx + ww * 0.74, 0);
      aoRight.addColorStop(0.00, "rgba(2, 4, 9, 0.84)");
      aoRight.addColorStop(0.48, "rgba(2, 4, 9, 0.34)");
      aoRight.addColorStop(1.00, "rgba(2, 4, 9, 0)");
      fctx.fillStyle = aoRight;
      fctx.fillRect(wx + ww * 0.74, wy, ww * 0.26, wh);

      fctx.restore();
    }

    // 2) Вентиляционные жалюзи справа (u0: 0.688, v0: 0.250, uw: 0.188, vh: 0.250)
    const lx = tx + tw * 0.688 - 2;
    const ly = ty + th * 0.250 - 2;
    const lw = tw * 0.188 + 4;
    const lh = th * 0.250 + 4;

    if (lx + lw > 0 && lx < W && ly + lh > 0 && ly < H) {
      fctx.save();
      fctx.beginPath();
      fctx.rect(lx, ly, lw, lh);
      fctx.clip();

      // Лёгкое внутреннее затемнение шахты за жалюзи
      fctx.fillStyle = "rgba(3, 6, 12, 0.36)";
      fctx.fillRect(lx, ly, lw, lh);

      // Глубокая внутренняя тень по периметру проёма жалюзи
      const lTop = fctx.createLinearGradient(0, ly, 0, ly + lh * 0.38);
      lTop.addColorStop(0, "rgba(2, 4, 9, 0.94)");
      lTop.addColorStop(1, "rgba(2, 4, 9, 0)");
      fctx.fillStyle = lTop;
      fctx.fillRect(lx, ly, lw, lh * 0.38);

      const lBot = fctx.createLinearGradient(0, ly + lh, 0, ly + lh * 0.74);
      lBot.addColorStop(0, "rgba(2, 4, 9, 0.84)");
      lBot.addColorStop(1, "rgba(2, 4, 9, 0)");
      fctx.fillStyle = lBot;
      fctx.fillRect(lx, ly + lh * 0.74, lw, lh * 0.26);

      const lLeft = fctx.createLinearGradient(lx, 0, lx + lw * 0.32, 0);
      lLeft.addColorStop(0, "rgba(2, 4, 9, 0.86)");
      lLeft.addColorStop(1, "rgba(2, 4, 9, 0)");
      fctx.fillStyle = lLeft;
      fctx.fillRect(lx, ly, lw * 0.32, lh);

      const lRight = fctx.createLinearGradient(lx + lw, 0, lx + lw * 0.68, 0);
      lRight.addColorStop(0, "rgba(2, 4, 9, 0.86)");
      lRight.addColorStop(1, "rgba(2, 4, 9, 0)");
      fctx.fillStyle = lRight;
      fctx.fillRect(lx + lw * 0.68, ly, lw * 0.32, lh);

      fctx.restore();
    }
  }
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

// Вычисляет состояние настенной панели PROP_ControlPanel_sheet (false = кадр 0 активна, true = кадр 1 обесточена)
function isWallPanelOff(wp) {
  if (!wp) return false;
  const mode = wp.stateMode || "always";
  if (mode === "door") return !!door.open;
  if (mode === "escape_off") return !!(escapeMode || door.open || isCoreOverloadActive());
  if (mode === "station") {
    const st = wp.linkedIndex !== undefined ? stations[wp.linkedIndex] : null;
    return !!(st && st.done);
  }
  if (mode === "faulty_lamp") {
    if (escapeMode) return true;
    const lamp = wp.linkedIndex !== undefined ? lamps[wp.linkedIndex] : null;
    if (!lamp) return false;
    return !!(lamp.isDark || (lamp.isShorting && lamp.brightness < 0.55));
  }
  return false;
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
      casters.push({ x: pScrX, y: getGroundY(player.x) - pH - cameraY + sy, w: pW, h: pH });
    }
  }

  // Укрытия-контейнеры
  for (const c of crates) {
    const rect = getCrateOcclusionRect(c);
    const scrX = rect.left - cameraX + sx;
    if (scrX + (rect.right - rect.left) < -margin || scrX > canvas.width + margin) continue;
    casters.push({
      x: scrX,
      y: rect.top - cameraY + sy,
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
      y: getGroundY(st.x) - 252 - cameraY + sy,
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
        y: rect.top - cameraY + sy,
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

  // Динамический контровой rim-цвет для игрового слоя (учитывает тревогу / Core Overload / палитру сектора)
  const baseRim = currentLevel.rimColor || [0.54, 0.86, 0.98];
  const baseHaze = currentLevel.hazeColor || [0.035, 0.056, 0.078];
  const ugHaze = currentLevel.ugHazeColor || [0.025, 0.042, 0.064];
  const overloadNow = isCoreOverloadActive();
  const overloadWave = overloadNow ? (0.65 + 0.35 * (0.5 + 0.5 * Math.sin(time * 4.4))) : 1.0;
  const activeRimColor = escapeMode
    ? [1.0, 0.24, 0.22]
    : (overloadNow
      ? [1.0, 0.22 * overloadWave, 0.24 * overloadWave]
      : baseRim);

  // 1) Фоновая бруталистская стена: глубокий холодный индиго-чёрный ambient + чёткие блики по нормалям труб/панелей
  const wallTileW = 512;
  const firstWallIdx = Math.floor(cameraX / wallTileW) - 1;
  const lastWallIdx = Math.ceil((cameraX + canvas.width) / wallTileW) + 1;
  for (let idx = firstWallIdx; idx <= lastWallIdx; idx++) {
    const worldLeft = idx * wallTileW;
    const midX = worldLeft + wallTileW * 0.5;
    const maxGy = Math.max(getGroundY(worldLeft), getGroundY(midX), getGroundY(worldLeft + wallTileW));
    const ug = Math.max(0, Math.min(1, (getFloorOffsetY(midX) - 26) / 56));
    const wallKey = getWallTileKey(idx);
    const tileHaze = [
      baseHaze[0] + (ugHaze[0] - baseHaze[0]) * ug,
      baseHaze[1] + (ugHaze[1] - baseHaze[1]) * ug,
      baseHaze[2] + (ugHaze[2] - baseHaze[2]) * ug,
    ];
    // Глубокий индиго-чёрный ambient в тенях (убираем ровно-серый тон)
    const ambR = currentLevel.lightingTheme === "amber_industrial"
      ? (0.044 - 0.026 * ug)
      : (0.024 - 0.008 * ug);
    const ambG = currentLevel.lightingTheme === "amber_industrial"
      ? (0.038 - 0.012 * ug)
      : (0.034 - 0.010 * ug);
    const ambB = currentLevel.lightingTheme === "amber_industrial"
      ? (0.036 + 0.020 * ug)
      : (0.062 - 0.014 * ug);

    glRenderer.drawSprite(wallKey, {
      x: worldLeft - cameraX + sx,
      y: maxGy + 24 - 556 - cameraY + sy,
      w: wallTileW,
      h: 556,
      layerZ: -26,
      ambient: [ambR, ambG, ambB],
      specStrength: 0.56,
      shininess: 36,
      emissiveBoost: wallKey === "wallVar1" ? 1.25 : 0.0,
      isBackgroundWall: true,
      hazeAmount: currentLevel.lightingTheme === "amber_industrial" ? (0.20 - 0.05 * ug) : 0.13,
      hazeColor: tileHaze,
      bgContrast: 0.88,
      rimStrength: 0.0,
    });
  }

  // 1b) Настенные 2.5D-панели PROP_ControlPanel_sheet (строго ПОСЛЕ задней стены и ДО переднего плана)
  if (isReady("controlPanel") && glRenderer.hasSprite("controlPanel")) {
    const wallPanelSize = 80;

    if (currentLevel.wallPanels) {
      for (const wp of currentLevel.wallPanels) {
        const wpScrX = wp.x - cameraX + sx;
        if (wpScrX < -160 || wpScrX > canvas.width + 160) continue;
        const isOff = isWallPanelOff(wp);
        const wpCenterY = getGroundY(wp.x) - 105;
        glRenderer.drawSprite("controlPanel", {
          x: wpScrX - wallPanelSize * 0.5,
          y: wpCenterY - wallPanelSize * 0.5 - cameraY + sy,
          w: wallPanelSize,
          h: wallPanelSize,
          frameIndex: isOff ? 1 : 0,
          frameCount: 2,
          layerZ: -20,
          ambient: [0.13, 0.16, 0.20],
          specStrength: 0.72,
          shininess: 40,
          emissiveBoost: isOff ? 0.0 : 1.48,
          isBackgroundWall: true,
          rimStrength: 0.38,
          rimColor: activeRimColor,
        });
      }
    }

    for (const cam of securityCameras) {
      const pScrX = cam.panelX - cameraX + sx;
      if (pScrX < -160 || pScrX > canvas.width + 160) continue;
      const isOff = cam.disabledTimer > 0;
      const panelCenterY = getGroundY(cam.panelX) - 105;
      glRenderer.drawSprite("controlPanel", {
        x: pScrX - wallPanelSize * 0.5,
        y: panelCenterY - wallPanelSize * 0.5 - cameraY + sy,
        w: wallPanelSize,
        h: wallPanelSize,
        frameIndex: isOff ? 1 : 0,
        frameCount: 2,
        layerZ: -20,
        ambient: [0.13, 0.16, 0.20],
        specStrength: 0.72,
        shininess: 40,
        emissiveBoost: isOff ? 0.0 : 1.48,
        isBackgroundWall: true,
        rimStrength: 0.42,
        rimColor: activeRimColor,
      });
    }

    if (coreOverload && coreOverload.valves) {
      const isCalmArena = coreOverload.phase === "stabilized";
      for (const v of coreOverload.valves) {
        const vScrX = v.x - cameraX + sx;
        if (vScrX < -160 || vScrX > canvas.width + 160) continue;
        const calmValve = v.purged || isCalmArena;
        const vCenterY = getGroundY(v.x) - 105;
        glRenderer.drawSprite("controlPanel", {
          x: vScrX - wallPanelSize * 0.5,
          y: vCenterY - wallPanelSize * 0.5 - cameraY + sy,
          w: wallPanelSize,
          h: wallPanelSize,
          frameIndex: calmValve ? 1 : 0,
          frameCount: 2,
          layerZ: -18,
          ambient: [0.14, 0.16, 0.20],
          specStrength: 0.74,
          shininess: 40,
          emissiveBoost: calmValve ? 0.0 : 1.48,
          isBackgroundWall: true,
          rimStrength: 0.48,
          rimColor: activeRimColor,
        });
      }
    }
  }

  // 2) Многоуровневый бетонный пол и наклонные рампы (Chiaroscuro ambient + влажный отклик нормалей)
  const pts = currentLevel.floorProfile;
  for (let sIdx = 0; sIdx < pts.length - 1; sIdx++) {
    const a = pts[sIdx];
    const b = pts[sIdx + 1];
    if (b.x < cameraX - 280 || a.x > cameraX + canvas.width + 280) continue;

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const segLen = Math.hypot(dx, dy);
    if (segLen < 1) continue;
    const segAngle = Math.atan2(dy, dx);
    const ux = dx / segLen;
    const uy = dy / segLen;
    const isSlope = Math.abs(segAngle) > 0.02;
    const tileStep = 250;

    for (let d = 0; d < segLen; d += tileStep) {
      const drawW = Math.min(256, segLen - d + 8);
      const wx = a.x + ux * d;
      const wy = BASE_GROUND_Y + a.y + uy * d;
      if (wx + drawW < cameraX - 280 || wx > cameraX + canvas.width + 280) continue;

      const tileIdx = Math.floor(wx / 256) + sIdx * 3;
      const floorKey = isSlope ? "floor" : getFloorTileKey(tileIdx);
      glRenderer.drawSprite(floorKey, {
        anchorX: wx - cameraX + sx,
        anchorY: wy - cameraY + sy,
        ox: -2,
        oy: -8,
        w: drawW,
        h: 108,
        flipX: 1,
        rotation: segAngle,
        layerZ: 0,
        ambient: [0.040, 0.052, 0.078],
        specStrength: 0.88,
        shininess: 50,
        emissiveBoost: 0.0,
        hazeAmount: 0.03,
        hazeColor: baseHaze,
      });
    }
  }

  // 3) Потолочные лампы (следуют за высотой потолка коридора)
  for (let idx = 0; idx < lamps.length; idx++) {
    const lamp = lamps[idx];
    const lx = lamp.x;
    const scrX = lx - cameraX + sx;
    if (scrX < -160 || scrX > canvas.width + 160) continue;
    const isDimFault = !escapeMode && (lamp.isDark || lamp.brightness < 0.5);
    const lampTopY = getCeilingY(lx) - 42;
    glRenderer.drawSprite("lamp", {
      x: scrX - 76,
      y: lampTopY - cameraY + sy,
      w: 152,
      h: 64,
      layerZ: 8,
      ambient: [0.055, 0.070, 0.095],
      specStrength: 0.84,
      shininess: 46,
      emissiveBoost: escapeMode ? 0.35 : (lamp.isDark ? 0.0 : (isDimFault ? 0.24 : 1.65 * lamp.brightness)),
      rimStrength: 0.28,
      rimColor: activeRimColor,
    });
  }

  // 4) Эвакуационный шлюз (6-кадровый лист ENV_BlastDoor_open_sheet с откатом на статику)
  const doorAnim = getDoorRenderFrame(true);
  if (isReady(doorAnim.key)) {
    const img = sprites[doorAnim.key];
    const frameW = img.naturalWidth / doorAnim.frameCount;
    const w = door.h * (frameW / img.naturalHeight);
    const doorGy = getGroundY(door.x);
    glRenderer.drawSprite(doorAnim.key, {
      x: door.x - w / 2 - cameraX + sx,
      y: doorGy - door.h + 12 - cameraY + sy,
      w,
      h: door.h,
      frameIndex: doorAnim.frameIndex,
      frameCount: doorAnim.frameCount,
      layerZ: 2,
      ambient: [0.055, 0.070, 0.098],
      specStrength: 0.90,
      shininess: 48,
      emissiveBoost: 1.48,
      rimStrength: 0.62,
      rimColor: activeRimColor,
    });
  }

  // 5) Hero-станции KEF-934 (процедурная Normal Map по фильтру Собеля + металлический блик и контровой свет)
  for (const st of stations) {
    if (!isReady("station")) continue;
    const img = sprites.station;
    const drawH = st.h;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    const stGy = getGroundY(st.x);
    glRenderer.drawSprite("station", {
      x: st.x - drawW / 2 - cameraX + sx,
      y: stGy - drawH + 6 - cameraY + sy,
      w: drawW,
      h: drawH,
      layerZ: 6,
      ambient: [0.058, 0.076, 0.106],
      specStrength: 0.96,
      shininess: 48,
      emissiveBoost: 1.56,
      rimStrength: 0.78,
      rimColor: activeRimColor,
    });
  }

  // 6) Игрок (Service Unit SV-09: чёткий металлический блик по нормалям + усиленный rim + инерционный наклон)
  if (!player.inTunnel) {
    const pAnim = getPlayerRenderFrame(true);
    const bob = !pAnim.usesSheet && Math.abs(player.vx) > 15 ? Math.sin(time * 16) * 3 : 0;
    const pGy = getGroundY(player.x);
    if (isReady(pAnim.key)) {
      const img = sprites[pAnim.key];
      const frameW = img.naturalWidth / pAnim.frameCount;
      const pDrawW = pAnim.drawH * (frameW / img.naturalHeight);
      const invulnAlpha = (player.invulnTimer > 0 && renderMode !== 1)
        ? (Math.sin(time * 38) > -0.25 ? 1.0 : 0.42)
        : 1.0;
      glRenderer.drawSprite(pAnim.key, {
        anchorX: player.x - cameraX + sx,
        anchorY: pGy + bob - cameraY + sy,
        ox: -pDrawW / 2,
        oy: -pAnim.drawH + 11,
        w: pDrawW,
        h: pAnim.drawH,
        frameIndex: pAnim.frameIndex,
        frameCount: pAnim.frameCount,
        flipX: player.facing,
        rotation: player.angle + (player.tiltAngle || 0),
        layerZ: 10,
        ambient: [0.064, 0.084, 0.118],
        specStrength: 1.08,
        shininess: 56,
        emissiveBoost: player.hiding ? 0.65 : 1.58,
        alpha: invulnAlpha,
        rimStrength: player.inDarkness ? 0.44 : 0.96,
        rimColor: activeRimColor,
      });
    }
  }

  // 7) Контейнеры-укрытия (поверх игрока, с острым металлическим бликом по фаскам)
  for (const c of crates) {
    if (!isReady("crate")) continue;
    const img = sprites.crate;
    const w = c.h * (img.naturalWidth / img.naturalHeight);
    const cGy = getGroundY(c.x);
    glRenderer.drawSprite("crate", {
      x: c.x - w / 2 - cameraX + sx,
      y: cGy - c.h + 12 - cameraY + sy,
      w,
      h: c.h,
      layerZ: 14,
      ambient: [0.048, 0.062, 0.090],
      specStrength: 0.92,
      shininess: 46,
      emissiveBoost: 1.24,
      rimStrength: 0.72,
      rimColor: activeRimColor,
    });
  }

  // 8) Патрульные дроны (с учётом flipX по d.dir и ярким металлическим бликом корпуса)
  for (const d of drones) {
    if (!isReady("drone")) continue;
    const hover = Math.sin(time * 4 + d.x * 0.01) * 6;
    const img = sprites.drone;
    const h = 96;
    const w = h * (img.naturalWidth / img.naturalHeight);
    const droneRim = d.state === "ALERT"
      ? [1.0, 0.22, 0.22]
      : (d.state === "SUSPICIOUS" ? [0.98, 0.76, 0.28] : activeRimColor);
    glRenderer.drawSprite("drone", {
      anchorX: d.x - cameraX + sx,
      anchorY: d.y + hover - cameraY + sy,
      ox: -w / 2,
      oy: -h / 2,
      w,
      h,
      flipX: d.dir,
      rotation: 0,
      layerZ: 18,
      ambient: [0.056, 0.074, 0.106],
      specStrength: 1.12,
      shininess: 58,
      emissiveBoost: 1.60,
      rimStrength: 0.94,
      rimColor: droneRim,
    });
  }

  // Проход 2 (FBO Post-Process: Bloom + Film Grain + Chromatic Aberration + ACES)
  // Отключается автоматически в режимах [N] NORMAL BUFFER и UNLIT
  let alertIntensity = gameState === "playing" ? Math.max(player.alert, player.lastDamageFlash * 0.95) : 0.0;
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
    const firstWallIdx = Math.floor(cameraX / wallTileW) - 1;
    const lastWallIdx = Math.ceil((cameraX + canvas.width) / wallTileW) + 1;

    for (let idx = firstWallIdx; idx <= lastWallIdx; idx++) {
      const worldLeft = idx * wallTileW;
      const midX = worldLeft + wallTileW * 0.5;
      const maxGy = Math.max(getGroundY(worldLeft), getGroundY(midX), getGroundY(worldLeft + wallTileW));
      const x = worldLeft - cameraX;
      const wallTop = maxGy + 24 - 556 - cameraY;
      const wallKey = getWallTileKey(idx);
      if (isReady(wallKey)) {
        ctx.drawImage(sprites[wallKey], x, wallTop, wallTileW, 556);
      } else {
        ctx.fillStyle = isUnderground(midX) ? "#0a0e16" : "#0e141f";
        ctx.fillRect(x, wallTop, wallTileW - 6, 556);
        ctx.fillStyle = "#16202c";
        ctx.fillRect(x + 28, wallTop, 46, 556);
        ctx.fillRect(x + 260, wallTop, 32, 556);
        ctx.fillStyle = "rgba(71, 92, 107, 0.25)";
        ctx.fillRect(x, maxGy - 120 - cameraY, wallTileW, 12);
      }
    }
  }

  // Мягкое Chiaroscuro-обрамление сверху/снизу (в WebGL LIT 2.5D центр остаётся чистым, чтобы не глушить rim-свет и силуэты; в UNLIT — без дымки)
  if (!glActive) {
    const hazeGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    hazeGrad.addColorStop(0, "rgba(7, 10, 13, 0.42)");
    hazeGrad.addColorStop(0.55, "rgba(7, 10, 13, 0.24)");
    hazeGrad.addColorStop(1, "rgba(7, 10, 13, 0.42)");
    ctx.fillStyle = hazeGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (renderMode === 0) {
    const frameGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    frameGrad.addColorStop(0, "rgba(7, 10, 13, 0.22)");
    frameGrad.addColorStop(0.28, "rgba(7, 10, 13, 0)");
    frameGrad.addColorStop(0.76, "rgba(7, 10, 13, 0)");
    frameGrad.addColorStop(1, "rgba(7, 10, 13, 0.24)");
    ctx.fillStyle = frameGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

function drawFloor(glActive) {
  const pts = currentLevel.floorProfile;
  for (let sIdx = 0; sIdx < pts.length - 1; sIdx++) {
    const a = pts[sIdx];
    const b = pts[sIdx + 1];
    if (b.x < cameraX - 280 || a.x > cameraX + canvas.width + 280) continue;

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const segLen = Math.hypot(dx, dy);
    if (segLen < 1) continue;
    const segAngle = Math.atan2(dy, dx);
    const ux = dx / segLen;
    const uy = dy / segLen;
    const isSlope = Math.abs(segAngle) > 0.02;

    if (!glActive) {
      const tileStep = 250;
      for (let d = 0; d < segLen; d += tileStep) {
        const drawW = Math.min(256, segLen - d + 8);
        const wx = a.x + ux * d;
        const wy = BASE_GROUND_Y + a.y + uy * d;
        if (wx + drawW < cameraX - 280 || wx > cameraX + canvas.width + 280) continue;

        const tileIdx = Math.floor(wx / 256) + sIdx * 3;
        const floorKey = isSlope ? "floor" : getFloorTileKey(tileIdx);
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate(segAngle);
        if (isReady(floorKey)) {
          ctx.drawImage(sprites[floorKey], -2, -8, drawW, 108);
        } else {
          ctx.fillStyle = "#222930";
          ctx.fillRect(0, 0, drawW, 100);
          ctx.fillStyle = "#36414b";
          ctx.fillRect(0, 0, drawW, 8);
          ctx.fillStyle = "#14191e";
          ctx.fillRect(24, 22, Math.max(0, drawW - 48), 12);
        }
        ctx.restore();
      }
    }

    // Мягкий затемняющий градиент по верхней кромке пола вдоль каждого сегмента (сглаживает стыки)
    if (!glActive || renderMode !== 1) {
      ctx.save();
      ctx.translate(a.x, BASE_GROUND_Y + a.y);
      ctx.rotate(segAngle);
      const topGrad = ctx.createLinearGradient(0, -10, 0, 26);
      topGrad.addColorStop(0, glActive ? "rgba(7, 10, 13, 0.32)" : "rgba(7, 10, 13, 0.56)");
      topGrad.addColorStop(0.42, glActive ? "rgba(7, 10, 13, 0.14)" : "rgba(7, 10, 13, 0.22)");
      topGrad.addColorStop(1, "rgba(7, 10, 13, 0)");
      ctx.fillStyle = topGrad;
      ctx.fillRect(-4, -10, segLen + 8, 36);
      ctx.restore();
    }
  }
}

// Глубокая шахта-бездна под фермой пола с тёплым янтарно-оранжевым underglow, восходящей дымкой и силуэтами кабелей
function drawTerrainStructure() {
  const pts = currentLevel.floorProfile;
  if (!pts || pts.length < 2) return;

  const viewLeft = cameraX - 180;
  const viewRight = cameraX + canvas.width + 180;
  const bottomY = cameraY + canvas.height + 220;
  const topY = cameraY - 220;
  const underPulse = 0.88 + 0.12 * Math.sin(time * 1.65);

  ctx.save();

  // 1) Полигон бездны под мостом/фермой пола (от getGroundY + 50 до нижнего края кадра)
  ctx.beginPath();
  ctx.moveTo(pts[0].x - 200, bottomY);
  ctx.lineTo(pts[0].x - 200, BASE_GROUND_Y + pts[0].y + 50);
  for (let i = 0; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, BASE_GROUND_Y + pts[i].y + 50);
  }
  const lastPt = pts[pts.length - 1];
  ctx.lineTo(lastPt.x + 200, BASE_GROUND_Y + lastPt.y + 50);
  ctx.lineTo(lastPt.x + 200, bottomY);
  ctx.closePath();

  // Глубокая янтарно-оранжевая шахта-бездна снизу (контрастирует с холодным индиго верхнего коридора)
  const deckY = (wx) => getGroundY(wx) + 52;
  const midViewX = cameraX + canvas.width * 0.5;
  const refDeckY = Math.min(deckY(viewLeft), deckY(midViewX), deckY(viewRight)) - 2;
  const chasmBottomY = cameraY + canvas.height + 26;
  const chasmGrad = ctx.createLinearGradient(0, refDeckY, 0, chasmBottomY);
  if (escapeMode) {
    chasmGrad.addColorStop(0.00, "#0b070c");
    chasmGrad.addColorStop(0.28, "#3a100c");
    chasmGrad.addColorStop(0.66, "#a8240c");
    chasmGrad.addColorStop(1.00, "#ff551a");
  } else {
    chasmGrad.addColorStop(0.00, "#070a12");
    chasmGrad.addColorStop(0.24, "#24110b");
    chasmGrad.addColorStop(0.58, "#8a320c");
    chasmGrad.addColorStop(0.86, "#df5c14");
    chasmGrad.addColorStop(1.00, "#ff922e");
  }
  ctx.fillStyle = chasmGrad;
  ctx.fill();

  // Обрезка по зоне шахты под мостом для слоёв глубины, дымки, кабелей, опор и укосин
  ctx.save();
  ctx.clip();

  // 1a) Вторичные локальные очаги оранжевого зарева в глубине шахты
  const glowStep = 340;
  const gStart = Math.floor(Math.max(0, viewLeft - 120) / glowStep) * glowStep;
  const gEnd = Math.ceil(Math.min(worldWidth + 120, viewRight + 120) / glowStep) * glowStep;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let gx = gStart; gx <= gEnd; gx += glowStep) {
    const gy = getGroundY(gx);
    const localPulse = (0.78 + 0.22 * Math.sin(time * 1.4 + gx * 0.013)) * underPulse;
    const rad = 220 + (Math.abs(gx * 13) % 70);
    const hotY = Math.min(cameraY + canvas.height + 28, gy + 152);
    const core = ctx.createRadialGradient(gx, hotY, 12, gx, hotY, rad);
    core.addColorStop(0, `rgba(255, 168, 62, ${(0.56 * localPulse).toFixed(3)})`);
    core.addColorStop(0.42, `rgba(235, 86, 18, ${(0.34 * localPulse).toFixed(3)})`);
    core.addColorStop(1, "rgba(180, 42, 8, 0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(gx, hotY, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // 1b) Восходящая янтарная дымка/пар из шахты (анимированные слои steamPuffSprites)
  const mistSpacing = 175;
  const mStart = Math.floor(Math.max(0, viewLeft - 90) / mistSpacing);
  const mEnd = Math.ceil(Math.min(worldWidth + 90, viewRight + 90) / mistSpacing);
  for (let mi = mStart; mi <= mEnd; mi++) {
    const mxBase = mi * mistSpacing;
    const gy = getGroundY(mxBase);
    for (let k = 0; k < 2; k++) {
      const cycle = ((time * (0.14 + k * 0.05) + mi * 0.37 + k * 0.53) % 1 + 1) % 1;
      const mx = mxBase + Math.sin(time * 0.6 + mi * 1.9 + k * 3.1) * 26;
      const my = gy + 150 - cycle * 110;
      const r = 46 + cycle * 44;
      const a = Math.sin(cycle * Math.PI) * 0.24 * underPulse;
      drawTintedSteamPuff(
        ctx,
        Math.abs(mi + k),
        mx,
        my,
        r,
        cycle * 1.4 + mi,
        255,
        escapeMode ? 88 : 138,
        escapeMode ? 32 : 48,
        a
      );
    }
  }
  ctx.restore();

  // 1c) Широкие пролёты моста: сначала дальние опоры и КАБЕЛИ (строго позади колонн и укосин!)
  const pillarSpacing = 390;
  const pillarHalfW = 16;
  const pStart = Math.floor(Math.max(-pillarSpacing, viewLeft - pillarSpacing) / pillarSpacing) * pillarSpacing;
  const pEnd = Math.ceil(Math.min(worldWidth + pillarSpacing, viewRight + pillarSpacing) / pillarSpacing) * pillarSpacing;

  // Дальние силуэтные балки в глубине шахты (привязаны к реальной высоте deckY(farX))
  for (let px = pStart; px <= pEnd; px += pillarSpacing) {
    const farX = px + pillarSpacing * 0.48;
    const farTop = deckY(farX) - 2;
    ctx.fillStyle = "rgba(16, 10, 12, 0.38)";
    ctx.fillRect(farX - 10, farTop, 20, bottomY - farTop);
  }

  // Сбор точек монтажных хомутов, чтобы нарисовать их строго поверх стыков кабелей с опорами и плитой
  const pillarClamps = [];
  const deckClamps = [];

  // Провисшие кабели (строго привязаны с ОБОИХ концов к реальным опорам или нижней грани плиты/рампы)
  for (let px = pStart; px < pEnd; px += pillarSpacing) {
    const nextX = px + pillarSpacing;
    const x1 = px + pillarHalfW - 2;
    const x2 = nextX - pillarHalfW + 2;
    const deck1 = deckY(x1);
    const deck2 = deckY(x2);

    // Проверка фактической высоты нижней грани вдоль пролёта (чтобы на переломах рамп кабель не касался плиты)
    const maxSpanDeck = Math.max(
      deckY(x1 + (x2 - x1) * 0.25),
      deckY(x1 + (x2 - x1) * 0.50),
      deckY(x1 + (x2 - x1) * 0.75)
    );
    const baseSag = 28 + (Math.abs(px * 7) % 16);

    // Кабель 1: толстая силовая магистраль между правой гранью опоры px и левой гранью опоры nextX
    const c1y1 = deck1 + 16;
    const c1y2 = deck2 + 16;
    const sag1 = baseSag + Math.max(0, maxSpanDeck + 20 - Math.max(c1y1, c1y2));
    drawCatenaryCable(x1, c1y1, x2, c1y2, {
      sag: sag1,
      thickness: 5.2,
      base: "#06080d",
      highlight: "rgba(255, 148, 56, 0.40)",
      shadow: false,
      grommets: false,
    });
    pillarClamps.push({ x: px + pillarHalfW, y: c1y1, side: 1, h: 11 });
    pillarClamps.push({ x: nextX - pillarHalfW, y: c1y2, side: -1, h: 11 });

    // Кабель 2: нижний провисающий жгут от опоры к опоре
    const c2y1 = deck1 + 32;
    const c2y2 = deck2 + 32;
    const sag2 = baseSag + 20 + Math.max(0, maxSpanDeck + 32 - Math.max(c2y1, c2y2));
    drawCatenaryCable(x1, c2y1, x2, c2y2, {
      sag: sag2,
      biasX: 22,
      thickness: 3.1,
      base: "#080b12",
      highlight: "rgba(255, 124, 42, 0.30)",
      shadow: false,
      grommets: false,
    });
    pillarClamps.push({ x: px + pillarHalfW, y: c2y1, side: 1, h: 8 });
    pillarClamps.push({ x: nextX - pillarHalfW, y: c2y2, side: -1, h: 8 });

    // Кабель 3: технологическая ветка от монтажного узла на нижней грани плиты/рампы строго до соседней опоры
    const dx1 = px + pillarSpacing * 0.48;
    const dy1 = deckY(dx1) + 2;
    const dy2 = deck2 + 24;
    const subMidDeck = deckY((dx1 + x2) * 0.5);
    const sag3 = 20 + Math.max(0, subMidDeck + 16 - Math.max(dy1, dy2));
    drawCatenaryCable(dx1, dy1, x2, dy2, {
      sag: sag3,
      thickness: 2.5,
      base: "#07090f",
      highlight: "rgba(255, 134, 48, 0.30)",
      shadow: false,
      grommets: false,
    });
    deckClamps.push({ x: dx1, y: dy1, angle: getGroundAngle(dx1) });
    pillarClamps.push({ x: nextX - pillarHalfW, y: dy2, side: -1, h: 7 });
  }

  // 1d) Вертикальные опоры и диагональные укосины (строго ПОВЕРХ кабелей, точно по геометрии рамп и переломов)
  const gussetW = 48;
  const gussetThick = 10;
  for (let px = pStart; px <= pEnd; px += pillarSpacing) {
    const lx = px - pillarHalfW;
    const rx = px + pillarHalfW;
    const topL = deckY(lx) - 2;
    const topR = deckY(rx) - 2;
    const topMin = Math.min(topL, topR);
    if (bottomY <= topMin) continue;

    // 1) Диагональные укосины: точные 4-точечные полигоны, верхние концы упираются строго в фактическую нижнюю грань плиты/рампы
    // Левая укосина
    const gxOuterL = lx - gussetW;
    const gxInnerL = lx - gussetW + gussetThick + 2;
    const gyOuterL = deckY(gxOuterL);
    const gyInnerL = deckY(gxInnerL);
    const gyPillarBotL = Math.max(deckY(lx) + 46, gyOuterL + 26);
    const gyPillarTopL = gyPillarBotL - gussetThick - 2;

    ctx.fillStyle = "#07090f";
    ctx.beginPath();
    ctx.moveTo(gxOuterL, gyOuterL);
    ctx.lineTo(gxInnerL, gyInnerL);
    ctx.lineTo(lx + 1, gyPillarTopL);
    ctx.lineTo(lx + 1, gyPillarBotL);
    ctx.closePath();
    ctx.fill();

    // Мягкий приглушённый рефлекс только по нижней грани левой укосины
    ctx.strokeStyle = `rgba(255, 126, 44, ${(0.18 * underPulse).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(gxOuterL + 1, gyOuterL + 1.5);
    ctx.lineTo(lx, gyPillarBotL - 0.5);
    ctx.stroke();

    // Правая укосина
    const gxOuterR = rx + gussetW;
    const gxInnerR = rx + gussetW - gussetThick - 2;
    const gyOuterR = deckY(gxOuterR);
    const gyInnerR = deckY(gxInnerR);
    const gyPillarBotR = Math.max(deckY(rx) + 46, gyOuterR + 26);
    const gyPillarTopR = gyPillarBotR - gussetThick - 2;

    ctx.fillStyle = "#07090f";
    ctx.beginPath();
    ctx.moveTo(gxOuterR, gyOuterR);
    ctx.lineTo(gxInnerR, gyInnerR);
    ctx.lineTo(rx - 1, gyPillarTopR);
    ctx.lineTo(rx - 1, gyPillarBotR);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `rgba(255, 126, 44, ${(0.18 * underPulse).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(gxOuterR - 1, gyOuterR + 1.5);
    ctx.lineTo(rx, gyPillarBotR - 0.5);
    ctx.stroke();

    // 2) Тело вертикальной колонны — верхняя грань точно повторяет уклон/излом плиты между lx и rx
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(lx, bottomY);
    ctx.lineTo(lx, topL);
    for (let k = 0; k < pts.length; k++) {
      if (pts[k].x > lx && pts[k].x < rx) {
        ctx.lineTo(pts[k].x, BASE_GROUND_Y + pts[k].y + 50);
      }
    }
    ctx.lineTo(rx, topR);
    ctx.lineTo(rx, bottomY);
    ctx.closePath();

    ctx.fillStyle = "#07090f";
    ctx.fill();
    ctx.clip();

    // Мягкий объёмный оранжевый рефлекс снизу по боковым фаскам колонны (без резкой одинаковой обводки)
    const h = bottomY - topMin;
    const leftBounce = ctx.createLinearGradient(lx, 0, lx + 10, 0);
    leftBounce.addColorStop(0, `rgba(255, 118, 38, ${(0.22 * underPulse).toFixed(3)})`);
    leftBounce.addColorStop(0.45, `rgba(220, 82, 20, ${(0.08 * underPulse).toFixed(3)})`);
    leftBounce.addColorStop(1, "rgba(220, 82, 20, 0)");
    ctx.fillStyle = leftBounce;
    ctx.fillRect(lx, topMin, 10, h);

    const rightBounce = ctx.createLinearGradient(rx, 0, rx - 10, 0);
    rightBounce.addColorStop(0, `rgba(255, 118, 38, ${(0.22 * underPulse).toFixed(3)})`);
    rightBounce.addColorStop(0.45, `rgba(220, 82, 20, ${(0.08 * underPulse).toFixed(3)})`);
    rightBounce.addColorStop(1, "rgba(220, 82, 20, 0)");
    ctx.fillStyle = rightBounce;
    ctx.fillRect(rx - 10, topMin, 10, h);

    // Мягкая тень под плитой в верхней части колонны, чтобы рефлекс плавно затухал кверху
    const topShade = ctx.createLinearGradient(0, topMin, 0, topMin + 46);
    topShade.addColorStop(0, "rgba(4, 6, 11, 0.88)");
    topShade.addColorStop(0.65, "rgba(4, 6, 11, 0.36)");
    topShade.addColorStop(1, "rgba(4, 6, 11, 0)");
    ctx.fillStyle = topShade;
    ctx.fillRect(lx, topMin, rx - lx, 46);
    ctx.restore();
  }

  // 1e) Маленькие тёмные монтажные хомуты в точках входа кабелей в опоры и нижнюю грань бетонной плиты
  for (let i = 0; i < pillarClamps.length; i++) {
    const cl = pillarClamps[i];
    const cx = cl.side > 0 ? cl.x - 2 : cl.x - 5;
    const cy = cl.y - cl.h * 0.5;
    ctx.fillStyle = "#04060a";
    ctx.fillRect(cx, cy, 7, cl.h);
    ctx.fillStyle = "rgba(48, 56, 68, 0.45)";
    ctx.fillRect(cx + 1, cy + 1, 5, 1.5);
  }
  for (let i = 0; i < deckClamps.length; i++) {
    const dc = deckClamps[i];
    ctx.save();
    ctx.translate(dc.x, dc.y);
    ctx.rotate(dc.angle);
    ctx.fillStyle = "#04060a";
    ctx.fillRect(-8, -3, 16, 8);
    ctx.fillStyle = "rgba(255, 134, 48, 0.20)";
    ctx.fillRect(-7, 4, 14, 1.2);
    ctx.restore();
  }

  // Восходящая мягкая янтарная дымка поверх опор (объединяет бездну воздухом)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const topHazeGrad = ctx.createLinearGradient(0, refDeckY + 4, 0, chasmBottomY);
  topHazeGrad.addColorStop(0, `rgba(255, 118, 34, ${(0.06 * underPulse).toFixed(3)})`);
  topHazeGrad.addColorStop(0.55, `rgba(255, 126, 38, ${(0.18 * underPulse).toFixed(3)})`);
  topHazeGrad.addColorStop(1, `rgba(255, 168, 66, ${(0.34 * underPulse).toFixed(3)})`);
  ctx.fillStyle = topHazeGrad;
  ctx.fillRect(viewLeft, refDeckY, viewRight - viewLeft, bottomY - refDeckY);
  ctx.restore();

  // Тёмная нижняя стальная балка-перекрытие под плитой пола + мягкий тёплый янтарный отсвет снизу
  ctx.strokeStyle = "#06090f";
  ctx.lineWidth = 13;
  ctx.lineJoin = "bevel";
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i].x;
    const y = BASE_GROUND_Y + pts[i].y + 52;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.strokeStyle = `rgba(255, 140, 52, ${(0.36 * underPulse).toFixed(3)})`;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i].x;
    const y = BASE_GROUND_Y + pts[i].y + 58;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.restore();

  // Мягкий тёплый янтарный засвет-отблеск, слегка переползающий на край нижней кромки моста
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.strokeStyle = `rgba(255, 124, 38, ${(0.22 * underPulse).toFixed(3)})`;
  ctx.lineWidth = 14;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i].x;
    const y = BASE_GROUND_Y + pts[i].y + 54;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  // 2) Индустриальные ограждения / боковые отбойники и сигнальные кромки вдоль наклонных рамп
  for (let sIdx = 0; sIdx < pts.length - 1; sIdx++) {
    const a = pts[sIdx];
    const b = pts[sIdx + 1];
    if (b.x < viewLeft || a.x > viewRight) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (Math.abs(dy) < 12) continue;

    const segLen = Math.hypot(dx, dy);
    const segAngle = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(a.x, BASE_GROUND_Y + a.y);
    ctx.rotate(segAngle);

    // Задние низкие стойки и поручень безопасности вдоль рампы
    const postStep = 64;
    ctx.fillStyle = "#182028";
    for (let d = 14; d < segLen - 10; d += postStep) {
      ctx.fillRect(d - 3, -32, 6, 32);
    }
    ctx.fillStyle = "#2a3742";
    ctx.fillRect(0, -34, segLen, 5);
    ctx.fillStyle = "rgba(212, 167, 44, 0.55)";
    ctx.fillRect(0, -34, segLen, 1.8);

    // Боковая стальная балка-отбойник у основания рампы
    ctx.fillStyle = "#151c22";
    ctx.fillRect(0, -5, segLen, 10);
    ctx.fillStyle = "rgba(212, 167, 44, 0.48)";
    for (let d = 10; d < segLen - 14; d += 36) {
      ctx.fillRect(d, -3, 18, 4);
    }
    ctx.restore();
  }

  // 3) Массивная верхняя железобетонная плита потолка (оформляет замкнутый инженерный тоннель)
  ctx.beginPath();
  ctx.moveTo(pts[0].x - 200, topY);
  ctx.lineTo(lastPt.x + 200, topY);
  ctx.lineTo(lastPt.x + 200, BASE_GROUND_Y + lastPt.y - CORRIDOR_HEIGHT - 36);
  for (let i = pts.length - 1; i >= 0; i--) {
    ctx.lineTo(pts[i].x, BASE_GROUND_Y + pts[i].y - CORRIDOR_HEIGHT - 36);
  }
  ctx.lineTo(pts[0].x - 200, BASE_GROUND_Y + pts[0].y - CORRIDOR_HEIGHT - 36);
  ctx.closePath();

  const ceilGrad = ctx.createLinearGradient(0, topY, 0, cameraY + 120);
  ceilGrad.addColorStop(0, "#05070a");
  ceilGrad.addColorStop(0.7, "#0b1016");
  ceilGrad.addColorStop(1, "#141c24");
  ctx.fillStyle = ceilGrad;
  ctx.fill();

  // Стальная балка-карниз по нижней кромке потолка, повторяющая изломы рельефа
  ctx.strokeStyle = "#222e39";
  ctx.lineWidth = 8;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i].x;
    const y = BASE_GROUND_Y + pts[i].y - CORRIDOR_HEIGHT - 34;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.strokeStyle = "rgba(92, 130, 152, 0.20)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i].x;
    const y = BASE_GROUND_Y + pts[i].y - CORRIDOR_HEIGHT - 30;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.restore();
}

// --- Этап 2: Влажный/маслянистый блик по полу и наклонным рампам (учитывает getGroundY) ---
function drawFloorSpecularity(glActive) {
  if (glActive && renderMode !== 0) return;
  const pts = currentLevel.floorProfile;
  if (!pts || pts.length < 2) return;

  const viewLeft = cameraX - 260;
  const viewRight = cameraX + canvas.width + 260;
  const emergencyPulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 6.5));
  const overloadActive = isCoreOverloadActive();
  const overloadPulse = overloadActive
    ? (0.62 + 0.38 * (0.5 + 0.5 * Math.sin(time * (coreOverload && coreOverload.temp > 75 ? 5.6 : 3.2))))
    : 1.0;

  // Собираем список световых пятен на поверхности пола/рамп (worldX, halfW, rgb, alpha)
  const reflections = [];
  const [lr, lg, lb] = currentLevel.lampColor;
  const lampR = Math.round(lr * 255);
  const lampG = Math.round(lg * 255);
  const lampB = Math.round(lb * 255);
  const isEmerg = currentLevel.lightingTheme === "emergency_corridor";

  // 1) Потолочные лампы
  for (let i = 0; i < lamps.length; i++) {
    const lamp = lamps[i];
    if (lamp.x < viewLeft || lamp.x > viewRight) continue;
    if (!escapeMode && lamp.isDark) continue;
    const inArena = coreOverload && lamp.x >= coreOverload.startX - 80;
    const bMult = escapeMode ? emergencyPulse : lamp.brightness;
    if (bMult <= 0.04) continue;

    let rgb = `${lampR}, ${lampG}, ${lampB}`;
    let alpha = (isEmerg ? 0.24 : 0.20) * bMult;
    let hw = isEmerg ? 145 : 210;
    if (escapeMode || (inArena && overloadActive)) {
      rgb = "242, 46, 52";
      alpha = 0.26 * (inArena && overloadActive ? overloadPulse : emergencyPulse);
      hw = 185;
    } else if (inArena && isCoreStabilized()) {
      rgb = "92, 234, 240";
      alpha = 0.21;
    }
    reflections.push({ x: lamp.x, hw, rgb, alpha });
  }

  // 2) Диагональные и янтарные объёмные лучи (в точке падения на пол)
  if (!escapeMode && Array.isArray(currentLevel.volumetricShafts)) {
    for (const sh of currentLevel.volumetricShafts) {
      const hitX = sh.x + sh.slant;
      if (hitX < viewLeft || hitX > viewRight) continue;
      const ug = Math.max(0, Math.min(1, (getFloorOffsetY(sh.x) - 35) / 75));
      const fade = sh.underground ? 0.72 : (1.0 - ug * 0.58);
      if (fade <= 0.05) continue;
      const p = sh.corePulse ? (overloadActive ? overloadPulse : 0.35) : 1.0;
      reflections.push({
        x: hitX,
        hw: sh.width * 0.92,
        rgb: sh.rgb,
        alpha: sh.alpha * 1.45 * fade * p,
      });
    }
  }

  // 3) Аварийные красные рефлексы в Sector 11
  if (isEmerg && Array.isArray(currentLevel.emergencyBeacons)) {
    for (let i = 0; i < currentLevel.emergencyBeacons.length; i++) {
      const bx = currentLevel.emergencyBeacons[i];
      if (bx < viewLeft || bx > viewRight) continue;
      const wave = overloadActive
        ? (0.55 + 0.45 * Math.sin(time * 4.2 + i * 0.85))
        : (0.40 + 0.60 * Math.pow(0.5 + 0.5 * Math.sin(time * 2.15 + i * 1.6), 1.6));
      reflections.push({
        x: bx,
        hw: 155,
        rgb: "238, 36, 46",
        alpha: (overloadActive ? 0.28 : 0.19) * wave,
      });
    }
  }

  // 4) Сканеры патрульных дронов (отблеск только в открытой точке касания пола, не сквозь укрытия)
  for (const d of drones) {
    if (d.aimX < viewLeft || d.aimX > viewRight) continue;
    const lens = getDroneLensPos(d);
    const aimGy = getGroundY(d.aimX);
    const centerHit = escapeMode
      ? { x: d.aimX, y: aimGy, hitCrate: false }
      : castRayAgainstCrates(lens.x, lens.y, d.aimX, aimGy);
    if (centerHit.hitCrate) continue;
    const rgb = d.state === "SUSPICIOUS" ? "242, 194, 76" : "250, 42, 42";
    const alpha = d.state === "ALERT" || escapeMode ? 0.36 : 0.25;
    reflections.push({ x: centerHit.x, hw: d.coneW * 0.66, rgb, alpha });
  }

  // 5) Конусы стационарных камер наблюдения
  for (const cam of securityCameras) {
    if (cam.disabledTimer > 0) continue;
    const dy = Math.sin(cam.angle);
    if (dy <= 0.05) continue;
    const dx = Math.cos(cam.angle);
    const estGy = getGroundY(cam.x + dx * 220);
    const dist = Math.min(cam.range, Math.max(30, (estGy - cam.y) / dy));
    const gx = cam.x + dx * dist;
    if (gx < viewLeft || gx > viewRight) continue;
    const hit = escapeMode
      ? { x: gx, y: getGroundY(gx), hitCrate: false }
      : castRayAgainstCrates(cam.x, cam.y, gx, getGroundY(gx));
    if (hit.hitCrate) continue;
    const isRed = cam.seeingPlayer || escapeMode;
    reflections.push({
      x: hit.x,
      hw: 125,
      rgb: isRed ? "255, 42, 42" : "238, 172, 54",
      alpha: cam.seeingPlayer ? 0.34 : 0.22,
    });
  }

  // 6) Прожектор ИИ-надзирателя в Зале Ядра
  if (overloadActive && coreOverload) {
    const ovHit = castRayAgainstShields(
      coreOverload.overseerX,
      coreOverload.overseerY,
      coreOverload.aimX,
      getGroundY(coreOverload.aimX)
    );
    if (!ovHit.hitShield) {
      reflections.push({
        x: ovHit.x,
        hw: coreOverload.coneW * 0.72,
        rgb: "255, 34, 84",
        alpha: 0.40 * overloadPulse,
      });
    }
  }

  // 7) Оптика SV-09, станции KEF-934, жёлтые Data Cores и активные лазерные барьеры (цветной рефлекс на полу)
  if (!player.inTunnel && !player.hiding) {
    reflections.push({
      x: player.x + player.facing * 24,
      hw: 102,
      rgb: player.boosting ? "180, 228, 252" : "92, 238, 248",
      alpha: 0.24,
    });
  }
  for (const st of stations) {
    if (st.x < viewLeft || st.x > viewRight) continue;
    const stPulse = 0.84 + 0.16 * Math.sin(time * (st.done ? 3 : 6));
    let stRgb = st.done ? "74, 236, 118" : "78, 232, 224";
    let stAlpha = (st.done ? 0.34 : 0.28) * stPulse;
    if (st.hacking || st.flashTimer > 0) {
      stRgb = st.flashColor === "red" ? "255, 58, 52" : (st.flashColor === "green" ? "74, 244, 128" : "255, 152, 46");
      stAlpha = 0.44;
    }
    reflections.push({ x: st.x, hw: 165, rgb: stRgb, alpha: stAlpha });
  }
  for (const dc of dataCores) {
    if (dc.collected || dc.inTunnel) continue;
    if (dc.x < viewLeft || dc.x > viewRight) continue;
    const shimmer = 0.5 + 0.5 * Math.sin(time * 4.5 + dc.bobPhase);
    reflections.push({
      x: dc.x,
      hw: 135,
      rgb: "255, 214, 78",
      alpha: 0.32 + 0.14 * shimmer,
    });
  }
  for (const lg of laserGates) {
    if (lg.power <= 0.05) continue;
    if (lg.x < viewLeft || lg.x > viewRight) continue;
    reflections.push({
      x: lg.x,
      hw: 130,
      rgb: `${Math.round(lg.rgb.r * 255)}, ${Math.round(lg.rgb.g * 255)}, ${Math.round(lg.rgb.b * 255)}`,
      alpha: 0.34 * lg.power,
    });
  }

  if (reflections.length === 0) return;

  ctx.save();
  ctx.globalCompositeOperation = "screen";

  for (let sIdx = 0; sIdx < pts.length - 1; sIdx++) {
    const a = pts[sIdx];
    const b = pts[sIdx + 1];
    if (b.x < viewLeft || a.x > viewRight) continue;

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const segLen = Math.hypot(dx, dy);
    if (segLen < 1) continue;
    const segAngle = Math.atan2(dy, dx);
    const cosA = dx / segLen;
    const sinA = dy / segLen;

    ctx.save();
    ctx.translate(a.x, BASE_GROUND_Y + a.y);
    ctx.rotate(segAngle);
    ctx.beginPath();
    ctx.rect(-2, -3, segLen + 4, 42);
    ctx.clip();

    for (let rIdx = 0; rIdx < reflections.length; rIdx++) {
      const ref = reflections[rIdx];
      // Проекция точки на текущий сегмент пола/рампы
      const rx = ref.x - a.x;
      const ry = getGroundY(ref.x) - (BASE_GROUND_Y + a.y);
      const localX = rx * cosA + ry * sinA;
      if (localX + ref.hw < -20 || localX - ref.hw > segLen + 20) continue;

      // Размытый маслянистый блик по поверхности бетона
      const rad = ref.hw;
      const boostA = Math.min(0.68, ref.alpha * 1.24);
      ctx.save();
      ctx.translate(localX, 5);
      ctx.scale(1, 0.22);
      const sheen = ctx.createRadialGradient(0, 0, rad * 0.06, 0, 0, rad);
      sheen.addColorStop(0, `rgba(${ref.rgb}, ${(boostA * 0.96).toFixed(3)})`);
      sheen.addColorStop(0.42, `rgba(${ref.rgb}, ${(boostA * 0.46).toFixed(3)})`);
      sheen.addColorStop(1, `rgba(${ref.rgb}, 0)`);
      ctx.fillStyle = sheen;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Острая тонкая влажная кромка вдоль верхней плоскости бетона (эффект сырого/маслянистого пола)
      const edgeGrad = ctx.createLinearGradient(localX - rad * 0.78, 0, localX + rad * 0.78, 0);
      edgeGrad.addColorStop(0, `rgba(${ref.rgb}, 0)`);
      edgeGrad.addColorStop(0.32, `rgba(${ref.rgb}, ${(boostA * 0.62).toFixed(3)})`);
      edgeGrad.addColorStop(0.50, `rgba(255, 255, 255, ${(boostA * 0.52).toFixed(3)})`);
      edgeGrad.addColorStop(0.68, `rgba(${ref.rgb}, ${(boostA * 0.62).toFixed(3)})`);
      edgeGrad.addColorStop(1, `rgba(${ref.rgb}, 0)`);
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(localX - rad * 0.78, -1, rad * 1.56, 3.4);

      // Прерывистые микро-полосы влажных луж на бетоне (детерминированная фактура шероховатости)
      const streakBase = Math.floor((ref.x - rad * 0.65) / 54) * 54;
      for (let wx = streakBase; wx <= ref.x + rad * 0.65; wx += 54) {
        const hash = Math.abs(Math.sin(wx * 0.071 + sIdx * 2.3));
        if (hash < 0.36) continue;
        const distNorm = Math.abs(wx - ref.x) / Math.max(1, rad * 0.72);
        if (distNorm >= 1) continue;
        const lx = (wx - a.x) * cosA + (getGroundY(wx) - (BASE_GROUND_Y + a.y)) * sinA;
        const sw = 18 + hash * 28;
        const sy = 5 + (hash * 14);
        const sa = (1 - distNorm) * ref.alpha * 0.45;
        ctx.fillStyle = `rgba(${ref.rgb}, ${sa.toFixed(3)})`;
        ctx.fillRect(lx - sw * 0.5, sy, sw, 2.2);
      }
    }

    ctx.restore();
  }

  ctx.restore();
}

// --- Этап 2: Объёмные лучи (Diagonal God-Rays, Amber Backlight & Emergency Fluorescents) ---
function drawVolumetricShafts(glActive) {
  if (glActive && renderMode !== 0) return;
  const shafts = currentLevel.volumetricShafts;
  if (!Array.isArray(shafts) || shafts.length === 0) return;

  const theme = currentLevel.lightingTheme;
  const overloadActive = isCoreOverloadActive();
  const overloadPulse = overloadActive
    ? (0.62 + 0.38 * (0.5 + 0.5 * Math.sin(time * (coreOverload && coreOverload.temp > 75 ? 5.6 : 3.2))))
    : 1.0;

  ctx.save();
  ctx.globalCompositeOperation = "screen";

  for (let sIdx = 0; sIdx < shafts.length; sIdx++) {
    const sh = shafts[sIdx];
    const minX = Math.min(sh.x, sh.x + sh.slant) - sh.width;
    const maxX = Math.max(sh.x, sh.x + sh.slant) + sh.width;
    if (maxX < cameraX - 180 || minX > cameraX + canvas.width + 180) continue;

    const topY = getCeilingY(sh.x) - 18;
    const botX = sh.x + sh.slant;
    const botY = getGroundY(botX);
    const ug = Math.max(0, Math.min(1, (getFloorOffsetY(sh.x) - 35) / 75));
    const ugFade = sh.underground ? 0.78 : (1.0 - ug * 0.52);
    if (ugFade <= 0.04) continue;

    // Лёгкое живое дыхание светового объёма (не мерцание, а плавный дрейф пыли в луче)
    const drift = 0.90 + 0.10 * Math.sin(time * 0.65 + sIdx * 1.7);
    let alpha = sh.alpha * ugFade * drift;
    let rgb = sh.rgb;
    if (escapeMode) {
      rgb = "228, 42, 48";
      alpha *= 0.68 + 0.32 * (0.5 + 0.5 * Math.sin(time * 6.5));
    } else if (sh.corePulse) {
      alpha *= overloadActive ? (1.15 * overloadPulse) : 0.32;
    } else if (theme === "emergency_corridor" && overloadActive) {
      alpha *= (0.72 + 0.28 * overloadPulse);
    }

    const topHalf = sh.width * 0.38;
    const botHalf = sh.width * 0.76;

    // 10 плавно перекрывающихся Гауссовых слоёв (без заметных полос-клиньев и ступенек)
    const shaftSteps = 10;
    for (let li = 0; li < shaftSteps; li++) {
      const t = li / (shaftSteps - 1); // 0 (широкий внешний) -> 1 (узкое мягкое ядро)
      const ws = 1.85 - t * 1.38;
      const gauss = Math.exp(-Math.pow((1 - t) * 1.45, 2));
      const la = alpha * (0.045 + 0.135 * gauss);
      const g = ctx.createLinearGradient(sh.x, topY, botX, botY);
      g.addColorStop(0.00, `rgba(${rgb}, ${(la * 0.90).toFixed(4)})`);
      g.addColorStop(0.28, `rgba(${rgb}, ${(la * 0.62).toFixed(4)})`);
      g.addColorStop(0.58, `rgba(${rgb}, ${(la * 0.28).toFixed(4)})`);
      g.addColorStop(0.84, `rgba(${rgb}, ${(la * 0.06).toFixed(4)})`);
      g.addColorStop(1.00, `rgba(${rgb}, 0)`);

      const bl = botX - botHalf * ws;
      const br = botX + botHalf * ws;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(sh.x - topHalf * ws, topY);
      ctx.lineTo(sh.x + topHalf * ws, topY);
      ctx.lineTo(br, getGroundY(br));
      ctx.lineTo(bl, getGroundY(bl));
      ctx.closePath();
      ctx.fill();
    }

    // Лёгкая дрейфующая дымка внутри объёмного луча (очень мягко, без повторяемого паттерна точек)
    if (!beamNoisePattern && beamNoiseCanvas) {
      beamNoisePattern = ctx.createPattern(beamNoiseCanvas, "repeat");
    }
    if (beamNoisePattern) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sh.x - topHalf * 1.15, topY);
      ctx.lineTo(sh.x + topHalf * 1.15, topY);
      ctx.lineTo(botX + botHalf * 1.15, getGroundY(botX + botHalf * 1.15));
      ctx.lineTo(botX - botHalf * 1.15, getGroundY(botX - botHalf * 1.15));
      ctx.closePath();
      ctx.clip();
      ctx.globalAlpha = Math.min(0.055, alpha * 0.32);
      const nShiftX = (time * 6 + sIdx * 31) % 128;
      const nShiftY = (time * 10 + sIdx * 19) % 128;
      ctx.translate(nShiftX, nShiftY);
      ctx.scale(2.2, 2.2);
      ctx.fillStyle = beamNoisePattern;
      ctx.fillRect((Math.min(sh.x, botX) - sh.width * 1.4 - nShiftX) / 2.2, (topY - nShiftY) / 2.2, (Math.abs(sh.slant) + sh.width * 2.8) / 2.2, ((botY - topY) + 120) / 2.2);
      ctx.restore();
    }

    // В Sector 10: тёмные прорези теней от вертикальных балок-переплётов проёма, режущие янтарный луч
    if (sh.mullionBars && !escapeMode) {
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      const barGrad = ctx.createLinearGradient(sh.x, topY, botX, botY);
      barGrad.addColorStop(0, "rgba(7, 10, 13, 0.34)");
      barGrad.addColorStop(0.7, "rgba(7, 10, 13, 0.14)");
      barGrad.addColorStop(1, "rgba(7, 10, 13, 0)");
      ctx.fillStyle = barGrad;
      for (const frac of [-0.28, 0.24]) {
        const tx = sh.x + topHalf * frac;
        const bx = botX + botHalf * frac;
        ctx.beginPath();
        ctx.moveTo(tx - 9, topY);
        ctx.lineTo(tx + 9, topY);
        ctx.lineTo(bx + 16, botY);
        ctx.lineTo(bx - 16, botY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Сектор 11: агрессивные красные аварийные настенные рефлексы (мягкая пульсация при Core Overload)
  if (theme === "emergency_corridor" && Array.isArray(currentLevel.emergencyBeacons)) {
    for (let i = 0; i < currentLevel.emergencyBeacons.length; i++) {
      const bx = currentLevel.emergencyBeacons[i];
      if (bx < cameraX - 240 || bx > cameraX + canvas.width + 240) continue;
      const bGy = getGroundY(bx);
      const by = bGy - 205;
      const wave = overloadActive
        ? (0.55 + 0.45 * Math.sin(time * 4.2 + i * 0.85))
        : (0.40 + 0.60 * Math.pow(0.5 + 0.5 * Math.sin(time * 2.15 + i * 1.6), 1.6));
      const rRad = overloadActive ? 210 : 165;
      const wash = ctx.createRadialGradient(bx, by, 6, bx, by, rRad);
      wash.addColorStop(0, `rgba(255, 42, 52, ${((overloadActive ? 0.26 : 0.18) * wave).toFixed(3)})`);
      wash.addColorStop(0.45, `rgba(220, 24, 38, ${((overloadActive ? 0.12 : 0.08) * wave).toFixed(3)})`);
      wash.addColorStop(1, "rgba(220, 24, 38, 0)");
      ctx.fillStyle = wash;
      ctx.beginPath();
      ctx.arc(bx, by, rRad, 0, Math.PI * 2);
      ctx.fill();

      // Сам компактный корпус аварийного маяка на стене
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#14191f";
      ctx.fillRect(bx - 8, by - 5, 16, 10);
      ctx.fillStyle = `rgba(255, 58, 62, ${(0.45 + 0.55 * wave).toFixed(3)})`;
      ctx.fillRect(bx - 5, by - 2.5, 10, 5);
      ctx.restore();
    }
  }

  ctx.restore();
}

// --- Этап 2: Объёмный провисающий кабель (Catenary Curve: тень на стене + тёмная основа + блик сверху) ---
function drawCatenaryCable(x1, y1, x2, y2, opts = {}) {
  const sag = opts.sag !== undefined ? opts.sag : Math.min(72, Math.max(18, Math.hypot(x2 - x1, y2 - y1) * 0.14));
  const thickness = opts.thickness !== undefined ? opts.thickness : 4.2;
  const ctrlX = (x1 + x2) * 0.5 + (opts.biasX || 0);
  const ctrlY = Math.max(y1, y2) + sag;
  const highlightColor = opts.highlight || "rgba(148, 186, 206, 0.34)";
  const baseColor = opts.base || "#10151b";
  const accentColor = opts.accent || null;
  const showShadow = opts.shadow !== false;
  const showGrommets = opts.grommets !== false;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 1) Мягкая тень кабеля на задней стене
  if (showShadow) {
    ctx.strokeStyle = "rgba(3, 5, 8, 0.52)";
    ctx.lineWidth = thickness + 2.4;
    ctx.beginPath();
    ctx.moveTo(x1 + 2, y1 + 4);
    ctx.quadraticCurveTo(ctrlX + 4, ctrlY + 8, x2 + 2, y2 + 4);
    ctx.stroke();
  }

  // 2) Тёмная объёмная резиновая основа кабеля
  ctx.strokeStyle = baseColor;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(ctrlX, ctrlY, x2, y2);
  ctx.stroke();

  // 3) Опциональная сигнальная жила/оплётка (для диегетической связи щитка и камеры)
  if (accentColor) {
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = Math.max(1.2, thickness * 0.36);
    ctx.beginPath();
    ctx.moveTo(x1, y1 - 0.3);
    ctx.quadraticCurveTo(ctrlX, ctrlY - 0.3, x2, y2 - 0.3);
    ctx.stroke();
  }

  // 4) Тонкий верхний спекулярный блик по цилиндрическому профилю кабеля
  ctx.strokeStyle = highlightColor;
  ctx.lineWidth = Math.max(1.0, thickness * 0.26);
  ctx.beginPath();
  ctx.moveTo(x1, y1 - thickness * 0.28);
  ctx.quadraticCurveTo(ctrlX, ctrlY - thickness * 0.28, x2, y2 - thickness * 0.28);
  ctx.stroke();

  // 5) Металлические зажимы-муфты в точках крепления
  if (showGrommets) {
    ctx.fillStyle = "#26323c";
    ctx.fillRect(x1 - 4, y1 - 3, 8, 6);
    ctx.fillRect(x2 - 4, y2 - 3, 8, 6);
    ctx.fillStyle = "rgba(165, 202, 222, 0.32)";
    ctx.fillRect(x1 - 4, y1 - 3, 8, 1.5);
    ctx.fillRect(x2 - 4, y2 - 3, 8, 1.5);
  }

  ctx.restore();
}

// --- Этап 2: Объёмный шум/пыль и мягкое затухание у пола внутри конусов сканеров ---
function drawVolumetricBeamInterior(originX, originY, targetX, targetY, hits, rgb, intensity, scrollSpeed = 24) {
  if (!hits || hits.length < 2) return;
  if (!beamNoisePattern && beamNoiseCanvas) {
    beamNoisePattern = ctx.createPattern(beamNoiseCanvas, "repeat");
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  for (let i = 0; i < hits.length; i++) {
    ctx.lineTo(hits[i].x, hits[i].y);
  }
  ctx.closePath();
  ctx.clip();

  // 1) Лёгкий объёмный шум/пыль, медленно дрейфующий вдоль луча
  if (beamNoisePattern) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = Math.min(0.28, 0.16 * intensity);
    const shiftX = Math.sin(time * 0.42 + originX * 0.01) * 28;
    const shiftY = (time * scrollSpeed) % 128;
    ctx.translate(shiftX, shiftY);
    ctx.fillStyle = beamNoisePattern;
    const minX = Math.min(originX, targetX) - 340;
    const minY = Math.min(originY, targetY) - 60;
    ctx.fillRect(minX - shiftX, minY - shiftY, 760, 620);
    ctx.restore();
  }

  // 2) Мягкая центральная ось-ядро луча (чтобы края конуса ощущались объёмными, а не плоским треугольником)
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const axisGrad = ctx.createLinearGradient(originX, originY, targetX, targetY);
  axisGrad.addColorStop(0, `rgba(${rgb}, ${(0.22 * intensity).toFixed(3)})`);
  axisGrad.addColorStop(0.65, `rgba(${rgb}, ${(0.09 * intensity).toFixed(3)})`);
  axisGrad.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.strokeStyle = axisGrad;
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  ctx.lineTo(targetX, targetY);
  ctx.stroke();
  ctx.restore();

  // 3) Мягкое затухание и рассеянный туманный отблеск у самой поверхности пола
  const baseGy = getGroundY(targetX);
  const floorHaze = ctx.createLinearGradient(targetX, baseGy - 48, targetX, baseGy + 8);
  floorHaze.addColorStop(0, `rgba(${rgb}, 0)`);
  floorHaze.addColorStop(0.72, `rgba(${rgb}, ${(0.11 * intensity).toFixed(3)})`);
  floorHaze.addColorStop(1, `rgba(${rgb}, ${(0.04 * intensity).toFixed(3)})`);
  ctx.fillStyle = floorHaze;
  ctx.fillRect(targetX - 360, baseGy - 52, 720, 66);

  ctx.restore();
}

function drawLamps(glActive) {
  const emergencyPulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 6.5));
  const overloadActive = isCoreOverloadActive();
  const overloadPulse = overloadActive
    ? (0.62 + 0.38 * (0.5 + 0.5 * Math.sin(time * (coreOverload && coreOverload.temp > 75 ? 5.6 : 3.2))))
    : 1.0;
  const coneRGB = currentLevel.lampConeRGB;
  const dustRGB = currentLevel.dustRGB;
  const tubeTint = currentLevel.lampTubeTint;
  const isEmergCorridor = currentLevel.lightingTheme === "emergency_corridor";

  for (let idx = 0; idx < lamps.length; idx++) {
    const lamp = lamps[idx];
    const lx = lamp.x;
    if (lx < cameraX - 280 || lx > cameraX + canvas.width + 280) continue;

    const lampGy = getGroundY(lx);
    const ceilY = getCeilingY(lx);
    const lampTopY = ceilY - 42;
    const faultMult = escapeMode ? 1.0 : lamp.brightness;
    const overloadDim = (isEmergCorridor && overloadActive) ? (0.76 + 0.24 * overloadPulse) : 1.0;
    const intensity = (escapeMode ? emergencyPulse : faultMult) * overloadDim;

    if (!glActive) {
      if (isReady("lamp")) {
        ctx.drawImage(sprites.lamp, lx - 76, lampTopY, 152, 64);
      } else {
        ctx.fillStyle = "#263038";
        ctx.fillRect(lx - 54, lampTopY, 108, 22);
        ctx.fillStyle = escapeMode ? "#ff2a2a" : (lamp.isDark ? "#1a2026" : `rgb(${coneRGB})`);
        ctx.fillRect(lx - 40, lampTopY + 20, 80, 5);
      }
    }

    if (escapeMode) {
      ctx.fillStyle = `rgba(255, 36, 36, ${0.72 * intensity})`;
      ctx.fillRect(lx - 54, lampTopY + 44, 108, 12);
    } else if (lamp.isDark) {
      // Погасшая лампа: затемняем плафон и рисуем глубокую теневую зону укрытия на полу
      ctx.fillStyle = "rgba(6, 9, 13, 0.92)";
      ctx.fillRect(lx - 54, lampTopY + 42, 108, 16);

      const darkPool = ctx.createRadialGradient(lx, lampGy - 12, 18, lx, lampGy - 12, 145);
      darkPool.addColorStop(0, "rgba(3, 5, 9, 0.72)");
      darkPool.addColorStop(0.68, "rgba(4, 7, 12, 0.42)");
      darkPool.addColorStop(1, "rgba(4, 7, 12, 0)");
      ctx.fillStyle = darkPool;
      ctx.fillRect(lx - 150, lampGy - 155, 300, 165);
    } else if (lamp.isShorting && faultMult < 0.5) {
      ctx.fillStyle = "rgba(8, 12, 16, 0.78)";
      ctx.fillRect(lx - 54, lampTopY + 42, 108, 16);
    } else if (tubeTint) {
      ctx.save();
      ctx.globalAlpha = Math.max(0.25, Math.min(1, intensity));
      ctx.fillStyle = tubeTint;
      ctx.fillRect(lx - 54, lampTopY + 44, 108, 12);
      ctx.restore();
    }

    if (!escapeMode && lamp.isDark) continue;

    const inArena = coreOverload && lx >= coreOverload.startX - 80;
    const coneTopY = lampTopY + 24;
    const spreadHalf = isEmergCorridor ? 138 : 238;
    let activeLampRGB = coneRGB;
    let activeTopA = (isEmergCorridor ? 0.19 : 0.16) * intensity;
    if (escapeMode || (inArena && overloadActive)) {
      activeLampRGB = "235, 36, 46";
      activeTopA = 0.25 * (inArena && overloadActive ? overloadPulse : intensity);
    } else if (inArena && isCoreStabilized()) {
      activeLampRGB = "92, 234, 234";
      activeTopA = 0.19 * intensity;
    }

    // Бесшовный эллиптический Bloom-ореол вокруг плафона лампы (градиент масштабируется вместе с формой до строгого alpha = 0)
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.save();
    ctx.translate(lx, lampTopY + 50);
    ctx.scale(1.0, 0.48);
    const haloR = 215;
    const haloGrad = ctx.createRadialGradient(0, 0, 6, 0, 0, haloR);
    haloGrad.addColorStop(0.00, `rgba(${activeLampRGB}, ${(0.38 * intensity).toFixed(4)})`);
    haloGrad.addColorStop(0.20, `rgba(${activeLampRGB}, ${(0.20 * intensity).toFixed(4)})`);
    haloGrad.addColorStop(0.44, `rgba(${activeLampRGB}, ${(0.075 * intensity).toFixed(4)})`);
    haloGrad.addColorStop(0.72, `rgba(${activeLampRGB}, ${(0.016 * intensity).toFixed(4)})`);
    haloGrad.addColorStop(1.00, `rgba(${activeLampRGB}, 0)`);
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Плавный объёмный световой конус: мягкое радиальное облако + 10 тонко растушёванных Гауссовых полос без видимых ступенек
    ctx.globalCompositeOperation = "screen";

    // Мягкая верхняя рассеянная «подушка» под лампой (убирает любые резкие клинья у потолка и над окнами)
    ctx.save();
    ctx.translate(lx, coneTopY + 62);
    ctx.scale(1.0, 0.88);
    const softPoolR = isEmergCorridor ? 210 : 280;
    const softPool = ctx.createRadialGradient(0, -34, 8, 0, 0, softPoolR);
    softPool.addColorStop(0.00, `rgba(${activeLampRGB}, ${(activeTopA * 0.42).toFixed(4)})`);
    softPool.addColorStop(0.32, `rgba(${activeLampRGB}, ${(activeTopA * 0.18).toFixed(4)})`);
    softPool.addColorStop(0.64, `rgba(${activeLampRGB}, ${(activeTopA * 0.045).toFixed(4)})`);
    softPool.addColorStop(1.00, `rgba(${activeLampRGB}, 0)`);
    ctx.fillStyle = softPool;
    ctx.beginPath();
    ctx.arc(0, 0, softPoolR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const coneSteps = 10;
    const coneRad = isEmergCorridor ? 320 : 390;
    for (let cl = 0; cl < coneSteps; cl++) {
      const t = cl / (coneSteps - 1);
      const ws = 1.56 - t * 1.12;
      const gauss = Math.exp(-Math.pow((1 - t) * 1.5, 2));
      const la = activeTopA * (0.032 + 0.088 * gauss);
      const topHalfW = (isEmergCorridor ? 38 : 50) * ws;
      const botHalfW = spreadHalf * ws;
      const cone = ctx.createRadialGradient(lx, coneTopY + 4, 14, lx, coneTopY + 205, coneRad);
      cone.addColorStop(0.00, `rgba(${activeLampRGB}, ${la.toFixed(4)})`);
      cone.addColorStop(0.32, `rgba(${activeLampRGB}, ${(la * 0.56).toFixed(4)})`);
      cone.addColorStop(0.62, `rgba(${activeLampRGB}, ${(la * 0.18).toFixed(4)})`);
      cone.addColorStop(0.86, `rgba(${activeLampRGB}, ${(la * 0.03).toFixed(4)})`);
      cone.addColorStop(1.00, `rgba(${activeLampRGB}, 0)`);
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(lx - topHalfW, coneTopY);
      ctx.lineTo(lx + topHalfW, coneTopY);
      ctx.lineTo(lx + botHalfW, getGroundY(lx + botHalfW));
      ctx.lineTo(lx - botHalfW, getGroundY(lx - botHalfW));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Пылинки, медленно дрейфующие и мерцающие внутри световых конусов и объёмных лучей
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const m of dustMotes) {
    if (m.x < cameraX - 40 || m.x > cameraX + canvas.width + 40) continue;
    if (m.shaftRef) {
      if (glActive && renderMode !== 0) continue;
      const sh = m.shaftRef;
      const ug = Math.max(0, Math.min(1, (getFloorOffsetY(sh.x) - 35) / 75));
      const ugFade = sh.underground ? 0.72 : (1.0 - ug * 0.55);
      if (ugFade <= 0.05) continue;
      const mTop = getCeilingY(sh.x) - 10;
      const mBot = getGroundY(m.x);
      const span = Math.max(80, mBot - mTop);
      const frac = Math.max(0, Math.min(1, (m.y - mTop) / span));
      const cx = sh.x + sh.slant * frac;
      const halfW = sh.width * (0.48 + frac * 0.36);
      const dist = Math.abs(m.x - cx);
      if (dist > halfW) continue;
      const edgeFade = 1 - dist / halfW;
      const twinkle = 0.52 + 0.48 * Math.sin(time * 2.8 + m.phase);
      const alpha = (0.18 + 0.42 * edgeFade) * ugFade * twinkle;
      ctx.fillStyle = escapeMode
        ? `rgba(255, 118, 110, ${alpha.toFixed(3)})`
        : `rgba(${sh.rgb}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }

    const lampAlpha = escapeMode ? emergencyPulse : (m.lampRef ? m.lampRef.brightness : 1);
    if (lampAlpha <= 0.02) continue;
    const mTop = getCeilingY(m.lampX) - 18;
    const mBot = getGroundY(m.x);
    const span = Math.max(80, mBot - mTop);
    const frac = Math.max(0, Math.min(1, (m.y - mTop) / span));
    const halfW = (isEmergCorridor ? 34 : 44) + frac * (isEmergCorridor ? 108 : 204);
    const dist = Math.abs(m.x - m.lampX);
    if (dist > halfW) continue;
    const edgeFade = 1 - dist / halfW;
    const twinkle = 0.55 + 0.45 * Math.sin(time * 2.5 + m.phase);
    const alpha = (0.16 + 0.36 * edgeFade) * lampAlpha * twinkle;
    ctx.fillStyle = escapeMode
      ? `rgba(255, 120, 110, ${alpha.toFixed(3)})`
      : `rgba(${dustRGB}, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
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

function drawChamferedPlaque(bx, by, w, h, ch = 5) {
  ctx.beginPath();
  ctx.moveTo(bx + ch, by);
  ctx.lineTo(bx + w, by);
  ctx.lineTo(bx + w, by + h - ch);
  ctx.lineTo(bx + w - ch, by + h);
  ctx.lineTo(bx, by + h);
  ctx.lineTo(bx, by + ch);
  ctx.closePath();
}

function drawDiegeticPrompt(x, y, keyTag, label, accent = "#6ec6ca") {
  const floatY = y + Math.sin(time * 3.4 + x * 0.015) * 1.8;
  ctx.save();
  ctx.font = "bold 10.5px Consolas, monospace";
  const keyStr = keyTag ? `[${keyTag}]` : "";
  const gap = keyStr && label ? 6 : 0;
  const keyW = keyStr ? ctx.measureText(keyStr).width : 0;
  const labelW = label ? ctx.measureText(label).width : 0;
  const padX = 9;
  const w = Math.max(66, keyW + gap + labelW + padX * 2);
  const h = 21;
  const bx = Math.round(x - w * 0.5);
  const by = Math.round(floatY - h);

  drawChamferedPlaque(bx, by, w, h, 5);
  ctx.fillStyle = "rgba(8, 11, 14, 0.86)";
  ctx.fill();
  ctx.strokeStyle = "rgba(190, 212, 222, 0.24)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Тонкая акцентная риска слева
  ctx.fillStyle = accent;
  ctx.fillRect(bx, by + 5, 2, h - 5);

  // Компактный указатель вниз к объекту
  ctx.beginPath();
  ctx.moveTo(x - 3.5, by + h);
  ctx.lineTo(x + 3.5, by + h);
  ctx.lineTo(x, by + h + 4);
  ctx.closePath();
  ctx.fill();

  const textStartX = bx + (w - (keyW + gap + labelW)) * 0.5;
  const textY = by + 14;
  ctx.textAlign = "left";
  if (keyStr) {
    ctx.fillStyle = accent;
    ctx.fillText(keyStr, textStartX, textY);
  }
  if (label) {
    ctx.fillStyle = keyStr ? "#d4e0e6" : accent;
    ctx.fillText(label, textStartX + keyW + gap, textY);
  }
  ctx.restore();
}

function drawDroneStatusTag(x, y, text, accent = "#d89b3c") {
  if (!text) return;
  ctx.save();
  ctx.font = "bold 10px Consolas, monospace";
  const padX = 7;
  const w = ctx.measureText(text).width + padX * 2;
  const h = 18;
  const bx = Math.round(x - w * 0.5);
  const by = Math.round(y - h);
  drawChamferedPlaque(bx, by, w, h, 4);
  ctx.fillStyle = "rgba(8, 11, 14, 0.82)";
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  ctx.fillText(text, x, by + 12.5);
  ctx.restore();
}

// Единая система контекстной подсказки: в один момент времени — строго ОДИН маркер над ближайшим интерактивным объектом
function drawUnifiedContextPrompt() {
  if (gameState !== "playing" || !player) return;

  let best = null;
  const consider = (candidate) => {
    const score = candidate.dist + (candidate.prio || 0) * 12;
    if (!best || score < best.score) {
      best = { ...candidate, score };
    }
  };

  if (player.inTunnel) {
    const t = player.activeTunnel;
    if (t) {
      const tGy = getGroundY((t.entryX + t.exitX) * 0.5);
      for (const hx of [t.entryX, t.exitX]) {
        const dist = Math.abs(player.x - hx);
        if (dist <= 48) {
          consider({
            x: hx,
            y: tGy - 44,
            key: isTouchDevice ? "EXIT" : "W",
            label: "ВЫХОД",
            accent: "#6ec6ca",
            dist,
            prio: 0,
          });
        }
      }
    }
    if (best) drawDiegeticPrompt(best.x, best.y, best.key, best.label, best.accent);
    return;
  }

  // 1) Станции KEF-934 (подавляем, если активна шкала Skill-Check калибровки)
  if (stations) {
    for (const st of stations) {
      if (st.done) continue;
      if (st.skillCheck && (st.skillCheck.active || st.skillCheck.feedbackTimer > 0)) continue;
      const dist = Math.abs(player.x - st.x);
      if (dist < 110) {
        consider({
          x: st.x,
          y: getGroundY(st.x) - st.h - 20,
          key: isTouchDevice ? "HACK" : "E",
          label: "ВЗЛОМ",
          accent: "#6ec6ca",
          dist,
          prio: 0,
        });
      }
    }
  }

  // 2) Настенные электрощитки камер наблюдения
  if (securityCameras && !escapeMode) {
    const hasPanelSprite = isReady("controlPanel");
    for (const cam of securityCameras) {
      if (cam.disabledTimer > 0) continue;
      const dist = Math.abs(player.x - cam.panelX);
      if (dist < 82) {
        const panelY = getGroundY(cam.panelX) - 105;
        const hudTop = panelY - (hasPanelSprite ? 48 : 29);
        consider({
          x: cam.panelX,
          y: hudTop - 10,
          key: isTouchDevice ? "HACK" : "E",
          label: "ЩИТОК",
          accent: "#d89b3c",
          dist,
          prio: 0,
        });
      }
    }
  }

  // 3) Тепловые клапаны Зала Ядра (SECTOR 11)
  if (isCoreOverloadActive() && coreOverload && coreOverload.valves) {
    const hasPanelSprite = isReady("controlPanel");
    for (const v of coreOverload.valves) {
      if (v.purged) continue;
      const dist = Math.abs(player.x - v.x);
      if (dist < 96) {
        const vGy = getGroundY(v.x);
        consider({
          x: v.x,
          y: hasPanelSprite ? vGy - 184 : vGy - 144,
          key: isTouchDevice ? "HACK" : "E",
          label: "КЛАПАН",
          accent: "#d89b3c",
          dist,
          prio: 0,
        });
      }
    }
  }

  // 4) Напольные люки кабельных туннелей
  if (tunnels) {
    for (const t of tunnels) {
      const tGy = getGroundY((t.entryX + t.exitX) * 0.5);
      for (const hx of [t.entryX, t.exitX]) {
        const dist = Math.abs(player.x - hx);
        if (dist <= 48) {
          consider(
            escapeMode
              ? {
                  x: hx,
                  y: tGy - 44,
                  key: "",
                  label: "ЛЮК ЗАБЛОКИРОВАН",
                  accent: "#d94848",
                  dist,
                  prio: 1,
                }
              : {
                  x: hx,
                  y: tGy - 44,
                  key: isTouchDevice ? "HIDE" : "S",
                  label: "ЛЮК",
                  accent: "#6ec6ca",
                  dist,
                  prio: 0,
                }
          );
        }
      }
    }
  }

  // 5) Контейнеры-укрытия (в стелс-фазе, когда игрок ещё не в укрытии)
  if (crates && !escapeMode && !isCoreOverloadActive() && !player.concealed && !player.hiding) {
    for (const c of crates) {
      const dist = Math.abs(player.x - c.x);
      if (dist <= 92) {
        consider({
          x: c.x,
          y: getGroundY(c.x) - c.h - 6,
          key: isTouchDevice ? "HIDE" : "S",
          label: "УКРЫТИЕ",
          accent: "#6ec6ca",
          dist,
          prio: 2,
        });
      }
    }
  }

  // 6) Эвакуационный шлюз
  if (door) {
    const dist = Math.abs(player.x - door.x);
    if (dist <= 115) {
      const doorGy = getGroundY(door.x);
      const doneCount = stations ? stations.filter((s) => s.done).length : 0;
      consider(
        door.open
          ? {
              x: door.x,
              y: doorGy - door.h - 14,
              key: "→",
              label: "ВЫХОД",
              accent: "#69c98a",
              dist,
              prio: 1,
            }
          : {
              x: door.x,
              y: doorGy - door.h - 14,
              key: "",
              label: `ШЛЮЗ ${doneCount}/${stations ? stations.length : 0}`,
              accent: "#8fa4b0",
              dist,
              prio: 2,
            }
      );
    }
  }

  if (best) {
    drawDiegeticPrompt(best.x, best.y, best.key, best.label, best.accent);
  }
}

function drawStations(glActive) {
  for (let sIdx = 0; sIdx < stations.length; sIdx++) {
    const st = stations[sIdx];
    const stGy = getGroundY(st.x);
    const drawH = st.h;
    let drawW = 190;

    if (isReady("station")) {
      const img = sprites.station;
      drawW = drawH * (img.naturalWidth / img.naturalHeight);
      if (!glActive) {
        drawContactShadow(st.x, stGy + 2, drawW * 0.44, 11, 0.62);
        ctx.drawImage(img, st.x - drawW / 2, stGy - drawH + 6, drawW, drawH);
      } else {
        drawContactShadow(st.x, stGy + 4, drawW * 0.44, 8, 0.46);
      }
    } else if (!glActive) {
      drawContactShadow(st.x, stGy + 2, 78, 10, 0.55);
      ctx.fillStyle = "#475c6b";
      ctx.fillRect(st.x - 68, stGy - 250, 136, 250);
      ctx.fillStyle = "#c8c4ba";
      ctx.fillRect(st.x - 52, stGy - 95, 104, 72);
      ctx.fillStyle = "#4ade4a";
      ctx.fillRect(st.x - 24, stGy - 190, 48, 34);
    }

    const pulse = 0.55 + Math.sin(time * (st.done ? 3 : 7)) * 0.45;
    const beaconColor = st.done ? `rgba(74, 242, 118, ${0.78 * pulse})` : `rgba(255, 52, 48, ${0.92 * pulse})`;
    const topY = stGy - drawH + 18;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const offset of [-drawW * 0.18, drawW * 0.14]) {
      const g = ctx.createRadialGradient(st.x + offset, topY, 2, st.x + offset, topY, 44);
      g.addColorStop(0, beaconColor);
      g.addColorStop(0.45, st.done ? `rgba(52, 220, 108, ${0.28 * pulse})` : `rgba(235, 36, 36, ${0.32 * pulse})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(st.x + offset, topY, 44, 0, Math.PI * 2);
      ctx.fill();
    }

    // Мягкий аддитивный bloom вокруг монитора и энергетического кольца станции
    const screenY = stGy - drawH * 0.66;
    const screenGlow = ctx.createRadialGradient(st.x, screenY, 4, st.x, screenY, 76);
    screenGlow.addColorStop(0, st.done ? "rgba(86, 252, 146, 0.34)" : "rgba(84, 242, 192, 0.28)");
    screenGlow.addColorStop(0.5, st.done ? "rgba(62, 220, 138, 0.12)" : "rgba(64, 212, 224, 0.10)");
    screenGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = screenGlow;
    ctx.beginPath();
    ctx.arc(st.x, screenY, 76, 0, Math.PI * 2);
    ctx.fill();

    const ringGlow = ctx.createRadialGradient(st.x, stGy - drawH * 0.45, 10, st.x, stGy - drawH * 0.45, 132);
    if (st.flashTimer > 0 && st.flashColor === "red") {
      ringGlow.addColorStop(0, "rgba(255, 42, 42, 0.42)");
    } else if (st.flashTimer > 0 && st.flashColor === "green") {
      ringGlow.addColorStop(0, "rgba(74, 242, 118, 0.42)");
    } else if (st.hacking || st.flashTimer > 0) {
      ringGlow.addColorStop(0, "rgba(255, 152, 46, 0.36)");
    } else {
      ringGlow.addColorStop(0, st.done ? "rgba(74,236,118,0.28)" : "rgba(92,238,244,0.26)");
    }
    ringGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ringGlow;
    ctx.fillRect(st.x - 132, stGy - drawH * 0.45 - 132, 264, 264);
    ctx.restore();

    const dist = Math.abs(player.x - st.x);
    const sc = st.skillCheck;

    // Диегетическая шкала Skill-Check над станцией во время калибровки
    if (!st.done && (sc.active || sc.feedbackTimer > 0)) {
      const barW = 148;
      const barH = 16;
      const bx = st.x - barW / 2;
      const by = stGy - drawH - 54;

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
        ctx.fillText(isTouchDevice ? "[ HACK ] КАЛИБРОВКА" : "[SPACE] ИМПУЛЬС", st.x, by - 8);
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
    }

    if (st.progress > 0 && !st.done) {
      ctx.fillStyle = "#11161b";
      ctx.fillRect(st.x - 56, stGy - drawH - 12, 112, 8);
      ctx.fillStyle = sc.feedbackTimer > 0 && sc.feedbackType === "miss" ? "#ff3838" : "#5ceaea";
      ctx.fillRect(st.x - 56, stGy - drawH - 12, 112 * st.progress, 8);
    }
  }
}

function drawDoor(glActive) {
  const doorGy = getGroundY(door.x);
  const doorAnim = getDoorRenderFrame(false);
  if (isReady(doorAnim.key)) {
    const img = sprites[doorAnim.key];
    const frameW = img.naturalWidth / doorAnim.frameCount;
    const w = door.h * (frameW / img.naturalHeight);
    if (!glActive) {
      drawContactShadow(door.x, doorGy + 2, w * 0.46, 10, 0.55);
      ctx.drawImage(
        img,
        doorAnim.frameIndex * frameW, 0, frameW, img.naturalHeight,
        door.x - w / 2, doorGy - door.h + 12, w, door.h
      );
    } else {
      drawContactShadow(door.x, doorGy + 4, w * 0.46, 8, 0.42);
    }
  } else if (!glActive) {
    drawContactShadow(door.x, doorGy + 2, door.w * 0.46, 10, 0.5);
    ctx.fillStyle = "#2b353e";
    ctx.fillRect(door.x - door.w / 2, doorGy - door.h, door.w, door.h);
    ctx.fillStyle = door.open ? "#091815" : "#475c6b";
    ctx.fillRect(door.x - door.w / 2 + 18, doorGy - door.h + 24, door.w - 36, door.h - 24);
    ctx.fillStyle = door.open ? "#4ade4a" : "#e62e2e";
    ctx.fillRect(door.x - 36, doorGy - door.h - 14, 72, 10);
  }

  // Настенные 2.5D-панели уровня (2D-откат + кабели, свечение экранов и статус-плашки)
  if (currentLevel.wallPanels) {
    const panelSize = 80;
    const hasPanel = isReady("controlPanel");

    for (const wp of currentLevel.wallPanels) {
      const tx = wp.x;
      if (tx < cameraX - 180 || tx > cameraX + canvas.width + 180) continue;
      const ty = getGroundY(tx) - 105;
      const isOff = isWallPanelOff(wp);

      ctx.save();
      // Кабельная подводка к связанной станции, шлюзу или вверх к потолочной магистрали
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = isOff ? "rgba(68, 84, 94, 0.52)" : "rgba(92, 234, 234, 0.48)";
      ctx.beginPath();
      if (wp.stateMode === "door") {
        ctx.strokeStyle = isOff ? "rgba(74, 222, 74, 0.72)" : "rgba(92, 234, 234, 0.48)";
        ctx.moveTo(tx - panelSize * 0.46, ty);
        ctx.lineTo(door.x + 78, ty);
      } else if (wp.stateMode === "station" && wp.linkedIndex !== undefined && stations[wp.linkedIndex]) {
        const st = stations[wp.linkedIndex];
        ctx.strokeStyle = isOff ? "rgba(74, 222, 74, 0.65)" : "rgba(92, 234, 234, 0.48)";
        const dirToSt = st.x >= tx ? 1 : -1;
        ctx.moveTo(tx + dirToSt * panelSize * 0.46, ty);
        ctx.lineTo(st.x - dirToSt * 68, ty);
      } else {
        // Вертикальный кабель-канал к потолочной шине питания
        ctx.moveTo(tx, ty - panelSize * 0.46);
        ctx.lineTo(tx, getCeilingY(tx) + 22);
      }
      ctx.stroke();

      if (hasPanel) {
        if (!glActive) {
          const img = sprites.controlPanel;
          const frameW = img.naturalWidth / 2;
          const frameIdx = isOff ? 1 : 0;
          ctx.drawImage(
            img,
            frameIdx * frameW, 0, frameW, img.naturalHeight,
            tx - panelSize * 0.5, ty - panelSize * 0.5, panelSize, panelSize
          );
        }

        if (!isOff) {
          const glow = ctx.createRadialGradient(tx - 8, ty - 8, 2, tx, ty, 52);
          glow.addColorStop(0, "rgba(92, 234, 234, 0.22)");
          glow.addColorStop(1, "rgba(92, 234, 234, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(tx, ty, 52, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Компактная статус-плашка над настенной панелью
      ctx.textAlign = "center";
      ctx.font = "bold 9.5px Consolas, monospace";
      if (wp.stateMode === "door") {
        ctx.fillStyle = isOff ? "#4ade4a" : "#7ef4f4";
        ctx.fillText(isOff ? "LOCK: OPEN" : "GATE CTRL", tx, ty - panelSize * 0.5 - 6);
      } else if (wp.stateMode === "station") {
        ctx.fillStyle = isOff ? "#4ade4a" : "#7ef4f4";
        ctx.fillText(isOff ? `${wp.label}: OK` : wp.label, tx, ty - panelSize * 0.5 - 6);
      } else if (wp.stateMode === "faulty_lamp") {
        ctx.fillStyle = isOff ? "#f0c24b" : "#7ef4f4";
        ctx.fillText(isOff ? "FAULT // OFF" : wp.label, tx, ty - panelSize * 0.5 - 6);
      } else {
        ctx.fillStyle = isOff ? "#ff6868" : "#7ef4f4";
        ctx.fillText(isOff ? "PWR CUT" : (wp.label || "CTRL"), tx, ty - panelSize * 0.5 - 6);
      }
      ctx.restore();
    }
  }
}

function drawCrates(glActive) {
  for (let cIdx = 0; cIdx < crates.length; cIdx++) {
    const c = crates[cIdx];
    const cGy = getGroundY(c.x);
    if (isReady("crate")) {
      const img = sprites.crate;
      const w = c.h * (img.naturalWidth / img.naturalHeight);
      if (!glActive) {
        drawContactShadow(c.x, cGy + 2, w * 0.46, 10, 0.62);
        ctx.drawImage(img, c.x - w / 2, cGy - c.h + 12, w, c.h);
      } else {
        drawContactShadow(c.x, cGy + 4, w * 0.46, 8, 0.46);
      }
    } else if (!glActive) {
      drawContactShadow(c.x, cGy + 2, c.w * 0.48, 10, 0.55);
      ctx.fillStyle = "#3a4954";
      ctx.fillRect(c.x - c.w / 2, cGy - c.h, c.w, c.h);
      ctx.fillStyle = "#1c2227";
      ctx.fillRect(c.x - c.w / 2 + 10, cGy - c.h + 12, c.w - 20, 18);
      ctx.fillStyle = "#d4a72c";
      ctx.fillRect(c.x - c.w / 2 + 12, cGy - 26, c.w - 24, 10);
    }
  }
}

function drawPlayer(glActive) {
  if (player.inTunnel) return;
  const pGy = getGroundY(player.x);
  const pAnim = getPlayerRenderFrame(false);
  const bob = !pAnim.usesSheet && Math.abs(player.vx) > 15 ? Math.sin(time * 16) * 3 : 0;
  const drawH = pAnim.drawH;

  if (!glActive) {
    drawContactShadow(player.x, pGy + 2, player.hiding ? 54 : 50, 9, 0.65);

    ctx.save();
    if (player.invulnTimer > 0) {
      ctx.globalAlpha = Math.sin(time * 38) > -0.25 ? 1.0 : 0.42;
    }
    ctx.translate(player.x, pGy + bob);
    ctx.rotate(player.angle + (player.tiltAngle || 0));
    ctx.scale(player.facing, 1);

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
    drawContactShadow(player.x, pGy + 4, player.hiding ? 52 : 48, 7, 0.48);
  }

  // Эффект ускорения / форсажа (лёгкие линии скорости за корпусом вдоль наклона)
  if ((player.boosting || (escapeMode && !player.hiding)) && Math.abs(player.vx) > 220) {
    ctx.save();
    const trailColor = player.boosting ? "rgba(255, 188, 92, 0.42)" : "rgba(92, 234, 234, 0.36)";
    ctx.strokeStyle = trailColor;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const sx = player.x - player.facing * (34 + i * 8);
      const ex = sx - player.facing * (26 + ((i * 17) % 24));
      const yOff = -26 - i * 28 + Math.sin(time * 24 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(sx, getGroundY(sx) + yOff);
      ctx.lineTo(ex, getGroundY(ex) + yOff);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (player.alert > 0.02) {
    const barW = 68;
    const barH = 8;
    const bx = player.x - barW * 0.5;
    const by = pGy - drawH - 24;
    const isDanger = player.alert >= ALERT_THRESHOLD;
    const pulse = isDanger && player.alert > 0.65 ? (0.82 + 0.18 * Math.sin(time * 28)) : 1.0;

    ctx.save();
    ctx.fillStyle = "rgba(8, 11, 14, 0.88)";
    ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
    ctx.strokeStyle = isDanger ? `rgba(255, 62, 68, ${(0.85 * pulse).toFixed(2)})` : "rgba(240, 194, 75, 0.72)";
    ctx.lineWidth = 1.1;
    ctx.strokeRect(bx - 1, by - 1, barW + 2, barH + 2);

    const fillW = Math.max(2, barW * Math.min(1, player.alert));
    if (isDanger) {
      const grad = ctx.createLinearGradient(bx, by, bx + barW, by);
      grad.addColorStop(0, "#f0c24b");
      grad.addColorStop(ALERT_THRESHOLD, "#ff7043");
      grad.addColorStop(1, "#ff2638");
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = "#f0c24b";
    }
    ctx.globalAlpha = pulse;
    ctx.fillRect(bx, by, fillW, barH);

    // Риска порога перехода из настороженности в полную тревогу ALERT
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = "rgba(8, 11, 14, 0.9)";
    ctx.fillRect(bx + Math.round(barW * ALERT_THRESHOLD), by, 1.5, barH);
    ctx.restore();
  }
}

function drawDrones(glActive) {
  const RAY_COUNT = 30;

  for (let dIdx = 0; dIdx < drones.length; dIdx++) {
    const d = drones[dIdx];
    const lens = getDroneLensPos(d);
    const hover = lens.hover;
    const aimGy = getGroundY(d.aimX);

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

    // В стелс-фазе — 2D-окклюзия по контейнерам; в EMERGENCY ESCAPE — сквозной термоскан до рельефа пола
    const hits = [];
    for (let i = 0; i <= RAY_COUNT; i++) {
      const f = i / RAY_COUNT;
      const targetX = d.aimX - d.coneW * 0.5 + d.coneW * f;
      const targetGy = getGroundY(targetX);
      hits.push(
        escapeMode
          ? { x: targetX, y: targetGy, t: 1, hitCrate: false }
          : castRayAgainstCrates(lens.x, lens.y, targetX, targetGy)
      );
    }

    const beamGrad = ctx.createLinearGradient(lens.x, lens.y, d.aimX, aimGy);
    beamGrad.addColorStop(0, `rgba(${rgb}, ${topAlpha.toFixed(3)})`);
    beamGrad.addColorStop(0.55, `rgba(${rgb}, ${(topAlpha * 0.42).toFixed(3)})`);
    beamGrad.addColorStop(0.88, `rgba(${rgb}, ${(botAlpha * 1.15).toFixed(3)})`);
    beamGrad.addColorStop(1, `rgba(${rgb}, ${(botAlpha * 0.35).toFixed(3)})`);
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(lens.x, lens.y);
    for (const h of hits) {
      ctx.lineTo(h.x, h.y);
    }
    ctx.closePath();
    ctx.fill();

    // Объёмная пыль/шум внутри конуса сканера и мягкое затухание у пола
    drawVolumetricBeamInterior(
      lens.x,
      lens.y,
      d.aimX,
      aimGy,
      hits,
      rgb,
      d.state === "ALERT" || escapeMode ? 1.25 : 0.92,
      26
    );

    // Визуальные полосы термоскана в EMERGENCY ESCAPE
    if (escapeMode) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 96, 64, 0.24)";
      ctx.lineWidth = 1.5;
      const scanFrac = (time * 1.4 + dIdx * 0.37) % 1;
      const sy = lens.y + (aimGy - lens.y) * scanFrac;
      const halfSpan = d.coneW * 0.5 * scanFrac;
      const cx = lens.x + (d.aimX - lens.x) * scanFrac;
      ctx.beginPath();
      ctx.moveTo(cx - halfSpan, sy);
      ctx.lineTo(cx + halfSpan, sy);
      ctx.stroke();
      ctx.restore();
    }

    // Аддитивный bloom-ореол линзы сканера дрона и мягкая подсветка пола в зоне луча
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const lensHalo = ctx.createRadialGradient(lens.x, lens.y, 2, lens.x, lens.y, 46);
    lensHalo.addColorStop(0, `rgba(255, 228, 210, ${d.state === "ALERT" ? 0.85 : 0.62})`);
    lensHalo.addColorStop(0.32, `rgba(${rgb}, ${d.state === "ALERT" ? 0.52 : 0.36})`);
    lensHalo.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = lensHalo;
    ctx.beginPath();
    ctx.arc(lens.x, lens.y, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineCap = "round";
    for (let i = 0; i < hits.length - 1; i++) {
      const a = hits[i];
      const b = hits[i + 1];
      if (!a.hitCrate && !b.hitCrate) {
        ctx.strokeStyle = `rgba(${rgb}, ${d.state === "ALERT" || escapeMode ? 0.58 : 0.36})`;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      } else if (a.hitCrate && b.hitCrate && Math.abs(a.y - b.y) < 10) {
        // Тонкий яркий блик сканера на кромке укрытия
        ctx.strokeStyle = `rgba(${rgb}, 0.68)`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Компактный маркер реакции дрона на радио-приманку [Q] или шум
    if (d.alertMarkerTimer > 0 && gameState === "playing") {
      drawDroneStatusTag(d.x, d.y + hover - 72, d.alertMarkerText, d.alertMarkerColor || "#d89b3c");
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
  // Передний план со скоростью 1.28x: редкие кинематографичные силуэты кабелей и угловых балок у верхнего/боковых краёв кадра
  const shift = cameraX * 1.28;
  const cableSpan = 880;
  const cableStart = Math.floor((shift - 320) / cableSpan);
  const cableEnd = Math.ceil((shift + canvas.width + 320) / cableSpan);

  ctx.save();
  const fgRim = escapeMode
    ? "rgba(235, 62, 54, 0.28)"
    : (currentLevel.lightingTheme === "amber_industrial"
      ? "rgba(240, 158, 72, 0.26)"
      : (currentLevel.lightingTheme === "emergency_corridor"
        ? "rgba(236, 68, 76, 0.26)"
        : "rgba(116, 188, 214, 0.24)"));

  // 1) Тяжёлые силуэтные пучки провисающих кабелей у верхнего края кадра
  for (let i = cableStart - 1; i <= cableEnd; i++) {
    const x1 = i * cableSpan - shift;
    const x2 = (i + 1) * cableSpan - shift;
    const sagMain = 52 + ((Math.abs(i * 37) % 3) * 18);
    const sagSub = sagMain + 24;

    drawCatenaryCable(x1, -10, x2, -10, {
      sag: sagMain,
      thickness: 7.5,
      base: "rgba(3, 5, 10, 0.96)",
      highlight: fgRim,
      shadow: false,
      grommets: false,
    });
    drawCatenaryCable(x1 + 48, -6, x2 - 34, -6, {
      sag: sagSub,
      biasX: -54,
      thickness: 4.2,
      base: "rgba(4, 7, 13, 0.92)",
      highlight: fgRim,
      shadow: false,
      grommets: false,
    });
  }

  // 2) Редкие массивные угловые балки-кронштейны сверху (1.30x) — не режут игровой центр и станции
  const gantryShift = cameraX * 1.30;
  const gantrySpacing = 1280;
  const gantryOffset = 420;
  const gStart = Math.floor((gantryShift - 340) / gantrySpacing);
  const gEnd = Math.ceil((gantryShift + canvas.width + 340) / gantrySpacing);

  for (let i = gStart; i <= gEnd; i++) {
    const gx = i * gantrySpacing + gantryOffset - gantryShift;
    const gw = 76;
    const gh = 148 + (Math.abs(i * 23) % 2) * 34;

    // Верхняя массивная силуэтная консоль-кронштейн с косым срезом
    ctx.fillStyle = "rgba(3, 5, 10, 0.94)";
    ctx.beginPath();
    ctx.moveTo(gx - 24, 0);
    ctx.lineTo(gx + gw + 24, 0);
    ctx.lineTo(gx + gw, gh - 26);
    ctx.lineTo(gx + gw - 16, gh);
    ctx.lineTo(gx + 16, gh);
    ctx.lineTo(gx, gh - 26);
    ctx.closePath();
    ctx.fill();

    // Внутренний вырез фермы + слабый контрблик по кромке
    ctx.fillStyle = "rgba(9, 14, 24, 0.72)";
    ctx.fillRect(gx + 14, 18, gw - 28, gh - 56);
    ctx.strokeStyle = fgRim;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(gx - 22, 0);
    ctx.lineTo(gx, gh - 26);
    ctx.lineTo(gx + 16, gh);
    ctx.lineTo(gx + gw - 16, gh);
    ctx.lineTo(gx + gw, gh - 26);
    ctx.lineTo(gx + gw + 22, 0);
    ctx.stroke();

    // Боковые свисающие силуэтные петли кабелей с кронштейна
    drawCatenaryCable(gx + 6, gh - 22, gx - 110, -4, {
      sag: 42,
      thickness: 6.0,
      base: "rgba(3, 5, 10, 0.95)",
      highlight: fgRim,
      shadow: false,
      grommets: false,
    });
    drawCatenaryCable(gx + gw - 6, gh - 22, gx + gw + 115, -4, {
      sag: 48,
      thickness: 5.2,
      base: "rgba(3, 5, 10, 0.95)",
      highlight: fgRim,
      shadow: false,
      grommets: false,
    });
  }

  // 3) Лёгкие тёмные силуэтные кронштейны/трубы по самым боковым краям кадра для глубины оптики
  const edgeW = 36;
  const leftEdgeGrad = ctx.createLinearGradient(0, 0, edgeW, 0);
  leftEdgeGrad.addColorStop(0, "rgba(2, 4, 9, 0.78)");
  leftEdgeGrad.addColorStop(1, "rgba(2, 4, 9, 0)");
  ctx.fillStyle = leftEdgeGrad;
  ctx.fillRect(0, 0, edgeW, canvas.height);

  const rightEdgeGrad = ctx.createLinearGradient(canvas.width - edgeW, 0, canvas.width, 0);
  rightEdgeGrad.addColorStop(0, "rgba(2, 4, 9, 0)");
  rightEdgeGrad.addColorStop(1, "rgba(2, 4, 9, 0.78)");
  ctx.fillStyle = rightEdgeGrad;
  ctx.fillRect(canvas.width - edgeW, 0, edgeW, canvas.height);

  ctx.restore();
}

// Сэмплинг ближайших динамических WebGL-источников света для подсветки пара и металлических решёток
function sampleDynamicLightRGB(worldX, worldY) {
  const scrX = worldX - cameraX;
  const scrY = worldY - cameraY;
  const [ar, ag, ab] = currentLevel.ambientTint;
  let r = 0.56 * ar;
  let g = 0.62 * ag;
  let b = 0.68 * ab;

  for (let i = 0; i < lastFrameLights.length; i++) {
    const l = lastFrameLights[i];
    const dx = scrX - l.x;
    const dy = scrY - l.y;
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

    const gGy = getGroundY(g.x);
    const rattleY = g.rattleTimer > 0 ? Math.sin(time * 95) * 1.4 : 0;
    const topY = gGy - 3 + rattleY;
    const plateH = 18;
    const tint = sampleDynamicLightRGB(g.x, gGy - 12);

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
  }
}

// Паровые клапаны (временные укрытия с WebGL-подсвеченным плотным паром и телеграфом)
function drawSteamValves() {
  if (!steamValves || steamValves.length === 0) return;

  for (let vIdx = 0; vIdx < steamValves.length; vIdx++) {
    const sv = steamValves[vIdx];
    if (sv.x + sv.width < cameraX - 120 || sv.x - sv.width > cameraX + canvas.width + 120) continue;

    const svGy = getGroundY(sv.x);
    const tint = sampleDynamicLightRGB(sv.x, svGy - 90);
    const valveW = 76;
    const valveL = sv.x - valveW * 0.5;

    ctx.save();

    // 1) Металлический напольный вентиль / решётка выпуска пара
    ctx.fillStyle = "#171d22";
    ctx.fillRect(valveL, svGy - 12, valveW, 16);
    ctx.strokeStyle = "#3a4b58";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(valveL, svGy - 12, valveW, 16);

    // Выпускные прорези клапана
    ctx.fillStyle = "#080b0e";
    for (let sx = valveL + 8; sx < valveL + valveW - 18; sx += 11) {
      ctx.fillRect(sx, svGy - 9, 7, 10);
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
    ctx.fillRect(valveL + valveW - 12, svGy - 8, 7, 7);

    // Диегетическая шкала остатка паровой завесы (появляется, когда SV-09 рядом)
    if (gameState === "playing" && player && !escapeMode && Math.abs(player.x - sv.x) < 260 && (sv.isActive || sv.isPreTelegraph)) {
      const gw = 46;
      const gh = 4;
      const gx = sv.x - gw * 0.5;
      const gy = svGy - 21;
      const phase = sv.phase !== undefined ? sv.phase : 0;
      const frac = sv.isActive
        ? Math.max(0, Math.min(1, (sv.activeDuration - phase) / Math.max(0.1, sv.activeDuration)))
        : Math.max(0, Math.min(1, 1 - (sv.cycleTime - phase) / 1.0));
      ctx.fillStyle = "rgba(8, 12, 16, 0.84)";
      ctx.fillRect(gx - 1, gy - 1, gw + 2, gh + 2);
      ctx.fillStyle = sv.isPreTelegraph
        ? "rgba(240, 194, 75, 0.78)"
        : (sv.isEndTelegraph ? "#f0a242" : "#5ceaea");
      ctx.fillRect(gx, gy, gw * frac, gh);
    }

    // 2) Телеграфная тонкая струйка за ~1 секунду до старта
    if (sv.isPreTelegraph && !sv.isActive) {
      const jetH = 68 + Math.sin(time * 28 + vIdx) * 14;
      const jetGrad = ctx.createLinearGradient(sv.x, svGy - 10, sv.x, svGy - 10 - jetH);
      jetGrad.addColorStop(0, `rgba(${tint.r}, ${tint.g}, ${tint.b}, 0.55)`);
      jetGrad.addColorStop(1, `rgba(${tint.r}, ${tint.g}, ${tint.b}, 0)`);
      ctx.fillStyle = jetGrad;
      ctx.beginPath();
      ctx.moveTo(sv.x - 10, svGy - 10);
      ctx.lineTo(sv.x + 10, svGy - 10);
      ctx.lineTo(sv.x + 22, svGy - 10 - jetH);
      ctx.lineTo(sv.x - 22, svGy - 10 - jetH);
      ctx.closePath();
      ctx.fill();
    }

    // 3) Плотная многослойная паровая завеса из процедурных вращающихся спрайтов (без плоских кружков)
    if (sv.density > 0.04) {
      const flicker = sv.isEndTelegraph ? (0.68 + 0.32 * Math.sin(time * 18)) : 1.0;
      const d = sv.density * flicker;
      const cloudH = 204 * Math.min(1, 0.35 + d * 0.72);
      const halfW = sv.width * 0.54;

      // Мягкая восходящая дымка-подложка у самого сопла (плавно сходит в ноль по краям)
      const nozzleGrad = ctx.createRadialGradient(sv.x, svGy - 28, 6, sv.x, svGy - 64, halfW * 1.15);
      nozzleGrad.addColorStop(0, `rgba(${tint.r}, ${tint.g}, ${tint.b}, ${(0.34 * d).toFixed(3)})`);
      nozzleGrad.addColorStop(0.55, `rgba(${tint.r}, ${tint.g}, ${tint.b}, ${(0.14 * d).toFixed(3)})`);
      nozzleGrad.addColorStop(1, `rgba(${tint.r}, ${tint.g}, ${tint.b}, 0)`);
      ctx.fillStyle = nozzleGrad;
      ctx.fillRect(sv.x - halfW * 1.2, svGy - cloudH * 0.9, halfW * 2.4, cloudH * 0.9);

      // Многослойные процедурные клубы пара с вращением, расширением, затуханием и локальной подсветкой
      const puffCount = 10;
      for (let i = 0; i < puffCount; i++) {
        const cycle = ((time * 0.58 + i / puffCount + vIdx * 0.23) % 1);
        const py = svGy - 14 - cycle * (cloudH + 14);
        const px = sv.x + Math.sin(time * 1.7 + i * 2.1 + vIdx) * (halfW * (0.28 + cycle * 0.26));
        const pr = (24 + Math.pow(cycle, 0.8) * 42) * (0.78 + 0.22 * d);
        const env = Math.sin(cycle * Math.PI);
        const puffAlpha = env * env * 0.56 * d;
        if (puffAlpha <= 0.01) continue;

        const rot = time * (i % 2 === 0 ? 0.52 : -0.44) + i * 1.4 + vIdx;
        const pTint = sampleDynamicLightRGB(px, py);
        drawTintedSteamPuff(
          ctx,
          i + vIdx,
          px,
          py,
          pr,
          rot,
          Math.min(255, pTint.r + 24),
          Math.min(255, pTint.g + 24),
          Math.min(255, pTint.b + 26),
          puffAlpha
        );
      }
    }

    ctx.restore();
  }
}

// Лазерные заслонки в SECTOR 11 (потолочный/напольный эмиттеры + 3 пульсирующие нити)
function drawLaserGates() {
  if (!laserGates || laserGates.length === 0) return;

  for (const lg of laserGates) {
    if (lg.x < cameraX - 120 || lg.x > cameraX + canvas.width + 120) continue;

    const lgGy = getGroundY(lg.x);
    const topY = getCeilingY(lg.x) + 16;
    const botY = lgGy - 12;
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
  }
}

// Подпольные кабельные туннели и напольные люки (строго на горизонтальных участках рельефа)
function drawTunnels() {
  if (!tunnels || tunnels.length === 0) return;

  for (const t of tunnels) {
    if (t.exitX < cameraX - 140 || t.entryX > cameraX + canvas.width + 140) continue;

    const tGy = getGroundY((t.entryX + t.exitX) * 0.5);
    const chanTop = tGy + 18;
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
      ctx.fillRect(hx - 24, tGy + 4, 48, chanTop - tGy);

      // Металлическая крышка/рама люка на локальной высоте пола
      ctx.fillStyle = "#1c242b";
      ctx.fillRect(hL, tGy - 5, hW, 13);
      ctx.strokeStyle = escapeMode ? "#a82828" : "#406072";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(hL, tGy - 5, hW, 13);

      // Циановые (или красные в EMERGENCY ESCAPE) боковые индикаторы люка
      ctx.fillStyle = hatchLed;
      ctx.fillRect(hL + 5, tGy - 2, 8, 6);
      ctx.fillRect(hL + hW - 13, tGy - 2, 8, 6);

      // Центральная риска / ручка затвора
      ctx.fillStyle = "#0b1015";
      ctx.fillRect(hx - 14, tGy - 2, 28, 6);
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

    const dcGy = getGroundY(dc.x);
    const bob = Math.sin(time * 3.4 + dc.bobPhase) * (dc.inTunnel ? 2.5 : 6.0);
    const cy = (dc.inTunnel ? dcGy + 39 : dcGy - 58) + bob;
    const spin = Math.cos(time * 3.2 + dc.bobPhase);
    const shimmer = 0.5 + 0.5 * Math.sin(time * 5.2 + dc.bobPhase);
    const scale = dc.inTunnel ? 0.78 : 1.0;

    ctx.save();
    ctx.translate(dc.x, cy);
    ctx.scale(scale, scale);

    // Внешнее аддитивное золотисто-циановое Bloom-свечение жёлтого лута (Data Core)
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const outerBloom = ctx.createRadialGradient(0, 0, 2, 0, 0, 62);
    outerBloom.addColorStop(0, `rgba(255, 228, 112, ${(0.56 + 0.24 * shimmer).toFixed(3)})`);
    outerBloom.addColorStop(0.38, `rgba(255, 186, 54, ${(0.28 + 0.14 * shimmer).toFixed(3)})`);
    outerBloom.addColorStop(0.72, `rgba(92, 234, 234, ${(0.12 + 0.08 * (1 - shimmer)).toFixed(3)})`);
    outerBloom.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = outerBloom;
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();

    // Тонкий оптический блик-крест
    ctx.strokeStyle = `rgba(255, 240, 170, ${(0.35 + 0.25 * shimmer).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(26, 0);
    ctx.moveTo(0, -24);
    ctx.lineTo(0, 24);
    ctx.stroke();
    ctx.restore();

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

// Стационарные настенные камеры, электрощитки (PROP_ControlPanel_sheet) и соединительные кабели
function drawSecurityCameras(glActive) {
  if (!securityCameras || securityCameras.length === 0) return;
  const RAY_COUNT = 20;
  const hasPanelSprite = isReady("controlPanel");
  const panelSize = 80;

  for (const cam of securityCameras) {
    const minX = Math.min(cam.x, cam.panelX);
    const maxX = Math.max(cam.x, cam.panelX);
    if (maxX < cameraX - 240 || minX > cameraX + canvas.width + 240) continue;

    const isOff = cam.disabledTimer > 0;
    const isRed = !isOff && (cam.seeingPlayer || escapeMode);
    const panelY = getGroundY(cam.panelX) - 105;
    const conduitY = Math.min(cam.y - 10, getCeilingY(cam.x) + 48);

    ctx.save();

    // 1) Объёмный провисающий кабель от электрощитка до камеры (catenary curve + тень на стене + верхний блик)
    const cableStartX = cam.panelX;
    const cableStartY = panelY - (hasPanelSprite ? panelSize * 0.44 : 18);
    const cableMidX = cam.panelX + (cam.x - cam.panelX) * 0.22;
    const cableMidY = conduitY + 14;
    const cableEndX = cam.x;
    const cableEndY = cam.y - 6;

    const cableTint = sampleDynamicLightRGB((cam.panelX + cam.x) * 0.5, cableMidY);
    const cableHighlight = isOff
      ? `rgba(${Math.round(cableTint.r * 0.65)}, ${Math.round(cableTint.g * 0.72)}, ${Math.round(cableTint.b * 0.80)}, 0.34)`
      : (isRed
        ? "rgba(255, 118, 118, 0.62)"
        : "rgba(242, 186, 98, 0.54)");
    const cableAccent = isOff
      ? null
      : (isRed ? "rgba(235, 42, 42, 0.68)" : "rgba(217, 138, 54, 0.62)");

    // Вертикально-дуговой подъём от щитка к настенному зажиму + провисающий пролёт до камеры
    drawCatenaryCable(cableStartX, cableStartY, cableMidX, cableMidY, {
      sag: 16,
      thickness: 4.2,
      base: "#0f1419",
      accent: cableAccent,
      highlight: cableHighlight,
      shadow: true,
      grommets: true,
    });
    drawCatenaryCable(cableMidX, cableMidY, cableEndX, cableEndY, {
      sag: Math.min(58, Math.max(24, Math.abs(cableEndX - cableMidX) * 0.16)),
      thickness: 4.4,
      base: "#0f1419",
      accent: cableAccent,
      highlight: cableHighlight,
      shadow: true,
      grommets: true,
    });

    // 2) Настенный электрощиток (2.5D-спрайт PROP_ControlPanel_sheet в WebGL / 2D-откате, либо старый векторный фолбэк)
    if (hasPanelSprite) {
      if (!glActive) {
        const img = sprites.controlPanel;
        const frameW = img.naturalWidth / 2;
        const frameIdx = isOff ? 1 : 0;
        ctx.drawImage(
          img,
          frameIdx * frameW, 0, frameW, img.naturalHeight,
          cam.panelX - panelSize * 0.5, panelY - panelSize * 0.5, panelSize, panelSize
        );
      }

      // Лёгкий циановый ореол экранов активной панели (гаснет при обесточивании)
      if (!isOff) {
        const pGlow = ctx.createRadialGradient(cam.panelX - 6, panelY - 6, 2, cam.panelX, panelY, 44);
        pGlow.addColorStop(0, "rgba(92, 234, 234, 0.20)");
        pGlow.addColorStop(1, "rgba(92, 234, 234, 0)");
        ctx.fillStyle = pGlow;
        ctx.beginPath();
        ctx.arc(cam.panelX, panelY, 44, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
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
    }

    const hudTop = panelY - (hasPanelSprite ? panelSize * 0.5 + 8 : 29);

    // Прогресс-бар быстрого взлома щитка (~1.0 сек)
    if (cam.hackProgress > 0 && !isOff) {
      ctx.fillStyle = "#0d1217";
      ctx.fillRect(cam.panelX - 32, hudTop - 8, 64, 7);
      ctx.fillStyle = "#f0c24b";
      ctx.fillRect(cam.panelX - 32, hudTop - 8, 64 * cam.hackProgress, 7);
    }

    // Компактный таймер перезагрузки над щитком, пока камера обесточена
    if (isOff) {
      ctx.textAlign = "center";
      ctx.font = "bold 11px Consolas, monospace";
      ctx.fillStyle = "#6ec6ca";
      ctx.fillText(`OFF ${Math.ceil(cam.disabledTimer)}s`, cam.panelX, hudTop);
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
          const estX = cam.x + dx * Math.min(cam.range, 360);
          const estGy = getGroundY(estX);
          maxDist = Math.min(maxDist, Math.max(24, (estGy - cam.y) / dy));
        }
        const tx = cam.x + dx * maxDist;
        const ty = Math.min(getGroundY(tx), cam.y + dy * maxDist);
        hits.push(
          escapeMode
            ? { x: tx, y: ty, t: 1, hitCrate: false }
            : castRayAgainstCrates(cam.x, cam.y, tx, ty)
        );
      }

      const endX = cam.x + Math.cos(cam.angle) * cam.range;
      const endY = Math.min(getGroundY(endX), cam.y + Math.sin(cam.angle) * cam.range);
      const coneTopA = cam.seeingPlayer ? 0.50 : 0.34;
      const coneGrad = ctx.createLinearGradient(cam.x, cam.y, endX, endY);
      coneGrad.addColorStop(0, `rgba(${rgb}, ${coneTopA.toFixed(3)})`);
      coneGrad.addColorStop(0.58, `rgba(${rgb}, ${(coneTopA * 0.38).toFixed(3)})`);
      coneGrad.addColorStop(0.88, `rgba(${rgb}, 0.055)`);
      coneGrad.addColorStop(1, `rgba(${rgb}, 0.01)`);
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(cam.x, cam.y);
      for (const h of hits) ctx.lineTo(h.x, h.y);
      ctx.closePath();
      ctx.fill();

      // Объёмный шум/пыль и мягкое затухание у пола внутри конуса камеры
      drawVolumetricBeamInterior(
        cam.x,
        cam.y,
        endX,
        endY,
        hits,
        rgb,
        cam.seeingPlayer ? 1.18 : 0.84,
        20
      );

      // Мягкие контурные лучи по краям конуса
      const edgeGrad = ctx.createLinearGradient(cam.x, cam.y, endX, endY);
      edgeGrad.addColorStop(0, `rgba(${rgb}, 0.42)`);
      edgeGrad.addColorStop(0.8, `rgba(${rgb}, 0.14)`);
      edgeGrad.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.strokeStyle = edgeGrad;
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

// Зал Ядра (SECTOR 11) — задний план арены: рельсы щитов и 3 тепловых клапана с панелями PROP_ControlPanel_sheet
function drawCoreArena(glActive) {
  if (!coreOverload) return;
  if (coreOverload.endX < cameraX - 200 || coreOverload.startX > cameraX + canvas.width + 200) return;

  const isActive = coreOverload.phase === "active";
  const isCalm = coreOverload.phase === "stabilized";
  const arenaGy = getGroundY(coreOverload.overseerX);
  const hasPanelSprite = isReady("controlPanel");
  const vPanelSize = 80;

  ctx.save();

  // Напольная рельсовая направляющая для 2 бронированных экранов
  ctx.fillStyle = "#12171c";
  ctx.fillRect(coreOverload.startX + 20, arenaGy - 7, coreOverload.endX - coreOverload.startX - 40, 10);
  ctx.strokeStyle = isCalm ? "rgba(92, 234, 234, 0.45)" : "rgba(255, 76, 98, 0.45)";
  ctx.lineWidth = 1.4;
  ctx.strokeRect(coreOverload.startX + 20, arenaGy - 7, coreOverload.endX - coreOverload.startX - 40, 10);

  // Маркировка Зала Ядра на стене
  ctx.textAlign = "center";
  ctx.font = "bold 11px Consolas, monospace";
  ctx.fillStyle = isCalm ? "rgba(92, 234, 234, 0.55)" : "rgba(255, 118, 86, 0.58)";
  ctx.fillText("CORE HALL // KEF-934 THERMAL REGULATOR", coreOverload.overseerX, coreOverload.overseerY + 56);

  // 3 тепловых клапана Ядра
  for (const v of coreOverload.valves) {
    const vGy = getGroundY(v.x);
    const calmValve = v.purged || isCalm;
    const pulse = 0.65 + 0.35 * Math.sin(time * (calmValve ? 3 : 8) + v.x * 0.03);

    if (hasPanelSprite) {
      const vCenterY = vGy - 105;
      const vTop = vCenterY - vPanelSize * 0.5;
      const vBot = vCenterY + vPanelSize * 0.5;

      // Стальной цоколь клапана на полу и верхняя труба сброса (рамка для 2.5D-панели PROP_ControlPanel_sheet)
      ctx.fillStyle = "#141b21";
      ctx.fillRect(v.x - 32, vBot - 2, 64, vGy - (vBot - 2));
      ctx.strokeStyle = calmValve ? "#3d7a85" : "#8f4a1e";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(v.x - 32, vBot - 2, 64, vGy - (vBot - 2));

      // Верхний выпускной коллектор и индикатор статуса
      ctx.fillStyle = "#11161b";
      ctx.fillRect(v.x - 20, vTop - 16, 40, 18);
      ctx.fillStyle = calmValve ? "#5ceaea" : "#ff7b29";
      ctx.fillRect(v.x - 16, vTop - 10, 32, 6);

      // В 2D-откате рисуем сам спрайт-шит панели (в WebGL он уже нарисован с картой нормалей!)
      if (!glActive) {
        const img = sprites.controlPanel;
        const frameW = img.naturalWidth / 2;
        const frameIdx = calmValve ? 1 : 0;
        ctx.drawImage(
          img,
          frameIdx * frameW, 0, frameW, img.naturalHeight,
          v.x - vPanelSize * 0.5, vTop, vPanelSize, vPanelSize
        );
      }

      // Тепловой (до сброса) / спокойный циановый (после сброса) ореол терминала клапана
      const g = ctx.createRadialGradient(v.x, vCenterY, 6, v.x, vCenterY, 68);
      if (calmValve) {
        g.addColorStop(0, `rgba(92, 234, 234, ${0.28 * pulse})`);
        g.addColorStop(1, "rgba(92, 234, 234, 0)");
      } else {
        g.addColorStop(0, `rgba(255, 122, 42, ${0.38 * pulse})`);
        g.addColorStop(1, "rgba(255, 122, 42, 0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(v.x, vCenterY, 68, 0, Math.PI * 2);
      ctx.fill();

      // Подпись клапана на цоколе
      ctx.fillStyle = calmValve ? "#7ef4f4" : "#ffd18a";
      ctx.font = "bold 10px Consolas, monospace";
      ctx.fillText(v.id, v.x, vGy - 28);
    } else {
      // Старый векторный фолбэк корпуса клапана
      ctx.fillStyle = "#1a2229";
      ctx.fillRect(v.x - 28, vGy - 104, 56, 104);
      ctx.strokeStyle = calmValve ? "#478b96" : "#b85c24";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(v.x - 28, vGy - 104, 56, 104);

      ctx.fillStyle = "#11161b";
      ctx.fillRect(v.x - 16, vGy - 118, 32, 16);
      ctx.fillStyle = calmValve ? "#5ceaea" : "#ff7b29";
      ctx.fillRect(v.x - 18, vGy - 86, 36, 12);

      const g = ctx.createRadialGradient(v.x, vGy - 78, 4, v.x, vGy - 78, 62);
      if (calmValve) {
        g.addColorStop(0, `rgba(92, 234, 234, ${0.42 * pulse})`);
        g.addColorStop(1, "rgba(92, 234, 234, 0)");
      } else {
        g.addColorStop(0, `rgba(255, 122, 42, ${0.58 * pulse})`);
        g.addColorStop(1, "rgba(255, 122, 42, 0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(v.x, vGy - 78, 62, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = calmValve ? "#7ef4f4" : "#ffd18a";
      ctx.font = "bold 10px Consolas, monospace";
      ctx.fillText(v.id, v.x, vGy - 56);
    }

    const barY = hasPanelSprite ? vGy - 174 : vGy - 134;

    // Прогресс-бар сброса давления (~1.2 сек)
    if (v.progress > 0 && !v.purged) {
      ctx.fillStyle = "#0e1318";
      ctx.fillRect(v.x - 38, barY, 76, 8);
      ctx.fillStyle = "#5ceaea";
      ctx.fillRect(v.x - 38, barY, 76 * v.progress, 8);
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
  const arenaGy = getGroundY(ox);

  ctx.save();

  // 1) Прожектор ИИ-надзирателя с 2D raycast-обрезкой по движущимся защитным экранам
  if (isActive) {
    const RAY_COUNT = 34;
    const hits = [];
    for (let i = 0; i <= RAY_COUNT; i++) {
      const f = i / RAY_COUNT;
      const tx = coreOverload.aimX - coreOverload.coneW * 0.5 + coreOverload.coneW * f;
      hits.push(castRayAgainstShields(ox, oy, tx, getGroundY(tx)));
    }

    const pulse = 0.86 + 0.14 * Math.sin(time * 20);
    const beamGrad = ctx.createLinearGradient(ox, oy, coreOverload.aimX, arenaGy);
    beamGrad.addColorStop(0, `rgba(255, 28, 78, ${((coreOverload.searchlightHit ? 0.68 : 0.54) * pulse).toFixed(3)})`);
    beamGrad.addColorStop(0.65, `rgba(235, 24, 68, ${(0.24 * pulse).toFixed(3)})`);
    beamGrad.addColorStop(0.92, `rgba(235, 24, 68, ${(0.08 * pulse).toFixed(3)})`);
    beamGrad.addColorStop(1, `rgba(235, 24, 68, ${(0.02 * pulse).toFixed(3)})`);
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    for (const h of hits) ctx.lineTo(h.x, h.y);
    ctx.closePath();
    ctx.fill();

    drawVolumetricBeamInterior(
      ox,
      oy,
      coreOverload.aimX,
      arenaGy,
      hits,
      "255, 42, 92",
      (coreOverload.searchlightHit ? 1.45 : 1.15) * pulse,
      34
    );

    // Подсветка пола и кромок щитов от прожектора
    ctx.lineCap = "round";
    for (let i = 0; i < hits.length - 1; i++) {
      const a = hits[i];
      const b = hits[i + 1];
      if (!a.hitShield && !b.hitShield) {
        ctx.strokeStyle = `rgba(255, 36, 86, ${0.55 * pulse})`;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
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
    const sGy = getGroundY(s.x);
    drawContactShadow(s.x, sGy + 3, s.w * 0.48, 8, 0.52);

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
    ctx.fillRect(r.left + 10, sGy - 24, s.w - 20, 8);
    ctx.fillStyle = "#181f26";
    ctx.fillRect(r.left + 6, sGy - 12, s.w - 12, 12);

    // Индикатор укрытия наверху щита
    ctx.fillStyle = isCalm ? "#5ceaea" : "#4ade4a";
    ctx.fillRect(s.x - 18, r.top + 5, 36, 4);
  }

  // 3) Массивный потолочный узел ИИ-надзирателя
  ctx.fillStyle = "#131920";
  ctx.fillRect(ox - 68, oy - 74, 136, 62);
  ctx.strokeStyle = isActive ? "#ff2e63" : (isCalm ? "#3d6b75" : "#445868");
  ctx.lineWidth = 2;
  ctx.strokeRect(ox - 68, oy - 74, 136, 62);

  // Поворотный объектив прожектора ИИ
  const aimAng = isActive ? Math.atan2(arenaGy - oy, coreOverload.aimX - ox) : Math.PI * 0.5;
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
  if (radioWaves.length === 0 && pingDecoys.length === 0 && empArcs.length === 0) return;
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
      ctx.ellipse(w.x, getGroundY(w.x) - 4, w.r, Math.min(48, w.r * 0.24), 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 245, 225, ${0.42 * a})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r * 0.72, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Маячки активной приманки [Q] на полу и короткая эхо-дуга отклика к зацепленному дрону
  for (const pd of pingDecoys) {
    const fade = Math.min(1, pd.life / 0.55);
    const pulse = 0.55 + 0.45 * Math.sin(time * 10);
    const ringR = 14 + pulse * 8;
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(92, 234, 234, ${(0.72 * fade).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(pd.x, pd.y - 3, ringR, 5, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = `rgba(92, 234, 234, ${(0.85 * fade).toFixed(3)})`;
    ctx.fillRect(pd.x - 1, pd.y - 22, 2, 18);

    if (pd.echoLife > 0 && pd.targetDrone) {
      const ea = pd.echoLife / pd.echoMaxLife;
      const lens = getDroneLensPos(pd.targetDrone);
      ctx.strokeStyle = `rgba(120, 246, 250, ${(0.78 * ea).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(pd.x, pd.y - 22);
      ctx.quadraticCurveTo(
        (pd.x + lens.x) * 0.5,
        Math.min(pd.y - 80, lens.y - 24),
        lens.x,
        lens.y
      );
      ctx.stroke();
    }
  }

  // Визуальные ЭМИ-разряды от дронов/камер к SV-09 в момент получения урона
  ctx.setLineDash([]);
  for (const arc of empArcs) {
    const a = Math.max(0, arc.life / arc.maxLife);
    const segs = 6;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const jx = (i === 0 || i === segs) ? 0 : (Math.random() - 0.5) * 26;
      const jy = (i === 0 || i === segs) ? 0 : (Math.random() - 0.5) * 22;
      pts.push({
        x: arc.x0 + (arc.x1 - arc.x0) * f + jx,
        y: arc.y0 + (arc.y1 - arc.y0) * f + jy,
      });
    }
    ctx.strokeStyle = arc.color;
    ctx.globalAlpha = 0.45 * a;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.globalAlpha = 0.95 * a;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  ctx.setLineDash([]);
  ctx.restore();
}

function drawParticles() {
  for (const p of particles) {
    if (p.x < cameraX - 120 || p.x > cameraX + canvas.width + 120) continue;
    const lifeFrac = Math.max(0, p.life / p.maxLife);
    if (p.kind === "steam") {
      // Плавное появление и растворение процедурного облака пара + подхват ближайшего света
      const age = 1 - lifeFrac;
      const env = Math.sin(Math.min(1, age) * Math.PI);
      const alpha = (p.baseAlpha || 0.32) * Math.pow(env, 0.85);
      if (alpha <= 0.008) continue;
      let r = p.tintR, g = p.tintG, b = p.tintB;
      if (p.dynamicLight || r === undefined) {
        const l = sampleDynamicLightRGB(p.x, p.y);
        r = Math.min(255, l.r + 22);
        g = Math.min(255, l.g + 22);
        b = Math.min(255, l.b + 24);
      }
      drawTintedSteamPuff(ctx, p.spriteIdx || 0, p.x, p.y, p.size, p.rotation || 0, r, g, b, alpha);
    } else {
      ctx.globalAlpha = lifeFrac;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawObjectiveEdgeMarker() {
  if (gameState !== "playing" || !player) return;

  let target = null;
  if (isCoreOverloadActive() && coreOverload && coreOverload.valves) {
    let bestDist = Infinity;
    for (const v of coreOverload.valves) {
      if (v.purged) continue;
      const dist = Math.abs(v.x - player.x);
      if (dist < bestDist) {
        bestDist = dist;
        target = { x: v.x, y: getGroundY(v.x) - 110, label: v.id, accent: "#ff9b3d", urgent: true };
      }
    }
  } else if (door && door.open) {
    target = {
      x: door.x,
      y: getGroundY(door.x) - 170,
      label: "ШЛЮЗ",
      accent: escapeMode ? "#ff4c4c" : "#69c98a",
      urgent: escapeMode,
    };
  } else if (stations) {
    let bestDist = Infinity;
    for (const st of stations) {
      if (st.done) continue;
      const dist = Math.abs(st.x - player.x);
      if (dist < bestDist) {
        bestDist = dist;
        target = { x: st.x, y: getGroundY(st.x) - 160, label: st.id, accent: "#6ec6ca", urgent: false };
      }
    }
  }

  if (!target) return;
  const scrX = target.x - cameraX;
  const margin = 36;
  if (scrX >= margin && scrX <= canvas.width - margin) return;

  const isRight = scrX > canvas.width - margin;
  const offDist = isRight ? (scrX - (canvas.width - margin)) : (margin - scrX);
  const fade = Math.max(0, Math.min(1, offDist / 85));
  if (fade <= 0.04) return;

  const meters = Math.max(1, Math.round(Math.abs(target.x - player.x) / PPM));
  const text = isRight ? `${target.label} · ${meters}m →` : `← ${target.label} · ${meters}m`;
  const pulse = target.urgent ? (0.76 + 0.24 * Math.sin(time * 9)) : 1.0;

  ctx.save();
  ctx.globalAlpha = fade * pulse;
  ctx.font = "bold 10.5px Consolas, monospace";
  const tw = ctx.measureText(text).width;
  const padX = 10;
  const w = Math.ceil(tw + padX * 2);
  const h = 23;
  const bx = isRight ? canvas.width - 14 - w : 14;
  const topSafeMargin = 90;
  const bottomSafeMargin = 48;
  const rawY = target.y - cameraY;
  const minBy = topSafeMargin;
  const maxBy = Math.max(minBy, canvas.height - bottomSafeMargin - h);
  const by = Math.round(Math.max(minBy, Math.min(maxBy, rawY - h * 0.5)));

  drawChamferedPlaque(bx, by, w, h, 5);
  ctx.fillStyle = target.urgent ? "rgba(32, 10, 14, 0.84)" : "rgba(8, 12, 16, 0.82)";
  ctx.fill();
  ctx.strokeStyle = target.urgent ? "rgba(255, 76, 76, 0.55)" : "rgba(190, 212, 222, 0.24)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Акцентная риска со стороны направления к цели
  ctx.fillStyle = target.accent;
  if (isRight) {
    ctx.fillRect(bx + w - 2.5, by, 2.5, h - 5);
  } else {
    ctx.fillRect(bx, by + 5, 2.5, h - 5);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = target.urgent ? target.accent : "#d8e6ee";
  ctx.fillText(text, bx + w * 0.5, by + 15);
  ctx.restore();
}

function drawOverlay() {
  const vig = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 260, canvas.width / 2, canvas.height / 2, 760);
  vig.addColorStop(0, "rgba(7,10,13,0)");
  vig.addColorStop(1, "rgba(7,10,13,0.68)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawObjectiveEdgeMarker();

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

  // Мягкая пульсирующая красная виньетка критической целостности (hp <= 25) + краткий отклик удара
  // Полностью пропускается в режиме [N] NORMAL BUFFER (showNormalBufferOnly)
  if (gameState === "playing" && (player.hp <= 25 || player.lastDamageFlash > 0.03)) {
    const lowPulse = player.hp <= 25 ? (0.14 + 0.14 * (0.5 + 0.5 * Math.sin(time * 5.6))) : 0;
    const hitAlpha = player.lastDamageFlash * 0.36;
    const edgeAlpha = Math.min(0.55, Math.max(lowPulse, hitAlpha));
    if (edgeAlpha > 0.01) {
      const dmgVig = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 310, canvas.width / 2, canvas.height / 2, 740);
      dmgVig.addColorStop(0, "rgba(255, 24, 36, 0)");
      dmgVig.addColorStop(1, `rgba(220, 18, 28, ${edgeAlpha.toFixed(3)})`);
      ctx.fillStyle = dmgVig;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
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

// Корректный пересчёт WebGL/2D viewport и HUD при повороте экрана и ресайзе окна
let resizeForceDraw = false;
function handleViewportResize() {
  const logicalW = 1280;
  const logicalH = 640;
  if (canvas.width !== logicalW || canvas.height !== logicalH) {
    canvas.width = logicalW;
    canvas.height = logicalH;
  }
  if (glCanvas && (glCanvas.width !== logicalW || glCanvas.height !== logicalH)) {
    glCanvas.width = logicalW;
    glCanvas.height = logicalH;
  }
  if (typeof glRenderer.handleResize === "function") {
    glRenderer.handleResize();
  }
  if (typeof cameraX === "number" && Number.isFinite(cameraX)) {
    cameraX = Math.max(0, Math.min(Math.max(0, worldWidth - canvas.width), cameraX));
  }
  updateCompactHUDButtons();
  resizeForceDraw = true;
}

window.addEventListener("resize", handleViewportResize);
window.addEventListener("orientationchange", () => {
  handleViewportResize();
  setTimeout(handleViewportResize, 140);
});
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", handleViewportResize);
}
updateCompactHUDButtons();

function loop(ts) {
  if (isPaused && !resizeForceDraw) {
    // Замораживаем логику и сдвигаем lastTs, сохраняя последний кадр на экране без скачка dt
    lastTs = ts;
    requestAnimationFrame(loop);
    return;
  }

  const dt = isPaused ? 0 : Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
  lastTs = ts;
  resizeForceDraw = false;

  if (!isPaused) {
    update(dt);
  }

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
    ctx.translate(-cameraX, -cameraY);
    drawFloor(glActive);
    drawFloorSpecularity(glActive);
    drawTerrainStructure();
    drawNoisyGrates();
    drawTunnels();
    drawDataCores();
    drawVolumetricShafts(glActive);
    drawLamps(glActive);
    drawDoor(glActive);
    drawStations(glActive);
    drawCoreArena(glActive);
    drawSecurityCameras(glActive);
    drawLaserGates();
    drawPlayer(glActive);
    drawSteamValves();
    drawCrates(glActive);
    drawCoreArenaForeground();
    drawDrones(glActive);
    drawUnifiedContextPrompt();
    drawRadioWaves();
    drawParticles();
    drawFloatingPopups();
    ctx.restore();

    drawForegroundParallax();
    drawOverlay();
  } else {
    // Минимальный бейдж режима отладки в Normal Buffer (по верхнему центру, не перекрывает угловой HUD Этапа 1)
    ctx.save();
    const dbgW = 290;
    const dbgX = Math.round((canvas.width - dbgW) * 0.5);
    ctx.fillStyle = "rgba(12, 14, 30, 0.82)";
    ctx.fillRect(dbgX, 14, dbgW, 28);
    ctx.strokeStyle = "#8080ff";
    ctx.strokeRect(dbgX, 14, dbgW, 28);
    ctx.fillStyle = "#c8c8ff";
    ctx.font = "bold 12px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText("DEBUG BUFFER: CAMERA-SPACE NORMALS", dbgX + dbgW * 0.5, 32);
    ctx.restore();
  }

  ctx.restore();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status-text");
const objectiveEl = document.getElementById("objective-text");
const muteBtn = document.getElementById("mute-btn");

const PPM = 128; // 128 pixels = 1 meter (единый масштаб с Blender SKILL.md)
const WORLD_WIDTH = 2800;
const GROUND_Y = 540;

// --- Автоподгрузка спрайтов из game/assets/sprites/ ---
const spriteFiles = {
  station: "assets/sprites/PROP_Station_KEF934.png",
  playerIdle: "assets/sprites/CHR_ServiceUnit_idle.png",
  playerHide: "assets/sprites/CHR_ServiceUnit_hide.png",
  drone: "assets/sprites/CHR_PatrolDrone.png",
  floor: "assets/sprites/ENV_ConcreteFloor.png",
  wall: "assets/sprites/ENV_BrutalistWall.png",
  doorClosed: "assets/sprites/ENV_BlastDoor_closed.png",
  doorOpen: "assets/sprites/ENV_BlastDoor_open.png",
  crate: "assets/sprites/PROP_CoverCrate.png",
  lamp: "assets/sprites/PROP_OverheadLamp.png",
};

const sprites = {};
for (const [key, src] of Object.entries(spriteFiles)) {
  const img = new Image();
  img.src = src;
  sprites[key] = img;
}

function isReady(key) {
  const img = sprites[key];
  return img && img.complete && img.naturalWidth > 0;
}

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
    }
    updateMuteUI();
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

  updateMuteUI();
  return {
    unlock,
    toggleMute,
    playHackPulse,
    playPressureRelease,
    playAlarmBeep,
    playDoorOpen,
    playCaught,
    playWin,
  };
})();

if (muteBtn) {
  muteBtn.addEventListener("click", () => {
    AudioEngine.toggleMute();
    muteBtn.blur();
  });
}

// --- Управление ---
const keys = {};
window.addEventListener("keydown", (e) => {
  AudioEngine.unlock();
  keys[e.code] = true;
  if (e.code === "KeyR") resetLevel();
  if (e.code === "KeyM" && !e.repeat) AudioEngine.toggleMute();
});
window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

// --- Состояние уровня ---
let player, stations, crates, drones, door, lamps, particles, cameraX, time, gameState, shake;
let hackSoundTimer = 0;
let alarmSoundTimer = 0;

function resetLevel() {
  time = 0;
  shake = 0;
  cameraX = 0;
  hackSoundTimer = 0;
  alarmSoundTimer = 0;
  gameState = "playing"; // playing | caught | won
  particles = [];

  player = {
    x: 150,
    vx: 0,
    facing: 1,
    width: 96,
    height: 124,
    hiding: false,
    concealed: false,
    alert: 0,
  };

  crates = [
    { x: 460, w: 168, h: 148 },
    { x: 960, w: 168, h: 148 },
    { x: 1470, w: 168, h: 148 },
    { x: 1940, w: 168, h: 148 },
    { x: 2300, w: 168, h: 148 },
  ];

  stations = [
    { id: "PUMP A", x: 1180, h: 285, progress: 0, done: false },
    { id: "PUMP B", x: 2130, h: 285, progress: 0, done: false },
  ];

  drones = [
    { x: 640, y: 170, minX: 430, maxX: 1120, speed: 125, dir: 1, coneW: 210 },
    { x: 1850, y: 165, minX: 1420, maxX: 2380, speed: 155, dir: -1, coneW: 230 },
  ];

  door = { x: 2600, w: 170, h: 330, open: false };
  lamps = [240, 740, 1240, 1740, 2240, 2600];
}

resetLevel();

function spawnParticle(x, y, vx, vy, color, life, size) {
  particles.push({ x, y, vx, vy, color, life, maxLife: life, size });
}

// --- Логика кадра ---
let lastTs = performance.now();

function update(dt) {
  time += dt;
  shake = Math.max(0, shake - dt * 28);

  if (gameState !== "playing") return;

  // Движение игрока
  const moveLeft = keys["KeyA"] || keys["ArrowLeft"];
  const moveRight = keys["KeyD"] || keys["ArrowRight"];
  const crouch = keys["KeyS"] || keys["ArrowDown"];
  const interact = keys["KeyE"];

  player.hiding = crouch;
  const maxSpeed = crouch ? 115 : 275;
  let targetVx = 0;
  if (moveLeft) { targetVx = -maxSpeed; player.facing = -1; }
  if (moveRight) { targetVx = maxSpeed; player.facing = 1; }

  player.vx += (targetVx - player.vx) * Math.min(1, dt * 12);
  player.x = Math.max(70, Math.min(door.open ? WORLD_WIDTH - 90 : door.x - 85, player.x + player.vx * dt));

  // Проверка укрытия за контейнером
  player.concealed = false;
  if (player.hiding) {
    for (const c of crates) {
      if (player.x > c.x - c.w * 0.48 && player.x < c.x + c.w * 0.48) {
        player.concealed = true;
        break;
      }
    }
  }

  // Взаимодействие со станциями KEF-934
  let activeHack = false;
  let activeHackProgress = 0;
  for (const st of stations) {
    if (st.done) {
      if (Math.random() < dt * 7) {
        spawnParticle(st.x + (Math.random() - 0.5) * 60, GROUND_Y - 55, (Math.random() - 0.5) * 18, -32 - Math.random() * 25, "rgba(180,210,220,0.28)", 1.1, 10);
      }
      continue;
    }

    const near = Math.abs(player.x - st.x) < 110;
    if (near && interact && !player.hiding) {
      activeHack = true;
      st.progress = Math.min(1, st.progress + dt * 0.48);
      activeHackProgress = st.progress;
      if (Math.random() < dt * 28) {
        spawnParticle(
          st.x + (Math.random() - 0.5) * 40,
          GROUND_Y - 140 + (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 130,
          -60 - Math.random() * 90,
          "#5ceaea",
          0.35,
          3
        );
      }
      if (st.progress >= 1) {
        st.done = true;
        shake = 8;
        AudioEngine.playPressureRelease();
        for (let i = 0; i < 22; i++) {
          spawnParticle(st.x, GROUND_Y - 120, (Math.random() - 0.5) * 220, -40 - Math.random() * 140, "#4ade4a", 0.7, 4);
        }
      }
    } else if (st.progress > 0) {
      st.progress = Math.max(0, st.progress - dt * 0.18);
    }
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
    AudioEngine.playDoorOpen();
  }

  // Патрульные дроны и проверка красного луча
  let spotted = false;
  for (const d of drones) {
    d.x += d.dir * d.speed * dt;
    if (d.x > d.maxX) { d.x = d.maxX; d.dir = -1; }
    if (d.x < d.minX) { d.x = d.minX; d.dir = 1; }

    const beamCenterX = d.x + d.dir * 65;
    const inBeam = Math.abs(player.x - beamCenterX) < d.coneW * 0.46;
    if (inBeam && !player.concealed) {
      spotted = true;
    }
  }

  if (spotted) {
    player.alert = Math.min(1, player.alert + dt * 2.9);
    shake = Math.max(shake, 4);
    alarmSoundTimer -= dt;
    if (alarmSoundTimer <= 0) {
      AudioEngine.playAlarmBeep(player.alert);
      alarmSoundTimer = Math.max(0.11, 0.28 - player.alert * 0.17);
    }
    if (player.alert >= 1) {
      gameState = "caught";
      shake = 12;
      AudioEngine.playCaught();
    }
  } else {
    player.alert = Math.max(0, player.alert - dt * 1.6);
    alarmSoundTimer = 0;
  }

  // Победа — вход в открытый шлюз
  if (door.open && Math.abs(player.x - door.x) < 55) {
    gameState = "won";
    AudioEngine.playWin();
  }

  // Камера
  const targetCam = Math.max(0, Math.min(WORLD_WIDTH - canvas.width, player.x - canvas.width * 0.38));
  cameraX += (targetCam - cameraX) * Math.min(1, dt * 6);

  // Частицы
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  // HUD
  if (player.concealed) {
    statusEl.textContent = "СТАТУС: В УКРЫТИИ";
    statusEl.style.color = "#5ceaea";
  } else if (spotted) {
    statusEl.textContent = "СТАТУС: ОБНАРУЖЕН!";
    statusEl.style.color = "#e62e2e";
  } else if (activeHack) {
    statusEl.textContent = "СТАТУС: СБРОС ДАВЛЕНИЯ...";
    statusEl.style.color = "#4ade4a";
  } else {
    statusEl.textContent = "СТАТУС: АКТИВЕН";
    statusEl.style.color = "#4ade4a";
  }

  objectiveEl.textContent = door.open
    ? "ШЛЮЗ ОТКРЫТ — ПРОЙДИТЕ К ЭВАКУАЦИОННОЙ ДВЕРИ →"
    : `ЦЕЛЬ: ПЕРЕЗАПУСТИТЬ СТАНЦИИ KEF-934 [${doneCount} / ${stations.length}]`;
}

// --- Отрисовка ---
function drawBackground() {
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGrad.addColorStop(0, "#0b0f13");
  bgGrad.addColorStop(0.75, "#151c22");
  bgGrad.addColorStop(1, "#090c0f");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const wallTileW = 512;
  const parallaxOffset = -(cameraX * 0.65) % wallTileW;

  for (let x = parallaxOffset - wallTileW; x < canvas.width + wallTileW; x += wallTileW) {
    if (isReady("wall")) {
      ctx.drawImage(sprites.wall, x, GROUND_Y - 512, wallTileW, 512);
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

  // Мягкая темная атмосферная дымка для отделения фона от переднего плана
  const hazeGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  hazeGrad.addColorStop(0, "rgba(9, 13, 17, 0.44)");
  hazeGrad.addColorStop(0.55, "rgba(9, 13, 17, 0.36)");
  hazeGrad.addColorStop(1, "rgba(9, 13, 17, 0.45)");
  ctx.fillStyle = hazeGrad;
  ctx.fillRect(0, 0, canvas.width, GROUND_Y);
}

function drawFloor() {
  const tileW = 256;
  const startX = Math.floor(cameraX / tileW) * tileW;
  const endX = cameraX + canvas.width + tileW;
  for (let x = startX; x < endX; x += tileW) {
    if (isReady("floor")) {
      ctx.drawImage(sprites.floor, x, GROUND_Y - 8, tileW, 108);
    } else {
      ctx.fillStyle = "#222930";
      ctx.fillRect(x, GROUND_Y, tileW - 2, 100);
      ctx.fillStyle = "#36414b";
      ctx.fillRect(x, GROUND_Y, tileW - 2, 8);
      ctx.fillStyle = "#14191e";
      ctx.fillRect(x + 30, GROUND_Y + 22, tileW - 60, 12);
    }
  }

  // Легкий затемняющий градиент по стыку верха пола и кромке, смягчающий переходы между тайлами
  const floorTopGrad = ctx.createLinearGradient(0, GROUND_Y - 10, 0, GROUND_Y + 26);
  floorTopGrad.addColorStop(0, "rgba(7, 10, 13, 0.58)");
  floorTopGrad.addColorStop(0.42, "rgba(7, 10, 13, 0.22)");
  floorTopGrad.addColorStop(1, "rgba(7, 10, 13, 0)");
  ctx.fillStyle = floorTopGrad;
  ctx.fillRect(startX, GROUND_Y - 10, endX - startX, 36);

  const floorBotGrad = ctx.createLinearGradient(0, GROUND_Y + 56, 0, canvas.height);
  floorBotGrad.addColorStop(0, "rgba(6, 9, 12, 0)");
  floorBotGrad.addColorStop(1, "rgba(6, 9, 12, 0.55)");
  ctx.fillStyle = floorBotGrad;
  ctx.fillRect(startX, GROUND_Y + 56, endX - startX, canvas.height - (GROUND_Y + 56));
}

function drawLamps() {
  for (const lx of lamps) {
    const flicker = 0.88 + Math.sin(time * 5 + lx) * 0.06;
    if (isReady("lamp")) {
      ctx.drawImage(sprites.lamp, lx - 76, 18, 152, 64);
    } else {
      ctx.fillStyle = "#263038";
      ctx.fillRect(lx - 54, 18, 108, 22);
      ctx.fillStyle = "#5ceaea";
      ctx.fillRect(lx - 40, 38, 80, 5);
    }
    const cone = ctx.createRadialGradient(lx, 45, 10, lx, 250, 330);
    cone.addColorStop(0, `rgba(110, 210, 225, ${0.14 * flicker})`);
    cone.addColorStop(1, "rgba(110, 210, 225, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(lx - 42, 42);
    ctx.lineTo(lx + 42, 42);
    ctx.lineTo(lx + 240, GROUND_Y);
    ctx.lineTo(lx - 240, GROUND_Y);
    ctx.closePath();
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

function drawStations() {
  for (const st of stations) {
    const drawH = st.h;
    let drawW = 190;

    if (isReady("station")) {
      const img = sprites.station;
      drawW = drawH * (img.naturalWidth / img.naturalHeight);
      drawContactShadow(st.x, GROUND_Y + 2, drawW * 0.44, 11, 0.62);
      ctx.drawImage(img, st.x - drawW / 2, GROUND_Y - drawH + 6, drawW, drawH);
    } else {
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
    ringGlow.addColorStop(0, st.done ? "rgba(74,222,74,0.22)" : "rgba(92,234,234,0.18)");
    ringGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ringGlow;
    ctx.fillRect(st.x - 110, GROUND_Y - drawH * 0.45 - 110, 220, 220);

    const near = Math.abs(player.x - st.x) < 110;
    if (!st.done && near) {
      ctx.fillStyle = "#0d1217";
      ctx.fillRect(st.x - 62, GROUND_Y - drawH - 42, 124, 24);
      ctx.strokeStyle = "#5ceaea";
      ctx.strokeRect(st.x - 62, GROUND_Y - drawH - 42, 124, 24);
      ctx.fillStyle = "#5ceaea";
      ctx.font = "12px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`[E] ${st.id}`, st.x, GROUND_Y - drawH - 26);
    }

    if (st.progress > 0 && !st.done) {
      ctx.fillStyle = "#11161b";
      ctx.fillRect(st.x - 56, GROUND_Y - drawH - 12, 112, 8);
      ctx.fillStyle = "#5ceaea";
      ctx.fillRect(st.x - 56, GROUND_Y - drawH - 12, 112 * st.progress, 8);
    }
  }
}

function drawDoor() {
  const key = door.open ? "doorOpen" : "doorClosed";
  if (isReady(key)) {
    const img = sprites[key];
    const w = door.h * (img.naturalWidth / img.naturalHeight);
    drawContactShadow(door.x, GROUND_Y + 2, w * 0.46, 10, 0.55);
    ctx.drawImage(img, door.x - w / 2, GROUND_Y - door.h + 12, w, door.h);
  } else {
    drawContactShadow(door.x, GROUND_Y + 2, door.w * 0.46, 10, 0.5);
    ctx.fillStyle = "#2b353e";
    ctx.fillRect(door.x - door.w / 2, GROUND_Y - door.h, door.w, door.h);
    ctx.fillStyle = door.open ? "#091815" : "#475c6b";
    ctx.fillRect(door.x - door.w / 2 + 18, GROUND_Y - door.h + 24, door.w - 36, door.h - 24);
    ctx.fillStyle = door.open ? "#4ade4a" : "#e62e2e";
    ctx.fillRect(door.x - 36, GROUND_Y - door.h - 14, 72, 10);
  }
}

function drawCrates() {
  for (const c of crates) {
    if (isReady("crate")) {
      const img = sprites.crate;
      const w = c.h * (img.naturalWidth / img.naturalHeight);
      drawContactShadow(c.x, GROUND_Y + 2, w * 0.46, 10, 0.62);
      ctx.drawImage(img, c.x - w / 2, GROUND_Y - c.h + 12, w, c.h);
    } else {
      drawContactShadow(c.x, GROUND_Y + 2, c.w * 0.48, 10, 0.55);
      ctx.fillStyle = "#3a4954";
      ctx.fillRect(c.x - c.w / 2, GROUND_Y - c.h, c.w, c.h);
      ctx.fillStyle = "#1c2227";
      ctx.fillRect(c.x - c.w / 2 + 10, GROUND_Y - c.h + 12, c.w - 20, 18);
      ctx.fillStyle = "#d4a72c";
      ctx.fillRect(c.x - c.w / 2 + 12, GROUND_Y - 26, c.w - 24, 10);
    }
  }
}

function drawPlayer() {
  const bob = Math.abs(player.vx) > 15 ? Math.sin(time * 16) * 3 : 0;
  const tilt = (player.vx / 275) * 0.08;
  const spriteKey = player.hiding ? "playerHide" : "playerIdle";
  const drawH = player.hiding ? 91 : 132;

  drawContactShadow(player.x, GROUND_Y + 2, player.hiding ? 54 : 50, 9, 0.65);

  ctx.save();
  ctx.translate(player.x, GROUND_Y + bob);
  ctx.scale(player.facing, 1);
  ctx.rotate(tilt);

  if (isReady(spriteKey)) {
    const img = sprites[spriteKey];
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    ctx.drawImage(img, -drawW / 2, -drawH + 11, drawW, drawH);
  } else {
    ctx.fillStyle = "#1a1d20";
    ctx.fillRect(-34, -22, 68, 22);
    ctx.fillStyle = player.concealed ? "#2e3d47" : "#475c6b";
    ctx.fillRect(-28, -drawH + 14, 56, drawH - 34);
    ctx.fillStyle = player.concealed ? "#284c52" : "#5ceaea";
    ctx.fillRect(10, -drawH + 30, 18, 12);
  }
  ctx.restore();

  if (player.alert > 0.02) {
    ctx.fillStyle = "#1a0c0e";
    ctx.fillRect(player.x - 32, GROUND_Y - drawH - 22, 64, 7);
    ctx.fillStyle = "#e62e2e";
    ctx.fillRect(player.x - 32, GROUND_Y - drawH - 22, 64 * player.alert, 7);
  }
}

function drawDrones() {
  for (const d of drones) {
    const hover = Math.sin(time * 4 + d.x * 0.01) * 6;
    const beamTargetX = d.x + d.dir * 65;

    const beamGrad = ctx.createLinearGradient(d.x, d.y, beamTargetX, GROUND_Y);
    beamGrad.addColorStop(0, "rgba(230, 46, 46, 0.42)");
    beamGrad.addColorStop(1, "rgba(230, 46, 46, 0.04)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(d.x - 10, d.y + 18 + hover);
    ctx.lineTo(d.x + 10, d.y + 18 + hover);
    ctx.lineTo(beamTargetX + d.coneW * 0.5, GROUND_Y);
    ctx.lineTo(beamTargetX - d.coneW * 0.5, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(230, 46, 46, 0.25)";
    ctx.fillRect(beamTargetX - d.coneW * 0.48, GROUND_Y - 4, d.coneW * 0.96, 8);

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
      ctx.fillStyle = "#e62e2e";
      ctx.beginPath();
      ctx.arc(22, 6, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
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

  if (gameState === "caught" || gameState === "won") {
    ctx.fillStyle = "rgba(6, 9, 12, 0.78)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = "center";
    ctx.fillStyle = gameState === "won" ? "#4ade4a" : "#e62e2e";
    ctx.font = "bold 42px Consolas, monospace";
    ctx.fillText(
      gameState === "won" ? "СЕКТОР 09 ПРОЙДЕН // KEF-934 ONLINE" : "ТРЕВОГА // ЮНИТ ОБНАРУЖЕН",
      canvas.width / 2,
      canvas.height / 2 - 12
    );
    ctx.fillStyle = "#c8d3dc";
    ctx.font = "18px Consolas, monospace";
    ctx.fillText("Нажми [R] для перезапуска", canvas.width / 2, canvas.height / 2 + 34);
  }
}

function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;

  update(dt);

  ctx.save();
  const sx = (Math.random() - 0.5) * shake;
  const sy = (Math.random() - 0.5) * shake;
  ctx.translate(sx, sy);

  drawBackground();

  ctx.save();
  ctx.translate(-cameraX, 0);
  drawFloor();
  drawLamps();
  drawDoor();
  drawStations();
  drawPlayer();
  drawCrates();
  drawDrones();
  drawParticles();
  ctx.restore();

  drawOverlay();
  ctx.restore();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

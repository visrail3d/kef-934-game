# KEF-934 // Sector 09 (`v2.7.1`)
### 2.5D Industrial Sci-Fi Stealth Game — Custom Vanilla WebGL Lighting, Blender-to-2.5D Pipeline & Multi-Level Campaign

[![Play Live in Browser](https://img.shields.io/badge/%E2%96%B6%20PLAY%20LIVE%20IN%20BROWSER-KEF--934%20%2F%2F%20SECTOR%2009-5ceaea?style=for-the-badge&labelColor=0b1015)](https://visrail3d.github.io/kef-934-game/)

> **Play Live:** **[https://visrail3d.github.io/kef-934-game/](https://visrail3d.github.io/kef-934-game/)** — runs directly on desktop and mobile browsers (zero installation, zero external libraries).

![KEF-934 // Sector 09 — Stealth Corridor](docs/screenshots/sector09_stealth.png)

---

## Real-Time 2.5D Lighting vs. Camera-Space Normals

Press **`[N]`** live in-game (or tap the HUD debug toggle) to switch between **`LIT 2.5D`**, **`NORMAL MAP`**, and **`UNLIT`** buffers in real time.

| Real-Time 2.5D Lighting (`LIT 2.5D`) | Camera-Space Normal Buffer (`[N]`) |
| :---: | :---: |
| ![Real-Time 2.5D Lighting Showcase](docs/screenshots/lit_showcase.png) | ![Camera-Space Normal Buffer](docs/screenshots/normal_buffer.png) |

---

## Tech Stack & Technical Art Pipeline

**100% Vanilla JavaScript + Custom WebGL 1.0 + HTML5 2D Canvas + Web Audio API** — zero game engines, zero bundlers, static GitHub Pages deployment.

- **3D-to-2.5D Blender Asset & Sprite-Sheet Pipeline:**
  - Combines hand-crafted 3D hero assets (**KEF-934-02** station & **Sci-Fi Control Panel** `PROP_ControlPanel_sheet` with 2-frame active/powered-off states) and modular brutalist assets built in **Blender** (`bpy` / Blender MCP under [`SKILL.md`](.agent/skills/kef934-blender/SKILL.md)) at a unified **128 px/m** orthographic scale.
  - Multi-frame 3D animated sprite sheets (`CHR_ServiceUnit_move_sheet`, `CHR_ServiceUnit_hack_sheet`, `ENV_BlastDoor_open_sheet`, `PROP_ControlPanel_sheet`) and modular wall/floor variations (`ENV_BrutalistWall*`, `ENV_ConcreteFloor*`) exported as paired **Diffuse (`AgX`) + Camera-Space Normal Maps (`Raw`, `#8080FF` neutral front)**.
  - Procedural **3×3 Sobel Normal Map** generation at load time for hero props without baked normal passes.
- **Custom GLSL 2.5D Lighting & Normal Rotation (`game/webgl-lighting.js`):**
  - Up to **24 dynamic point & spot lights** per frame (overhead lamps, drone scanner cones, camera beams, laser gates, station flashes, wall control panels, and Overseer searchlight) with **Lambert diffuse**, **Blinn-Phong specular**, and automatic **Emissive Pass** preservation for cyan/CRT displays and warning beacons.
  - Accurate **2D Normal Map Rotation & Mirroring** in GLSL (`u_flipX` + `u_rotation`) so both tilted ramp slabs and the SV-09 service unit keep physically consistent highlights and camera-space normals while driving up/down slopes in either direction.
  - **Dynamic 2.5D Wall Shadows:** Real-time projected shadows cast from up to **16 occluders** (SV-09, cover crates, stations, and moving Core Hall shields) onto the background wall and wall-mounted control panels with soft penumbra.
- **2-Pass Framebuffer (FBO) Post-Processing:**
  - Offscreen FBO pass followed by a custom fullscreen post-process shader applying **9-tap soft Bloom**, subtle **animated Film Grain**, dynamic **radial Chromatic Aberration** (scaling with alert level, damage hits, and Emergency Escape), and **ACES-inspired filmic tonemapping** — cleanly bypassed in `[N]` Normal Buffer mode.
- **Procedural Web Audio API Soundscape:**
  - Zero external audio files — real-time synthesized adaptive dark-ambient soundtrack (`stealth` / `suspicious` / `alert`), corridor hum, metallic damage/EMP impacts, repair chimes, pneumatic steam bursts, floor grate clangs, faulty lamp short-circuits, radio pings, and klaxon sirens (full mute `[M]` and `AudioContext` pause on `[P]` / tab switch).

---

## Multi-Level Campaign & Gameplay Showcase

| Multi-Level Ramps & 2D Camera (`SECTOR 10`) | Underground Cable Tunnels & Stealth (`SECTOR 10`) |
| :---: | :---: |
| ![Sector 10 Multi-Level Ramp](docs/screenshots/sector10_ramp.png) | ![Sector 10 Underground Cable Tunnel](docs/screenshots/sector10_tunnel.png) |

### 3-Sector Campaign & Core Mechanics

- **3 Distinct Sectors with Multi-Level Terrain & 2D Camera:**
  - **SECTOR 09 // Entry Airlock** — cyan industrial corridor with 4 KEF-934 stations, upper overlook ramp, underground descent, and introductory tunnel route.
  - **SECTOR 10 // Reactor Corridor** — amber reactor shaft descent and sustained gallery climb featuring cyclic steam vents, noisy floor grates, wall security cameras, faulty short-circuiting lamps, and underground bypasses.
  - **SECTOR 11 // System Core** — violet upper-tier descent through linked laser gates, wall cameras, and tunnels culminating in the subterranean **Core Hall (`CORE_OVERLOAD`)** finale: dodge the sweeping AI Overseer searchlight behind moving armored shields while purging 3 thermal valves before core temperature reaches 100%.
- **Tactical Stealth & Environmental Interaction:**
  - **2D Raycast Beam Occlusion** for drone scanners, wall security cameras, and the Overseer searchlight.
  - **`[Q]` Radio Ping** decoy to lure patrolling drones, **`[Shift]` Boost** with acoustic noise rings, cyclic **Steam Vents** (temporary cover), **Noisy Floor Grates**, **Short-Circuiting Lamps** (temporary darkness cover), **Underground Cable Tunnels** (floor hatches), **Wall Security Cameras + Fuse Panels** (14s reboot), and station-linked **Laser Gates**.
- **Hull Integrity (HP) System & Interactive Skill-Checks:**
  - 100 HP segmented hull integrity bar with damage lag bar, brief invulnerability frames (`1.4s`), EMP/laser/camera/thermal beam damage, diegetic low-HP sparks & warning vignette, and `+20 HP` field repair upon depressurizing KEF-934 stations (with interactive calibration skill-checks).
- **Replayability, Lore & Mobile Support:**
  - Hidden **Data Cores** unlocking **`S+`** rank (zero damage + zero alerts + all cores), non-blocking terminal lore logs, persistent per-sector best time/rank/core records saved in **`localStorage`**, and full responsive **mobile multitouch** controls (Pointer Events, dynamic `HIDE`/`EXIT` & `HACK` skill-check tapping, safe-area layout, and orientation resize handling).

---

## Controls

| Action | Desktop | Mobile / Touch |
| :--- | :--- | :--- |
| Move Left / Right | `A` / `D` or `←` / `→` | Hold `◀` / `▶` (Left Thumb) |
| Boost (Generates Noise) | Hold `Shift` | Hold `BOOST` (Left Thumb) |
| Crouch / Cover / Tunnel Hatch | `S` / `↓` (Exit: `W` / `↑` / `E`) | Hold `HIDE` / Tap over hatch (`EXIT` in tunnel) |
| Hack / Valve Purge / Skill-Check | Hold `E` + Tap `Space` | Hold `HACK` / Tap `HACK` on calibration |
| Radio Ping Decoy | `Q` | Tap `PING` (shows cooldown) |
| Pause / Resume | `P` or `Esc` | HUD `⏸` / `[P] ПАУЗА` |
| Quick Restart | `R` | HUD `↺` / `[R] РЕСТАРТ` |
| Lighting Debug (`LIT` / `NRM` / `RAW`) | `N` | HUD `[N]` |
| Toggle Audio Mute | `M` | HUD `🔊` / `[M]` |

---

## Local Setup

Because WebGL texture uploads require HTTP (not `file://`), run a local static server from the repository root:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000/](http://localhost:8000/) (redirects automatically to `./game/index.html`).

---

## Author

**Visrail Khamaev (Висраил3д)** — 3D Artist / Technical Art

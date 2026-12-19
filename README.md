# KEF-934 // Sector 09
### 2.5D Industrial Sci-Fi Stealth Prototype — Custom WebGL Normal-Mapped Lighting & Blender-to-2D Pipeline

[![Play Live in Browser](https://img.shields.io/badge/%E2%96%B6%20PLAY%20LIVE%20IN%20BROWSER-KEF--934%20%2F%2F%20SECTOR%2009-5ceaea?style=for-the-badge&labelColor=0b1015)](https://visrail3d.github.io/kef-934-game/)

> **Live Demo:** **[https://visrail3d.github.io/kef-934-game/](https://visrail3d.github.io/kef-934-game/)** — runs directly in desktop & mobile browsers with zero installation.

![KEF-934 // Sector 09 — LIT 2.5D Dynamic Lighting](docs/screenshots/lit_25d.png)

---

## Technical Art & 2.5D WebGL Pipeline

**KEF-934 // Sector 09** is a portfolio showcase bridging **3D Hard-Surface Art** and **Real-Time 2.5D Technical Art**: combining a hand-crafted hero industrial prop (**KEF-934-02**, modeled & rendered in **Marmoset Toolbag**) with modular 3D environment/character assets built in **Blender** via **Blender MCP** and illuminated dynamically at 60 FPS with a zero-dependency **WebGL 1.0** normal-mapping renderer.

| LIT 2.5D (WebGL Dynamic Lighting) | Camera-Space Normal Buffer `[N]` |
| :---: | :---: |
| ![LIT 2.5D WebGL Dynamic Lighting](docs/screenshots/lit_25d.png) | ![Camera-Space Normal Buffer](docs/screenshots/normal_buffer.png) |

### Pipeline Highlights

- **Unified 128 px/m Blender MCP Asset Pipeline:** Modular characters (`CHR_ServiceUnit` idle/hide, `CHR_PatrolDrone`), cover props (`PROP_CoverCrate`, `PROP_OverheadLamp`), and seamless architectural tiles (`ENV_ConcreteFloor`, `ENV_BrutalistWall`, `ENV_BlastDoor` closed/open) were generated in Blender under a shared art-direction spec ([`SKILL.md`](.agent/skills/kef934-blender/SKILL.md)) with procedural roughness wear, bump grain, AO grime, and bevel catchlights matched to the hero station.
- **Batch Camera-Space Normal Map Baking (`*_N.png`):** All 9 modular sprites were batch-rendered through an orthographic `Raw` color-space pass (`view_transform = 'Raw'`, `look = 'None'`) to produce pixel-aligned Camera-Space Normal Maps (`#8080FF` flat front faces, crisp bevel and cylindrical transitions).
- **Procedural Sobel Normal Generation:** For assets without baked normal maps — including the Marmoset-rendered **KEF-934-02** hero station — the engine synthesizes a soft normal map at load time using a pre-smoothed 3×3 **Sobel** luminance filter so hero props respond seamlessly to dynamic lights.
- **Custom GLSL Shader (`game/webgl-lighting.js`):**
  - Hybrid dual-canvas architecture: `#glCanvas` (WebGL) draws the lit 2.5D world while `#gameCanvas` (transparent 2D Canvas) composites volumetric cones, 2D raycast shadows, particles, 1.25× foreground parallax beams, and glitch overlays (with automatic fallback to pure 2D Canvas when WebGL is unavailable).
  - Supports up to **24 dynamic point & spot lights** per frame with smooth radial/angular attenuation, cool industrial ambient separation (darker backdrop wall vs. foreground), soft **Lambert diffuse**, **Blinn-Phong specular** on metallic bevels and pipes, and selective self-emissive preservation for optics, CRT screens, and beacons.
  - Physically accurate normal transforms: screen-to-camera Y inversion, automatic `normal.x` flip on horizontally mirrored sprites (`flipX`), and 2D normal rotation matching character movement tilt.
  - Live portfolio debug switcher via **`[N]`** (`LIT 2.5D` → `NORMAL MAP` → `UNLIT`).

---

## Gameplay & Features

![KEF-934 // Interactive Hacking Skill-Check](docs/screenshots/hacking_skillcheck.png)

- **True 2D Raycast Beam Occlusion:** Patrol drone scanner cones cast 30 real-time rays against cover crate silhouettes, truncating on crate frames to carve accurate dynamic blind spots and grazing edge highlights synchronized with stealth detection.
- **3-State Drone AI (`PATROL` / `SUSPICIOUS` / `ALERT`):** Drones patrol routes in red, switch to amber (`SUSPICIOUS`) to brake and sweep the player's last spotted position or noise source for 2 seconds, and accelerate aggressively in bright red (`ALERT`) when locked onto the unit.
- **Interactive Hacking Skill-Check:** Holding `[E]` depressurizes KEF-934 stations while triggering diegetic calibration windows (`[Space]` / `IMPULSE`) — hitting the green-cyan zone surges progress `+25%` with a green WebGL flash, while missing rolls back `-12%`, vents a loud steam cloud with a red flash, and draws the nearest drone to investigate.
- **Emergency Escape Escalation:** Restarting the final station triggers an 18-second blast-door lockdown countdown, shifting overhead lights to pulsing crimson, accelerating drones by `+35%`, and activating a cyclical klaxon siren until extraction — ending with a mission summary & rank card (`S` / `A` / `B`).
- **Procedural Web Audio API Soundscape:** Zero external audio files — synthesized corridor hum, ventilation hiss, telemetry pulses, pneumatic steam releases, faulty lamp spark crackles, scanner proximity alarms, and emergency sirens with instant `[M]` mute and `AudioContext` suspend on pause.
- **Pause System & Responsive Mobile UX:** Full freeze-frame pause (`[P]` / `[Esc]` + automatic pause on tab switch via `visibilitychange`), smooth camera look-ahead, diegetic world hints, and adaptive touch controls (docked cleanly below the canvas in portrait mode, compact semi-transparent corner controls in landscape).

---

## Controls

| Action | Desktop | Mobile / Touch |
| :--- | :--- | :--- |
| Move Left / Right | `A` / `D` or `←` / `→` | Hold `◀` / `▶` |
| Crouch / Hide in Cover | `S` or `↓` | Hold `HIDE` |
| Depressurize Station | Hold `E` | Hold `HACK` |
| Skill-Check Calibration Impulse | `Space` | Tap `IMPULSE` |
| Pause / Resume | `P` or `Esc` | HUD `[P] ПАУЗА` |
| Restart Sector | `R` | HUD `[R] РЕСТАРТ` |
| Cycle Lighting Debug (`LIT` / `NORMAL` / `UNLIT`) | `N` | HUD `[N] РЕЖИМ` |
| Toggle Audio Mute | `M` | HUD `[M] ЗВУК` |

---

## Tech Stack

- **3D & Baking:** Blender (Python `bpy` via Blender MCP), Marmoset Toolbag (`KEF-934-02` Hero Asset), AgX & Raw Normal Pass
- **Rendering:** Vanilla WebGL 1.0 (custom GLSL ES 1.00 shaders, Sobel normal synthesis) + HTML5 2D Canvas overlay
- **Audio & UI:** Web Audio API (procedural synthesis), Vanilla JavaScript, Responsive CSS3, static GitHub Pages deployment

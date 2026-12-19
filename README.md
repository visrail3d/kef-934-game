# KEF-934 // Sector 09
### 2.5D Industrial Sci-Fi Stealth Prototype

**Play Live:** [https://visrail3d.github.io/kef-934-game/](https://visrail3d.github.io/kef-934-game/)

---

## Overview

**KEF-934 // Sector 09** is a playable 2.5D brutalist sci-fi stealth prototype built to demonstrate a hybrid 3D-to-2D production workflow: pairing a hand-crafted hero 3D prop with an AI-assisted modular Blender asset pipeline, unified orthographic scale, and a lightweight HTML5 Canvas game engine with procedural Web Audio sound design.

Guide maintenance unit **SV-09** through an automated industrial corridor, take cover behind pressurized canister barriers to evade patrolling scanner drones, depressurize both **KEF-934** stations, and escape through the unlocked evacuation blast door.

---

## Visual Progression

| Greybox Blockout | Final 3D-to-2D Render |
| :---: | :---: |
| ![Greybox Prototype](docs/greybox.png) | ![Final Prototype](docs/final.png) |

---

## Production Pipeline

1. **Hero Asset (`KEF-934-02`):**
   Hand-modeled 3D industrial pressure station textured with weathered slate-blue paint, off-white hazard canisters, dark steel hoses, and emissive CRT/cyan accents, rendered in **Marmoset Toolbag** (`PROP_Station_KEF934.png`).
2. **Modular Environment, Props & Drones (Custom `SKILL.md` + Antigravity + Blender MCP):**
   All supporting assets (`CHR_ServiceUnit`, `CHR_PatrolDrone`, `PROP_CoverCrate`, `PROP_OverheadLamp`, `ENV_ConcreteFloor`, `ENV_BrutalistWall`, and `ENV_BlastDoor` closed/open) were generated procedurally in **Blender** via **Blender MCP** guided by a shared art-direction rulebook ([`.agent/skills/kef934-blender/SKILL.md`](.agent/skills/kef934-blender/SKILL.md)):
   - Shared PBR palette (`MAT_*`) with procedural roughness weathering, bump micro-grain, crevice AO, and edge wear matched to the hero station.
   - Unified metric orthographic render rig (`SYS_RenderRig`, `AgX — Medium High Contrast`, transparent PNG RGBA) locked to **128 px/m** across every asset, with zero-padding seamless horizontal tiles for floors and brutalist backdrop walls.
3. **Interactive Prototype (HTML5 Canvas + Web Audio API):**
   Zero-dependency vanilla JavaScript engine (`game/game.js`) featuring parallax scrolling, stealth cover detection, drone scanner cones, atmospheric depth haze, soft contact shadows, and a fully procedural **Web Audio API** soundscape (corridor hum, telemetry pulses, pneumatic pressure release, scanner proximity alarms, and blast door hydraulics).

---

## Controls

| Key | Action |
| :--- | :--- |
| `A` / `D` (or `←` / `→`) | Move left / right |
| `S` (or `↓`) | Crouch / hide behind cover canisters |
| `E` | Hold near a KEF-934 station to depressurize & restart |
| `R` | Restart sector |
| `M` | Toggle procedural audio mute (also clickable in HUD) |

---

## Project Structure

```text
.
├── index.html                          # Instant redirect to ./game/index.html (GitHub Pages)
├── .agent/skills/kef934-blender/       # Art bible, material palette & 128 px/m render spec
│   └── SKILL.md
├── blender/
│   └── kef934_assets.blend             # Master Blender scene with all modular collections & rig
├── docs/                               # Portfolio comparison screenshots (greybox.png / final.png)
└── game/
    ├── index.html                      # Game viewport & HUD
    ├── style.css                       # Industrial console styling
    ├── game.js                         # HTML5 Canvas loop, stealth logic & Web Audio synth
    └── assets/sprites/                 # 128 px/m orthographic RGBA sprites + hero station
```

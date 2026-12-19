---
name: kef934-blender
description: Generates consistent Brutalist / Industrial Sci-Fi 3D assets in Blender via Blender MCP (bpy) matching the KEF-934-02 hero station palette and renders 128 px/m orthographic 2D PNG sprites.
---

# KEF-934 Asset Pipeline (Blender MCP)

Follow these rules strictly whenever creating, modifying, or rendering 3D assets for the KEF-934 prototype.

## 1. Art Bible (Matched to Hero Asset KEF-934-02)

**Visual Reference:** Weathered slate-blue industrial machinery, off-white hazard canisters, heavy dark rubber hoses, muted brutalist concrete, crisp emissive accents (cyan energy glow, green CRT screens, red warning beacons).

### Shared Material Palette (Reuse if existing in `bpy.data.materials`)
Add subtle procedural roughness variation (`Noise Texture` -> `ColorRamp` -> `Roughness`) and slight edge wear (`Geometry -> Pointiness` or `Ambient Occlusion`) so surfaces never look like clean plastic.

| Material Name | Base Color (HEX) | Metallic | Roughness | Emission | Usage |
|---|---|---|---|---|---|
| `MAT_Paint_SlateBlue` | `#475C6B` | `0.25` | `0.58` | None | Drone chassis, door frames, industrial housings |
| `MAT_Concrete_Base` | `#32383D` | `0.00` | `0.90` | None | Modular walls, floor slabs, heavy structural blocks |
| `MAT_Canister_OffWhite` | `#C8C4BA` | `0.05` | `0.65` | None | Cover canisters, tank hulls, stencils |
| `MAT_Steel_Dark` | `#1A1D20` | `0.85` | `0.45` | None | Frames, cables, grates, tracks, recessed trims |
| `MAT_Hazard_Yellow` | `#D4A72C` | `0.10` | `0.55` | None | Caution stripes, warning plates |
| `MAT_Accent_Cyan` | `#5CEAEA` | `0.00` | `0.20` | `#5CEAEA` (Strength `5.0`) | Player optic lens, unlocked status, energy rings |
| `MAT_Accent_CRTGreen` | `#4ADE4A` | `0.00` | `0.20` | `#4ADE4A` (Strength `4.0`) | Console screens, active indicators |
| `MAT_Accent_Red` | `#E62E2E` | `0.00` | `0.20` | `#E62E2E` (Strength `6.5`) | Patrol drone scanner, warning beacons, locked doors |

## 2. Modeling & Orientation Rules (`bpy`)

1. **Metric Scale:** `1.0 BU = 1.0 meter`.
2. **Axes:**
   - Width along `X` (centered at `X = 0`).
   - Height along `Z` (resting cleanly on `Z = 0`).
   - Depth along `Y` (front elevation facing `-Y`; characters face `+X`).
   - Origin/Pivot at Bottom-Center `(0, 0, 0)`.
3. **Silhouette First:** Block primary mass first in a dedicated Collection (`CHR_`, `ENV_`, `PROP_`), add recessed panels/pipes/ribs, apply `BEVEL` (`0.015–0.025 m`, `2 segments`, `ANGLE`), apply all transforms (`Scale = 1, 1, 1`).
4. **Viewport Check:** Before rendering any asset, inspect it via Blender MCP screenshot from **Front Orthographic (`-Y`)** and **3/4 Perspective** to verify silhouette readability, bevels, and `Z = 0` grounding.

## 3. Unified Render Rig (`SYS_RenderRig`) & 128 px/m Formula

- **Engine:** `BLENDER_EEVEE_NEXT` (Ambient Occlusion on) or `CYCLES` (32 samples + Denoise).
- **Color Management:** `AgX`, Look `Medium High Contrast`.
- **Film:** `film_transparent = True`, output `PNG` (`RGBA`).
- **Lighting:** Cold key light from upper-left front (`#D6E4F0`), subtle cyan-steel rim light from upper-right back (`#6E9CB8`), soft dark fill from front-bottom (`#242E38`).
- **Camera (`CAM_OrthoSide`):** `ORTHO`, located at `(0, -12, asset_height / 2)`, rotation `(90°, 0°, 0°)`.
- **Resolution Formula (`128 px/m`):**
  - Frame size `(W, H)` = bounding box + `0.2 m` padding (`0.0 m` padding for seamless tiles `ENV_ConcreteFloor` and `ENV_BrutalistWall`).
  - `resolution_x = int(W * 128)`, `resolution_y = int(H * 128)`.
  - `camera.data.ortho_scale = max(W, H)`.

## 4. Export Paths

Render directly into `game/assets/sprites/`:
- `CHR_ServiceUnit_idle.png` (`0.9 × 1.1 m`)
- `CHR_ServiceUnit_hide.png` (`0.9 × 0.7 m`)
- `CHR_PatrolDrone.png` (`1.0 × 0.8 m`)
- `ENV_ConcreteFloor.png` (`2.0 × 0.5 m`, seamless X)
- `ENV_BrutalistWall.png` (`4.0 × 4.0 m`, seamless X)
- `ENV_BlastDoor_closed.png` & `ENV_BlastDoor_open.png` (`1.5 × 3.0 m`)
- `PROP_CoverCrate.png` (`1.4 × 1.25 m`)
- `PROP_OverheadLamp.png` (`1.2 × 0.5 m`)

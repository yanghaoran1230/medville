# MedVille 3D Art Bible (World 5.0)

**Visual Direction:** *Stylized Clinical Realism* — warm, approachable, clean medical town aesthetic inspired by cozy interactive 3D language worlds, grounded in authentic hospital spatial proportions and clinical readability.
**Target Stack:** Blender **4.2.9 LTS** (authoring) → glTF 2.0 `.glb` → **Three.js r158** (`ACESFilmicToneMapping`, `PCFSoftShadowMap`, `PMREMGenerator` procedural env map).
**Status:** Active production standard for World 5.0 Task 4–6.

---

## 1. Core Brand & Color Palette

All exterior architecture, interiors, props, signage, and UI accents align with the **MEDVERSE** visual system:

| Role | Name | Hex | Linear / PBR Notes |
| :--- | :--- | :--- | :--- |
| Primary Anchor | Deep Navy | `#17394B` | Signage frames, uniform trims, structural steel accents, roof fascias |
| Primary Accent | Medical Teal | `#3D9DA5` | Clinical striping, wayfinding bands, active highlights, pharmacy/ER accents |
| Light Accent | Ice Blue | `#E8F3F4` | Tinted glazing, cleanroom panels, subtle ambient bounce surfaces |
| Neutral Canvas | Soft Gray | `#F4F6F8` | Interior plaster walls, terrazzo tiles, medical plastic housings |
| Warm Ground | Sandstone / Plaza Stone | `#DCD6C8` | Exterior walkways, plaza paving, warm contrast against clinical cool tones |
| Foliage | Soft Sage / Oak Green | `#6E9A68` | Trees, shrubs, planters (desaturated to avoid cartoon neon) |
| Emergency Accent | Clinical Coral Red | `#D9534F` | Reserved **strictly** for ER signs, ambulance stripe, emergency carts, alarms |
| Warning / Caution | Amber | `#E6A23C` | Caution cones, biohazard/allergy bands, anesthesia airway indicators |
| Safe / Active | Mint Green | `#48A878` | Exit signs, normal vitals waveforms, pharmacy open indicators |

**Lighting Mood:** Daylight-first (`HemisphereLight` warm sky `#FFFAF0` / warm ground `#C8B493` + soft sun `DirectionalLight` `#FFF0CC` + cool fill `#CFE8F5`). Avoid harsh dark shadows or neon hospital glare.

---

## 2. Real-World Metric Standards

Blender and Three.js share **`1 unit = 1 meter`**. All modular architecture **must** snap to a **0.5 m / 1.0 m grid** so exterior and interior pieces assemble seamlessly with zero z-fighting or gaps.

| Element | Standard Dimension | Tolerance / Notes |
| :--- | :--- | :--- |
| Ceiling Height (Standard Room / Corridor) | `3.2 m` – `3.6 m` | Default modular wall height = **`3.4 m`** |
| Standard Door Opening | `1.0 m (W) × 2.2 m (H)` | Frame outer width `1.16 m`; bottom pivot at `y = 0` |
| Automatic Sliding Entrance Door | `2.4 m (W) × 2.4 m (H)` | Dual glass leaves (`1.2 m` each) + overhead sensor transom |
| Corridor Clear Width | `2.4 m` – `2.8 m` | Allows unobstructed avatar passing + hospital bed clearance |
| Modular Wall Panel | `2.0 m` or `4.0 m (W) × 3.4 m (H) × 0.2 m (T)` | Interior face clean, exterior face weather-trimmed |
| Modular Floor Tile | `4.0 m × 4.0 m × 0.15 m (T)` | Top surface at exact **`y = 0.0 m`** (avoid Z-fighting) |
| Reception Desk | `3.2 m (W) × 0.9 m (D) × 1.05 m (H)` | Lowered accessible counter wing `0.78 m (H)` |
| Hospital Bed (`hospital_bed.glb`) | `2.1 m (L) × 1.0 m (W) × 1.0 m (H)` | Wheel bottom resting at `y = 0` |
| Stair / Ramp Landing | `2.4 m` width, `0.15 m` riser | Accessible ramp max slope `1:12` |
| Window Sill Height | `0.9 m` above floor | Mullions in Deep Navy `#17394B`, glass `opacity 0.32–0.45` |

---

## 3. Material & Surface Guidelines (PBR)

Use **`Principled BSDF`** exclusively for glTF 2.0 compatibility. Keep roughness realistic but slightly softened for stylized readability:

| Material Family | Base Roughness | Metallic | Notes |
| :--- | :--- | :--- | :--- |
| Interior Painted Wall | `0.85` – `0.92` | `0.0` | Matte Soft Gray / warm cream |
| Terrazzo / Vinyl Hospital Floor | `0.45` – `0.58` | `0.0` | Subtle sheen, never mirror-like |
| Medical Plastic Housing | `0.38` – `0.48` | `0.0` | Monitors, carts, scanners |
| Brushed Stainless / Aluminum | `0.28` – `0.38` | `0.85` – `0.95` | IV poles, railings, instrument trays |
| Painted Steel (Frames / Carts) | `0.35` – `0.45` | `0.25` – `0.40` | Deep Navy / Medical Teal accents |
| Clear / Tinted Glass | `0.05` – `0.12` | `0.0` | Use alpha blend (`opacity 0.28–0.45`); avoid heavy transmission nodes |
| Fabric (Scrubs / Bedding / Curtains) | `0.88` – `0.96` | `0.0` | Soft matte, zero specular glare |
| Exterior Stone / Asphalt | `0.80` – `0.95` | `0.0` | Ground plane, roads, plaza paving |

**Texture Budget:** Prefer flat vertex/material colors for stylized low-poly assets. When textures are used (e.g., signage, monitors, floor decals), embed at **`512×512`** (max **`1024×1024`** for hero signage). No 4K maps.

---

## 4. Naming Conventions

Every Blender source file (stored outside the web root in `f:\MedVille-3D\blender\`), internal object, and exported `.glb` follows strict prefixes:

| Category | Blender Object Prefix | `.glb` Filename Example | Manifest ID |
| :--- | :--- | :--- | :--- |
| Whole Building / Wing | `BLD_` | `hospital_main.glb` | `mdl-hospital-main` |
| Modular Architecture | `MOD_` | `wall_module.glb`, `door_auto.glb`, `corridor_module.glb` | `mdl-wall-module` |
| Props & Medical Equipment | `PROP_` | `reception_desk.glb`, `hospital_bed.glb`, `anesthesia_machine.glb` | `mdl-reception-desk` |
| Characters / Avatars | `CHR_` | `doctor_avatar.glb`, `nurse_avatar.glb` | `mdl-doctor-avatar` |
| Environment / Foliage | `ENV_` | `tree_oak.glb`, `hospital_sign.glb` | `mdl-tree-oak` |

**Rules:**
- Filenames: lowercase `snake_case.glb`.
- Manifest IDs (`assets/models/model-manifest.js`): lowercase `kebab-case` with **`mdl-`** prefix.
- Blender source files: matching name in `f:\MedVille-3D\blender\<name>.blend`.

---

## 5. Origin, Pivot & Coordinate Conventions

- **Blender Authoring:** `Z-up`, `-Y forward`.
- **glTF Export (`export_yup=True`):** Automatically converts to Three.js **`Y-up`, `+Z forward`**.
- **Pivot Placement:**
  - Floors: top face at `y = 0` (body extends to `-0.15 m`) OR bottom face at `y = 0` — **standardize on bottom face at `y = 0` for walls, doors, props, furniture, and characters**; floor modules keep **top walkable surface at `y = 0`**.
  - Doors / sliding doors: hinge or center-base at `y = 0` so opening rotation/translation works cleanly in Three.js.
  - Walls: bottom-center along the wall baseline (`y = 0`) for clean snapping.
  - Suspended items (`surgical_lamp.glb`): mount pivot at ceiling anchor point (`y = 0` in local space) or document `positionOffset` in `model-manifest.js`.
- **Always apply transforms (`Ctrl+A` → Scale & Rotation)** before export.
- **Normals:** Recalculate outward (`Shift+N`); no double-sided hacks unless strictly needed (e.g., thin foliage cards).

---

## 6. Performance & Asset Budgets

Because MedVille runs as a pure static site on GitHub Pages with **Three.js r158** (no Draco/KTX2 decoders bundled in `vendor/`):

| Asset Class | Triangle Budget | File Size Budget | Notes |
| :--- | :---: | :---: | :--- |
| Modular Wall / Floor / Window | `≤ 800` tris | `≤ 40 KB` | Reuse heavily via cached `.clone(true)` |
| Modular Entrance / Reception / Corridor | `≤ 3,500` tris | `≤ 180 KB` | Hero architectural focal pieces |
| Standard Medical Prop / Equipment | `≤ 4,000` tris | `≤ 160 KB` | Existing 24 GLBs average **`~103 KB`** |
| Hero Equipment (`ambulance`, `ct_scanner`) | `≤ 8,000` tris | `≤ 300 KB` | Current `ambulance.glb` = `234 KB`, `ct_scanner.glb` = `213 KB` |
| Character Avatar (`CHR_`) | `≤ 3,000` tris | `≤ 150 KB` | Stylized proportions, single shared rig target |
| **Target Whole-Scene Active Draw Calls** | Desktop `≤ 120` | Mobile `≤ 70` | Merge static sub-meshes per material in Blender |
| **Target Frame Rate** | Desktop `50–60 FPS` | Mobile `30+ FPS` | `devicePixelRatio` capped at `2` |

**Current Baseline (Task 1/2):** `24` real GLBs totaling **`2.48 MB`** (`0` missing, `0` unregistered), all served through `window.MEDVILLE_MODEL_REGISTRY`.

---

## 7. Blender Export Checklist (Required Settings)

When exporting via Blender 4.2.9 LTS (`bpy.ops.export_scene.gltf`):
- `export_format='GLB'`
- `export_yup=True`
- `export_apply=True` (applies modifiers & transforms)
- `use_selection=True` (exclude helper cameras, lights, and ground planes)
- `export_materials='EXPORT'`
- `export_texcoords=True`, `export_normals=True`
- **No Draco / KTX2 compression** until corresponding decoders are vendored into `vendor/`.
- Keep `.blend` source outside web root (`f:\MedVille-3D\blender\`).
- Document every new `.glb` in both `assets/models/model-manifest.js` and `docs/3D_ASSET_LICENSES.md`.

---

## 8. Character Rig & Animation Naming (Future Phase)

For upcoming animated NPCs and player avatars:
- **Standard Clip Names:** `Idle`, `Walk`, `Talk`, `Wave`, `Point`, `Sit`, `Examine`.
- **Target Height:** `1.70 m` (adult male/female average), eye height `~1.58 m`, shoulder width `~0.44 m`.
- **Root Motion:** Disabled (in-place clips); horizontal movement driven by Three.js controller in `scene3d.js`.

---

## 9. Overlay & Interaction Preservation Rules

When replacing procedural geometry with a `.glb` via `MEDVILLE_MODEL_REGISTRY` / `tryLoadGlb()`:
- Mark dynamic overlays with `keepOnGlbReplace = true` (e.g., live ECG/CTG waveform canvases, OR `PointLight` + light cone, Mr. Chen's head/blanket overlay, pharmacy tray).
- Never rename or remove existing interaction IDs (`er-bed`, `er-monitor`, `an-machine`, `an-airway`, etc.) or NPC IDs (`er-patient`, `an-drliu`, etc.).
- Every registered model must maintain its procedural fallback so missing/failed network loads never cause a black screen.

---

## 10. Visual QA Checklist (Per Batch)

- [ ] Correct scale vs. `1.70 m` avatar and `2.2 m` doorway height.
- [ ] Bottom contact grounded cleanly at `y = 0` (no floating, no sunk wheels/feet).
- [ ] Proper `+Z` forward orientation facing walkway / camera / patient.
- [ ] Consistent MEDVERSE palette, low-glare PBR roughness, clean normals.
- [ ] HTTP `200 OK`, registered in `model-manifest.js`, documented in `3D_ASSET_LICENSES.md`.
- [ ] `node content-validator.js` → **`Structural Errors: 0`**; browser console → **`0` errors**.
- [ ] Verify desktop (`1280×800`) and narrow mobile (`390×844`) views.

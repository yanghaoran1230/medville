# MedVille 3D World 5.0 — Task 1: Existing 3D Architecture Audit

**Baseline Commit:** `b2381d0` (`Blender Batch 6 + Anesthesia Suite`)
**Mode:** Read-only audit (zero changes to `scene3d.js`, `data.js`, or learning logic)

## 1. Renderer & Lighting Baseline (`scene3d.js`)
- **Engine:** Three.js **r158** (`vendor/three.min.js`) + `vendor/GLTFLoader.js`
- **Initialization:** `init()` (`scene3d.js:1758`)
- **Pixel Ratio:** `Math.min(window.devicePixelRatio || 1, 2)` (`scene3d.js:1766`)
- **Shadow Map:** `PCFSoftShadowMap`, `2048 × 2048` (`scene3d.js:1769, 1782`)
- **Tone Mapping:** `ACESFilmicToneMapping` (`scene3d.js:1770–1771`)
- **Lights:**
  - `HemisphereLight(0xfffaf0, 0xc8b493, 0.88)` (`scene3d.js:1778`)
  - `DirectionalLight` sun (`0xfff0cc, 0.98`) with shadows (`scene3d.js:1780`)
  - `DirectionalLight` cool fill (`0xcfe8f5, 0.34`) (`scene3d.js:1788`)
- **Environment Reflections:** `PMREMGenerator` generated from procedural environment scene (`scene3d.js:310–332`)

## 2. Scene Topology Audit
- **`buildTown()` (`scene3d.js:680`):** Generates the outdoor **Medical Campus Plaza** with **10 standalone buildings** (`er`, `lab`, `pharmacy`, `or`, `anesthesia`, `peds`, `obgyn`, `ward`, `cafe`, `academic`), roads, ambulance, oak trees, and ambient elements.
- **`buildRoom()` (`scene3d.js:937`):** Generates an isolated interior cutaway room (`W × D`) per department ID. Entering a building swaps `activeGroup` rather than walking physically through a doorway from plaza → lobby → corridor → department.
- **Architectural Opportunity (Phase 2):** Combine `ER`, `Lobby`, `Corridor`, `Patient Room`, `OR`, `Anesthesia`, and `Ward` into a **unified modular hospital prototype** while keeping existing room IDs intact.

## 3. GLB Asset Pipeline Audit (`assets/models/`)
- **Disk `.glb` count:** **24** files (**`2.48 MB`** total)
- **Manifest entries (`assets/models/model-manifest.js`):** **24**
- **Missing on disk:** `0`
- **Unregistered on disk:** `0`
- **Registered but uncalled directly:** `0`
- **Direct hardcoded `tryLoadGlb('filename', ...)` calls in `scene3d.js`:** **25** (24 unique filenames; `cardiac_monitor.glb` reused for `er-monitor` and `an-capno`).

### Key Technical Gaps Identified
1. **Hardcoded Loader Calls (Task 2 target):** `index.html` loads `model-manifest.js`, yet `scene3d.js` still calls `tryLoadGlb('ambulance.glb', ...)` directly instead of looking up scale, offsets, priority, and fallback via `window.MEDVILLE_MODEL_MANIFEST`.
2. **Duplicate Architectural Geometry:** Exterior plaza buildings and interior rooms remain separate procedural shells rather than shared modular Blender wall/floor/door/window assets (Task 4 & 5 targets).
3. **Character Motion:** NPCs currently use static Blender `.glb` meshes (`doctor_avatar.glb`, `nurse_avatar.glb`) or simple procedural limb rotation without shared skeletal animation clips.
4. **Telemetry & Budgets:** No runtime draw-call / triangle / FPS telemetry overlay yet for verifying desktop (`50–60 FPS`) and mobile (`30+ FPS`) targets (Task 6 target).
5. **Minor `.label-3d` Offset:** At steep zoomed angles inside ER, `IV stand` and `oxygen mask` pills slightly drift relative to their tall GLB bounding boxes.

## 4. Safe Migration Plan & Completed World 5.0 Status
| Task | Scope | Commit | Status |
| :--- | :--- | :---: | :--- |
| **Task 1** | Read-only 3D architecture, manifest & GLB audit | `560616f` | Completed |
| **Task 2** | Unified GLB pipeline via `window.MEDVILLE_MODEL_REGISTRY` (`loadModelById`, `loadModelForObject`, `getAssetReport`) | `5d1f8e4` | Completed |
| **Task 3** | MedVille 3D Art Bible (`docs/MEDVILLE_3D_ART_BIBLE.md`) | `6fb26aa` | Completed |
| **Task 4** | 9 modular hospital architecture `.glb` assets exported in Blender 4.2.9 LTS (`33` total GLBs, `2.92 MB`, `0` missing / `0` unregistered) | `2c8b126` | Completed |
| **Task 5** | Continuous Hospital Prototype (Plaza Entrance/Sign/Auto Door → ER Triage Desk/Modular Shell → East `病房走廊` Portal → Inpatient Ward) + async GLB raycast parent traversal fix | `1323e23` | Completed |
| **Task 6** | Rendering & telemetry polish (`frustumCulled = true`, `MedVille3D.getPerfReport()` FPS/drawCalls/triangles/memory API, `er-badge` label separation) | current | Completed |

### Remaining Optional Enhancements (Future)
- Record dedicated `edge-tts` MP3 audio for `an-drliu`'s 4 Anesthesia Suite encounter lines.
- Add skeletal animation clips (`Idle`, `Walk`, `Talk`) to `doctor_avatar.glb` and `nurse_avatar.glb`.
- Complete formal clinician review of the `1,074` vocabulary terms currently marked `draft`.
- Note on performance benchmarking: `MedVille3D.getPerfReport()` exposes live `fps`, `drawCalls`, `triangles`, `geometries`, and `textures` in DevTools; actual mobile FPS varies by device GPU.

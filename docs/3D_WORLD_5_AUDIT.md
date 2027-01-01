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

## 4. Safe Migration Plan
1. **Task 2:** Replace hardcoded `tryLoadGlb()` calls with manifest-driven `loadModelByObjectId()` / `loadModelById()`, keeping every existing procedural fallback and interaction ID intact.
2. **Task 3:** Write `docs/MEDVILLE_3D_ART_BIBLE.md` locking Stylized Clinical Realism dimensions, colors, lighting, naming, and budgets.
3. **Task 4:** Build the modular hospital architectural `.glb` kit in Blender 4.2.9 LTS (`BLD_Hospital_Main`, walls, floor, ceiling, doors, automatic sliding door, windows, corridor, reception desk, sign).
4. **Task 5:** Assemble the first continuous **Hospital Prototype** (Exterior → Entrance → Lobby → Corridor → ER / Patient Room) preserving all Mr. Chen / NPC IDs and SRS flows.
5. **Task 6:** Tune lighting, shadows, frustum culling, DPR, and add optional lightweight runtime performance diagnostics.

# MedVille World 6.0 — Persistent Medical Town Architecture Proposal

**Baseline Commit:** `a2ea9f1` (`Complete neural audio audit` + immediate `Exit to Plaza` fix)
**Mode:** Architecture Proposal & Doc Reconciliation (**no destructive refactoring before user approval**)
**Stack:** Vanilla HTML/CSS/JS · **Three.js r158** (`vendor/three.min.js`) · `GLTFLoader` · **Blender 4.2.9 LTS** · GitHub Pages

---

## 1. Reconciled Baseline Audit (World 6.0 Task 1)

| Item | Verified Count / State |
| :--- | :--- |
| Actual `.glb` files in `assets/models/` | **`33` files** (`2,916,592` bytes = `2.92 MB` / `2.78 MiB`) |
| `assets/models/model-manifest.js` entries | **`33` entries** (`0` missing, `0` unregistered) |
| Blender source files (`f:\MedVille-3D\blender\`) | **`33` `.blend` files** (outside web root) |
| Local neural audio (`audioManifest.js`) | **`1,304` MP3s** (`14.95 MB`, `0` missing across 1,074 vocab, 10 departments, 41 encounter stages, 24 course lines, 19 expressions, 3 classic readings) |
| `scene3d.js` loader calls | `28` lines referencing `tryLoadGlb(` (incl. definition/export) + `11` lines referencing `loadModelById(` |
| Current rendering baseline | `ACESFilmicToneMapping`, `PCFSoftShadowMap` (`2048×2048`), `PMREMGenerator` env map, `frustumCulled = true`, `MedVille3D.getPerfReport()` |
| Documentation reconciled | `docs/3D_ASSET_PIPELINE.md` & `docs/3D_ASSET_LICENSES.md` updated to match the real `33`-GLB baseline |

### Immediate Bugs & Risks Found
1. **`Exit to Plaza` click handler missing (FIXED now):** `scene3d.js` registered `exitDoor` as `type: 'exit', id: 'room-exit'`, but `handleWorldSelect()` in `medverse-app.js` only handled `type === 'building'` — clicking `Exit to Plaza` did nothing. Fixed immediately so all 10 interiors return cleanly to Plaza.
2. **Shared GPU resource disposal risk:** `applyGlbToTarget()` uses `modelScene.clone(true)`, which shares `BufferGeometry` and `Material` instances across clones. Calling `disposeObjectResources()` on a cloned GLB when unloading one zone could accidentally invalidate geometries/materials still rendered in another zone. **Fix planned in Phase 1:** tag cloned GLB meshes with `userData.isSharedGlb = true` and skip `.dispose()` on cached assets (or add reference counting).
3. **Two parallel GLB calling styles:** `scene3d.js` still mixes direct `tryLoadGlb('file.glb', ...)` calls with `loadModelById('mdl-...', ...)`. **Fix planned in Phase 1:** migrate all remaining direct calls onto `MEDVILLE_MODEL_REGISTRY` (`loadModelByObjectId` / `loadModelById`).
4. **Disconnected scenes (`clearWorld()`):** `buildTown()` and `buildRoom()` destroy and rebuild the scene on every transition rather than keeping a persistent world with connected zones and physical doorways.
5. **Rectangular boundary clamping & limb-swing motion:** Current `animate()` clamps player coordinates to a box without building/furniture colliders or pathfinding, and characters use static GLBs / procedural rotation rather than rigged `AnimationMixer` clips.

---

## 2. Target Architecture — Persistent Three.js World (World 6.0 Task 2)

```
Persistent THREE.Scene (single instance — never wiped on zone transition)
├── Global Lighting, Sky, Time-of-Day & Ambient Particles
├── Persistent Player Group (avatar, collision capsule, follow camera)
├── ZoneManager (loads / toggles / streams zones cleanly)
│   ├── Zone: outdoor_plaza     (Medical Campus Plaza, roads, ambulance, trees, entrance)
│   ├── Zone: hospital_lobby    (Reception desk, check-in kiosk, auto sliding doors)
│   ├── Zone: hospital_er       (Bay 3 Mr. Chen, cardiac monitor, allergy cart, triage)
│   ├── Zone: hospital_corridor (Walkable connecting corridor -> Ward / Lab)
│   ├── Zone: hospital_ward     (Inpatient Ward, nurse station, daily weight, echo)
│   ├── Zone: street_pharmacy   (Standalone Pharmacy, shelves, pharmacist counter)
│   └── Zone: street_cafe       (Medical Cafe, patio tables, barista counter)
├── WorldCollision & DoorPortal System
│   ├── AABB / Circle colliders registered per zone (walls, beds, desks, trees)
│   ├── Door trigger volumes (auto sliding door open/close + seamless zone handoff)
│   └── Light grid pathfinding for click-to-move (no heavy physics engine needed)
├── Unified World Interaction Layer (medville-world-content.js)
│   └── objectId → { modelId, zoneId, vocabIds[], npcId?, audioEnabled, srsEnabled }
└── NPCController + AnimationMixer
    └── Idle / Walk / Talk / Wave / Point / Sit / Examine clips + obstacle avoidance
```

**Backward-compatibility guarantee:** All existing room IDs (`town`, `er`, `ward`, `lab`, `pharmacy`, `or`, `anesthesia`, `peds`, `obgyn`, `cafe`, `academic`), all `1,074` vocabulary IDs, `localStorage` (`schemaVersion: 3`), `MEDVILLE_VOCAB_DB`, SRS, Role Play, Clinical Rotations, and `1,304` neural MP3s remain 100% intact.

---

## 3. Proposed File Changes (Incremental — No Single-Commit Rewrite)

| File | Role in World 6.0 | Change Scope |
| :--- | :--- | :--- |
| `world-zones.js` *(new)* | Lightweight Zone definitions, AABB colliders, DoorPortals & proximity triggers | Additive |
| `world-nav.js` *(new)* | Collision resolver, slide-along-wall physics, click-to-move grid pathfinder | Additive |
| `medville-world-content.js` *(new)* | Unified `objectId → modelId / vocabIds / locationId / srsEnabled` registry reusing `MEDVILLE_VOCAB_DB` | Additive |
| `scene3d.js` *(refactor incrementally)* | Migrate remaining `tryLoadGlb()` → registry, fix `isSharedGlb` disposal, switch to persistent `ZoneManager`, add smooth 3rd-person follow cam & door triggers | Phased edits |
| `medverse-app.js` *(minimal hooks)* | Bind `onZoneEnter`, `onDoorTraverse`, mobile virtual joystick, and unified object card lookup | Minimal |
| `f:\MedVille-3D\blender\` *(external)* | Rigged NPC characters (`Idle/Walk/Talk/Wave/Point/Sit`) + complete Hospital Main / Pharmacy / Cafe / Apartment shells | Blender 4.2.9 LTS |

---

## 4. Technical Risks & Mitigations

| Risk | Severity | Mitigation |
| :--- | :---: | :--- |
| Shared GLB geometry disposed on zone unload → invisible meshes | High | Tag cloned GLB meshes `isSharedGlb = true`; never dispose cached `glbCache` buffers |
| Frame-rate drop on mid-range mobile with multi-zone scene | High | Toggle `zone.visible` + `frustumCulled`, cap `pixelRatio <= 2`, merge static meshes per material in Blender, measure via `getPerfReport()` |
| Player trapped on corners or inside beds/desks | Medium | Use circle-vs-AABB slide resolution + minimum `1.2 m` clear door / corridor clearance (`2.8 m` per Art Bible) |
| Existing 10-room click navigation broken during migration | High | Keep existing 2D map rail & `enterWorld(roomId)` fast-travel working throughout every phase |
| Large Blender scope stalling progress | Medium | Focus **Vertical Slice** first: `Plaza → Entrance → Lobby → ER → Corridor → Ward + Pharmacy + Cafe` |

---

## 5. Recommended Implementation Sequence (Step-by-Step, One Commit per Step)

1. **Step 1 (Foundation Safety):** Unify all remaining `tryLoadGlb()` calls onto `MEDVILLE_MODEL_REGISTRY` + guard `disposeObjectResources()` against freeing shared cached GLB buffers.
2. **Step 2 (Collision & Persistent Follow Camera):** Add `world-nav.js` (circle-vs-AABB collision + slide + click-to-move) and default 3rd-person smooth follow camera (keeping `Orbit` / `Top` toggles + mobile virtual joystick).
3. **Step 3 (World Content Graph):** Add `medville-world-content.js` linking `50–100` world objects to existing `MEDVILLE_VOCAB_DB` IDs & SRS (zero duplicate vocab data).
4. **Step 4 (First Continuous Vertical Slice — Persistent Zones):** Keep one `THREE.Scene` connecting `Plaza → Automatic Sliding Door → Lobby → ER → Corridor → Inpatient Ward`, preserving fast-travel map rail and all Mr. Chen / Ward encounters.
5. **Step 5 (Expand Vertical Slice Street):** Add connected standalone **Pharmacy** & **Cafe** zones walkable from the plaza.
6. **Step 6 (Rigged NPCs & `AnimationMixer`):** Author unified rigged Blender characters (`Idle`, `Walk`, `Talk`, `Wave`, `Point`, `Sit`) and wire `THREE.AnimationMixer` state switching in `scene3d.js`.
7. **Step 7 (Benchmark & Acceptance Pass):** Repeatable benchmark across `1280×800`, `1440×900`, `768×1024`, and `390×844` using `MedVille3D.getPerfReport()` (targets: desktop `50–60 FPS`, mobile `30+ FPS`).

> **Gate:** Steps 1–4 implemented and pushed cleanly. Step 5 Vertical Slice browser QA & regression pass in progress (Steps 6–7 ready for Blender rigged NPCs & multi-viewport performance benchmark next).

## 6. Completed World 6.0 Progress
| Step | Commit | Scope | Status |
| :--- | :---: | :--- | :--- |
| **Audit & Proposal** | `cbf131f` | Reconciled `3D_ASSET_PIPELINE.md` / `3D_ASSET_LICENSES.md`, fixed `Exit to Plaza` (`type: 'exit'`), wrote `WORLD_6_ARCHITECTURE.md` | Completed |
| **Step 1** | `139bdcd` | Migrated all `25` direct `tryLoadGlb()` calls to `loadModelById()` (`0` remaining) & guarded shared GLB disposal (`isSharedGlb = true`) | Completed |
| **Step 2** | `c0be20f` | Added `world-nav.js` (circle-vs-AABB collision + wall sliding + click-to-move) | Completed |
| **Step 3** | `6571743` | Added `medville-world-content.js` (`57` objects, `28` model links, `32` vocab links, `10` NPCs, `11` locations) | Completed |
| **Step 4** | `5c0d9ef` | Added `world-zones.js` (`8` walk-through `DoorPortal` proximity triggers for `Plaza ↔ ER ↔ Corridor ↔ Ward / Pharmacy / Cafe`) | Completed |
| **Step 5** | `1d1ab56` | Full Vertical Slice browser QA (`Plaza → ER → Corridor → Ward → Exit → Plaza → Pharmacy → Cafe`) & `390×844` mobile check (`0` console errors) | Completed |
| **Step 6** | `46ed0a6` | Rigged Blender 4.2.9 LTS `doctor_avatar.glb` (`260 KB`) & `nurse_avatar.glb` (`264 KB`) with real `Idle / Talk / Walk / Wave` clips + `THREE.AnimationMixer` playback (`playCharacterAnimation`) | Completed |
| **Step 7** | current | Wired live NPC `Wave`/`Talk` animation triggers in `medverse-app.js` & completed 4-viewport QA (`1280×800`, `1440×900`, `768×1024`, `390×844`: zero overflow, `0` console errors; `33` GLBs = `3.08 MiB`, `1,304` MP3s = `14.95 MiB`) | Completed |

# MedVille 3D Asset Pipeline & Blender Integration Standard

> **Current Status (Verified at commit `a2ea9f1`):** The repository uses **Three.js r158** + vendored `GLTFLoader.js` with **`33` real Blender 4.2.9 LTS `.glb` assets (`2.92 MB` total)** registered in `assets/models/model-manifest.js` (`0` missing, `0` unregistered). Procedural geometry remains as safe fallback. Source `.blend` files (`33` files) live outside the web root in `f:\MedVille-3D\blender\`.

## 1. Architecture Audit
- **Renderer:** `vendor/three.min.js` (**Three.js r158**)
- **Loader:** `vendor/GLTFLoader.js` (standard glTF 2.0 / `.glb` — no Draco/KTX2 decoder bundled)
- **Registry:** `assets/models/model-manifest.js` (`window.MEDVILLE_MODEL_MANIFEST` + `window.MEDVILLE_MODEL_REGISTRY` lookup API)
- **Runtime Integration:** `loadModelById()` / `loadModelForObject()` / `tryLoadGlb()` in `scene3d.js`
  - **Caching:** `glbCache` loads each `.glb` file once and clones instances (`modelScene.clone(true)`) for reuse. *(Note: World 6.0 Task 1 flags shared geometry/material disposal safety as a priority hardening item before persistent multi-zone unloading.)*
  - **Safe Fallback:** Missing or invalid `.glb` files record `fallback_procedural` in `MedVille3D.getModelStatus()` and keep procedural geometry intact without crashing the scene.
  - **Interaction Preservation:** Replaces only `visualGroup` and propagates `userData.interactEntry` onto cloned GLB meshes (with parent-walk fallback in `hitInteractable()`).

## 2. Visual Style Standard — Stylized Clinical Realism
- **Palette:** White, light gray, medical blue, soft teal (`#3D9DA5`), deep navy accents (`#17394B`).
- **Materials:** glTF PBR (`Principled BSDF`); low-glare satin metals, matte-soft plastics, restrained glass transparency.
- **Textures:** Prefer flat/parameterized materials first; when textured, use `512×512` or `1024×1024` embedded textures (avoid 4K maps on standard beds/props).

## 3. Blender Export Requirements
- **Unit system:** Metric (`1 unit = 1 meter`)
- **Origin / Pivot:** Bottom-center touching ground plane (`y = 0` in Three.js)
- **Transforms:** Apply `Scale` & `Rotation` (`Ctrl+A`) before export
- **Forward direction:** Standard glTF `+Z` forward (verify orientation inside Three.js after import)
- **Normals:** Recalculate outward (`Shift+N`); no flipped interior shells
- **Format:** Binary **glTF 2.0 (`.glb`)** with embedded textures; no unused cameras/lights; no Draco/KTX2 until decoders are added to `vendor/`

## 4. Three Pilot Assets (Stage B)
| Model ID | File | Target Scene | Reference Dimensions (m) | Target Budget | Status |
| :--- | :--- | :--- | :--- | :-: | :--- |
| `mdl-ambulance` | `ambulance.glb` | `town` | `5.8 × 2.2 × 2.6` | `≤ 1.5 MB` | `pending_blender_asset` |
| `mdl-hospital-bed` | `hospital_bed.glb` | `er`, `ward` | `2.1 × 1.0 × 1.0` | `≤ 1.0 MB` | `pending_blender_asset` |
| `mdl-ct-scanner` | `ct_scanner.glb` | `lab` | `2.8 × 2.2 × 2.1` | `≤ 1.5 MB` | `pending_blender_asset` |

## 5. Acceptance Checklist (When Real GLBs Arrive)
- [ ] Zero-GLB baseline renders procedurally with `0` console errors.
- [ ] `ambulance.glb` loads, aligns to driveway, preserves scale and click behavior.
- [ ] `hospital_bed.glb` loads in ER & Ward via cached clone without duplicate draw artifacts.
- [ ] `ct_scanner.glb` loads in Radiology & Lab with unobstructed gantry orientation.
- [ ] Invalid/missing GLB triggers automatic procedural fallback (no black screen or hang).
- [ ] Measure desktop (`50–60 FPS` target) and mid-range mobile (`30+ FPS` target).

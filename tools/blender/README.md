# MedVille Blender Automation Toolkit (`tools/blender/`)

Reproducible headless scripts targeting **Blender 5.3.1** (`E:\blender-5.3.1-windows-x64\blender.exe`) with fallback compatibility checks for Blender 4.2.9 LTS.  
**Rule:** Large `.blend` source files and Cycles renders live outside the GitHub Pages web root in **`F:\MedVille-Art\`** (and legacy assets in **`F:\MedVille-3D\blender\`**). Only automation scripts, camera configs, and standards are versioned here.

## Files

| Script / Config | Purpose |
| :--- | :--- |
| `er_bay_03_cameras.json` | Locked 8-camera rig (`ERB3_CAM_00_MASTER` .. `ERB3_CAM_07_INTERACTION`) with exact position, target, focal length, and ortho settings |
| `build_scene.py` | Ensures standard Collection hierarchy (`00_REFERENCE` .. `07_RENDER_HELPERS`), metric units, AgX color management, and locked 8-camera rig |
| `render_review.py` | Batch-renders fixed cameras in **Preview** (`1280×720`, 48 samples) or **Final** (`1920×1080`, 160 samples) mode with optional `clay` / `beauty` / `normal` / `depth` pass flags |
| `export_glb.py` | Exports selected collection/prefix cleanly to glTF 2.0 `.glb` (`export_yup=True`, `export_apply=True`, no Draco/KTX2) |
| `validate_glb.py` | Lightweight pure-Python glTF 2.0 binary validator (magic header, version, chunk length, JSON scene/mesh/material counts, file size budget) |

## Quick Usage (Windows PowerShell)

```powershell
# 1. Build/upgrade ER Bay 3 collection hierarchy & 8 fixed cameras
& "E:\blender-5.3.1-windows-x64\blender.exe" --background "F:\MedVille-Art\blender\scenes\emergency_department\er_bay3_r2.blend" --python "f:\小程序2\medville\tools\blender\build_scene.py" -- --config "f:\小程序2\medville\tools\blender\er_bay_03_cameras.json" --out "F:\MedVille-Art\blender\scenes\emergency_department\ER_Bay_03_Master.blend"

# 2. Render fixed camera review batch (preview)
& "E:\blender-5.3.1-windows-x64\blender.exe" --background "F:\MedVille-Art\blender\scenes\emergency_department\ER_Bay_03_Master.blend" --python "f:\小程序2\medville\tools\blender\render_review.py" -- --mode preview --pass beauty --out "F:\MedVille-Art\renders\er_bay_03\round_03_preview" --cams ERB3_CAM_00_MASTER,ERB3_CAM_01_BED_3Q

# 3. Export modular GLB asset by object prefix
& "E:\blender-5.3.1-windows-x64\blender.exe" --background "F:\MedVille-Art\blender\scenes\emergency_department\ER_Bay_03_Master.blend" --python "f:\小程序2\medville\tools\blender\export_glb.py" -- --prefix "PROP_STRETCHER" --out "F:\MedVille-Art\exports\glb\er_stretcher_r3.glb"

# 4. Validate exported GLB(s)
py -3 "f:\小程序2\medville\tools\blender\validate_glb.py" "f:\小程序2\medville\assets\models\er_stretcher_r2.glb"
```

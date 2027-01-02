# MedVille Blender Render Job & Pipeline Audit (2027-01-03)

- **Total Jobs in `tools/blender/render_jobs/`**: **36** (**18** `*PROD*.json` + **18** Preview/Review)
- **Missing `.blend` Files**: **0** (`36 / 36` verified existing on disk)
- **Hardware**: **Blender 5.3.1** + **RTX 3060 Laptop GPU** (`CUDA` active, **1 GPU worker**; `OptiX` skipped due to driver `32.0.15.6607`)

## Workspace Split Confirmed
- **`F:\MedVille-3D\blender\`** (`26` job references — latest `R02/R03/R08` & enriched scenes)
- **`F:\MedVille-Art\blender\scenes\`** (`10` job references — legacy `R01/R02/R07` archives)

## Pipeline Fixes Completed (2027-01-03)
1. **`tools/blender/render_review.py` v2.0**: Removed hardcoded `device = "CPU"`; now auto-detects **CUDA GPU** with CPU fallback and supports all **5 passes** (`beauty`, `clay`, `normal`, `depth`, `object_id`) with linear OpenEXR output for technical passes.
2. **`tools/blender/render_queue.py` v2.0**: Upgraded cache signature from filename-only SHA-1 to **SHA-256 of `.blend` file bytes + full preset + color management + pass + script version + Blender version**.
3. **`tools/blender/config/render_presets.json` v2.0**: Explicit `view_transform`, `look`, `color_depth` (`8`/`16`-bit PNG), `file_format`, and `resolution_percentage` across `PREVIEW`, `REVIEW`, and `PRODUCTION`.
4. **`tools/blender/render_orchestrator.py`**: Added top-level scheduler with `--dry-run`, pilot priority ordering (`Inpatient_Ward` → `Operating_Room` → `ER_Bay_03`), single GPU worker enforcement, and `reports/batch_summary.json`.

## Verified Orchestrator Dry-Run
- `py -3 tools/blender/render_orchestrator.py --dry-run` → **18 / 18 `[PENDING]`**, `0` missing `.blend` files, exit code `0`.

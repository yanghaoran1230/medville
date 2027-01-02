# MedVille Blender 5.3.1 Asset & GLB Audit (2027-01-03)

- **GLB Files**: **70** (`70` registered in `assets/models/model-manifest.js`, total **`23.77 MB`**)
- **Audio MP3s**: **1,313** (`15.10 MB`, `0` missing)
- **Vocabulary**: **1,074** medical + **582** basic (`287` HTTP-200 verified sources, `reviewStatus: draft`)
- **Scenes**: **12 / 12** full furnished Blender 5.3.1 GLB rooms live in Three.js (`campus_plaza_r2` + 11 `*_full_r1.glb`)
- **Rigs**: `doctor_avatar.glb` (`243 KB`) & `nurse_avatar.glb` (`237 KB`) with **8 skeletal actions** (`Examine`, `Idle`, `Listen`, `Point`, `Sit`, `Talk`, `Walk`, `Wave`)

## Largest 6 GLB Files
| File | Size (KB) | Notes |
| :--- | ---: | :--- |
| `er_full_r1.glb` | `3,132.6` | Enriched ER Bay 3 + bins, dispensers, Mayo tray, plant |
| `pharmacy_full_r1.glb` | `2,583.9` | Optimized from `6,058 KB` (`-57.4%` decimated medicine boxes) |
| `ward_full_r1.glb` | `1,356.2` | Enriched Ward + rug, throw, carafe, art, lamp, dispensers |
| `obgyn_full_r1.glb` | `1,258.8` | Enriched OB/GYN + rug, blanket, art, carafe, plant |
| `academic_full_r1.glb` | `1,174.8` | Enriched Academic Hall + twin ficus, podium props, stanchions |
| `cafe_full_r1.glb` | `928.4` | Enriched Cafe + cups, syrups, stacked cups, corner plants |

## Source of Truth
- Auto-regenerated inventory: [`docs/PROJECT_INVENTORY.json`](PROJECT_INVENTORY.json)
- Raw JSON report: [`tools/blender/reports/asset_audit.json`](../tools/blender/reports/asset_audit.json)
- Visual authority: **`docs/MEDVILLE_PHOTOREAL_PRODUCTION_STANDARD.md`** (supersedes legacy Stylized/4.2.9 notes)

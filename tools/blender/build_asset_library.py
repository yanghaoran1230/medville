"""
MedVille Asset Library Indexer (`build_asset_library.py`)
Scans exported GLB directory and emits structured metadata (size, meshes, materials, nodes).
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from validate_glb import validate_file


def main():
    models_dir = sys.argv[1] if len(sys.argv) > 1 else r"f:\小程序2\medville\assets\models"
    out_json = sys.argv[2] if len(sys.argv) > 2 else r"F:\MedVille-3D\reports\asset_library_index.json"
    entries = []
    for fname in sorted(os.listdir(models_dir)):
        if not fname.lower().endswith(".glb"):
            continue
        fpath = os.path.join(models_dir, fname)
        ok, msg = validate_file(fpath)
        entries.append({"file": fname, "path": fpath, "valid": ok, "summary": msg, "bytes": os.path.getsize(fpath)})
    os.makedirs(os.path.dirname(out_json), exist_ok=True)
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump({"count": len(entries), "assets": entries}, f, indent=2)
    print(f"[build_asset_library] Indexed {len(entries)} GLBs -> {out_json}")


if __name__ == "__main__":
    main()

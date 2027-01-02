"""
MedVille Camera Manager (`camera_manager.py`)
Import/export locked multi-camera rigs to/from JSON so camera framing stays
100% comparable across every review round.
"""
import argparse
import json
import sys

try:
    import bpy
    from mathutils import Vector
except ImportError:
    print("ERROR: Must be run inside Blender.")
    sys.exit(2)


def export_cameras(out_path):
    cams = []
    for o in sorted(bpy.data.objects, key=lambda x: x.name):
        if o.type != "CAMERA":
            continue
        cd = o.data
        entry = {
            "name": o.name,
            "type": cd.type,
            "location": [round(v, 4) for v in o.location],
            "rotation_euler": [round(v, 4) for v in o.rotation_euler],
            "lens_mm": round(cd.lens, 2),
            "sensor_width_mm": round(cd.sensor_width, 2),
            "ortho_scale": round(cd.ortho_scale, 3),
            "dof_enabled": bool(cd.dof.use_dof),
        }
        cams.append(entry)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump({"cameras": cams}, f, indent=2)
    print(f"[camera_manager] Exported {len(cams)} cameras -> {out_path}")


def main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--export", required=True)
    args = p.parse_args(argv)
    export_cameras(args.export)


if __name__ == "__main__":
    main()

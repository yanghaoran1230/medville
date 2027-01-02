"""
MedVille Blender Scene Standardizer (`build_scene.py`)
Ensures standard Collection hierarchy, metric units, AgX color management,
and locked multi-camera rig from a JSON config. Safe for headless background mode.
"""
import argparse
import json
import os
import sys

try:
    import bpy
    from mathutils import Vector
except ImportError:
    print("ERROR: Must be run inside Blender (--background --python build_scene.py -- ...)")
    sys.exit(2)


COLLECTION_TREE = {
    "00_REFERENCE": ["REF_ROOM", "REF_BED", "REF_MONITOR", "REF_LIGHTING"],
    "01_ARCHITECTURE": [
        "ARCH_FLOOR",
        "ARCH_WALLS",
        "ARCH_CEILING",
        "ARCH_DOORS",
        "ARCH_WINDOWS",
        "ARCH_MEDICAL_WALL_SYSTEM",
    ],
    "02_MEDICAL_EQUIPMENT": [
        "PROP_STRETCHER",
        "PROP_MONITOR",
        "PROP_TREATMENT_CART",
        "PROP_IV_STAND",
        "PROP_OXYGEN",
    ],
    "03_PATIENT": ["CHR_MR_CHEN", "PROP_PILLOW", "PROP_BLANKET", "PROP_BEDDING"],
    "04_DETAILS": ["DETAIL_CABLES", "DETAIL_SCREWS", "DETAIL_LABELS", "DETAIL_DECALS"],
    "05_LIGHTING": ["LIGHT_CEILING", "LIGHT_WINDOW", "LIGHT_FILL", "LIGHT_ENVIRONMENT"],
    "06_CAMERA_RIG": [],
    "07_RENDER_HELPERS": [],
}


def get_or_create_collection(name, parent):
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
    if col.name not in parent.children:
        parent.children.link(col)
    return col


def parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", required=True, help="Path to cameras JSON config")
    parser.add_argument("--out", required=True, help="Output .blend path (outside web root)")
    return parser.parse_args(argv)


def main():
    args = parse_args()
    if not os.path.isfile(args.config):
        raise FileNotFoundError(f"Camera config not found: {args.config}")

    with open(args.config, "r", encoding="utf-8") as f:
        cfg = json.load(f)

    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0

    # Color management: AgX standard
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass

    root_name = cfg.get("root_collection", "SCENE_MASTER")
    root_col = get_or_create_collection(root_name, scene.collection)
    cam_col = None
    for group_name, sub_names in COLLECTION_TREE.items():
        grp = get_or_create_collection(group_name, root_col)
        if group_name == "06_CAMERA_RIG":
            cam_col = grp
        for sn in sub_names:
            get_or_create_collection(sn, grp)

    created = []
    for cdef in cfg.get("cameras", []):
        cname = cdef["name"]
        old = bpy.data.objects.get(cname)
        if old is not None:
            bpy.data.objects.remove(old, do_unlink=True)
        cdata = bpy.data.cameras.new(cname)
        ctype = cdef.get("type", "PERSP")
        cdata.type = ctype
        cdata.clip_start = 0.05
        cdata.clip_end = 100.0
        if ctype == "ORTHO":
            cdata.ortho_scale = float(cdef.get("ortho_scale", 8.0))
        else:
            cdata.lens = float(cdef.get("lens_mm", 35.0))
            cdata.sensor_width = float(cdef.get("sensor_width_mm", 36.0))
        cobj = bpy.data.objects.new(cname, cdata)
        loc = Vector(cdef["location"])
        target = Vector(cdef["target"])
        cobj.location = loc
        direction = target - loc
        if direction.length > 1e-5:
            cobj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        cam_col.objects.link(cobj)
        created.append(cname)

    if created:
        scene.camera = bpy.data.objects[created[0]]

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=args.out)
    print(f"[build_scene] Blender {bpy.app.version_string} | Saved {args.out}")
    print(f"[build_scene] Root collection: {root_name} | Fixed cameras ({len(created)}): {created}")


if __name__ == "__main__":
    main()

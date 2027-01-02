"""
MedVille glTF 2.0 Exporter (`export_glb.py`)
Exports a specific object prefix or collection to a clean Three.js r158-ready .glb
(no Draco/KTX2, Y-up, transforms applied, normals & UVs preserved).
"""
import argparse
import os
import sys

try:
    import bpy
except ImportError:
    print("ERROR: Must be run inside Blender (--background <file.blend> --python export_glb.py -- ...)")
    sys.exit(2)


def parse_args():
    argv = sys.argv
    argv = argv[argv.index("--") + 1 :] if "--" in argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--prefix", default="", help="Object name prefix to export")
    parser.add_argument("--collection", default="", help="Collection name to export")
    parser.add_argument("--out", required=True, help="Output .glb path")
    return parser.parse_args(argv)


def main():
    args = parse_args()
    if not args.prefix and not args.collection:
        raise ValueError("Provide at least --prefix or --collection")

    bpy.ops.object.select_all(action="DESELECT")
    selected = 0

    if args.collection:
        col = bpy.data.collections.get(args.collection)
        if col is None:
            raise ValueError(f"Collection not found: {args.collection}")
        for obj in col.all_objects:
            if obj.type == "MESH":
                obj.select_set(True)
                selected += 1
    else:
        for obj in bpy.data.objects:
            if obj.type == "MESH" and obj.name.startswith(args.prefix):
                obj.select_set(True)
                selected += 1

    if selected == 0:
        raise RuntimeError(f"No mesh objects matched selection (prefix={args.prefix!r}, collection={args.collection!r})")

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=args.out,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
    )
    size_b = os.path.getsize(args.out)
    print(f"[export_glb] Exported {selected} meshes -> {args.out} ({size_b} bytes)")


if __name__ == "__main__":
    main()

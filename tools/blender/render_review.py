"""
MedVille Batch Review Renderer (`render_review.py`)
Renders fixed cameras in Cycles Preview (1280x720, 48 samples) or Final (1920x1080, 160 samples).
Supports pass selection: beauty | clay. Safe for headless Blender 5.3.1 / 4.2.9 LTS.
"""
import argparse
import os
import sys

try:
    import bpy
except ImportError:
    print("ERROR: Must be run inside Blender (--background <file.blend> --python render_review.py -- ...)")
    sys.exit(2)


PRESETS = {
    "preview": {"res_x": 1280, "res_y": 720, "samples": 48, "threshold": 0.01},
    "final": {"res_x": 1920, "res_y": 1080, "samples": 160, "threshold": 0.005},
}


def parse_args():
    argv = sys.argv
    argv = argv[argv.index("--") + 1 :] if "--" in argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["preview", "final"], default="preview")
    parser.add_argument("--pass", dest="render_pass", choices=["beauty", "clay", "normal"], default="beauty")
    parser.add_argument("--cams", default="", help="Comma-separated camera names (empty = all ERB3_CAM_/CAM_ cameras)")
    parser.add_argument("--out", required=True, help="Output render directory")
    parser.add_argument("--exposure", type=float, default=-0.22)
    return parser.parse_args(argv)


def configure_cycles(scene, preset, exposure):
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = preset["samples"]
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = preset["threshold"]
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    scene.render.resolution_x = preset["res_x"]
    scene.render.resolution_y = preset["res_y"]
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    scene.view_settings.exposure = exposure


def make_clay_material():
    mat = bpy.data.materials.get("MAT_REVIEW_CLAY")
    if mat is None:
        mat = bpy.data.materials.new("MAT_REVIEW_CLAY")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf:
            bsdf.inputs["Base Color"].default_value = (0.58, 0.58, 0.58, 1.0)
            bsdf.inputs["Roughness"].default_value = 0.72
    return mat


def main():
    args = parse_args()
    os.makedirs(args.out, exist_ok=True)
    scene = bpy.context.scene
    preset = PRESETS[args.mode]
    configure_cycles(scene, preset, args.exposure)

    if args.cams.strip():
        cam_names = [c.strip() for c in args.cams.split(",") if c.strip()]
        cams = [bpy.data.objects[n] for n in cam_names if n in bpy.data.objects and bpy.data.objects[n].type == "CAMERA"]
    else:
        cams = [o for o in bpy.data.objects if o.type == "CAMERA" and ("CAM_" in o.name)]

    if not cams:
        raise RuntimeError("No matching cameras found in scene.")

    view_layer = bpy.context.view_layer
    old_override = view_layer.material_override
    if args.render_pass == "clay":
        view_layer.material_override = make_clay_material()
    elif args.render_pass == "normal":
        scene.render.use_compositing = True
        view_layer.use_pass_normal = True

    try:
        for cam in cams:
            scene.camera = cam
            out_png = os.path.join(args.out, f"{cam.name}_{args.render_pass}.png")
            scene.render.filepath = out_png
            bpy.ops.render.render(write_still=True)
            print(f"[render_review] Rendered {out_png} ({os.path.getsize(out_png)} bytes)")
    finally:
        view_layer.material_override = old_override


if __name__ == "__main__":
    main()

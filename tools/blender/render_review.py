"""
MedVille Batch Review Renderer (`render_review.py` v2.0)
Renders fixed cameras in Cycles using unified render_presets.json (PREVIEW / REVIEW / PRODUCTION).
- Auto-detects CUDA GPU (with CPU fallback; never hardcodes CPU).
- Supports all 5 review passes: beauty | clay | normal | depth | object_id.
- Technical passes (normal, depth, object_id) write linear OpenEXR files.
Safe for headless Blender 5.3.1.
"""
import argparse
import json
import os
import sys

try:
    import bpy
except ImportError:
    print("ERROR: Must be run inside Blender (--background <file.blend> --python render_review.py -- ...)")
    sys.exit(2)

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_PRESETS = os.path.join(SCRIPT_DIR, "config", "render_presets.json")


def parse_args():
    argv = sys.argv
    argv = argv[argv.index("--") + 1 :] if "--" in argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["preview", "review", "production", "final"], default="preview")
    parser.add_argument("--pass", dest="render_pass", choices=["beauty", "clay", "normal", "depth", "object_id"], default="beauty")
    parser.add_argument("--presets", default=DEFAULT_PRESETS)
    parser.add_argument("--cams", default="", help="Comma-separated camera names (empty = all CAM_ cameras)")
    parser.add_argument("--out", required=True, help="Output render directory")
    parser.add_argument("--exposure", type=float, default=None)
    parser.add_argument("--force-cpu", action="store_true")
    return parser.parse_args(argv)


def configure_device(scene, force_cpu=False):
    scene.render.engine = "CYCLES"
    if force_cpu:
        scene.cycles.device = "CPU"
        return "CPU"
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "CUDA"
        prefs.get_devices()
        has_cuda = False
        for d in prefs.devices:
            if d.type == "CUDA":
                d.use = True
                has_cuda = True
            else:
                d.use = False
        if has_cuda:
            scene.cycles.device = "GPU"
            return "CUDA_GPU"
    except Exception as exc:
        print(f"[render_review] CUDA unavailable ({exc}), falling back to CPU")
    scene.cycles.device = "CPU"
    return "CPU"


def configure_cycles(scene, preset, exposure_override=None, is_data_pass=False, force_cpu=False):
    backend = configure_device(scene, force_cpu=force_cpu)
    scene.cycles.samples = preset["samples"]
    scene.cycles.use_adaptive_sampling = bool(preset.get("adaptive_sampling", True))
    scene.cycles.adaptive_threshold = preset.get("noise_threshold", 0.01)
    scene.cycles.use_denoising = bool(preset.get("denoising", True)) and not is_data_pass
    scene.cycles.max_bounces = int(preset.get("max_bounces", 6))
    try:
        scene.cycles.denoiser = preset.get("denoiser", "OPENIMAGEDENOISE")
    except Exception:
        pass
    scene.render.resolution_x = preset["res_x"]
    scene.render.resolution_y = preset["res_y"]
    scene.render.resolution_percentage = int(preset.get("resolution_percentage", 100))

    if is_data_pass:
        scene.render.image_settings.file_format = "OPEN_EXR"
        scene.render.image_settings.color_depth = "32"
        scene.view_settings.view_transform = "Raw"
    else:
        scene.render.image_settings.file_format = preset.get("file_format", "PNG")
        scene.render.image_settings.color_depth = str(preset.get("color_depth", "8"))
        scene.view_settings.view_transform = preset.get("view_transform", "AgX")
        try:
            scene.view_settings.look = preset.get("look", "AgX - Medium High Contrast")
        except Exception:
            pass
        scene.view_settings.exposure = float(preset.get("exposure", -0.22) if exposure_override is None else exposure_override)
    return backend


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


def setup_data_pass_compositor(scene, view_layer, pass_name):
    scene.use_nodes = True
    nt = scene.node_tree
    nt.nodes.clear()
    rl = nt.nodes.new("CompositorNodeRLayers")
    comp = nt.nodes.new("CompositorNodeComposite")
    if pass_name == "normal":
        view_layer.use_pass_normal = True
        nt.links.new(rl.outputs["Normal"], comp.inputs["Image"])
    elif pass_name == "depth":
        view_layer.use_pass_z = True
        nt.links.new(rl.outputs["Depth"], comp.inputs["Image"])
    elif pass_name == "object_id":
        view_layer.use_pass_object_index = True
        for idx, obj in enumerate(sorted((o for o in bpy.data.objects if o.type == "MESH"), key=lambda o: o.name), start=1):
            obj.pass_index = idx
        nt.links.new(rl.outputs["IndexOB"], comp.inputs["Image"])


def main():
    args = parse_args()
    os.makedirs(args.out, exist_ok=True)
    with open(args.presets, "r", encoding="utf-8") as f:
        presets = json.load(f)
    key = "PRODUCTION" if args.mode == "final" else args.mode.upper()
    preset = presets[key]

    scene = bpy.context.scene
    is_data = args.render_pass in ("normal", "depth", "object_id")
    backend = configure_cycles(scene, preset, args.exposure, is_data_pass=is_data, force_cpu=args.force_cpu)
    print(f"[render_review] mode={key} pass={args.render_pass} backend={backend} res={preset['res_x']}x{preset['res_y']} spp={preset['samples']}")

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
    elif is_data:
        setup_data_pass_compositor(scene, view_layer, args.render_pass)

    ext = "exr" if is_data else "png"
    try:
        for cam in cams:
            scene.camera = cam
            out_file = os.path.join(args.out, f"{cam.name}_{args.render_pass}.{ext}")
            scene.render.filepath = out_file
            bpy.ops.render.render(write_still=True)
            print(f"[render_review] Rendered {out_file} ({os.path.getsize(out_file)} bytes)")
    finally:
        view_layer.material_override = old_override


if __name__ == "__main__":
    main()

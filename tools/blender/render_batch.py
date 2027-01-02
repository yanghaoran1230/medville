"""
MedVille Batch Render Worker (`render_batch.py`)
Executed inside Blender 5.3.1 background mode (`-b file.blend --python-exit-code 1 -P render_batch.py -- ...`).
Features:
- Auto-selects CUDA GPU compute (RTX 3060) with safe CPU fallback
- Applies preset from config/render_presets.json (PREVIEW / REVIEW / PRODUCTION)
- Writes per-camera JSON telemetry (device, elapsed, bytes, signature, Blender version)
"""
import argparse
import hashlib
import json
import os
import sys
import time

try:
    import bpy
except ImportError:
    print("ERROR: Must be run inside Blender.")
    sys.exit(2)


def configure_compute(scene, preferred=("CUDA", "CPU")):
    """Configures Cycles GPU compute (CUDA preferred) with automatic CPU fallback."""
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    chosen_backend = "CPU"
    chosen_device = "CPU"

    for backend in preferred:
        if backend == "CPU":
            scene.cycles.device = "CPU"
            chosen_backend = "CPU"
            chosen_device = "CPU fallback"
            break
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type == backend]
            if gpus:
                for d in prefs.devices:
                    d.use = (d.type == backend)
                scene.cycles.device = "GPU"
                chosen_backend = backend
                chosen_device = gpus[0].name
                break
        except Exception as exc:
            print(f"[render_batch] Backend {backend} unavailable ({exc}); trying fallback...")
            continue

    print(f"[render_batch] Cycles compute selected: {chosen_backend} ({chosen_device})")
    return chosen_backend, chosen_device


def job_signature(job, preset_cfg, camera_name):
    payload = json.dumps({
        "blend": os.path.basename(job["blend_file"]),
        "camera": camera_name,
        "preset": job["preset"],
        "samples": preset_cfg["samples"],
        "res": [preset_cfg["res_x"], preset_cfg["res_y"]],
        "pass": job.get("pass", "BEAUTY"),
        "blender": bpy.app.version_string,
    }, sort_keys=True)
    return hashlib.sha1(payload.encode("utf-8")).hexdigest()[:12]


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--job-file", required=True)
    p.add_argument("--presets", required=True)
    p.add_argument("--camera", default="", help="Optional single camera override")
    p.add_argument("--telemetry-out", required=True)
    p.add_argument("--force-cpu", action="store_true")
    return p.parse_args(argv)


def main():
    args = parse_args()
    with open(args.job_file, "r", encoding="utf-8") as f:
        job = json.load(f)
    with open(args.presets, "r", encoding="utf-8") as f:
        presets = json.load(f)

    preset_name = job.get("preset", "PREVIEW").upper()
    pcfg = presets[preset_name]
    scene = bpy.context.scene

    preferred = ("CPU",) if args.force_cpu else tuple(job.get("preferred_backends", ["CUDA", "CPU"]))
    backend, device_name = configure_compute(scene, preferred)

    scene.cycles.samples = int(pcfg["samples"])
    scene.cycles.use_adaptive_sampling = bool(pcfg.get("adaptive_sampling", True))
    scene.cycles.adaptive_threshold = float(pcfg.get("noise_threshold", 0.015))
    scene.cycles.use_denoising = bool(pcfg.get("denoising", True))
    scene.cycles.max_bounces = int(pcfg.get("max_bounces", 6))
    try:
        scene.cycles.denoiser = pcfg.get("denoiser", "OPENIMAGEDENOISE")
    except Exception:
        pass
    scene.render.resolution_x = int(pcfg["res_x"])
    scene.render.resolution_y = int(pcfg["res_y"])
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    scene.view_settings.exposure = float(pcfg.get("exposure", -0.22))

    out_dir = job["output_directory"]
    os.makedirs(out_dir, exist_ok=True)

    cameras = [args.camera] if args.camera else job["cameras"]
    records = []
    for cname in cameras:
        cam_obj = bpy.data.objects.get(cname)
        if cam_obj is None or cam_obj.type != "CAMERA":
            records.append({"camera": cname, "status": "FAILED", "error": "Camera not found in .blend"})
            continue
        sig = job_signature(job, pcfg, cname)
        out_png = os.path.join(out_dir, f"{cname}_beauty.png")
        scene.camera = cam_obj
        scene.render.filepath = out_png
        t0 = time.time()
        try:
            bpy.ops.render.render(write_still=True)
            elapsed = round(time.time() - t0, 2)
            size_b = os.path.getsize(out_png)
            records.append({
                "camera": cname,
                "status": "SUCCESS",
                "output": out_png,
                "bytes": size_b,
                "elapsed_sec": elapsed,
                "backend": backend,
                "device": device_name,
                "blender_version": bpy.app.version_string,
                "resolution": f"{pcfg['res_x']}x{pcfg['res_y']}",
                "samples": pcfg["samples"],
                "signature": sig,
            })
            print(f"[render_batch] OK {cname} | {elapsed}s | {size_b} B | {backend}")
        except Exception as exc:
            elapsed = round(time.time() - t0, 2)
            records.append({
                "camera": cname,
                "status": "FAILED",
                "elapsed_sec": elapsed,
                "backend": backend,
                "error": str(exc),
                "signature": sig,
            })
            print(f"[render_batch] FAIL {cname}: {exc}")

    os.makedirs(os.path.dirname(os.path.abspath(args.telemetry_out)), exist_ok=True)
    with open(args.telemetry_out, "w", encoding="utf-8") as f:
        json.dump(records, f, indent=2, ensure_ascii=False)


if __name__ == "__main__":
    main()

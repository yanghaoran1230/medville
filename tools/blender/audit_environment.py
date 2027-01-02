"""
MedVille Blender 5.3 Environment Auditor (`audit_environment.py`)
Outputs verified JSON summary of Blender version, binary path, glTF exporter,
and available Cycles compute backends (CUDA / OPTIX / HIP / ONEAPI / CPU).
"""
import json
import sys

try:
    import bpy
except ImportError:
    print("ERROR: Must be run inside Blender.")
    sys.exit(2)


def main():
    prefs = bpy.context.preferences.addons["cycles"].preferences
    devices = []
    for backend in ("CUDA", "OPTIX", "HIP", "ONEAPI", "CPU"):
        try:
            prefs.get_devices_for_type(backend)
        except Exception:
            continue
    seen = set()
    for d in prefs.devices:
        key = (d.type, d.name)
        if key in seen:
            continue
        seen.add(key)
        devices.append({"type": d.type, "name": d.name, "use": bool(d.use)})

    report = {
        "blender_version": bpy.app.version_string,
        "blender_path": bpy.app.binary_path,
        "gltf_exporter_available": hasattr(bpy.ops.export_scene, "gltf"),
        "cycles_devices": devices,
    }
    print("ENV_AUDIT_JSON:", json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    main()

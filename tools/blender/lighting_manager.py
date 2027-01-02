"""
MedVille Lighting Manager (`lighting_manager.py`)
Configures AgX color management and balanced hospital Cycles lighting rigs.
"""
try:
    import bpy
except ImportError:
    bpy = None


def apply_agx(scene, exposure=-0.22, look="AgX - Medium High Contrast"):
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = look
    except Exception:
        pass
    scene.view_settings.exposure = float(exposure)


def list_scene_lights():
    if bpy is None:
        return []
    return [
        {"name": o.name, "type": o.data.type, "energy": o.data.energy}
        for o in bpy.data.objects
        if o.type == "LIGHT"
    ]

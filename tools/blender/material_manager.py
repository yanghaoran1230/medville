"""
MedVille PBR Material Manager (`material_manager.py`)
Creates glTF 2.0-compatible Principled BSDF materials with strict color-space rules:
Base Color / Emission -> sRGB | Roughness / Metallic / Normal / AO -> Non-Color.
"""
try:
    import bpy
except ImportError:
    bpy = None

PRESETS = {
    "matte_painted_wall": {"color": (0.82, 0.81, 0.78), "roughness": 0.86, "metallic": 0.0},
    "hospital_vinyl_floor": {"color": (0.68, 0.70, 0.71), "roughness": 0.36, "metallic": 0.0, "coat": 0.16},
    "terrazzo": {"color": (0.66, 0.62, 0.54), "roughness": 0.24, "metallic": 0.0, "coat": 0.35},
    "stainless_steel": {"color": (0.68, 0.70, 0.73), "roughness": 0.24, "metallic": 0.96},
    "brushed_aluminum": {"color": (0.64, 0.66, 0.69), "roughness": 0.28, "metallic": 0.88},
    "medical_abs_plastic": {"color": (0.84, 0.86, 0.87), "roughness": 0.40, "metallic": 0.0, "coat": 0.14},
    "rubber": {"color": (0.04, 0.04, 0.045), "roughness": 0.72, "metallic": 0.0},
    "cotton_fabric": {"color": (0.72, 0.70, 0.66), "roughness": 0.90, "metallic": 0.0, "sheen": 0.45},
    "medical_mattress_vinyl": {"color": (0.88, 0.90, 0.91), "roughness": 0.52, "metallic": 0.0},
    "transparent_glass": {"color": (0.88, 0.94, 0.96), "roughness": 0.06, "metallic": 0.0, "coat": 1.0},
    "frosted_glass": {"color": (0.80, 0.86, 0.90), "roughness": 0.42, "metallic": 0.0},
    "wood": {"color": (0.50, 0.34, 0.18), "roughness": 0.54, "metallic": 0.0, "coat": 0.04},
    "ceramic": {"color": (0.90, 0.90, 0.89), "roughness": 0.18, "metallic": 0.0, "coat": 0.60},
}


def get_or_create_preset_material(name, preset_key):
    if bpy is None:
        raise RuntimeError("Run inside Blender")
    spec = PRESETS[preset_key]
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*spec["color"], 1.0)
        bsdf.inputs["Roughness"].default_value = spec["roughness"]
        bsdf.inputs["Metallic"].default_value = spec["metallic"]
        if "coat" in spec and "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = spec["coat"]
        if "sheen" in spec and "Sheen Weight" in bsdf.inputs:
            bsdf.inputs["Sheen Weight"].default_value = spec["sheen"]
    return mat


def enforce_texture_colorspaces(mat):
    """Enforces sRGB for color maps and Non-Color for data maps inside a material node tree."""
    if not mat or not mat.use_nodes:
        return 0
    changed = 0
    for node in mat.node_tree.nodes:
        if node.type != "TEX_IMAGE" or not node.image:
            continue
        is_color = False
        for out in node.outputs:
            for lk in out.links:
                if lk.to_socket.name in ("Base Color", "Emission Color"):
                    is_color = True
        want = "sRGB" if is_color else "Non-Color"
        if node.image.colorspace_settings.name != want:
            node.image.colorspace_settings.name = want
            changed += 1
    return changed

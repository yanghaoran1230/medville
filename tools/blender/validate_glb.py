"""
MedVille Pure-Python GLB Validator (`validate_glb.py`)
Checks glTF 2.0 binary magic, version, chunk bounds, JSON metadata, mesh/material counts,
and warns if Draco/KTX2 extensions are used (unsupported by current Three.js r158 vendor setup).
"""
import json
import os
import struct
import sys


def validate_file(path, max_kb=1500):
    if not os.path.isfile(path):
        return False, f"MISSING: {path}"
    size = os.path.getsize(path)
    if size < 20:
        return False, f"TOO_SMALL ({size} B): {path}"
    with open(path, "rb") as f:
        header = f.read(12)
        magic, version, length = struct.unpack("<III", header)
        if magic != 0x46546C67:  # 'glTF'
            return False, f"BAD_MAGIC (0x{magic:08x}): {path}"
        if version != 2:
            return False, f"UNSUPPORTED_VERSION ({version}): {path}"
        if length != size:
            return False, f"LENGTH_MISMATCH (header={length}, disk={size}): {path}"
        chunk_len, chunk_type = struct.unpack("<II", f.read(8))
        if chunk_type != 0x4E4F534A:  # 'JSON'
            return False, f"FIRST_CHUNK_NOT_JSON: {path}"
        doc = json.loads(f.read(chunk_len).decode("utf-8"))

    meshes = len(doc.get("meshes", []))
    mats = len(doc.get("materials", []))
    nodes = len(doc.get("nodes", []))
    exts = doc.get("extensionsRequired", [])
    bad_exts = [e for e in exts if "draco" in e.lower() or "basisu" in e.lower()]
    if bad_exts:
        return False, f"UNSUPPORTED_EXTENSIONS {bad_exts}: {path}"
    kb = size / 1024.0
    warn = " [WARN > budget]" if kb > max_kb else ""
    return True, f"OK {os.path.basename(path)} | {kb:.1f} KB | meshes={meshes} mats={mats} nodes={nodes}{warn}"


def main():
    targets = sys.argv[1:]
    if not targets:
        print("Usage: py -3 tools/blender/validate_glb.py <file.glb> [more.glb ...]")
        sys.exit(2)
    failed = 0
    for t in targets:
        ok, msg = validate_file(t)
        print(("[PASS] " if ok else "[FAIL] ") + msg)
        if not ok:
            failed += 1
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()

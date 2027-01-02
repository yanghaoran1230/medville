"""
MedVille Production Render Queue Orchestrator (`render_queue.py`)
Manages multi-scene / multi-camera JSON jobs with:
- Single-worker GPU concurrency control
- Status tracking: PENDING / RUNNING / SUCCESS / FAILED / SKIPPED / RETRYING
- Resume-skip verifying output file existence, non-empty size, AND config signature
- Automatic CPU fallback retry if CUDA render fails
- Summary report + optional ContactSheet generation
"""
import argparse
import hashlib
import json
import os
import subprocess
import sys
import time

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_CFG = os.path.join(SCRIPT_DIR, "config", "blender_config.json")
DEFAULT_PRESETS = os.path.join(SCRIPT_DIR, "config", "render_presets.json")
BATCH_SCRIPT = os.path.join(SCRIPT_DIR, "render_batch.py")


def compute_sig(job, pcfg, cam_name, blender_ver="5.3.1"):
    payload = json.dumps({
        "blend": os.path.basename(job["blend_file"]),
        "camera": cam_name,
        "preset": job["preset"],
        "samples": pcfg["samples"],
        "res": [pcfg["res_x"], pcfg["res_y"]],
        "pass": job.get("pass", "BEAUTY"),
        "blender": blender_ver,
    }, sort_keys=True)
    return hashlib.sha1(payload.encode("utf-8")).hexdigest()[:12]


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--job", required=True, help="Path to render job JSON")
    p.add_argument("--config", default=DEFAULT_CFG)
    p.add_argument("--presets", default=DEFAULT_PRESETS)
    p.add_argument("--force", action="store_true", help="Re-render even if valid cached output exists")
    args = p.parse_args()

    with open(args.config, "r", encoding="utf-8") as f:
        bcfg = json.load(f)
    with open(args.presets, "r", encoding="utf-8") as f:
        presets = json.load(f)
    with open(args.job, "r", encoding="utf-8") as f:
        job = json.load(f)

    blender_exe = bcfg["blender_executable"]
    if not os.path.isfile(blender_exe):
        raise FileNotFoundError(f"Blender 5.3 not found at {blender_exe}")
    blend_file = job["blend_file"]
    if not os.path.isfile(blend_file):
        raise FileNotFoundError(f"Blend file not found: {blend_file}")

    pcfg = presets[job["preset"].upper()]
    out_dir = job["output_directory"]
    logs_dir = os.path.join(out_dir, "logs")
    os.makedirs(logs_dir, exist_ok=True)
    state_path = os.path.join(logs_dir, f"{job['job_id']}_state.json")

    prev_state = {}
    if os.path.isfile(state_path):
        try:
            with open(state_path, "r", encoding="utf-8") as f:
                prev_state = json.load(f).get("tasks", {})
        except Exception:
            prev_state = {}

    tasks = {}
    summary = {"SUCCESS": 0, "SKIPPED": 0, "FAILED": 0}
    total_sec = 0.0

    for cam in job["cameras"]:
        sig = compute_sig(job, pcfg, cam)
        out_png = os.path.join(out_dir, f"{cam}_beauty.png")
        prev = prev_state.get(cam, {})
        if (
            not args.force
            and prev.get("status") == "SUCCESS"
            and prev.get("signature") == sig
            and os.path.isfile(out_png)
            and os.path.getsize(out_png) > 10240
        ):
            prev["status"] = "SKIPPED"
            tasks[cam] = prev
            summary["SKIPPED"] += 1
            print(f"[queue] SKIPPED {cam} (valid output + matching signature {sig})")
            continue

        # Attempt CUDA first, then CPU fallback retry if needed
        attempt_modes = [False, True]
        final_rec = None
        for idx, force_cpu in enumerate(attempt_modes):
            status_lbl = "RUNNING" if idx == 0 else "RETRYING"
            mode_lbl = "CPU_FALLBACK" if force_cpu else "CUDA_GPU"
            print(f"[queue] {status_lbl} {cam} ({mode_lbl})...")
            telem_path = os.path.join(logs_dir, f"{cam}_telem.json")
            cmd = [
                blender_exe,
                "-b", blend_file,
                "--python-exit-code", "1",
                "-P", BATCH_SCRIPT,
                "--",
                "--job-file", args.job,
                "--presets", args.presets,
                "--camera", cam,
                "--telemetry-out", telem_path,
            ]
            if force_cpu:
                cmd.append("--force-cpu")
            t0 = time.time()
            res = subprocess.run(cmd, capture_output=True, text=True)
            wall = round(time.time() - t0, 2)
            if res.returncode == 0 and os.path.isfile(telem_path):
                with open(telem_path, "r", encoding="utf-8") as f:
                    recs = json.load(f)
                if recs and recs[0].get("status") == "SUCCESS":
                    final_rec = recs[0]
                    final_rec["wall_sec"] = wall
                    break
            print(f"[queue] Attempt {idx + 1} failed for {cam} (rc={res.returncode})")
            final_rec = {
                "camera": cam,
                "status": "FAILED",
                "wall_sec": wall,
                "stderr_tail": (res.stderr or "")[-400:],
                "signature": sig,
            }

        tasks[cam] = final_rec
        total_sec += final_rec.get("elapsed_sec", final_rec.get("wall_sec", 0.0))
        summary[final_rec["status"]] = summary.get(final_rec["status"], 0) + 1

        # Persist checkpoint immediately after each camera (crash-safe resume!)
        with open(state_path, "w", encoding="utf-8") as f:
            json.dump({
                "job_id": job["job_id"],
                "updated_at": time.strftime("%Y-%m-%dT%H:%M:%S"),
                "summary": summary,
                "total_elapsed_sec": round(total_sec, 2),
                "tasks": tasks,
            }, f, indent=2, ensure_ascii=False)

    print(f"[queue] DONE job={job['job_id']} | summary={summary} | total={total_sec:.1f}s | state={state_path}")
    sys.exit(0 if summary["FAILED"] == 0 else 1)


if __name__ == "__main__":
    main()

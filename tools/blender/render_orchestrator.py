"""
MedVille Multi-Scene Render Orchestrator (`render_orchestrator.py`)
Auto-discovers production render jobs in tools/blender/render_jobs/, prioritizes pilot
scenes (Inpatient Ward -> Operating Room -> ER Bay 3), verifies .blend paths exist,
runs render_queue.py strictly one GPU worker at a time, and writes reports/batch_summary.json.
"""
import argparse
import glob
import json
import os
import subprocess
import sys
import time

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
JOBS_DIR = os.path.join(SCRIPT_DIR, "render_jobs")
REPORTS_DIR = os.path.join(SCRIPT_DIR, "reports")
QUEUE_SCRIPT = os.path.join(SCRIPT_DIR, "render_queue.py")

PRIORITY_ORDER = [
    "Inpatient_Ward",
    "Operating_Room",
    "ER_Bay_03",
    "Nurse_Station",
    "Pharmacy",
    "Hospital_Campus",
    "Anesthesia",
    "OB_GYN",
    "Pediatrics",
    "Radiology_Lab",
    "Medical_Cafe",
    "Academic_Hall",
    "Apartment",
]


def priority_key(job_path):
    name = os.path.basename(job_path)
    for idx, tok in enumerate(PRIORITY_ORDER):
        if tok.lower() in name.lower():
            return (idx, name)
    return (len(PRIORITY_ORDER), name)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--pattern", default="*PROD*.json", help="Glob pattern inside render_jobs/")
    p.add_argument("--dry-run", action="store_true", help="List prioritized jobs & check paths without rendering")
    p.add_argument("--force", action="store_true", help="Pass --force to render_queue.py")
    p.add_argument("--limit", type=int, default=0, help="Limit number of jobs executed (0 = all)")
    args = p.parse_args()

    os.makedirs(REPORTS_DIR, exist_ok=True)
    jobs = sorted(glob.glob(os.path.join(JOBS_DIR, args.pattern)), key=priority_key)
    if args.limit > 0:
        jobs = jobs[: args.limit]

    plan = []
    for jp in jobs:
        with open(jp, "r", encoding="utf-8") as f:
            j = json.load(f)
        exists = os.path.isfile(j["blend_file"])
        plan.append({
            "job_file": os.path.basename(jp),
            "job_id": j.get("job_id"),
            "preset": j.get("preset"),
            "cameras": j.get("cameras", []),
            "blend_file": j.get("blend_file"),
            "blend_exists": exists,
            "status": "PENDING" if exists else "MISSING_BLEND",
        })

    print(f"[orchestrator] Discovered {len(plan)} jobs matching '{args.pattern}' (dry_run={args.dry_run})")
    for i, item in enumerate(plan, 1):
        print(f"  {i:02d}. [{item['status']}] {item['job_id']:26s} | {len(item['cameras'])} cam(s) | {item['blend_file']}")

    if args.dry_run:
        summary_path = os.path.join(REPORTS_DIR, "batch_summary.json")
        with open(summary_path, "w", encoding="utf-8") as f:
            json.dump({"generated_at": time.strftime("%Y-%m-%dT%H:%M:%S"), "dry_run": True, "jobs": plan}, f, indent=2, ensure_ascii=False)
        print(f"[orchestrator] Dry-run summary written: {summary_path}")
        sys.exit(0 if all(x["blend_exists"] for x in plan) else 1)

    t_start = time.time()
    failed = 0
    for item in plan:
        if not item["blend_exists"]:
            failed += 1
            continue
        jp = os.path.join(JOBS_DIR, item["job_file"])
        cmd = [sys.executable, QUEUE_SCRIPT, "--job", jp]
        if args.force:
            cmd.append("--force")
        t0 = time.time()
        res = subprocess.run(cmd)
        item["elapsed_sec"] = round(time.time() - t0, 2)
        item["status"] = "SUCCESS" if res.returncode == 0 else "FAILED"
        if res.returncode != 0:
            failed += 1

    summary_path = os.path.join(REPORTS_DIR, "batch_summary.json")
    with open(summary_path, "w", encoding="utf-8") as f:
        json.dump({
            "generated_at": time.strftime("%Y-%m-%dT%H:%M:%S"),
            "dry_run": False,
            "total_jobs": len(plan),
            "failed_jobs": failed,
            "total_elapsed_sec": round(time.time() - t_start, 2),
            "jobs": plan,
        }, f, indent=2, ensure_ascii=False)
    print(f"[orchestrator] DONE | total={len(plan)} failed={failed} | summary={summary_path}")
    sys.exit(0 if failed == 0 else 1)


if __name__ == "__main__":
    main()

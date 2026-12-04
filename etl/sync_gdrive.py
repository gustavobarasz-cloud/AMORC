"""Build manifest from cached Drive listings and sync AMORC PDFs into source_pdfs/."""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

GDRIVE_BIN = shutil.which("gdrive") or "gdrive"

ROOT_DIR = Path(__file__).resolve().parent.parent
SOURCE_DIR = ROOT_DIR / "source_pdfs"
MANIFEST_PATH = SOURCE_DIR / "manifest.json"
DOWNLOAD_SCRIPT_PATH = SOURCE_DIR / "download_all.ps1"

ALT_LISTING_FILES = [
    ("ls_alt_intro.json", "supplemental/INTRO MONOGRAPHS"),
    ("ls_alt_atrium1.json", "supplemental/ATRIUM1"),
    ("ls_alt_atrium2.json", "supplemental/ATRIUM2"),
    ("ls_alt_atrium3.json", "supplemental/ATRIUM3"),
    ("ls_alt_temple1.json", "supplemental/TEMPLE1"),
    ("ls_alt_temple2.json", "supplemental/TEMPLE2"),
    ("ls_alt_temple3.json", "supplemental/TEMPLE3"),
    ("ls_alt_temple4.json", "supplemental/TEMPLE4"),
    ("ls_alt_temple5.json", "supplemental/TEMPLE5"),
    ("ls_alt_temple6.json", "supplemental/TEMPLE6"),
    ("ls_alt_temple7.json", "supplemental/TEMPLE7"),
]


def load_listing_pdfs(json_path: Path, folder_label: str) -> list[dict[str, Any]]:
    if not json_path.exists():
        return []
    # PowerShell '>' may write UTF-16LE with BOM or UTF-8
    raw = json_path.read_bytes()
    text = raw.decode("utf-16") if raw.startswith((b"\xff\xfe", b"\xfe\xff")) else raw.decode("utf-8-sig")
    items = json.loads(text)
    pdfs: list[dict[str, Any]] = []
    for item in items:
        if item.get("mimeType") == "application/pdf" or str(item.get("name", "")).lower().endswith(".pdf"):
            pdfs.append(
                {
                    "gdrive_file_id": item["id"],
                    "filename": item["name"],
                    "size": int(item.get("size") or 0),
                    "modified_time": item.get("modifiedTime"),
                    "folder_source": folder_label,
                }
            )
    return pdfs


def canonical_doc_key(filename: str) -> str:
    name = filename.lower().replace(".pdf", "")
    name = re.sub(r"(_copy)+$", "", name)
    name = re.sub(r"_v\d+$", "", name)
    name = re.sub(r"_\d{4,6}$", "", name)
    name = re.sub(r"^(001b_|006b_|026b_)", "", name)
    name = re.sub(r"[^a-z0-9]+", "_", name).strip("_")
    return name


def is_unique_supplemental(item: dict[str, Any], master_keys: set[str], master_prefixes: set[str]) -> bool:
    fname = item["filename"]
    lower = fname.lower()
    if "transcript" in lower or "k-103" in lower or "k-104" in lower:
        return True
    key = canonical_doc_key(fname)
    if key in master_keys:
        return False
    m = re.match(r"^(\d{3}[a-z]?)_", lower)
    if m and m.group(1) in master_prefixes:
        return False
    return True


def build_manifest_from_cache() -> list[dict[str, Any]]:
    master_temple = load_listing_pdfs(SOURCE_DIR / "ls_master_temple.json", "master_temple")
    master_atrium = load_listing_pdfs(SOURCE_DIR / "ls_master_atrium.json", "master_atrium")
    master_all = master_temple + master_atrium

    master_keys = {canonical_doc_key(x["filename"]) for x in master_all}
    master_prefixes = set()
    for x in master_all:
        m = re.match(r"^(\d{3}[a-z]?)_", x["filename"].lower())
        if m:
            master_prefixes.add(m.group(1))

    supplemental: list[dict[str, Any]] = []
    seen_ids = {x["gdrive_file_id"] for x in master_all}
    seen_names = {x["filename"].lower() for x in master_all}

    for ls_name, label in ALT_LISTING_FILES:
        for item in load_listing_pdfs(SOURCE_DIR / ls_name, label):
            if item["gdrive_file_id"] in seen_ids or item["filename"].lower() in seen_names:
                continue
            if is_unique_supplemental(item, master_keys, master_prefixes):
                supplemental.append(item)
                seen_ids.add(item["gdrive_file_id"])
                seen_names.add(item["filename"].lower())

    all_entries = master_all + supplemental
    ps_lines = ["$ErrorActionPreference = 'Stop'"]
    for entry in all_entries:
        subdir = SOURCE_DIR / entry["folder_source"]
        out_path = subdir / entry["filename"]
        entry["local_path"] = str(out_path.relative_to(ROOT_DIR)).replace("\\", "/")
        ps_out = str(out_path).replace("'", "''")
        ps_dir = str(subdir).replace("'", "''")
        ps_lines.append(
            f"if (-not (Test-Path '{ps_out}')) {{ New-Item -ItemType Directory -Force -Path '{ps_dir}' | Out-Null; gdrive readonly download {entry['gdrive_file_id']} --out '{ps_out}' }}"
        )

    MANIFEST_PATH.write_text(json.dumps(all_entries, indent=2), encoding="utf-8")
    DOWNLOAD_SCRIPT_PATH.write_text("\n".join(ps_lines), encoding="utf-8")
    print(
        f"Manifest built: {len(master_temple)} Master Temple + {len(master_atrium)} Master Atrium + {len(supplemental)} Unique Supplemental = {len(all_entries)} PDFs.",
        flush=True,
    )
    return all_entries


def download_one(entry: dict[str, Any]) -> tuple[str, bool, str]:
    out_path = ROOT_DIR / entry["local_path"]
    out_path.parent.mkdir(parents=True, exist_ok=True)
    expected_size = entry.get("size", 0)
    if out_path.exists() and out_path.stat().st_size > 1000:
        if expected_size == 0 or abs(out_path.stat().st_size - expected_size) <= 16:
            return entry["filename"], True, "cached"

    for attempt in range(1, 4):
        try:
            res = subprocess.run(
                [GDRIVE_BIN, "readonly", "download", entry["gdrive_file_id"], "--out", str(out_path)],
                capture_output=True,
                text=True,
                encoding="utf-8",
            )
            if res.returncode == 0 and out_path.exists() and out_path.stat().st_size > 0:
                return entry["filename"], True, "downloaded"
            if attempt == 3:
                return entry["filename"], False, res.stderr.strip() or res.stdout.strip()
        except Exception as exc:
            if attempt == 3:
                return entry["filename"], False, str(exc)
        time.sleep(1.5 * attempt)
    return entry["filename"], False, "unknown error"


def sync_all(manifest_only: bool = False) -> None:
    all_entries = build_manifest_from_cache()
    if manifest_only:
        return

    print(f"Syncing {len(all_entries)} PDFs with 8 concurrent workers...", flush=True)
    failures: list[tuple[str, str]] = []
    done_count = 0
    with ThreadPoolExecutor(max_workers=8) as pool:
        futures = {pool.submit(download_one, entry): entry for entry in all_entries}
        for fut in as_completed(futures):
            fname, ok, status = fut.result()
            done_count += 1
            if not ok:
                failures.append((fname, status))
                print(f"[{done_count}/{len(all_entries)}] FAIL {fname}: {status}", flush=True)
            elif done_count % 20 == 0 or done_count == len(all_entries):
                print(f"[{done_count}/{len(all_entries)}] synced ({status}: {fname})", flush=True)

    if failures:
        sys.exit(1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest-only", action="store_true")
    args = parser.parse_args()
    sync_all(manifest_only=args.manifest_only)

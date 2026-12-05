"""Single entry point to sync Drive PDFs and build data/sanctum.db."""

from __future__ import annotations

import argparse
from build_db import build_database
from build_library import build_library
from sync_gdrive import sync_all


def main() -> None:
    parser = argparse.ArgumentParser(description="AMORC Digital Sanctum ETL Pipeline")
    parser.add_argument("--skip-sync", action="store_true", help="Skip Google Drive sync and parse local source_pdfs/")
    args = parser.parse_args()

    if not args.skip_sync:
        sync_all()
    stats = build_database()
    build_library()
    if stats["failures"] > 0 or stats["empty_lessons"] > 0:
        raise SystemExit(1)


if __name__ == "__main__":
    main()

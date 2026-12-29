#!/usr/bin/env python3
"""Sync public Google Drive folder images into public/gallery/ and src/data/gallery.json.

Supports both a flat Drive folder and subfolders (each subfolder becomes a gallery section).
"""

from __future__ import annotations

import json
import os
import re
import shutil
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

import gdown
from PIL import Image, ImageOps

DEFAULT_FOLDER_ID = "1v2FzsiTqxG21gWR4_1cxJGlU_i7xCDbr"
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tif", ".tiff"}
MAX_DIMENSION = 1600
WEBP_QUALITY = 84

REPO_ROOT = Path(__file__).resolve().parent.parent
PUBLIC_GALLERY_DIR = REPO_ROOT / "public" / "gallery"
MANIFEST_PATH = REPO_ROOT / "src" / "data" / "gallery.json"


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "item"


def format_title(filename_stem: str) -> str:
    cleaned = re.sub(r"[_-]+", " ", filename_stem).strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    if not cleaned:
        return "Untitled Doodle"
    if cleaned.islower():
        return cleaned.title()
    return cleaned


def format_section(folder_name: str) -> str:
    cleaned = re.sub(r"[_-]+", " ", folder_name).strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned.title() if cleaned.islower() else (cleaned or "Doodles")


def convert_to_webp(src_path: Path, dest_path: Path) -> tuple[int, int]:
    dest_path.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src_path) as img:
        img = ImageOps.exif_transpose(img)
        if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
            img = img.convert("RGBA")
        else:
            img = img.convert("RGB")
        img.thumbnail((MAX_DIMENSION, MAX_DIMENSION), Image.Resampling.LANCZOS)
        img.save(dest_path, format="WEBP", quality=WEBP_QUALITY, method=6)
        return img.size


def sync_drive_folder(folder_id: str) -> None:
    folder_url = f"https://drive.google.com/drive/folders/{folder_id}"
    print(f"Syncing Google Drive folder: {folder_url}")

    with tempfile.TemporaryDirectory(prefix="drive-sync-") as tmp_dir:
        staging_root = Path(tmp_dir) / "download"
        staging_root.mkdir(parents=True, exist_ok=True)

        downloaded = gdown.download_folder(
            url=folder_url,
            output=str(staging_root),
            quiet=False,
            use_cookies=False,
        )

        if not downloaded:
            print("Warning: gdown returned no files. Keeping existing gallery untouched.", file=sys.stderr)
            return

        image_files: list[Path] = sorted(
            p for p in staging_root.rglob("*")
            if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS
        )

        if not image_files:
            print("Warning: No image files found in Drive folder. Keeping existing gallery untouched.", file=sys.stderr)
            return

        temp_gallery_dir = Path(tmp_dir) / "gallery_out"
        temp_gallery_dir.mkdir(parents=True, exist_ok=True)

        items: list[dict[str, object]] = []
        sections_seen: list[str] = []
        used_ids: set[str] = set()

        for src_path in image_files:
            rel = src_path.relative_to(staging_root)
            section_name = format_section(rel.parts[0]) if len(rel.parts) > 1 else "Doodles"
            if section_name not in sections_seen:
                sections_seen.append(section_name)

            section_slug = slugify(section_name)
            file_slug = slugify(src_path.stem)
            base_id = f"{section_slug}-{file_slug}"
            item_id = base_id
            counter = 2
            while item_id in used_ids:
                item_id = f"{base_id}-{counter}"
                counter += 1
            used_ids.add(item_id)

            dest_rel = Path(section_slug) / f"{item_id}.webp"
            dest_path = temp_gallery_dir / dest_rel

            try:
                width, height = convert_to_webp(src_path, dest_path)
            except Exception as exc:
                print(f"Skipping unreadable image {src_path.name}: {exc}", file=sys.stderr)
                continue

            items.append({
                "id": item_id,
                "title": format_title(src_path.stem),
                "section": section_name,
                "imageUrl": f"/gallery/{dest_rel.as_posix()}",
                "width": width,
                "height": height,
            })

        if not items:
            print("Warning: No valid images could be processed. Keeping existing gallery untouched.", file=sys.stderr)
            return

        if PUBLIC_GALLERY_DIR.exists():
            shutil.rmtree(PUBLIC_GALLERY_DIR)
        shutil.copytree(temp_gallery_dir, PUBLIC_GALLERY_DIR)

        manifest = {
            "syncedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "driveFolderUrl": folder_url,
            "sections": sections_seen,
            "items": items,
        }
        MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
        MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        print(f"Synced {len(items)} images across {len(sections_seen)} section(s): {', '.join(sections_seen)}")


if __name__ == "__main__":
    target_folder_id = os.environ.get("DRIVE_FOLDER_ID", DEFAULT_FOLDER_ID).strip() or DEFAULT_FOLDER_ID
    sync_drive_folder(target_folder_id)

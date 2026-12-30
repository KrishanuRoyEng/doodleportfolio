#!/usr/bin/env python3
"""Sync public Google Drive folder images into public/gallery/ and src/data/gallery.json.

Categorization priority:
1. Explicit Google Drive subfolder name (e.g., Pets/, Couple/, Character/, Creator/).
2. Cached classification in src/data/gallery.json (matched by source file SHA-256).
3. Vision AI classification when GROQ_API_KEY, OPENROUTER_API_KEY, or GEMINI_API_KEY is set.
4. Filename keyword heuristics, falling back to "Doodles".
"""

from __future__ import annotations

import base64
import hashlib
import json
import os
import re
import shutil
import sys
import tempfile
import time
import urllib.error
import urllib.request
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

ALLOWED_CATEGORIES = [
    "Character",
    "Couple",
    "Pet",
    "Sticker sheet",
    "Sketchbook",
    "Doodles",
]

KEYWORD_RULES: list[tuple[str, tuple[str, ...]]] = [
    ("Pet", ("pet", "cat", "dog", "puppy", "kitten", "corgi", "meow", "bark")),
    ("Couple", ("couple", "wedding", "anniversary", "duo", "pair", "love")),
    ("Sticker sheet", ("sticker", "stickers", "sheet", "diecut", "vinyl")),
    ("Sketchbook", ("sketch", "sketchbook", "wip", "lineart", "ink")),
    ("Character", ("character", "portrait", "oc", "chibi", "anime", "girl", "boy")),
]

RAW_CAMERA_PATTERN = re.compile(
    r"^(img|dsc|pxl|snapchat|whatsapp|screenshot|photo|image|mvimg|vid)[-_ ]?\d+",
    re.IGNORECASE,
)


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "item"


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


def is_raw_camera_name(stem: str) -> bool:
    return bool(RAW_CAMERA_PATTERN.match(stem.strip()))


def format_title(filename_stem: str) -> str:
    if is_raw_camera_name(filename_stem):
        return ""
    cleaned = re.sub(r"[_-]+", " ", filename_stem).strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    if not cleaned:
        return ""
    return cleaned.title() if cleaned.islower() else cleaned


def format_section(folder_name: str) -> str:
    cleaned = re.sub(r"[_-]+", " ", folder_name).strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned.title() if cleaned.islower() else (cleaned or "Doodles")


def infer_section_from_filename(stem: str) -> str:
    lower = stem.lower()
    if any(k in lower for k in ("avatar", "creator", "akansha-photo", "profile-pic")):
        return "Creator"
    for category, keywords in KEYWORD_RULES:
        if any(re.search(rf"\b{re.escape(kw)}\b", lower) or kw in lower for kw in keywords):
            return category
    return "Doodles"


def load_existing_cache() -> dict[str, dict[str, str]]:
    if not MANIFEST_PATH.exists():
        return {}
    try:
        data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        cache: dict[str, dict[str, str]] = {}
        for item in data.get("items", []):
            src_hash = item.get("sourceHash")
            if src_hash:
                cache[src_hash] = {
                    "section": str(item.get("section", "Doodles")),
                    "title": str(item.get("title", "")),
                }
        return cache
    except Exception:
        return {}


VISION_PROMPT = (
    "You are organizing an illustrator's traditional doodle & gouache portfolio. "
    "Classify this image into EXACTLY ONE category from: "
    f"{', '.join(ALLOWED_CATEGORIES)}. "
    "Also provide a short, warm 2-5 word artwork title (no quotes, no file extensions). "
    'Return strict JSON only: {"category": "...", "title": "..."}'
)


def parse_vision_json(raw_text: str) -> tuple[str, str]:
    match = re.search(r"\{.*\}", raw_text, re.DOTALL)
    parsed = json.loads(match.group(0) if match else raw_text)
    category = str(parsed.get("category", "Doodles")).strip()
    if category not in ALLOWED_CATEGORIES:
        category = "Doodles"
    title = str(parsed.get("title", "")).strip()
    return category, title


def classify_with_openai_compatible(
    webp_path: Path, api_key: str, endpoint: str, model: str
) -> tuple[str, str] | None:
    try:
        image_b64 = base64.b64encode(webp_path.read_bytes()).decode("ascii")
        payload = {
            "model": model,
            "temperature": 0.2,
            "max_tokens": 120,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": VISION_PROMPT},
                        {
                            "type": "image_url",
                            "image_url": {"url": f"data:image/webp;base64,{image_b64}"},
                        },
                    ],
                }
            ],
        }
        for attempt in range(3):
            req = urllib.request.Request(
                endpoint,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {api_key}",
                    "User-Agent": "curl/8.5.0",
                },
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=25) as resp:
                    body = json.loads(resp.read().decode("utf-8"))
                text = body["choices"][0]["message"]["content"]
                return parse_vision_json(text)
            except urllib.error.HTTPError as exc:
                err_body = exc.read().decode("utf-8", "ignore")[:300]
                if exc.code == 429 and attempt < 2:
                    retry_after = float(exc.headers.get("Retry-After", "20") or "20")
                    wait_secs = min(max(retry_after, 5.0), 30.0)
                    print(f"Rate limited on {webp_path.name}, waiting {wait_secs:.0f}s...")
                    time.sleep(wait_secs)
                    continue
                print(
                    f"Vision classification ({model}) skipped for {webp_path.name}: {exc} | {err_body}",
                    file=sys.stderr,
                )
                return None
    except (urllib.error.URLError, KeyError, IndexError, json.JSONDecodeError, TimeoutError) as exc:
        print(f"Vision classification ({model}) skipped for {webp_path.name}: {exc}", file=sys.stderr)
        return None
    return None


def classify_with_gemini(webp_path: Path, api_key: str) -> tuple[str, str] | None:
    try:
        image_b64 = base64.b64encode(webp_path.read_bytes()).decode("ascii")
        payload = {
            "contents": [
                {
                    "parts": [
                        {"text": VISION_PROMPT},
                        {
                            "inline_data": {
                                "mime_type": "image/webp",
                                "data": image_b64,
                            }
                        },
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.2,
                "responseMimeType": "application/json",
            },
        }
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"gemini-2.5-flash:generateContent?key={api_key}"
        )
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=25) as resp:
            body = json.loads(resp.read().decode("utf-8"))
        text = body["candidates"][0]["content"]["parts"][0]["text"]
        return parse_vision_json(text)
    except (urllib.error.URLError, KeyError, IndexError, json.JSONDecodeError, TimeoutError) as exc:
        print(f"Gemini classification skipped for {webp_path.name}: {exc}", file=sys.stderr)
        return None


GROQ_VISION_MODELS = [
    "qwen/qwen3.8-27b",
]
_working_groq_model: str | None = None


def classify_image(webp_path: Path) -> tuple[str, str] | None:
    global _working_groq_model
    groq_key = os.environ.get("GROQ_API_KEY", "").strip()
    if groq_key:
        candidates = (
            [_working_groq_model]
            if _working_groq_model
            else GROQ_VISION_MODELS
        )
        for model in candidates:
            res = classify_with_openai_compatible(
                webp_path,
                groq_key,
                "https://api.groq.com/openai/v1/chat/completions",
                model,
            )
            if res:
                _working_groq_model = model
                return res

    openrouter_key = os.environ.get("OPENROUTER_API_KEY", "").strip()
    if openrouter_key:
        res = classify_with_openai_compatible(
            webp_path,
            openrouter_key,
            "https://openrouter.ai/api/v1/chat/completions",
            "google/gemini-2.0-flash-exp:free",
        )
        if res:
            return res

    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if gemini_key:
        return classify_with_gemini(webp_path, gemini_key)

    return None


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
    has_ai_key = any(
        os.environ.get(k, "").strip()
        for k in ("GROQ_API_KEY", "OPENROUTER_API_KEY", "GEMINI_API_KEY")
    )
    existing_cache = load_existing_cache()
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
        creator_avatar_url: str | None = None

        for src_path in image_files:
            rel = src_path.relative_to(staging_root)
            has_subfolder = len(rel.parts) > 1
            src_hash = sha256_file(src_path)

            if has_subfolder:
                section_name = format_section(rel.parts[0])
                title = format_title(src_path.stem)
            elif src_hash in existing_cache and existing_cache[src_hash].get("section"):
                section_name = existing_cache[src_hash]["section"]
                title = existing_cache[src_hash].get("title") or format_title(src_path.stem)
            else:
                section_name = infer_section_from_filename(src_path.stem)
                title = format_title(src_path.stem)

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

            # If root-level and not yet classified by AI, try Vision AI
            if (
                not has_subfolder
                and has_ai_key
                and section_name != "Creator"
                and (src_hash not in existing_cache or not title)
            ):
                ai_result = classify_image(dest_path)
                if ai_result:
                    ai_section, ai_title = ai_result
                    section_name = ai_section
                    if ai_title:
                        title = ai_title
                    new_section_slug = slugify(section_name)
                    if new_section_slug != section_slug:
                        new_dest_rel = Path(new_section_slug) / f"{new_section_slug}-{file_slug}.webp"
                        new_dest_path = temp_gallery_dir / new_dest_rel
                        new_dest_path.parent.mkdir(parents=True, exist_ok=True)
                        dest_path.replace(new_dest_path)
                        dest_rel = new_dest_rel
                        section_slug = new_section_slug
                        item_id = f"{new_section_slug}-{file_slug}"

            public_url = f"/gallery/{dest_rel.as_posix()}"

            if section_name.lower() in ("creator", "avatar"):
                creator_avatar_url = public_url
                continue

            if section_name not in sections_seen:
                sections_seen.append(section_name)

            items.append({
                "id": item_id,
                "title": title,
                "section": section_name,
                "imageUrl": public_url,
                "width": width,
                "height": height,
                "sourceHash": src_hash,
            })

        if not items and not creator_avatar_url:
            print("Warning: No valid images could be processed. Keeping existing gallery untouched.", file=sys.stderr)
            return

        if PUBLIC_GALLERY_DIR.exists():
            shutil.rmtree(PUBLIC_GALLERY_DIR)
        shutil.copytree(temp_gallery_dir, PUBLIC_GALLERY_DIR)

        manifest = {
            "syncedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "driveFolderUrl": folder_url,
            "creatorAvatarUrl": creator_avatar_url,
            "sections": sections_seen,
            "items": items,
        }
        MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
        MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        print(f"Synced {len(items)} images across {len(sections_seen)} section(s): {', '.join(sections_seen)}")


if __name__ == "__main__":
    target_folder_id = os.environ.get("DRIVE_FOLDER_ID", DEFAULT_FOLDER_ID).strip() or DEFAULT_FOLDER_ID
    sync_drive_folder(target_folder_id)

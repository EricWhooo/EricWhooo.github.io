"""Make web-sized copies of the photos in assets/photos/.

Usage (from the website folder):
    pip3 install pillow        # once
    python3 tools/web_photos.py

For every original photo in assets/photos/ it writes
    assets/photos/web/<name>.jpg         long edge 2000px  (full-screen viewer)
    assets/photos/web/thumb/<name>.jpg   long edge 900px   (grids)
and prints the file name to put in assets/js/photos.js.

It rotates photos the right way up, keeps the colour profile, and removes all
EXIF metadata (including GPS location). Originals are never changed, and they
are not uploaded to GitHub (see .gitignore).
"""
import os
import re

from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "photos")
WEB = os.path.join(SRC, "web")
THUMB = os.path.join(WEB, "thumb")


def slug(name):
    stem = os.path.splitext(name)[0]
    return re.sub(r"[^a-z0-9]+", "-", stem.lower()).strip("-") + ".jpg"


def save(im, path, long_edge, icc, quality):
    im = im.copy()
    im.thumbnail((long_edge, long_edge), Image.LANCZOS)
    kw = dict(quality=quality, optimize=True, progressive=True)
    if icc:
        kw["icc_profile"] = icc
    im.save(path, "JPEG", **kw)


def main():
    os.makedirs(THUMB, exist_ok=True)
    done = 0
    for name in sorted(os.listdir(SRC)):
        src = os.path.join(SRC, name)
        if not os.path.isfile(src) or not name.lower().endswith((".jpg", ".jpeg", ".png", ".heic")):
            continue
        out = slug(name)
        if os.path.exists(os.path.join(WEB, out)):
            continue
        try:
            with Image.open(src) as im:
                icc = im.info.get("icc_profile")
                im = ImageOps.exif_transpose(im).convert("RGB")
                save(im, os.path.join(WEB, out), 2000, icc, 82)
                save(im, os.path.join(THUMB, out), 900, icc, 80)
        except OSError as e:
            print(f"skipped {name}: {e}")
            continue
        print(f'{name}  ->  file: "{out}"')
        done += 1
    print(f"{done} new photo(s). Now add a line for each to assets/js/photos.js.")


if __name__ == "__main__":
    main()

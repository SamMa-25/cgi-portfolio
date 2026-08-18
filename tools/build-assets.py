#!/usr/bin/env python3
"""
Build web assets for the portfolio site from the raw material in
"CGI Portfolio/".

No ffmpeg on this machine, so everything runs on macOS built-ins:
  avconvert  - video transcode (H.264 / AAC, 1280x720 bounding box)
  qlmanage   - frame grab for poster images
  sips       - still-image downscale / format conversion
  pypdf      - pulls the archive stills out of the 2026 portfolio PDF

Writes:
  assets/video/<slug>.mp4
  assets/poster/<slug>.jpg
  assets/image/<slug>.jpg
  assets/media-dimensions.js   (window.MEDIA_DIMS, consumed by main.js)

Idempotent: skips anything already built. Pass --force to rebuild.
"""

import json
import os
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.dirname(ROOT)
ASSETS = os.path.join(ROOT, "assets")
VIDEO_DIR = os.path.join(ASSETS, "video")
POSTER_DIR = os.path.join(ASSETS, "poster")
IMAGE_DIR = os.path.join(ASSETS, "image")

FORCE = "--force" in sys.argv
LITE = "--lite" in sys.argv   # roughly 35% smaller files, for slow hosting

VIDEO_PRESET = "Preset960x540" if LITE else "Preset1280x720"

# Portrait clips never fill more than about a third of the column, but the
# presets fit the *long* edge, so 720p spends its pixels on height nobody
# sees. These get the smaller preset instead.
PRESET_OVERRIDE = {} if LITE else {
    "chladni-plate": "Preset960x540",
    "chladni-cube": "Preset960x540",
    "chladni-column": "Preset960x540",
    "chladni-rosette": "Preset960x540",
    "chladni-sphere": "Preset960x540",
    "exploratory-speculation": "Preset960x540",
}
POSTER_WIDTH = 1600
IMAGE_MAX = 2400
BOARD_MAX = 3600      # research boards carry text, so they get more pixels
IMAGE_QUALITY = "72"

# slug -> source path, relative to the CGI Portfolio folder
VIDEOS = {
    "hyperion-poetry": "Hyperion/Hyperion_Poetry_Animation.mp4",
    "hyperion-axonometric": "Hyperion/Hyperion_Axonometric Exploded View.mp4",
    "hyperion-exterior-interior": "Hyperion/Hyperion_Exterior and Interior.mp4",
    "hyperion-levels": "Hyperion/Hyperion_Going to Different Levels.mp4",
    "hyperion-pods": "Hyperion/Hyperion_Pods Connection.mp4",
    "colosseum-domus-aurea": "Roman Colossuem/Roman Colossuem_1.0_Domus Aurea_V2.mp4",
    "colosseum-hypogeum": "Roman Colossuem/Roman Colossuem_1.3_V2.mp4",
    "colosseum-arena": "Roman Colossuem/Roman Colossuem_4.0_V2.mp4",
    "colosseum-structure": "Roman Colossuem/Roman Colossuem_5.0_V0.mp4",
    "colosseum-pantheon": "Roman Colossuem/pantheon_final_render.mp4",
    "guangling-film": "广陵散/广陵散.mp4",
    "birth-of-ai-table": "On the Birth of AI/babytable_final_ps.MP4",
    "birth-of-ai-render": "On the Birth of AI/render 1_final.MP4",
    "rave-eyes": "Digital Rave/eyes.mp4",
    "rave-eyes-2": "Digital Rave/eyes-2.mp4",
    "rave-lotus": "Digital Rave/Lotus.mp4",
    "rave-soul-space": "Digital Rave/soul space.mp4",
    "rave-final": "Digital Rave/Final.mp4",
    "exploratory-speculation": "Experiments/Exploratory Workflow.mov",
    "chladni-plate": "Experiments/Chladni Plate/Chladni Plate 1080x1920.mp4",
    "chladni-cube": "Experiments/Chladni Plate/Chladni Cube 1080x1920.mp4",
    "chladni-column": "Experiments/Chladni Plate/Chladni Column 1080x1920.mp4",
    "chladni-rosette": "Experiments/Chladni Plate/Chladni Rosette 1080x1920.mp4",
    "chladni-sphere": "Experiments/Chladni Plate/Chladni Sphere.mp4",
    "exp-1457": "Experiments/1457.MP4",
}

# Clips shot in one orientation and meant to be seen in another: slug -> the
# clockwise rotation the page applies, so 270 reads as a quarter turn
# anticlockwise. avconvert cannot rotate, so the file stays as it is — the
# poster is rotated with sips, the manifest reports the rotated dimensions,
# and main.js turns the video element itself. Nothing needs it at the moment.
ROTATE = {}

# fraction of the clip to grab the poster frame from
POSTER_AT = {
    "hyperion-axonometric": 0.45,
    "hyperion-poetry": 0.35,
    "colosseum-structure": 0.55,
    "exploratory-speculation": 0.40,
    "rave-eyes": 0.35,
    "rave-eyes-2": 0.45,
    "rave-lotus": 0.30,
    "rave-soul-space": 0.40,
    "rave-final": 0.30,
}
POSTER_AT_DEFAULT = 0.25

IMAGES = {
    "scan-path": "3D Scan Art/path.png",
    "scan-render": "3D Scan Art/render1.png",
    "scan-path3": "3D Scan Art/path3.png",
    "scan-path2": "3D Scan Art/path2.png",
    "scan-lotus": "3D Scan Art/lotus.png",
    "scan-lotus2": "3D Scan Art/lotus2.png",
    "scan-post-human": "3D Scan Art/Post-Human.png",
    "rave-test": "Digital Rave/TEST3.png",
    "guangling-still-1": "广陵散/Copy of Hyperreal AI Rendering Workflow_Magnific Precision Upscale V2_2026-04-01_05-10-17.png",
    "guangling-still-2": "广陵散/Copy of Hyperreal AI Rendering Workflow_Magnific Precision Upscale V2_2026-04-01_05-29-56.png",
    "guangling-still-3": "广陵散/Copy of Hyperreal AI Rendering Workflow_Magnific Precision Upscale V2_2026-04-01_05-00-19.png",
    "guangling-reference": "广陵散/嵇康.jpg",
    "fingertips-render": "Upon Our Finger Tips/Final Render 3.png",
    "fingertips-detail": "Upon Our Finger Tips/JPEG image.jpeg",
    "study-orbital": "v2.png",
    "study-aperture": "v5-large.png",
}

# stills lifted out of "Yingxuan Ma 2026.pdf": slug -> (page number, image index)
PDF_IMAGES = {
    "void-chair-object": (2, 0),
    "void-chair-front": (2, 7),
    "void-chair-side": (2, 6),
    "void-chair-use": (2, 8),
    "vfr-board": (3, 0),
    "vfr-interior": (9, 1),
    "vfr-device": (9, 2),
    "exploratory-board": (9, 0),
    "techland-scan-1": (5, 0),
    "techland-scan-2": (6, 0),
    "techland-scan-3": (7, 0),
    "techland-growth": (8, 0),
    "techland-method": (4, 3),
}

# text-bearing sheets, published larger so they can be read when expanded
BOARDS = {"vfr-board", "exploratory-board", "techland-method"}

PDF_NAME = "Yingxuan Ma 2026.pdf"


def run(cmd, timeout=None):
    try:
        return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        return subprocess.CompletedProcess(cmd, returncode=124, stdout="", stderr="timeout")


def dims(path):
    out = run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", path]).stdout
    w = h = None
    for line in out.splitlines():
        line = line.strip()
        if line.startswith("pixelWidth:"):
            w = int(line.split(":")[1])
        elif line.startswith("pixelHeight:"):
            h = int(line.split(":")[1])
    return (w, h) if w and h else None


def video_dims(path):
    """Spotlight hasn't always indexed a file we just wrote, in which case mdls
    answers "(null)" — callers fall back to the source file's dimensions, which
    have the same aspect ratio."""
    out = run(["mdls", "-name", "kMDItemPixelWidth", "-name", "kMDItemPixelHeight", path]).stdout
    w = h = None
    for line in out.splitlines():
        try:
            value = int(line.split("=")[1])
        except (IndexError, ValueError):
            continue
        if "PixelWidth" in line:
            w = value
        elif "PixelHeight" in line:
            h = value
    return (w, h) if w and h else None


def duration(path):
    out = run(["mdls", "-name", "kMDItemDurationSeconds", path]).stdout
    try:
        return float(out.split("=")[1])
    except (IndexError, ValueError):
        return 0.0


def transcode(src, dst, preset=VIDEO_PRESET):
    return run(["avconvert", "--source", src, "--preset", preset,
                "--output", dst, "--replace"]).returncode == 0


def posters(jobs):
    """jobs: list of (slug, source path, seconds into the clip).

    qlmanage only ever thumbnails frame 0, so each poster is a 0.2s clip
    trimmed at the wanted moment. qlmanage is also prone to hanging when it is
    spawned once per file, so every clip goes through a single batched call
    with a timeout around it."""
    if not jobs:
        return
    with tempfile.TemporaryDirectory() as tmp:
        clips = []
        for slug, src, at in jobs:
            clip = os.path.join(tmp, slug + ".mp4")
            r = run(["avconvert", "--source", src, "--preset", VIDEO_PRESET,
                     "--output", clip, "--start", str(round(at, 2)),
                     "--duration", "0.2", "--replace"], timeout=180)
            if r.returncode == 0 and os.path.exists(clip):
                clips.append((slug, clip))
            else:
                print(f"  !! poster trim failed: {slug}")

        if clips:
            r = run(["qlmanage", "-t", "-s", str(POSTER_WIDTH), "-o", tmp]
                    + [c for _, c in clips], timeout=300)
            if r.returncode != 0:
                print(f"  !! qlmanage returned {r.returncode}")

        for slug, clip in clips:
            png = clip + ".png"
            if not os.path.exists(png):
                print(f"  !! no frame grabbed: {slug}")
                continue
            dst = os.path.join(POSTER_DIR, slug + ".jpg")
            if run(["sips", "-s", "format", "jpeg", "-s", "formatOptions",
                    IMAGE_QUALITY, png, "--out", dst]).returncode == 0:
                if slug in ROTATE:
                    rotate_image(dst, ROTATE[slug])
                print(f"  -> {slug}.jpg (poster)")
            else:
                print(f"  !! poster convert failed: {slug}")


def downscale(src, dst, cap=IMAGE_MAX):
    cmd = ["sips", "-s", "format", "jpeg", "-s", "formatOptions", IMAGE_QUALITY]
    d = dims(src)
    if not d or max(d) > cap:      # never enlarge a small source
        cmd += ["-Z", str(cap)]
    return run(cmd + [src, "--out", dst]).returncode == 0


def rotate_image(path, degrees):
    return run(["sips", "-r", str(degrees), path]).returncode == 0


def main():
    for d in (VIDEO_DIR, POSTER_DIR, IMAGE_DIR):
        os.makedirs(d, exist_ok=True)

    manifest = {}

    print("== video ==")
    poster_jobs = []
    for slug, rel in VIDEOS.items():
        src = os.path.join(SRC, rel)
        if not os.path.exists(src):
            print(f"  !! missing source: {rel}")
            continue
        out = os.path.join(VIDEO_DIR, slug + ".mp4")
        if FORCE or not os.path.exists(out):
            print(f"  -> {slug}.mp4", flush=True)
            if not transcode(src, out, PRESET_OVERRIDE.get(slug, VIDEO_PRESET)):
                print(f"  !! transcode failed: {rel}")
                continue
        else:
            print(f"  == {slug}.mp4 (cached)")

        pst = os.path.join(POSTER_DIR, slug + ".jpg")
        if FORCE or not os.path.exists(pst):
            poster_jobs.append((slug, src,
                                duration(src) * POSTER_AT.get(slug, POSTER_AT_DEFAULT)))

        d = video_dims(out) or video_dims(src)
        if d:
            entry = {"w": d[0], "h": d[1],
                     "bytes": os.path.getsize(out),
                     "seconds": round(duration(src), 2)}
            if slug in ROTATE:
                # report the dimensions as seen, not as stored
                entry["w"], entry["h"] = d[1], d[0]
                entry["rotate"] = ROTATE[slug]
            manifest[slug] = entry

    print("== posters ==", flush=True)
    posters(poster_jobs)

    print("== stills ==")
    for slug, rel in IMAGES.items():
        src = os.path.join(SRC, rel)
        if not os.path.exists(src):
            print(f"  !! missing source: {rel}")
            continue
        out = os.path.join(IMAGE_DIR, slug + ".jpg")
        if FORCE or not os.path.exists(out):
            print(f"  -> {slug}.jpg", flush=True)
            if not downscale(src, out, BOARD_MAX if slug in BOARDS else IMAGE_MAX):
                print(f"  !! convert failed: {rel}")
                continue
        else:
            print(f"  == {slug}.jpg (cached)")
        d = dims(out)
        if d:
            manifest[slug] = {"w": d[0], "h": d[1], "bytes": os.path.getsize(out)}

    print("== archive stills (from PDF) ==")
    pdf = os.path.join(SRC, PDF_NAME)
    if os.path.exists(pdf):
        try:
            from pypdf import PdfReader
        except ImportError:
            print("  !! pypdf not installed; skipping archive stills")
            PdfReader = None
        if PdfReader:
            reader = PdfReader(pdf)
            wanted = {}
            for slug, (page, idx) in PDF_IMAGES.items():
                wanted.setdefault(page, []).append((idx, slug))
            with tempfile.TemporaryDirectory() as tmp:
                for page, entries in sorted(wanted.items()):
                    images = reader.pages[page - 1].images
                    for idx, slug in entries:
                        out = os.path.join(IMAGE_DIR, slug + ".jpg")
                        if not FORCE and os.path.exists(out):
                            print(f"  == {slug}.jpg (cached)")
                        else:
                            if idx >= len(images):
                                print(f"  !! page {page} has no image {idx}")
                                continue
                            raw = os.path.join(tmp, f"{slug}.{images[idx].name.split('.')[-1]}")
                            with open(raw, "wb") as fh:
                                fh.write(images[idx].data)
                            print(f"  -> {slug}.jpg", flush=True)
                            if not downscale(raw, out,
                                             BOARD_MAX if slug in BOARDS else IMAGE_MAX):
                                print(f"  !! convert failed: {slug}")
                                continue
                        d = dims(out)
                        if d:
                            manifest[slug] = {"w": d[0], "h": d[1],
                                              "bytes": os.path.getsize(out)}

        # the full portfolio book, offered as a download
        book = os.path.join(ASSETS, "Yingxuan-Ma-Portfolio-2026.pdf")
        if FORCE or not os.path.exists(book):
            shutil.copy2(pdf, book)
            print(f"  -> Yingxuan-Ma-Portfolio-2026.pdf ({os.path.getsize(book)//1048576} MB)")
    else:
        print(f"  !! missing {PDF_NAME}")

    # drop assets whose slug is no longer registered above, so renaming a
    # source does not leave the old transcode behind
    known = set(VIDEOS) | set(IMAGES) | set(PDF_IMAGES)
    for folder in (VIDEO_DIR, POSTER_DIR, IMAGE_DIR):
        for name in sorted(os.listdir(folder)):
            slug, _ = os.path.splitext(name)
            if slug not in known:
                os.remove(os.path.join(folder, name))
                print(f"  xx removed stale {os.path.basename(folder)}/{name}")

    # aspect ratios are inlined as a script rather than fetched, so the site
    # still works when index.html is opened straight off disk (file://)
    dims_path = os.path.join(ASSETS, "media-dimensions.js")
    with open(dims_path, "w") as fh:
        fh.write("// generated by tools/build-assets.py - do not edit\n")
        fh.write("window.MEDIA_DIMS = ")
        json.dump(manifest, fh, indent=1, sort_keys=True)
        fh.write(";\n")

    total = sum(v.get("bytes", 0) for v in manifest.values())
    print(f"\n{len(manifest)} assets, {total/1048576:.1f} MB total")
    print(f"wrote {os.path.relpath(dims_path, ROOT)}")


if __name__ == "__main__":
    main()

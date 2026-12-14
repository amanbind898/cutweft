"""
Cut out a generated asset (owner's rule: generate on PURE WHITE, then remove the white).
  python scripts/cutout.py <dest.png>            → takes the newest Gemini_Generated_Image*.png from Downloads
  python scripts/cutout.py <dest.png> <src.png>  → explicit source
  add --plate        to only move/trim a full-scene image (no background removal)
  add --rembg        to remove arbitrary non-white backgrounds via danielgatis/rembg
  add --keep-bounds  with --rembg, preserve original canvas dimensions for pixel-aligned 2.5D layers
Removes white by flood-filling from the image border (tolerance 28), so white INSIDE the subject (eyes, shirts) stays.
Feathers the edge 1 px, trims to the subject + 12 px margin. Moves the source out of Downloads (into _used/).
"""
import glob, os, shutil, sys
from collections import deque
from PIL import Image, ImageFilter

args = [a for a in sys.argv[1:] if not a.startswith("--")]
plate = "--plate" in sys.argv
use_rembg = "--rembg" in sys.argv
keep_bounds = "--keep-bounds" in sys.argv
dest = args[0]
dl = os.path.join(os.path.expanduser("~"), "Downloads")
src = args[1] if len(args) > 1 else max(glob.glob(os.path.join(dl, "Gemini_Generated_Image*.png")), key=os.path.getmtime)

im = Image.open(src).convert("RGBA")
mode_label = "plate" if plate else ("rembg" if use_rembg else "cut out")
if use_rembg and not plate:
    try:
        from rembg import remove
    except ImportError as exc:
        raise SystemExit("rembg is not installed. Run: pip install -r requirements-toolkit.txt") from exc
    im = remove(im)
    if not keep_bounds:
        bb = im.getchannel("A").getbbox()
        if bb:
            w, h = im.size
            m = 12
            im = im.crop((max(0, bb[0] - m), max(0, bb[1] - m), min(w, bb[2] + m), min(h, bb[3] + m)))
elif not plate:
    w, h = im.size
    px = im.load()
    TOL = 28
    def white(x, y):
        r, g, b, _ = px[x, y]
        return r > 255 - TOL and g > 255 - TOL and b > 255 - TOL
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i] or not white(x, y):
            continue
        seen[i] = 1
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    alpha = Image.frombytes("L", (w, h), bytes(0 if s else 255 for s in seen))
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))  # eat the 1px white fringe, soften
    im.putalpha(alpha)
    bb = alpha.getbbox()
    if bb:
        m = 12
        im = im.crop((max(0, bb[0] - m), max(0, bb[1] - m), min(w, bb[2] + m), min(h, bb[3] + m)))

os.makedirs(os.path.dirname(dest) or ".", exist_ok=True)
im.save(dest)
used = os.path.join(dl, "_used"); os.makedirs(used, exist_ok=True)
if os.path.dirname(os.path.abspath(src)) == os.path.abspath(dl):
    shutil.move(src, os.path.join(used, os.path.basename(src)))
print(f"saved {dest} {im.size} ({mode_label}) from {os.path.basename(src)}")

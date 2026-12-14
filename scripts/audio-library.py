"""List local audio or link an existing installation into the shared library."""
from argparse import ArgumentParser
from pathlib import Path
import os

PUBLIC = Path(__file__).resolve().parents[1] / "public"
LIB = PUBLIC / "audio"
EXTENSIONS = {".mp3", ".wav", ".ogg", ".flac", ".aac", ".m4a", ".opus"}


def migrate():
    pending = {}
    for source in sorted((PUBLIC / "sfx").glob("**/*")) + [PUBLIC / "url-shortener/music.mp3"]:
        if not source.is_file():
            continue
        if source in (PUBLIC / "sfx/bg-music.mp3", PUBLIC / "url-shortener/music.mp3"):
            dest = LIB / "music/logic-loop.mp3"
        elif source.suffix.lower() in EXTENSIONS:
            dest = LIB / "sfx" / source.relative_to(PUBLIC / "sfx")
        elif source.suffix.lower() in {".md", ".txt"}:
            dest = LIB / "licenses/studio" / source.relative_to(PUBLIC / "sfx")
        else:
            continue
        existing = pending.get(dest, dest)
        if existing.exists():
            if not existing.samefile(source) and existing.read_bytes() != source.read_bytes():
                raise SystemExit(f"Conflict at {dest} for {source}. No files linked.")
            continue
        pending[dest] = source
    for dest, source in pending.items():
        dest.parent.mkdir(parents=True, exist_ok=True)
        os.link(source, dest)
        print("Linked", dest.relative_to(PUBLIC).as_posix())


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--init", action="store_true", help="Create empty library folders")
    parser.add_argument("--link", action="store_true", help="Hard-link legacy local audio without overwriting")
    parser.add_argument("--list", action="store_true", help="List playable public-relative paths")
    args = parser.parse_args()
    if args.init:
        for name in ("music", "sfx", "licenses"):
            (LIB / name).mkdir(parents=True, exist_ok=True)
    if args.link:
        migrate()
    if args.list or not (args.init or args.link):
        files = sorted(f for f in LIB.rglob("*") if f.is_file() and f.suffix.lower() in EXTENSIONS)
        for f in files:
            print(f.relative_to(PUBLIC).as_posix())
        print(f"{len(files)} audio files")

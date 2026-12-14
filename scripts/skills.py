"""Search studio skills and check local links. Requires PyYAML."""
import argparse
from collections import Counter
from pathlib import Path
import re
import sys
from textwrap import shorten

try:
    import yaml
except ImportError:
    sys.exit("PyYAML required. Alternatively open .agents/skills/video-story-pipeline/references/resource-map.md.")

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / ".agents/skills"
GROUPS = {
    "story": "video-story-pipeline educational-video-quality story-led-explainer vox-explainer",
    "direction": "cutout-worlds trace-the-flow motion-design-studio",
    "production": "new-short voice render-publish",
    "youtube": "yt-edit yt-package yt-retention yt-seo",
    "maverick": "minimal-graphics stick-figure breakdown map-route graph zachdfilms",
}

def group(path, name):
    folder = path.relative_to(BASE).parts[0]
    if name == "reverse-any-video":
        return "hyperframes"
    if folder.startswith("mengto-"):
        return folder
    for prefix in ("remotion", "hyperframes"):
        if folder.startswith(prefix):
            return prefix
    return next((k for k, names in GROUPS.items() if name in names.split()), "other")

def links(path, body):
    # Check relative file links, excluding sample code and URL placeholders.
    body = re.sub(r"(?ms)^\x60{3}.*?^\x60{3}[^\n]*", "", body)
    for dest in re.findall(r"\]\(([^\s)#]+)", body):
        if ":" in dest or dest.startswith("/") or not Path(dest).suffix:
            continue
        target = (path.parent / dest).resolve()
        if not target.is_relative_to(ROOT) or not target.is_file():
            yield f"{path.relative_to(ROOT)}: missing {dest}"

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("terms", nargs="*", help="Search names, paths and descriptions")
    parser.add_argument("--group", help="Filter by a group printed in the summary")
    parser.add_argument("--check", action="store_true", help="Check metadata and links")
    parser.add_argument("--all", action="store_true", help="List all paths")
    args = parser.parse_args()
    entries, errors, seen = [], [], {}
    for path in sorted(BASE.rglob("SKILL.md")):
        text = path.read_text(encoding="utf-8-sig")
        parts = re.split(r"(?m)^---[ \t]*$", text, maxsplit=2)
        if len(parts) != 3 or parts[0].strip():
            errors.append(f"{path}: missing front matter")
            continue
        try:
            fields = yaml.safe_load(parts[1])
            name, desc = fields["name"], fields["description"]
            if not all(isinstance(x, str) and x.strip() for x in (name, desc)):
                raise ValueError("expected a name and description")
        except (yaml.YAMLError, TypeError, KeyError, ValueError) as exc:
            errors.append(f"{path}: {exc}")
            continue
        if len(desc) > 1024:
            errors.append(f"{path}: shorten description to 1024 characters or fewer")
        if name.casefold() in seen:
            errors.append(f"{path}: duplicate name from {seen[name.casefold()]}")
        seen[name.casefold()] = path
        entries.append((group(path, name), name, path.relative_to(ROOT).as_posix(), desc))
        if args.check:
            errors.extend(links(path, parts[2]))
    if not entries:
        errors.append("No skill entries found")
    if args.check:
        for path in [ROOT/"AGENTS.md", BASE/"video-story-pipeline/references/resource-map.md",
                     BASE/"maverick-animation.md"]:
            errors.extend(links(path, path.read_text(encoding="utf-8-sig")))
        print(f"{len(entries)} skills checked, {len(errors)} problems")
    if args.group or args.terms or args.all:
        words = " ".join(args.terms).casefold().split()
        matches = []
        for category, name, path, desc in entries:
            if args.group and args.group != category:
                continue
            if all(w in f"{name} {path} {desc}".casefold() for w in words):
                matches.append((-sum(w in name.casefold() for w in words),name,path,desc))
        for _,name,path,desc in sorted(matches):
            print(f"{name}  {path}\n  {shorten(desc, width=125)}")
        if not matches:
            print("No matches. Run without arguments to see available groups.")
    elif not args.check:
        print(f"{len(entries)} local skills. Use --group NAME, a search term, --all or --check.")
        for k,n in sorted(Counter(e[0] for e in entries).items()):
            print(f"{k:26} {n:3}")
    for error in errors:
        print(error,file=sys.stderr)
    return int(bool(errors))

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())

"""Check staged content without displaying matched values. Run from the project root."""
import re
import subprocess
from pathlib import PurePosixPath

checks = {
    "absolute user path": r"(?i)\b[a-z]:[\\/]+[a-z0-9_.-]+|/(?:Users|home)/[\w.-]+/",
    "credential": r"gh[pousr]_[\w]{25,}|github_pat_[\w]{30,}|sk[-_][\w-]{25,}|AIza[\w-]{32,}|-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----",
    "account value": r"(?im)^\s*\w*(?:API_KEY|VOICE_ID|PASSWORD|ACCESS_TOKEN)[ \t]*=[ \t]*['\x22]?[a-z0-9_-]{8,}",
    "personal email": r"(?i)[\w.+-]+@(?:gmail|outlook|hotmail|icloud|yahoo)\.com\b",
    "private link": r"docs\.google\.com/(?:spreadsheets|document)/d/[\w-]{18,}",
}
entries = subprocess.check_output(["git", "ls-files", "--stage", "-z"]).split(b"\0")
issues = []
with subprocess.Popen(["git", "cat-file", "--batch"], stdin=subprocess.PIPE, stdout=subprocess.PIPE) as proc:
    for entry in filter(None, entries):
        metadata, name = entry.decode().split("\t", 1)
        mode, oid, stage = metadata.split()
        path = PurePosixPath(name)
        if stage != "0" or mode not in {"100644", "100755"}:
            issues.append((name, "unexpected index entry"))
            continue
        if (name.startswith(("public/", ".agents/teamwork/")) and name != "public/.gitkeep"
                or path.name.startswith(".env") and path.name != ".env.example"
                or path.suffix.lower() in {".pem", ".key", ".pfx", ".mp3", ".wav", ".mp4", ".mov", ".zip"}):
            issues.append((name, "local file"))
        proc.stdin.write((oid + "\n").encode())
        proc.stdin.flush()
        size = int(proc.stdout.readline().split()[2])
        content = proc.stdout.read(size)
        assert proc.stdout.read(1) == b"\n"
        if b"\0" in content:
            if name != ".agents/skills/zachdfilms/assets/fonts/ArchivoBlack-Regular.ttf":
                issues.append((name, "review binary"))
            continue
        text = content.decode("utf-8-sig")
        for reason, pattern in checks.items():
            if re.search(pattern, text):
                issues.append((name, reason))
    proc.stdin.close()
for name, reason in issues:
    print(f"{name}: {reason}")
print(f"{len(entries)-1} staged files, {len(issues)} findings")
raise SystemExit(bool(issues))

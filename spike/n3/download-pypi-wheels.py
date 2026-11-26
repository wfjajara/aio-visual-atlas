#!/usr/bin/env python3
"""Download compatible official PyPI wheels with curl; Python SSL is not required."""
import json
import subprocess
import sys
from pathlib import Path
from pip._vendor.packaging.specifiers import SpecifierSet
from pip._vendor.packaging.version import Version

wheelhouse = Path(sys.argv[1])
wheelhouse.mkdir(parents=True, exist_ok=True)
meta_dir = wheelhouse / "metadata"
meta_dir.mkdir(exist_ok=True)

def fetch_json(name):
    target = meta_dir / (name + ".json")
    url = "https://pypi.org/pypi/" + name + "/json"
    subprocess.run(["curl.exe", "-fL", url, "-o", str(target)], check=True)
    return json.loads(target.read_text(encoding="utf-8"))

def latest_wheel(data, constraint, suffix):
    candidates = []
    spec = SpecifierSet(constraint)
    for version_text, files in data["releases"].items():
        try:
            version = Version(version_text)
        except Exception:
            continue
        if version not in spec:
            continue
        for item in files:
            filename = item["filename"]
            if filename.endswith(suffix) and item.get("yanked") is not True:
                candidates.append((version, item))
    if not candidates:
        raise RuntimeError("No compatible wheel found: " + data["info"]["name"] + " " + constraint + " " + suffix)
    return max(candidates, key=lambda pair: pair[0])[1]

playwright = fetch_json("playwright")
pw_version = Version(playwright["info"]["version"])
pw_wheel = latest_wheel(playwright, "==" + str(pw_version), "py3-none-win_amd64.whl")
requirements = playwright["info"].get("requires_dist") or []
constraints = {"greenlet": ">=3.1.1,<4.0.0", "pyee": ">=13,<14"}
for requirement in requirements:
    lower = requirement.lower()
    if lower.startswith("greenlet") and "win32" in lower:
        constraints["greenlet"] = requirement.split(";", 1)[0].split(" ", 1)[0].replace("greenlet", "")
    if lower.startswith("pyee"):
        constraints["pyee"] = requirement.split(";", 1)[0].split(" ", 1)[0].replace("pyee", "")

packages = [
    ("playwright", pw_wheel),
    ("greenlet", latest_wheel(fetch_json("greenlet"), constraints["greenlet"], "cp313-cp313-win_amd64.whl")),
    ("pyee", latest_wheel(fetch_json("pyee"), constraints["pyee"], "py3-none-any.whl")),
    ("typing_extensions", latest_wheel(fetch_json("typing_extensions"), ">=4", "py3-none-any.whl")),
]
for name, item in packages:
    destination = wheelhouse / item["filename"]
    print("Baixando " + item["filename"], flush=True)
    subprocess.run(["curl.exe", "-fL", item["url"], "-o", str(destination)], check=True)
print("WHEELHOUSE_OK")

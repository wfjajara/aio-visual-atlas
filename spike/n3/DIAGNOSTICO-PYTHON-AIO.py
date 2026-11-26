import os
import sys
from pathlib import Path
import importlib.util

def line(label, value):
    print(f"{label}: {value}")

print("=" * 72)
line("VERSION", sys.version.replace("\n", " "))
line("EXECUTABLE", sys.executable)
line("PREFIX", sys.prefix)
line("BASE_PREFIX", sys.base_prefix)
line("CWD", os.getcwd())
for key in ("PYTHONHOME", "PYTHONPATH", "PYTHONUSERBASE", "VIRTUAL_ENV"):
    line(key, os.environ.get(key, "<not set>"))

stdlib = Path(sys.base_prefix) / "Lib"
html_dir = stdlib / "html"
entities = html_dir / "entities.py"
line("EXPECTED_STDLIB", stdlib)
line("HTML_DIR_EXISTS", html_dir.exists())
line("ENTITIES_FILE_EXISTS", entities.is_file())
if html_dir.exists():
    line("HTML_DIR_FILES", ", ".join(sorted(p.name for p in html_dir.iterdir())))

try:
    spec = importlib.util.find_spec("html")
    line("HTML_SPEC_ORIGIN", None if spec is None else spec.origin)
    line("HTML_SPEC_PATHS", None if spec is None else spec.submodule_search_locations)
except Exception as exc:
    line("HTML_SPEC_ERROR", repr(exc))

try:
    import html
    line("HTML_IMPORTED_FROM", getattr(html, "__file__", "<no file>"))
    import html.entities
    line("HTML_ENTITIES_IMPORTED_FROM", html.entities.__file__)
    line("HTML_ENTITIES_IMPORT", "PASS")
except Exception as exc:
    line("HTML_ENTITIES_IMPORT", "FAIL: " + repr(exc))

try:
    import pip
    line("PIP_IMPORTED_FROM", getattr(pip, "__file__", "<no file>"))
except Exception as exc:
    line("PIP_IMPORT", "FAIL: " + repr(exc))

try:
    spec = importlib.util.find_spec("pip")
    line("PIP_SPEC_ORIGIN", None if spec is None else spec.origin)
except Exception as exc:
    line("PIP_SPEC_ERROR", repr(exc))

print("=" * 72)

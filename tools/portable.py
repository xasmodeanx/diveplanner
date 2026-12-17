"""Build a standalone, local review copy from public application files only."""
from base64 import b64encode
from html import escape
from pathlib import Path
from sys import argv
import json
import re

root = Path(__file__).resolve().parent.parent
if len(argv) != 2:
    raise SystemExit("Usage: python3 tools/portable.py /path/outside/project/Juniper.html")
dest = Path(argv[1]).resolve()
if root in dest.parents or dest.suffix != ".html":
    raise SystemExit("Choose an .html file outside this checkout.")


def read(name):
    return (root / name).read_text(encoding="utf-8")


def script(name):
    code = read(name)
    assert "</script" not in code.lower()
    return "<script>\n" + code + "\n</script>"


page = read("index.html")
styles = read("style.css")
for portrait in ("assets/buddies.webp", "assets/divers.webp"):
    # Cache versions belong to the hosted URL only, never to the embedded bytes.
    encoded = b64encode((root / portrait).read_bytes()).decode("ascii")
    pattern = re.escape(portrait) + r'(?:\?v=[0-9.]+)?(?=")'
    page, count = re.subn(pattern, "data:image/webp;base64," + encoded, page)
    assert count == 1
for name, kind in (("assets/field.svg", "svg+xml"), ("assets/bubbles.webp", "webp")):
    encoded = b64encode((root / name).read_bytes()).decode("ascii")
    pattern = re.escape(name) + r"(?:\?v=[0-9.]+)?(?=['\"])"
    styles, count = re.subn(pattern, f"data:image/{kind};base64,{encoded}", styles)
    assert count == 1
for name in ("assets/lake.svg", "assets/flag.svg"):
    page = re.sub(re.escape(name) + r"(?:\?v=[0-9.]+)?", "data:image/svg+xml;base64," +
                        b64encode((root / name).read_bytes()).decode("ascii"), page)
page = re.sub(r'<link rel="stylesheet" href="style\.css(?:\?v=[0-9.]+)?"\s*/?>',
              lambda _: "<style>" + styles + "</style>", page)
page = re.sub(r'<script src="((?:vendor|src)/[a-z.]+)(?:\?v=[0-9.]+)?"></script>',
              lambda m: script(m[1]), page)
notes = "".join(escape(read("vendor/" + key + "-LICENSE.txt"))
                for key in ("lucide", "three", "qrcode"))
# Reuse the graphics manifest, so the file and hosted editions stay in sync.
modules = json.loads(re.search(r'<script id="scene-modules"[^>]*>(.*?)</script>', page, re.S)[1])
assert all(re.fullmatch("[a-z]+", name) for name in modules)
extra = script("src/field.js") + script("vendor/three.min.js") + script("vendor/OrbitControls.js")
extra += "".join(script("src/" + name + ".js") for name in modules)
# The UI script starts optional scene loading. Define dependencies before it.
marker = "<script>\n" + read("src/app.js")
assert marker in page
page = page.replace(marker, extra + marker, 1).replace(
    "</body>", "<template>" + notes + "</template>\n</body>")
assert '<script src=' not in page and 'href="style.css' not in page
with dest.open("x", encoding="utf-8") as handle:
    handle.write(page)
print(dest)

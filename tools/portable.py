"""Build a standalone, local review copy from public application files only."""
from base64 import b64encode
from html import escape
from pathlib import Path
from sys import argv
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
for name in ("assets/lake.svg", "assets/flag.svg"):
    page = page.replace(name, "data:image/svg+xml;base64," +
                        b64encode((root / name).read_bytes()).decode("ascii"))
page = re.sub(r'<link rel="stylesheet" href="style.css"\s*/?>',
              lambda _: "<style>" + read("style.css") + "</style>", page)
page = re.sub(r'<script src="((?:vendor|src)/[a-z.]+)"></script>',
              lambda m: script(m[1]), page)
notes = "".join(escape(read("vendor/" + key + "-LICENSE.txt"))
                for key in ("lucide", "three"))
extra = "".join(script(name) for name in
                ("vendor/three.min.js", "vendor/OrbitControls.js", "src/scene.js"))
# The UI script starts optional scene loading. Define dependencies before it.
marker = "<script>\n" + read("src/app.js")
assert marker in page
page = page.replace(marker, extra + marker, 1).replace(
    "</body>", "<template>" + notes + "</template>\n</body>")
assert '<script src=' not in page and 'href="style.css"' not in page
with dest.open("x", encoding="utf-8") as handle:
    handle.write(page)
print(dest)

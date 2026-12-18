"""Build or check an isolated static site and a holding page. No publication."""
from hashlib import sha256
from pathlib import Path
import argparse
import json
import os
import subprocess

ROOT = Path(__file__).resolve().parents[1]
# Review additions here. No recursive copy, source maps, local files or test data.
FILES = (
    "index.html", "style.css", "LICENSE",
    *(f"src/{name}.js" for name in (
        "adventure", "app", "basin", "conditions", "juniper", "guide", "instrument", "world", "atlas", "compass", "lens", "pixels", "sound", "crew", "field", "geography", "grid", "habitat", "journey", "lake",
        "estimates", "calculators", "nitrogen", "limits", "review", "itinerary", "legs", "budget", "scenario", "outing", "team", "profile", "cove", "replay", "gas", "comparison", "planner", "presenter", "scene", "scenery", "session", "shore", "site", "terrain",
        "wreck",
    )),
    "assets/divers.webp", "assets/buddies.webp", "assets/bubbles.webp", "assets/field.svg",
    "assets/flag.svg", "assets/lake.svg",
    "vendor/qrcode.js", "vendor/qrcode-LICENSE.txt", "vendor/OrbitControls.js", "vendor/icons.js", "vendor/three.min.js",
    "vendor/three-LICENSE.txt", "vendor/lucide-LICENSE.txt",
)


def inputs():
    paths = {f"site/{name}": ROOT / name for name in FILES}
    paths["hold/index.html"] = ROOT / "tools" / "hold.html"
    generator = [ROOT / name for name in ("compare.html", "tools/compare.html", "tools/compare.cjs", "tools/engines.cjs", "tools/engine.ndjson", "tools/pressure.cjs", "tools/snapshots.cjs", "tools/matrix.cjs", "tools/timing.cjs", "tools/smoothing.cjs")]
    for path in [*paths.values(), *generator]:
        if path.resolve() != path or not path.is_file():
            raise ValueError(f"Expected a regular source file at {path}")
    return paths


def stage(folder, check, preview=False):
    """Compare package bytes with this exact checkout, including file names."""
    resolved = folder.resolve()
    folder = Path(os.path.abspath(folder))
    if resolved != folder or folder == ROOT or ROOT in folder.parents:
        raise ValueError("Use a fresh directory outside the project without symbolic links")
    paths = inputs()
    if not check:
        folder.mkdir(mode=0o700)
    elif not folder.is_dir():
        raise ValueError("Missing stage")
    files = {name: path.read_bytes() for name, path in paths.items()}
    # JB-086. Fixed synthetic generator only. The build accepts no log path.
    files["site/compare.html"] = subprocess.check_output(
        ["node", str(ROOT / "tools" / "compare.cjs")],
        cwd=ROOT, stdin=subprocess.DEVNULL, env={"PATH": os.environ["PATH"]},
    )
    # JB-124. Production Pages serves the checked-in root without a Node build.
    if files["site/compare.html"] != (ROOT / "compare.html").read_bytes():
        raise ValueError("Invalid comparison trace or stale compare.html. Rebuild with tools/compare.cjs")
    files["site/.nojekyll"] = b""
    if preview:
        # JB-123. These entry points belong only to the original test host.
        redirect = ROOT / "tools" / "redirect.html"
        if redirect.resolve() != redirect or not redirect.is_file():
            raise ValueError("Expected a regular redirect template")
        page = redirect.read_bytes()
        for prefix in ("beta9", "beta10"):
            for name in ("index.html", "compare.html"):
                files[f"site/{prefix}/{name}"] = page
        files["site/offline.html"] = page
    manifest = {name: sha256(data).hexdigest() for name, data in files.items()}
    files["manifest.json"] = (json.dumps(manifest, indent=2, sort_keys=True) + "\n").encode()
    if not check:
        for name, data in files.items():
            target = folder / name
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open("xb") as handle:
                handle.write(data)
    expected = set(files)
    for name in files:
        expected.update(d.as_posix() for d in Path(name).parents if d != Path("."))
    actual = set()
    for path in folder.rglob("*"):
        name = path.relative_to(folder).as_posix()
        if path.is_symlink() or name not in expected:
            raise ValueError(f"Unexpected path {name}")
        if name in files:
            if not path.is_file() or path.read_bytes() != files[name]:
                raise ValueError(f"Changed file {name}")
        elif not path.is_dir():
            raise ValueError(f"Expected directory {name}")
        actual.add(name)
    if actual != expected:
        raise ValueError(f"Missing paths {sorted(expected - actual)}")
    print("Verified static package", sha256(files["manifest.json"]).hexdigest())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--check", action="store_true", help="read-only comparison")
    parser.add_argument("--preview", action="store_true", help="include retired testing addresses")
    args = parser.parse_args()
    try:
        stage(args.folder, args.check, args.preview)
    except (OSError, ValueError) as error:
        parser.error(str(error))

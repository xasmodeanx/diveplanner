"""Export the review crop from the 2023 Reclamation Pueblo DEM (Pillow required)."""
import base64
import json
import hashlib
import sys
from PIL import Image

# Known size of the full survey exceeds Pillow's default warning threshold.
Image.MAX_IMAGE_PIXELS = 110000000
with Image.open(sys.argv[1]) as dem:
    if sys.argv[2:] == ["--basin"]:
        # Every fourth cell, aligned with all four corners of the detailed tile.
        area = dem.crop((9529, 4656, 10670, 5541))
        samples = [round((area.getpixel((i, j)) - 4800) * 100)
                   for j in range(0, area.height, 4) for i in range(0, area.width, 4)]
        raw = b"".join(v.to_bytes(2, "little", signed=True) for v in samples)
        if hashlib.sha256(raw).hexdigest() != "17796bb89592626f755cdb3a81215ee1002376b22cf66d9ac7f23f7959ba8f77":
            raise ValueError("Check DEM edition, units and outer crop")
        print("// Reclamation RISE 133939. Generated with tools/extract_grid.py --basin.")
        print("globalThis.JuniperBasin = '" + base64.b64encode(raw).decode("ascii") + "';")
        sys.exit(0)
    if sys.argv[2:]:
        raise SystemExit("Usage: extract_grid.py project-dem.tif [--basin]")
    tile = dem.crop((9989, 4956, 10210, 5141))
    values = [round((v - 4800) * 100) for v in tile.get_flattened_data()]
if min(values) != -2899 or max(values) != 10250:
    raise ValueError('Check DEM edition, units and crop')
payload = b''.join(v.to_bytes(2, 'little', signed=True) for v in values)
data = dict(nx=221, nz=185, x=-760.5776082612574, z=-637.3850753536681,
            heights=base64.b64encode(payload).decode('ascii'))
print('// Reclamation RISE 133939. See docs/TERRAIN.md and tools/extract_grid.py.')
print('globalThis.JuniperGrid = Object.freeze(' + json.dumps(data, separators=(',', ':')) + ');')

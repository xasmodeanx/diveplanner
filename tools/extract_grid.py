"""Export the review crop from the 2023 Reclamation Pueblo DEM (Pillow required)."""
import base64
import json
import sys
from PIL import Image

# Known size of the full survey exceeds Pillow's default warning threshold.
Image.MAX_IMAGE_PIXELS = 110000000
with Image.open(sys.argv[1]) as dem:
    tile = dem.crop((10061, 5028, 10206, 5137))
    values = [round((v - 4800) * 100) for v in tile.get_flattened_data()]
if min(values) != -2892 or max(values) != 8870:
    raise ValueError('Check DEM edition, units and crop')
payload = b''.join(v.to_bytes(2, 'little', signed=True) for v in values)
data = dict(nx=145, nz=109, x=-400.5776082612574, z=-277.38507535366807,
            heights=base64.b64encode(payload).decode('ascii'))
print('// Reclamation RISE 133939. See docs/TERRAIN.md and tools/extract_grid.py.')
print('globalThis.JuniperGrid = Object.freeze(' + json.dumps(data, separators=(',', ':')) + ');')

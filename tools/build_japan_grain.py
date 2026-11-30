# Writes video/src/japan/grain/grain-0..5.png: tiles of film grain (soft,
# mid-grey noise) that the Japan edit lays over every frame in overlay mode,
# a different tile and offset each frame.
#
#   python3 -I tools/build_japan_grain.py video/src/japan
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

out = Path(sys.argv[1]) / 'grain'
out.mkdir(exist_ok=True)
rng = np.random.default_rng(2026)
for i in range(6):
    n = rng.normal(0, 1, (512, 512))
    im = Image.fromarray(np.uint8(np.clip(128 + n * 38, 0, 255)), 'L')
    im = im.filter(ImageFilter.GaussianBlur(0.6))
    im.save(out / f'grain-{i}.png', optimize=True)
print('wrote', len(list(out.glob('*.png'))), 'tiles')

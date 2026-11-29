import json, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageOps

# Photos for the Japan edit, taken from FRAELA_JAPAN_By_Outfit.pdf (one photo
# per page, 1800x2400). Each page in video/src/japan/photos.json is written as
# photos/NNN.webp, 1350 px on its short side, and photos.ts is rewritten to
# import them. "flip" mirrors a front-camera selfie so signs read the right
# way round.
#
#   python3 -I tools/build_japan_photos.py FRAELA_JAPAN_By_Outfit.pdf video/src/japan
pdf, out = sys.argv[1], Path(sys.argv[2])
spec = json.loads((out / 'photos.json').read_text())
(out / 'photos').mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    for item in spec:
        page = item['page']
        subprocess.run(['pdfimages', '-j', '-f', str(page), '-l', str(page), pdf, f'{tmp}/x'], check=True)
        src = sorted(Path(tmp).glob('x-*'))[0]
        im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
        src.unlink()
        if item.get('flip'):
            im = ImageOps.mirror(im)
        k = 1350 / min(im.size)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        im.save(out / 'photos' / f'{page:03d}.webp', quality=82, method=6)
        print(page, im.size)
pages = [item['page'] for item in spec]
lines = ['// Written by tools/build_japan_photos.py from photos.json. Do not edit.']
lines += [f'import p{p:03d} from "./photos/{p:03d}.webp";' for p in pages]
lines += ['', '// A photo by its page in FRAELA_JAPAN_By_Outfit.pdf.', 'export const PHOTOS: Record<number, string> = {']
lines += [f'  {p}: p{p:03d},' for p in pages]
lines += ['};', '']
(out / 'photos.ts').write_text('\n'.join(lines))

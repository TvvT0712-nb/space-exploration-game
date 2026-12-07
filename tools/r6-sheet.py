# Build the judge's contact sheet: cover 768x480 on top, 3 smaller cells
# beneath, never enlarged — the exact layout RULES.txt describes.
# Usage: python3 tools/r6-sheet.py <shots-dir> <out.jpg>
import sys, os
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
names = ['1-cover.jpg', '2-scan.jpg', '3-discovery.jpg', '4-end.jpg']
cover = Image.open(os.path.join(src, names[0])).convert('RGB').resize((768, 480), Image.LANCZOS)
cw, ch = 250, 156
sheet = Image.new('RGB', (768, 480 + 8 + ch), (5, 7, 15))
sheet.paste(cover, (0, 0))
for i, n in enumerate(names[1:]):
    cell = Image.open(os.path.join(src, n)).convert('RGB').resize((cw, ch), Image.LANCZOS)
    sheet.paste(cell, (i * (cw + 9), 480 + 8))
sheet.save(out, quality=88)
print('wrote', out, sheet.size)

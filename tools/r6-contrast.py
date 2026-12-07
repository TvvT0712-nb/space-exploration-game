# Contrast + clip measurement on the v5 screenshots (PIL).
# Samples the background pixels beside/behind each text element and
# computes the WCAG ratio against the text color the code uses.
import json, sys, os
from PIL import Image

ROOT = os.path.expanduser('~/workspace/makefun/space-exploration-entry/screenshots')

def lum(rgb):
    def ch(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)

def ratio(fg, bg):
    l1, l2 = lum(fg), lum(bg)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)

def median_px(img, box):
    px = list(img.crop(box).getdata())
    px.sort()
    return px[len(px) // 2]

def dark_half_median(img, box):
    # inside a dark pill with light glyphs: the darker half is the pill
    px = sorted(img.crop(box).getdata(), key=lambda p: sum(p))
    half = px[:len(px) // 2]
    return tuple(sum(c[i] for c in half) // len(half) for i in range(3))

def light_half_median(img, box):
    px = sorted(img.crop(box).getdata(), key=lambda p: sum(p))
    half = px[len(px) // 2:]
    return tuple(sum(c[i] for c in half) // len(half) for i in range(3))

def check(name, imgfile, fg, bg, need=4.5):
    img = Image.open(os.path.join(ROOT, imgfile)).convert('RGB')
    r = ratio(fg, bg)
    print(f"{'PASS' if r >= need else 'FAIL'} {name}: {r:.2f}:1 (need {need}:1) fg={fg} bg={bg}")
    return r

# --- cover ---
img = Image.open(os.path.join(ROOT, '1-cover.jpg')).convert('RGB')
# ship label pill: dark pill behind YOU · KESTREL (~x580-700, y327-346)
bg = dark_half_median(img, (580, 327, 700, 346))
check('cover ship label (white on pill)', '1-cover.jpg', (255, 255, 255), bg)
# NAV pill on Kargath (~x770-850, y440-460), gold text
bg = dark_half_median(img, (770, 440, 850, 460))
check('cover NAV pill (gold on pill)', '1-cover.jpg', (255, 215, 94), bg)
# controls hint: sky just above the text line y~770, x 100-300
bg = median_px(img, (100, 762, 300, 772))
check('cover controls hint (light gray on sky)', '1-cover.jpg', (200, 215, 240), bg)
# leftmost bright pixel in the hint band (is the W clipped?)
band = img.crop((0, 770, 760, 795)).convert('L')
leftmost = None
for x in range(band.width):
    col = [band.getpixel((x, y)) for y in range(band.height)]
    if max(col) > 120:
        leftmost = x
        break
print('cover hint leftmost bright pixel x =', leftmost, '(text starts at x=18)')
# Kargath name: white on sky above planet (~x770-850, y320-335)
bg = median_px(img, (700, 318, 760, 332))
check('cover KARGATH name (white on sky)', '1-cover.jpg', (255, 255, 255), bg)
# subtitle: #8fb8e8 on top bar
bg = median_px(img, (18, 40, 200, 48))
check('cover subtitle (blue-gray on top bar)', '1-cover.jpg', (143, 184, 232), bg)

# --- scan ---
img = Image.open(os.path.join(ROOT, '2-scan.jpg')).convert('RGB')
bg = median_px(img, (700, 150, 780, 160))
check('scan SCANNING% (cyan on sky)', '2-scan.jpg', (125, 249, 255), bg)
# Halcyon blurb: the pill edges (clean pill pixels, no glyphs) left/right of
# the label chip. Effective blurb color is the 0.8-alpha text over the pill.
bg = dark_half_median(img, (717, 200, 730, 235))
bg2 = dark_half_median(img, (850, 200, 863, 235))
bg = tuple((bg[i] + bg2[i]) // 2 for i in range(3))
fg_eff = tuple(round(0.8 * c + 0.2 * bg[i]) for i, c in enumerate((220, 230, 250)))
check('scan HALCYON blurb (light on label pill)', '2-scan.jpg', fg_eff, bg)
# Halcyon name: white on sky above cap (~x740-840, y205-215)
bg = median_px(img, (700, 204, 740, 214))
check('scan HALCYON name (white on sky)', '2-scan.jpg', (255, 255, 255), bg)
# NAV pill on Halcyon ice (~x755-825, y290-310)
bg = dark_half_median(img, (755, 290, 825, 310))
check('scan NAV pill (gold on pill)', '2-scan.jpg', (255, 215, 94), bg)
# SCAN-400 DATA gold label under Halcyon (~x740-840, y440-455)
bg = median_px(img, (700, 438, 740, 452))
check('scan SCAN-400 DATA (gold on sky)', '2-scan.jpg', (255, 215, 94), bg)

# --- discovery ---
img = Image.open(os.path.join(ROOT, '3-discovery.jpg')).convert('RGB')
# banner: gold title on banner bg (~x560-720, y125-150); sample bg beside glyphs
bg = dark_half_median(img, (560, 125, 720, 150))
check('discovery banner title (gold on banner)', '3-discovery.jpg', (255, 215, 94), bg)
bg = dark_half_median(img, (560, 160, 720, 180))
check('discovery banner text (white on banner)', '3-discovery.jpg', (255, 255, 255), bg)
# log panel: gold discovery line on panel bg (~x1075-1255, y380-395)
bg = dark_half_median(img, (1075, 380, 1255, 395))
check('discovery log gold line (gold on panel)', '3-discovery.jpg', (255, 215, 94), bg)
# ship label pill
bg = dark_half_median(img, (580, 327, 700, 346))
check('discovery ship label (white on pill)', '3-discovery.jpg', (255, 255, 255), bg)

# --- end ---
img = Image.open(os.path.join(ROOT, '4-end.jpg')).convert('RGB')
bg = median_px(img, (500, 130, 560, 145))
check('end SURVEY COMPLETE (green on sky)', '4-end.jpg', (141, 255, 154), bg)
bg = median_px(img, (450, 190, 550, 205))
check('end subtitle (white on sky)', '4-end.jpg', (223, 233, 245), bg)
bg = dark_half_median(img, (620, 540, 700, 560))
check('end restart line (cyan on sky)', '4-end.jpg', (89, 216, 255), bg)

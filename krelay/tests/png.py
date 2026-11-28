import json, sys
from PIL import Image, ImageDraw
d = json.load(open(sys.argv[1])); S = 3; W = 128 * S + 12; H = 64 * S + 30
out = Image.new('RGB', (W * len(d) + 10 * (len(d) - 1), H), 'white'); dr = ImageDraw.Draw(out)
for k, r in enumerate(d):
    im = Image.new('RGB', (128 * S + 12, 64 * S + 12), (229, 224, 236)); px = im.load()
    for p in range(8):
        for x in range(128):
            b = r['lcd'][p * 128 + x]
            for bit in range(8):
                if b >> bit & 1:
                    for yy in range(S):
                        for xx in range(S): px[6 + x * S + xx, 6 + (p * 8 + bit) * S + yy] = (42, 33, 63)
    out.paste(im, (k * (W + 10), 18)); dr.text((k * (W + 10) + 4, 3), r['name'], fill=(0, 0, 0))
out.save(sys.argv[2])

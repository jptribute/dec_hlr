"""Compose 1920x1080 transparent art layers for the Lauri HLR design spread.

python3 compose_art.py  -> writes src/photos/art/<direction>_<slide>.png
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageOps

W = Path(__file__).resolve().parent.parent
KITS = W / 'src/photos/kits'
OUT = W / 'src/photos/art'
OUT.mkdir(parents=True, exist_ok=True)


def piece(path, width=None, height=None, flip=False, rot=0, alpha=1.0):
    im = Image.open(path).convert('RGBA')
    if flip:
        im = ImageOps.mirror(im)
    if rot:
        im = im.rotate(rot, expand=True, resample=Image.BICUBIC)
    if width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    elif height:
        im = im.resize((round(im.width * height / im.height), height), Image.LANCZOS)
    if alpha < 1:
        a = im.getchannel('A').point(lambda v: round(v * alpha))
        im.putalpha(a)
    return im


def canvas(parts, name):
    c = Image.new('RGBA', (1920, 1080), (0, 0, 0, 0))
    for im, (x, y) in parts:
        c.alpha_composite(im, (0, 0)) if False else c.paste(im, (x, y), im) if False else None
        layer = Image.new('RGBA', c.size, (0, 0, 0, 0))
        layer.paste(im, (x, y))
        c = Image.alpha_composite(c, layer)
    c.save(OUT / f'{name}.png')
    print('wrote', name)


def key_linen(img, linen=(243, 239, 234), lo=7, gain=7):
    """Soft-key a light linen background to transparency (watercolor petals keep their edges)."""
    rgb = img.convert('RGB')
    diff = ImageChops.difference(rgb, Image.new('RGB', rgb.size, linen))
    r, g, b = diff.split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), b)
    a = m.point(lambda v: max(0, min(255, (v - lo) * gain)))
    out = rgb.convert('RGBA')
    out.putalpha(a)
    return out


# --- A: Peony garden (from the Canva connector design DAHcroEmnTo) ---
P = W / 'canva/peony'
p3 = Image.open(P / 'page3.png')  # section card: clean corner clusters
scale = 1920 / 1600
tl = key_linen(p3.crop((0, 0, 600, 490)))          # top-left cluster
br = key_linen(p3.crop((1060, 300, 1600, 900)))    # bottom-right cluster
br.paste((0, 0, 0, 0), (0, 0, 135, 370))  # drop the tail of Canva's own title text
tl = tl.resize((round(tl.width * scale), round(tl.height * scale)), Image.LANCZOS)
br = br.resize((round(br.width * scale), round(br.height * scale)), Image.LANCZOS)
tl.save(KITS.parent / 'art' / 'peony_tl.png'); br.save(KITS.parent / 'art' / 'peony_br.png')
# Title: portrait is on the left in our layout, so mirror the Canva placement.
canvas([(ImageOps.mirror(tl), (1920 - tl.width, 0)), (ImageOps.mirror(br).resize((round(br.width * .8), round(br.height * .8))), (0, 1080 - round(br.height * .8)))], 'peony_title')
canvas([(tl, (0, 0)), (br, (1920 - br.width, 1080 - br.height))], 'peony_card')

# --- B: Bethany sunset ---
K = KITS / 'bethany-sunset'
grass = piece(K / '01.png', width=640)
fence = piece(K / '02.png', width=900, alpha=0.9)
gulls = piece(K / '06.png', width=380, alpha=0.85)
reeds = piece(K / '07.png', width=420, flip=True, alpha=0.9)
canvas([(fence, (520, 1080 - fence.height + 40)), (grass, (1920 - grass.width + 40, 1080 - grass.height + 30)),
        (reeds, (-120, 1080 - reeds.height + 40)), (gulls, (1500, 30))], 'sunset_title')
canvas([(fence, (300, 1080 - fence.height + 40)), (grass, (1920 - grass.width + 40, 1080 - grass.height + 30)),
        (reeds, (-120, 1080 - reeds.height + 40)), (gulls, (1450, 60))], 'sunset_card')

# --- C: Sixty and sparkling ---
K = KITS / 'sixty-and-sparkling'
conf = piece(K / '06.png', width=1500)
conf2 = piece(K / '11.png', width=560)
corner = piece(K / '05.png', width=300)
corner_bl = piece(K / '05.png', width=300, rot=180)
canvas([(conf, (420, -150)), (conf2, (-60, -170)), (corner, (1920 - 300, 0)), (corner_bl, (0, 1080 - corner_bl.height))], 'sparkle_title')
canvas([(conf, (210, -150)), (conf2, (-60, -170)), (corner, (1920 - 300, 0)), (corner_bl, (0, 1080 - corner_bl.height))], 'sparkle_card')

# --- D: Classy sixty ---
K = KITS / 'classy-sixty'
sixty = piece(K / '07.png', height=980, alpha=0.32)
vine = piece(K / '04.png', width=360, alpha=0.9)
canvas([(sixty, (1920 - sixty.width - 20, 40)), (vine, (1920 - 360, 1080 - vine.height))], 'classy_title')
canvas([(piece(K / '07.png', height=1000, alpha=0.22), (460, 40)), (vine, (1920 - 360, 1080 - vine.height))], 'classy_card')

# Note slide: the text runs wide, so keep the flowers small and in the corners.
canvas([(tl.resize((round(tl.width * .75), round(tl.height * .75))), (0, 0)),
        (br.resize((round(br.width * .6), round(br.height * .6))), (1920 - round(br.width * .6), 1080 - round(br.height * .6)))], 'peony_note')

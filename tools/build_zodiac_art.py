"""Build per-zodiac share cards (img/og/*.jpg, 1200x630) and phone wallpapers
(img/wall/*.jpg, 1080x2340) from the najeon artwork.

Run: python tools/build_zodiac_art.py   (requires Pillow)
"""
import os
from PIL import Image, ImageFilter, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES = ["rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"]
OG_W, OG_H = 1200, 630
WP_W, WP_H = 1080, 2340  # 9:19.5, common modern phone ratio


def og_card(src):
    """1200x571 dark najeon -> 1200x630. Extra height is filled with a blurred stretch of the art."""
    im = Image.open(src).convert("RGB")
    bg = im.resize((OG_W, OG_H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(24))
    top = (OG_H - im.height) // 2
    mask = Image.new("L", im.size, 255)
    fade = Image.linear_gradient("L").resize((im.width, 24))  # 0..255 top->bottom
    mask.paste(fade, (0, 0))
    mask.paste(fade.transpose(Image.FLIP_TOP_BOTTOM), (0, im.height - 24))
    bg.paste(im, (0, top), mask)
    return bg


def wallpaper(src):
    """700x700 bright najeon -> 1080x2340 pearl wallpaper, artwork sits in the middle (clock stays clear)."""
    im = Image.open(src).convert("RGB")
    s = WP_W / im.width
    art = im.resize((WP_W, round(im.height * s)), Image.LANCZOS)
    # background colour: average of the art's outer 6px ring
    ring = Image.new("L", art.size, 255)
    ring.paste(0, (6, 6, art.width - 6, art.height - 6))
    px = [p for p, m in zip(art.getdata(), ring.getdata()) if m]
    col = tuple(sum(c[i] for c in px) // len(px) for i in range(3))
    canvas = Image.new("RGB", (WP_W, WP_H), col)
    y = int(WP_H * 0.52 - art.height / 2)
    f = 140  # feather so the art blends into the flat colour
    mask = Image.new("L", art.size, 255)
    g = Image.linear_gradient("L").resize((art.width, f))
    mask.paste(g, (0, 0))
    mask.paste(g.transpose(Image.FLIP_TOP_BOTTOM), (0, art.height - f))
    canvas.paste(art, (0, y), mask)
    return canvas


def main():
    for d in ("og", "wall"):
        os.makedirs(os.path.join(ROOT, "img", d), exist_ok=True)
    for n in NAMES:
        og_card(os.path.join(ROOT, "img", "zodiac", n + ".webp")).save(
            os.path.join(ROOT, "img", "og", n + ".jpg"), quality=86, optimize=True, progressive=True)
        wallpaper(os.path.join(ROOT, "img", "zodiac-bright", n + ".webp")).save(
            os.path.join(ROOT, "img", "wall", n + ".jpg"), quality=90, optimize=True, progressive=True)
    print("ok", len(NAMES))


if __name__ == "__main__":
    main()

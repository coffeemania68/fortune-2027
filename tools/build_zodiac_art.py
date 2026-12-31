"""Build per-zodiac share cards (img/og/*.jpg, 1200x630) and phone wallpapers
(img/wall/*.jpg, 1080x1920) from the najeon artwork.

Run: python tools/build_zodiac_art.py   (requires Pillow)
"""
import os
from PIL import Image, ImageFilter, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES = ["rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"]
OG_W, OG_H = 1200, 630
WP_W, WP_H = 1080, 1920  # 9:16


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
    """1200x571 dark najeon (same image as the result screen) -> 1080x1920 (9:16) wallpaper.
    Art is fitted to the full width in the middle; the rest is a darkened, blurred cover of the art."""
    im = Image.open(src).convert("RGB")
    s = max(WP_W / im.width, WP_H / im.height)
    bg = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = (bg.width - WP_W) // 2
    bg = bg.crop((x, 0, x + WP_W, WP_H)).filter(ImageFilter.GaussianBlur(40))
    bg = bg.point(lambda v: int(v * 0.35))
    art = im.resize((WP_W, round(im.height * WP_W / im.width)), Image.LANCZOS)
    y = (WP_H - art.height) // 2
    f = 60
    mask = Image.new("L", art.size, 255)
    g = Image.linear_gradient("L").resize((art.width, f))
    mask.paste(g, (0, 0))
    mask.paste(g.transpose(Image.FLIP_TOP_BOTTOM), (0, art.height - f))
    bg.paste(art, (0, y), mask)
    return bg


def main():
    for d in ("og", "wall"):
        os.makedirs(os.path.join(ROOT, "img", d), exist_ok=True)
    for n in NAMES:
        og_card(os.path.join(ROOT, "img", "zodiac", n + ".webp")).save(
            os.path.join(ROOT, "img", "og", n + ".jpg"), quality=86, optimize=True, progressive=True)
        wallpaper(os.path.join(ROOT, "img", "zodiac", n + ".webp")).save(
            os.path.join(ROOT, "img", "wall", n + ".jpg"), quality=90, optimize=True, progressive=True)
    print("ok", len(NAMES))


if __name__ == "__main__":
    main()

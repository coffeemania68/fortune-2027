"""Build per-zodiac share cards (img/og/*.jpg, 1200x630) and the single shared phone wallpaper
(img/wall/all12.jpg, compressed from wallpaper-all12.png in the repo root) for all 12 zodiac signs.

Run: python tools/build_zodiac_art.py   (requires Pillow)
"""
import os
from PIL import Image, ImageFilter, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES = ["rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"]
OG_W, OG_H = 1200, 630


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


def wallpaper_all12():
    """wallpaper-all12.png (repo root) -> img/wall/all12.jpg, used by every zodiac download link."""
    im = Image.open(os.path.join(ROOT, "wallpaper-all12.png")).convert("RGB")
    im.save(os.path.join(ROOT, "img", "wall", "all12.jpg"), quality=85, optimize=True, progressive=True)


def main():
    for d in ("og", "wall"):
        os.makedirs(os.path.join(ROOT, "img", d), exist_ok=True)
    for n in NAMES:
        og_card(os.path.join(ROOT, "img", "zodiac", n + ".webp")).save(
            os.path.join(ROOT, "img", "og", n + ".jpg"), quality=86, optimize=True, progressive=True)
    wallpaper_all12()
    print("ok", len(NAMES))


if __name__ == "__main__":
    main()

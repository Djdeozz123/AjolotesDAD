#!/usr/bin/env python3
"""Genera los mipmaps del APK desde design/icono-original.png.

Logo pixel art de Luis (1024x1024): todo el escalado es
nearest-neighbor para que los píxeles queden nítidos, sin suavizar.
Las esquinas blancas de fuera del logo se vuelven transparentes y el
fondo es el azul noche del propio logo.

Uso: python3 tools/generar-iconos.py   (requiere Pillow)
"""
from collections import deque
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "design" / "icono-original.png"
RES = ROOT / "app" / "src" / "main" / "res"
BG = (20, 27, 61, 255)  # #141B3D, azul noche del logo

# densidad -> (icono clásico 48dp, primer plano adaptable 108dp)
DENSITIES = {
    "mdpi": (48, 108),
    "hdpi": (72, 162),
    "xhdpi": (96, 216),
    "xxhdpi": (144, 324),
    "xxxhdpi": (192, 432),
}


def quitar_esquinas_blancas(img: Image.Image) -> Image.Image:
    """Flood-fill desde las esquinas: el blanco de fuera -> transparente."""
    img = img.convert("RGBA")
    w, h = img.size
    px = img.load()
    seen = [[False] * w for _ in range(h)]
    queue = deque([(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)])
    while queue:
        x, y = queue.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or seen[y][x]:
            continue
        r, g, b, a = px[x, y]
        if a == 0 or not (r > 235 and g > 235 and b > 235):
            continue
        seen[y][x] = True
        px[x, y] = (r, g, b, 0)
        queue.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
    return img


def sobre_fondo(img: Image.Image, size: int) -> Image.Image:
    base = Image.new("RGBA", (size, size), BG)
    base.alpha_composite(img.resize((size, size), Image.NEAREST))
    return base


def main() -> None:
    logo = quitar_esquinas_blancas(Image.open(SRC))
    for density, (classic, foreground) in DENSITIES.items():
        out = RES / f"mipmap-{density}"
        out.mkdir(parents=True, exist_ok=True)

        # Icono clásico cuadrado (sobre el azul noche, sin esquinas blancas).
        sobre_fondo(logo, classic).save(out / "ic_launcher.png")

        # Icono redondo clásico: mismo arte con máscara circular.
        round_icon = sobre_fondo(logo, classic)
        mask = Image.new("L", (classic, classic), 0)
        ImageDraw.Draw(mask).ellipse([0, 0, classic - 1, classic - 1], fill=255)
        round_icon.putalpha(mask)
        round_icon.save(out / "ic_launcher_round.png")

        # Primer plano adaptable: logo al 80% centrado (zona segura de
        # la máscara) sobre transparente; el fondo lo pone colors.xml.
        inner = round(foreground * 0.8)
        fg = Image.new("RGBA", (foreground, foreground), (0, 0, 0, 0))
        fg.alpha_composite(
            logo.resize((inner, inner), Image.NEAREST),
            ((foreground - inner) // 2, (foreground - inner) // 2),
        )
        fg.save(out / "ic_launcher_foreground.png")
        print(density, classic, foreground)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Generate the SEO Quick Check extension icons (16/48/128 px PNG).

The GitHub file API cannot store binary files, so the PNG icons are not
committed to the repository. Run this script once after cloning to create
them locally:

    python3 icons/generate_icons.py

Requires Pillow:  pip install Pillow

Design: indigo rounded square with a white magnifying glass and a small
green badge carrying a white check mark.
"""

from PIL import Image, ImageDraw

INDIGO = (79, 70, 229, 255)      # #4F46E5
GREEN = (34, 197, 94, 255)       # #22C55E
WHITE = (255, 255, 255, 255)


def draw_icon(size):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Rounded-square background.
    radius = int(size * 0.22)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=INDIGO)

    # Magnifying glass: circle + handle.
    cx, cy = size * 0.44, size * 0.44
    r = size * 0.26
    w = max(2, int(size * 0.09))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=WHITE, width=w)
    hx1, hy1 = cx + r * 0.68, cy + r * 0.68
    hx2, hy2 = cx + r * 1.45, cy + r * 1.45
    d.line([hx1, hy1, hx2, hy2], fill=WHITE, width=w)

    # Green badge with a white check mark, bottom-right.
    br = size * 0.20
    bx, by = size * 0.74, size * 0.74
    d.ellipse([bx - br, by - br, bx + br, by + br], fill=GREEN)
    cw = max(2, int(size * 0.07))
    d.line(
        [
            (bx - br * 0.45, by),
            (bx - br * 0.08, by + br * 0.38),
            (bx + br * 0.55, by - br * 0.38),
        ],
        fill=WHITE,
        width=cw,
        joint="curve",
    )
    return img


def main():
    import os

    here = os.path.dirname(os.path.abspath(__file__))
    for size in (16, 48, 128):
        path = os.path.join(here, "icon%d.png" % size)
        draw_icon(size).save(path, "PNG")
        print("wrote %s" % path)


if __name__ == "__main__":
    main()

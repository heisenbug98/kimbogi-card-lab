from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "assets" / "icons"
FONT = Path("C:/Windows/Fonts/ariblk.ttf")


def mix(a, b, amount):
    return tuple(round(a[index] + (b[index] - a[index]) * amount) for index in range(3))


def gradient_color(amount):
    cyan = (104, 239, 255)
    purple = (169, 104, 255)
    gold = (255, 207, 90)
    return mix(cyan, purple, amount / 0.52) if amount <= 0.52 else mix(purple, gold, (amount - 0.52) / 0.48)


def create_icon(size, *, maskable=False):
    scale = 4
    canvas_size = size * scale
    image = Image.new("RGBA", (canvas_size, canvas_size), (5, 6, 9, 255))
    draw = ImageDraw.Draw(image)
    radius = round(canvas_size * (0 if maskable else 0.235))
    if radius:
        alpha = Image.new("L", image.size, 0)
        ImageDraw.Draw(alpha).rounded_rectangle((0, 0, canvas_size - 1, canvas_size - 1), radius=radius, fill=255)
        image.putalpha(alpha)

    gradient = Image.new("RGBA", image.size)
    pixels = gradient.load()
    for y in range(canvas_size):
        for x in range(canvas_size):
            color = gradient_color((x + y) / max(1, 2 * (canvas_size - 1)))
            pixels[x, y] = (*color, 255)

    safe = 0.82 if maskable else 1.0
    cx = cy = canvas_size / 2

    def point(x, y):
        return (round(cx + (x - 32) / 64 * canvas_size * safe), round(cy + (y - 32) / 64 * canvas_size * safe))

    outer = [point(32, 7), point(55, 20), point(55, 45), point(32, 58), point(9, 45), point(9, 20), point(32, 7)]
    inner = [point(32, 15), point(46, 23), point(46, 40), point(32, 48), point(18, 40), point(18, 23)]
    inner_mask = Image.new("L", image.size, 0)
    ImageDraw.Draw(inner_mask).polygon(inner, fill=44)
    image = Image.alpha_composite(image, Image.composite(gradient, Image.new("RGBA", image.size), inner_mask))

    stroke_mask = Image.new("L", image.size, 0)
    stroke_width = max(3, round(canvas_size * 0.047 * safe))
    ImageDraw.Draw(stroke_mask).line(outer, fill=255, width=stroke_width, joint="curve")
    image = Image.alpha_composite(image, Image.composite(gradient, Image.new("RGBA", image.size), stroke_mask))

    draw = ImageDraw.Draw(image)
    font_size = round(canvas_size * 0.28 * safe)
    font = ImageFont.truetype(str(FONT), font_size) if FONT.exists() else ImageFont.load_default()
    text = "KBG"
    box = draw.textbbox((0, 0), text, font=font)
    text_width = box[2] - box[0]
    text_height = box[3] - box[1]
    draw.text((cx - text_width / 2, cy - text_height / 2 - box[1] + canvas_size * 0.035), text, font=font, fill=(255, 255, 255, 255))
    return image.resize((size, size), Image.Resampling.LANCZOS)


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for size in (192, 512):
        create_icon(size).save(OUTPUT / f"icon-{size}.png", optimize=True)
        create_icon(size, maskable=True).save(OUTPUT / f"icon-maskable-{size}.png", optimize=True)
    create_icon(180).save(OUTPUT / "apple-touch-icon.png", optimize=True)
    print(f"Generated PWA icons in {OUTPUT}")


if __name__ == "__main__":
    main()

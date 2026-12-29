# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=11"]
# ///
"""Draw the logos of the two made-up sponsors of the example content.

Both companies and both logos are invented. One logo is white, for a dark page,
and the other has a transparent background with wide margins. They show how the
site measures a logo and picks the background it reads on.

    uv run --script backend/scripts/draw_demo_logos.py

The text uses the font that Pillow ships, so the drawing needs no other file.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

SETUP = Path(__file__).parents[1] / "src" / "demo" / "setuphandlers"
# Each frontend has its own example content, and the sponsors have logos in both
CONTENTS = (SETUP / "volto" / "content", SETUP / "aurora" / "content")
CLEAR = (0, 0, 0, 0)
WHITE = (255, 255, 255, 255)


def draw_moonlit() -> Image.Image:
    """Draw a crescent moon and a name, all in white.

    :returns: The logo, on a transparent background.
    """
    logo = Image.new("RGBA", (1200, 400), CLEAR)
    draw = ImageDraw.Draw(logo)
    draw.ellipse((40, 60, 320, 340), fill=WHITE)
    draw.ellipse((130, 30, 380, 280), fill=CLEAR)
    draw.text(
        (400, 200), "Moonlit", font=ImageFont.load_default(200), fill=WHITE, anchor="lm"
    )
    return logo


def draw_paper_kite() -> Image.Image:
    """Draw a kite and a name in dark colors, with wide transparent margins.

    :returns: The logo, on a transparent background.
    """
    logo = Image.new("RGBA", (1200, 1000), CLEAR)
    draw = ImageDraw.Draw(logo)
    top, right, bottom, left = (600, 180), (750, 350), (600, 610), (450, 350)
    center = (600, 350)
    for corners, color in (
        ((top, right, center), (178, 58, 46, 255)),
        ((right, bottom, center), (124, 35, 27, 255)),
        ((bottom, left, center), (34, 87, 122, 255)),
        ((left, top, center), (24, 61, 86, 255)),
    ):
        draw.polygon(corners, fill=color)
    draw.text(
        (600, 720),
        "Paper Kite",
        font=ImageFont.load_default(150),
        fill=(24, 61, 86, 255),
        anchor="mm",
    )
    return logo


def main() -> None:
    """Write both logos into the example content of each frontend."""
    for content in CONTENTS:
        for uid, name, logo in (
            ("6d3f0c0f5c5d4b0f9a4e27d1c8b7e301", "moonlit.png", draw_moonlit()),
            ("8e52b7a94c1e4f7fb6d05a3e9f1c2d47", "paper-kite.png", draw_paper_kite()),
        ):
            target = content / uid / "image" / name
            target.parent.mkdir(parents=True, exist_ok=True)
            logo.save(target, optimize=True)
            print(f"{target.relative_to(SETUP)}: {target.stat().st_size} bytes")


if __name__ == "__main__":
    main()

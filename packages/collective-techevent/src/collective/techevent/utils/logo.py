"""Measure a sponsor logo, so the frontends can show it well.

Sponsors send logos of every shape: with transparent or white margins, or drawn
in white for a dark page. Nothing here changes the file. It finds where the
artwork is, and the background that it reads on.
"""

from io import BytesIO
from PIL import Image
from PIL import ImageChops
from PIL import ImageFilter
from PIL import UnidentifiedImageError
from typing import cast
from typing import TypedDict


#: The backgrounds that the frontends paint, in order of preference. Keep them
#: in sync with ``styles/sponsors.css`` of ``@plone-collective/techevent``.
BACKGROUNDS = {
    "light": (255, 255, 255),
    "dark": (22, 25, 26),
    "mid": (107, 118, 128),
}
#: Contrast under which a part of a logo is lost on a background.
MIN_CONTRAST = 2
#: Share of the outline that can be lost before another background is better.
TOLERANCE = 0.05
#: The analysis works on a copy of this size, in pixels.
SAMPLE_SIZE = (320, 320)


class LogoInfo(TypedDict):
    """What the frontends need to show a logo."""

    #: Left, top, width and height of the artwork, as fractions of the image.
    box: list[float]
    #: Width of the artwork in the original image, in pixels.
    width: int
    #: Width of the artwork divided by its height.
    ratio: float
    #: One of ``BACKGROUNDS``.
    background: str


def _luminance(color: tuple[int, ...]) -> float:
    """Return the relative luminance of an RGB color, as WCAG defines it."""
    channels = [
        c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
        for c in (value / 255 for value in color[:3])
    ]
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]


def _contrast(one: float, other: float) -> float:
    """Return the contrast ratio of two luminances."""
    return (max(one, other) + 0.05) / (min(one, other) + 0.05)


def _white_margins(image: Image.Image) -> bool:
    """Tell whether the four corners of an opaque image are white."""
    right, bottom = image.width - 1, image.height - 1
    corners = [(0, 0), (right, 0), (0, bottom), (right, bottom)]
    # The image is RGBA, so a pixel is always a tuple
    pixels = [cast(tuple[int, ...], image.getpixel(corner)) for corner in corners]
    return all(min(pixel[:3]) >= 248 for pixel in pixels)


def _pick_background(image: Image.Image) -> str:
    """Return the background on which the outline of a logo reads best.

    Only the outline counts, as it's what touches the background: white letters
    inside a blue badge read on any page.

    :param image: The RGBA image, with transparent parts.
    :returns: The name of the background.
    """
    sample = image.copy()
    sample.thumbnail(SAMPLE_SIZE)
    solid = sample.getchannel("A").point(lambda alpha: 255 if alpha > 128 else 0)
    # A border around the image, so artwork that touches its edge has an outline
    framed = Image.new("L", (sample.width + 4, sample.height + 4), 0)
    framed.paste(solid, (2, 2))
    inner = framed.filter(ImageFilter.MinFilter(5)).crop((
        2,
        2,
        sample.width + 2,
        sample.height + 2,
    ))
    outline = ImageChops.subtract(solid, inner)
    colors = Image.composite(
        sample.convert("RGB").quantize(64).convert("RGB"),
        Image.new("RGB", sample.size),
        outline,
    )
    # The pixels out of the outline are black; count them apart, to take them out
    outside = outline.histogram()[0]
    # An RGB image has tuples for colors, and never more colors than pixels
    found = cast(
        list[tuple[int, tuple[int, ...]]],
        colors.getcolors(sample.width * sample.height),
    )
    counts = {color: count for count, color in found}
    counts[(0, 0, 0)] = counts.get((0, 0, 0), 0) - outside
    total = sum(counts.values())
    if total <= 0:
        return "light"
    lost = {}
    for name, background in BACKGROUNDS.items():
        level = _luminance(background)
        lost[name] = (
            sum(
                count
                for color, count in counts.items()
                if _contrast(_luminance(color), level) < MIN_CONTRAST
            )
            / total
        )
    for name, share in lost.items():
        if share <= TOLERANCE:
            return name
    return min(lost, key=lambda name: lost[name])


def analyse_logo(data: bytes) -> LogoInfo | None:
    """Find the artwork of a logo, and the background that it reads on.

    :param data: The content of the image file.
    :returns: The measures, or ``None`` for a file that Pillow can't open, such
        as an SVG, and for an empty image.
    """
    try:
        with Image.open(BytesIO(data)) as source:
            image = source.convert("RGBA")
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        return None
    alpha = image.getchannel("A")
    background = "light"
    # A channel has one pair of extremes
    lowest, _ = cast(tuple[int, int], alpha.getextrema())
    if lowest < 250:
        box = alpha.point(lambda value: 255 if value > 16 else 0).getbbox()
        background = _pick_background(image)
    elif _white_margins(image):
        white = Image.new("RGB", image.size, (255, 255, 255))
        difference = ImageChops.difference(image.convert("RGB"), white).convert("L")
        box = difference.point(lambda value: 255 if value > 16 else 0).getbbox()
    else:
        # The image has a background of its own, which belongs to the logo
        box = (0, 0, image.width, image.height)
    if not box:
        return None
    # A little space around the artwork, so no frontend shaves its edges
    space = max(1, round(max(box[2] - box[0], box[3] - box[1]) / 100))
    left, top = max(0, box[0] - space), max(0, box[1] - space)
    right = min(image.width, box[2] + space)
    bottom = min(image.height, box[3] + space)
    width, height = right - left, bottom - top
    return {
        "box": [
            round(left / image.width, 4),
            round(top / image.height, 4),
            round(width / image.width, 4),
            round(height / image.height, 4),
        ],
        "width": width,
        "ratio": round(width / height, 4),
        "background": background,
    }

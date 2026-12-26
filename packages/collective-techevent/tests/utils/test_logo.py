"""The measures of a sponsor logo."""

from collective.techevent.utils.logo import analyse_logo
from io import BytesIO
from PIL import Image
from PIL import ImageDraw

import pytest


NAVY = (20, 60, 120, 255)
WHITE = (255, 255, 255, 255)
CLEAR = (0, 0, 0, 0)


def png(image: Image.Image) -> bytes:
    """Return the image as a PNG file."""
    stream = BytesIO()
    image.save(stream, "PNG")
    return stream.getvalue()


def logo(*boxes: tuple, page: tuple = CLEAR) -> bytes:
    """Return a 400 by 200 logo made of colored rectangles.

    :param boxes: The ``(left, top, right, bottom)`` and the color of each one.
    :param page: The color around them.
    """
    image = Image.new("RGBA", (400, 200), page)
    draw = ImageDraw.Draw(image)
    for (left, top, right, bottom), color in boxes:
        draw.rectangle((left, top, right - 1, bottom - 1), fill=color)
    return png(image)


@pytest.mark.parametrize("page", [CLEAR, WHITE])
def test_finds_the_artwork_inside_its_margins(page):
    """Transparent and white margins are left out of the box."""
    info = analyse_logo(logo(((100, 50, 300, 100), NAVY), page=page))

    # 2 pixels around the artwork, of 200 by 50
    assert info["box"] == [0.245, 0.24, 0.51, 0.27]
    assert info["width"] == 204
    assert info["ratio"] == pytest.approx(204 / 54, abs=0.001)


def test_keeps_the_background_of_a_logo():
    """A logo drawn on a color keeps all of it."""
    info = analyse_logo(logo(((100, 50, 300, 100), WHITE), page=NAVY))

    assert info["box"] == [0, 0, 1, 1]
    assert info["background"] == "light"


@pytest.mark.parametrize(
    "boxes,expected",
    [
        ([((100, 50, 300, 100), NAVY)], "light"),
        ([((100, 50, 300, 100), (0, 0, 0, 255))], "light"),
        ([((100, 50, 300, 100), WHITE)], "dark"),
        ([((50, 50, 200, 100), WHITE), ((200, 50, 350, 100), NAVY)], "mid"),
        # White letters inside a badge read anywhere: only the outline counts
        ([((50, 25, 350, 175), NAVY), ((120, 70, 280, 130), WHITE)], "light"),
    ],
)
def test_chooses_the_background(boxes, expected):
    """The background is one that the outline of the logo reads on."""
    assert analyse_logo(logo(*boxes))["background"] == expected


@pytest.mark.parametrize("data", [b"", b"<svg/>", logo()])
def test_without_measures(data):
    """A file that Pillow can't open, and an empty image, have no measures."""
    assert analyse_logo(data) is None

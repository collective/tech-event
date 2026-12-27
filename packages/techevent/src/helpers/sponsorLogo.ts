import type { SponsorLogo } from '../types/sponsors';

/** The backgrounds that a logo can have, one per class of `sponsors.css`. */
const BACKGROUNDS = ['light', 'mid', 'dark'];

/** The shape of a tile, width by height, when a list doesn't say otherwise. */
const TILE_RATIO = 4 / 3;

/** How much of that space a logo covers, when its shape lets it. */
const COVERAGE = 1 / 2;

/** How a logo goes in its tile. */
export interface LogoFrame {
  /** `light`, `mid` or `dark`. */
  background: string;
  /** Whether the frame has the size of the artwork. */
  isMeasured: boolean;
  /**
   * The custom properties of the frame around the image, for `style`. Empty
   * for a logo without measures, which then fits in the tile as it is.
   */
  style: Record<string, string>;
}

const percent = (value: number): string =>
  `${Number((value * 100).toFixed(2))}%`;

/**
 * Places a logo in its tile, from the measures that the backend takes.
 *
 * Every logo covers the same area, whatever its shape, so a wide name and a
 * square symbol weigh the same. The margins of the file don't count: the frame
 * has the size of the artwork, and cuts the rest of the image off. A logo is
 * never larger than its file, so a small one stays sharp.
 *
 * @param logo - The `sponsor_logo` of the sponsor.
 * @param tileRatio - The width of the tile divided by its height.
 * @returns The background, and the style of the frame.
 */
export function logoFrame(
  logo: SponsorLogo | null | undefined,
  tileRatio: number = TILE_RATIO,
): LogoFrame {
  // The height of the space for the logo, for a width of 1
  const spaceHeight = 1 / tileRatio;
  const background =
    logo?.background && BACKGROUNDS.includes(logo.background)
      ? logo.background
      : 'light';
  const { box, ratio, width } = logo ?? {};
  if (!box || !ratio || !width || !box[2] || !box[3]) {
    return { background, isMeasured: false, style: {} };
  }
  const [left, top, boxWidth, boxHeight] = box;
  const frameWidth = Math.min(
    1,
    spaceHeight * ratio,
    Math.sqrt(COVERAGE * spaceHeight * ratio),
  );
  return {
    background,
    isMeasured: true,
    style: {
      '--sponsor-logo-width': percent(frameWidth),
      '--sponsor-logo-max-width': `${width}px`,
      '--sponsor-logo-ratio': String(ratio),
      '--sponsor-logo-image-width': percent(1 / boxWidth),
      '--sponsor-logo-image-height': percent(1 / boxHeight),
      '--sponsor-logo-left': percent(-left / boxWidth),
      '--sponsor-logo-top': percent(-top / boxHeight),
    },
  };
}

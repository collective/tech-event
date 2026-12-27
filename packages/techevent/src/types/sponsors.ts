import type { ImageScales } from './common';

/** What the backend measures in the logo of a sponsor. */
export interface SponsorLogo {
  /** Left, top, width and height of the artwork, as fractions of the image. */
  box?: number[];
  /** Width of the artwork in the file, in pixels. */
  width?: number;
  /** Width of the artwork divided by its height. */
  ratio?: number;
  /** The background it reads on: `light`, `mid` or `dark`. */
  background?: string;
}

export interface SponsorInfo {
  '@id': string;
  '@type': string;
  description: string;
  head_title: string;
  image_field: string;
  /** The images of each field, as the catalog lists them. */
  image_scales: Record<string, ImageScales[]> | null;
  level: string;
  nav_title: string;
  review_state: string;
  title: string;
  /** Without it, the logo shows whole, on white. */
  sponsor_logo?: SponsorLogo | null;
}

export interface SponsorLevel {
  '@id': string;
  id: string;
  title: string;
  items: SponsorInfo[];
  has_sponsors: boolean;
  exclude_from_nav: boolean;
  /** The price of the level, as the editor wrote it. */
  price?: string;
  /** The images of each field, as the catalog lists them. */
  image_scales: Record<string, ImageScales[]> | null;
}

export interface SponsorBenefit {
  id: string;
  title: string;
  description: string;
  levels: Record<string, string> | null;
}

export interface SponsorsLevels {
  '@id': string;
  items: SponsorLevel[];
  benefits: SponsorBenefit[];
}

import type { SponsorInfo, SponsorLevel } from '../types/sponsors';

/** The layouts of the sponsors showcase block. */
export const SHOWCASE_LAYOUTS = ['wall', 'featured', 'strip'] as const;
export type ShowcaseLayout = (typeof SHOWCASE_LAYOUTS)[number];

/** The settings of the block that decide what it shows. */
export interface ShowcaseSettings {
  layout?: string | null;
  /** The ids of the levels to show. None shows them all. */
  levels?: string[] | null;
}

/** A level, with its size: 1 for the first, 4 from the fourth on. */
export interface RankedLevel {
  level: SponsorLevel;
  rank: 1 | 2 | 3 | 4;
}

export interface Showcase {
  layout: ShowcaseLayout;
  /** The top level, in the `featured` layout only. */
  featured: SponsorLevel | null;
  /** The levels to show as rows. Empty in the `strip` layout. */
  rows: RankedLevel[];
  /** Whether the levels stand side by side, as each has a single sponsor. */
  isShared: boolean;
  /** Every sponsor, level after level, in the `strip` layout only. */
  strip: SponsorInfo[];
  /** Whether levels have sponsors, but the settings choose none of them. */
  isFilteredOut: boolean;
}

/**
 * What the sponsors showcase shows, for both add-ons.
 *
 * A level without sponsors never shows. The size of a level comes from its
 * position, not from its id, as every event names its own levels.
 */
export function showcase(
  levels: SponsorLevel[] | null | undefined,
  settings: ShowcaseSettings = {},
): Showcase {
  const layout =
    SHOWCASE_LAYOUTS.find((name) => name === settings.layout) ?? 'wall';
  const ids = settings.levels ?? [];
  const sponsored = (levels ?? []).filter(({ items }) => items?.length > 0);
  const shown = sponsored.filter(
    ({ id }) => ids.length === 0 || ids.includes(id),
  );
  const isFilteredOut = sponsored.length > 0 && shown.length === 0;
  const ranked = shown.map((level, index) => ({
    level,
    rank: Math.min(index + 1, 4) as RankedLevel['rank'],
  }));
  if (layout === 'strip') {
    return {
      layout,
      featured: null,
      rows: [],
      isShared: false,
      strip: shown.flatMap(({ items }) => items),
      isFilteredOut,
    };
  }
  const isFeatured = layout === 'featured';
  const rows = isFeatured ? ranked.slice(1) : ranked;
  return {
    layout,
    featured: isFeatured ? shown[0] ?? null : null,
    rows,
    isShared:
      rows.length > 1 && rows.every(({ level }) => level.items.length === 1),
    strip: [],
    isFilteredOut,
  };
}

import type { EventSettings } from '../types/eventSettings';
import type { WithComponents } from './eventSettings';
// The built file imports its sibling with the extension an ES module needs.
// eslint-disable-next-line import/no-unresolved
import { getEventSettingsBehavior } from './eventSettings.js';

/** The vocabularies of the event settings that have a color for each term. */
export type VocabularyName = 'audience' | 'levels' | 'tracks';

/** The colors of the terms of each vocabulary, by the id of the term. */
export type VocabularyColors = Record<VocabularyName, Record<string, string>>;

/**
 * The color of each term of a vocabulary of the event settings, by its id.
 *
 * @param content - The content item, with the event settings it inherits.
 * @param vocabulary - The vocabulary: `audience`, `levels` or `tracks`.
 * @returns The colors, keyed by the term id. Empty without event settings.
 */
export function vocabularyColors(
  content: WithComponents | null | undefined,
  vocabulary: VocabularyName,
): Record<string, string> {
  const settings: Partial<EventSettings> | undefined =
    getEventSettingsBehavior(content)?.data;
  return Object.fromEntries(
    (settings?.[vocabulary] ?? []).map((term) => [term.id, term.color]),
  );
}

/**
 * The colors of every vocabulary of the event settings.
 *
 * @param content - The content item, with the event settings it inherits.
 * @returns The colors of the audience, the levels and the tracks.
 */
export function eventColors(
  content: WithComponents | null | undefined,
): VocabularyColors {
  return {
    audience: vocabularyColors(content, 'audience'),
    levels: vocabularyColors(content, 'levels'),
    tracks: vocabularyColors(content, 'tracks'),
  };
}

/** Black or white, whichever reads on a color. Undefined if it isn't a hex color. */
export function readableText(background: string): string | undefined {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(background.trim());
  if (!match) return undefined;
  const hex =
    match[1].length === 3
      ? match[1]
          .split('')
          .map((c) => c + c)
          .join('')
      : match[1];
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.05
    ? '#ffffff'
    : '#000000';
}

/**
 * The inline properties of an element that belongs to a track, an audience or
 * a level. Empty without a color, so the fallbacks of the stylesheet apply:
 * never write `unset` into the property.
 */
export function trackStyle(color?: string | null): Record<string, string> {
  if (!color || color === 'unset') return {};
  const text = readableText(color);
  return {
    '--techevent-track-color': color,
    ...(text ? { '--techevent-on-track-color': text } : {}),
  };
}

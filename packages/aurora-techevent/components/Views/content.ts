import type { CSSProperties } from 'react';
import { useMemo } from 'react';
import { useRouteLoaderData } from 'react-router';
import type { RootLoaderData } from '@plone/types';
import {
  getEventSettingsBehavior,
  type WithComponents,
} from '@plone-collective/techevent/helpers/eventSettings';
import type { EventSettings } from '@plone-collective/techevent/types/eventSettings';
import type {
  Content,
  ImageScales,
} from '@plone-collective/techevent/types/common';
import type { ImageItem } from './types';

/** The vocabularies of the event settings that the views color their terms with. */
export type VocabularyName = 'audience' | 'levels' | 'tracks';

/**
 * The content at the current path, as the root route loader of the app gives
 * it. The Aurora layout renders a content view without props, so each view
 * reads its content here.
 *
 * @returns The content, or undefined outside of the app's root route.
 */
export function useViewContent<T = Content>(): T | undefined {
  const root = useRouteLoaderData<RootLoaderData>('root');
  // The root data types its content as a plone/types content, which the views cast to their own type.
  return root?.content as unknown as T | undefined;
}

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
  const entries = settings?.[vocabulary] ?? [];
  return entries.reduce<Record<string, string>>((colors, entry) => {
    colors[entry.id] = entry.color;
    return colors;
  }, {});
}

/**
 * The colors of a vocabulary, from the event settings of the current content.
 *
 * @param vocabulary - The vocabulary: `audience`, `levels` or `tracks`.
 * @returns The colors, keyed by the term id.
 */
export function useVocabularyColors(
  vocabulary: VocabularyName,
): Record<string, string> {
  const content = useViewContent<WithComponents & Content>();
  return useMemo(
    () => vocabularyColors(content, vocabulary),
    [content, vocabulary],
  );
}

/**
 * The inline style that paints a term with its color of the vocabulary.
 *
 * @param color - The color of the term, if the event settings have one.
 * @returns The style, or undefined when the term has no color.
 */
export function termStyle(
  color: string | undefined,
): CSSProperties | undefined {
  return color ? { backgroundColor: color } : undefined;
}

/**
 * The URL of a preview image of an item. A catalog brain keeps its images in
 * `image_scales`; a content item has the field itself, as the REST API
 * serializes it.
 *
 * @param item - The content item or the brain.
 * @param field - The image field, such as `image`.
 * @param scale - The scale to show. The entry's own image is the fallback.
 * @returns The URL of the image, or an empty string when there is none.
 */
export function imageSource(
  item: ImageItem | null | undefined,
  field: string,
  scale = 'preview',
): string {
  if (!item) {
    return '';
  }
  if (item.image_scales) {
    const entry = item.image_scales[field]?.[0];
    return entry?.scales?.[scale]?.download || entry?.download || '';
  }
  const image = (item as Record<string, unknown>)[field] as
    | ImageScales
    | null
    | undefined;
  return image?.scales?.[scale]?.download || image?.download || '';
}

/**
 * The style that hides a text from the screen and keeps it for assistive
 * technology, for a heading that the image of the page already shows.
 */
export const visuallyHidden: CSSProperties = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

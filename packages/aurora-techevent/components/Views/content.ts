import type { CSSProperties } from 'react';
import { useMemo } from 'react';
import { useRouteLoaderData } from 'react-router';
import type { RootLoaderData } from '@plone/types';
import {
  getEventSettingsBehavior,
  type WithComponents,
} from '@plone-collective/techevent/helpers/eventSettings';
import {
  readableText,
  vocabularyColors,
  type VocabularyName,
} from '@plone-collective/techevent/helpers/colors';
import type {
  Content,
  ImageScales,
} from '@plone-collective/techevent/types/common';
import { useEventRootRequest } from '../../hooks/useEventRoot';
import type { ImageItem } from './types';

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
 * The colors of a vocabulary, from the event settings that the current content
 * inherits. Aurora may serve a page without them: the server is then asked,
 * once for all the terms of the page.
 *
 * @param vocabulary - The vocabulary: `audience`, `levels` or `tracks`.
 * @param isNeeded - Whether there is a term to color. Without one, the server
 *   isn't asked.
 * @returns The colors, keyed by the term id. Empty while they are asked for.
 */
export function useVocabularyColors(
  vocabulary: VocabularyName,
  isNeeded = true,
): Record<string, string> {
  const content = useViewContent<WithComponents & Content>();
  const isCarried = Boolean(getEventSettingsBehavior(content));
  const { colors } = useEventRootRequest(isNeeded && !isCarried);
  return useMemo(
    () =>
      isCarried ? vocabularyColors(content, vocabulary) : colors[vocabulary],
    [content, colors, isCarried, vocabulary],
  );
}

/**
 * The inline style that paints a term with its color of the vocabulary. The
 * text takes the color that reads on it, so a dark color keeps its contrast.
 *
 * @param color - The color of the term, if the event settings have one.
 * @returns The style, or undefined when the term has no color.
 */
export function termStyle(
  color: string | undefined,
): CSSProperties | undefined {
  if (!color) return undefined;
  const text = readableText(color);
  return text
    ? { backgroundColor: color, color: text }
    : { backgroundColor: color };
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
  let download = '';
  if (item.image_scales) {
    const entry = item.image_scales[field]?.[0];
    download = entry?.scales?.[scale]?.download || entry?.download || '';
  } else {
    const image = (item as Record<string, unknown>)[field] as
      ImageScales | null | undefined;
    download = image?.scales?.[scale]?.download || image?.download || '';
  }
  // A catalog brain gives its image relative to the item: the app must not
  // resolve it against its own address, so it takes the item's URL
  const base = (item as Record<string, unknown>)['@id'];
  if (download && !/^https?:\/\//.test(download) && typeof base === 'string') {
    // The item is a folder for its image: `@@images` is below it. The item's
    // URL is an app path when the app has no site URL: the placeholder origin
    // only resolves it, and the result keeps the form of the base.
    const folder = base.endsWith('/') ? base : `${base}/`;
    const resolved = new URL(download, new URL(folder, 'http://app.invalid'));
    return /^https?:\/\//.test(folder)
      ? resolved.toString()
      : `${resolved.pathname}${resolved.search}${resolved.hash}`;
  }
  return download;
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

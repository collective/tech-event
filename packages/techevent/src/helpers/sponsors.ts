/**
 * The endpoint that lists the sponsor levels and benefits of an event.
 *
 * @param eventRoot - The URL of the event root.
 * @returns The `@sponsors` URL of the event.
 */
export function sponsorsEndpoint(eventRoot: string): string {
  return `${eventRoot.replace(/\/+$/, '')}/@sponsors`;
}

interface ScaleEntry {
  download?: string;
  scales?: Record<string, { download?: string } | undefined>;
}

/**
 * The download URL of an image field of a content item, from its scales.
 *
 * Plone serializes an image field as a list of entries, each with its scales.
 *
 * @param item - The content item, as the REST API serialized it.
 * @param field - The image field, such as `image`.
 * @param scale - The scale to prefer, such as `preview`. The entry's own image is the fallback.
 * @returns The URL of the image, or an empty string when the item has none.
 */
export function imageDownloadUrl(
  item: { image_scales?: Record<string, unknown> | null } | null | undefined,
  field: string,
  scale = 'preview',
): string {
  const entries = item?.image_scales?.[field];
  const first = Array.isArray(entries) ? (entries[0] as ScaleEntry) : undefined;
  if (!first) {
    return '';
  }
  return first.scales?.[scale]?.download || first.download || '';
}

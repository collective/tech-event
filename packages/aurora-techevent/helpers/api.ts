import config from '@plone/registry';
/**
 * Reads the JSON of a backend URL.
 *
 * @param url - The absolute URL of the endpoint.
 * @param signal - Aborts the request when the component unmounts.
 * @returns The parsed JSON body.
 * @throws When the backend answers with an HTTP error.
 */
export async function fetchJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`.trim());
  }
  return (await response.json()) as T;
}

/**
 * The backend URL of the site, without a trailing slash, as the registry
 * configures it (`apiPath`, for example `http://localhost:8080/Plone`).
 *
 * @returns The base URL, or an empty string when the app has none.
 */
export function apiBase(): string {
  return String(config.settings.apiPath ?? '').replace(/\/+$/, '');
}

/**
 * The path of a backend URL in the app, the way `flattenToAppURL` of
 * `@plone/helpers` makes it: the configured site URL is cut off, so
 * `<apiPath>/schedule` becomes `/schedule`. A URL outside the site stays as it is.
 *
 * @param url - The absolute URL of the object, as the REST API gives it.
 * @returns The path of the object in the app, or the URL itself if it is not
 *   under the site.
 */
export function toAppPath(url: string): string {
  const base = apiBase();
  if (base && (url === base || url.startsWith(`${base}/`))) {
    return url.slice(base.length) || '/';
  }
  return url;
}

/**
 * The href of a link to a content item or to an external address. A link to
 * the backend's site becomes an app path, and any other address stays as it is.
 *
 * @param url - The URL of the link, as the content or the block stores it.
 * @returns The href to render.
 */
export function toLinkHref(url: string): string {
  return toAppPath(url);
}

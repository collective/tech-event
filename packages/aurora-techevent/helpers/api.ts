import config from '@plone/registry';
/**
 * Reads the JSON of a backend URL.
 *
 * @param url - The absolute URL of the endpoint.
 * @param signal - Aborts the request when the component unmounts.
 * @returns The parsed JSON body.
 * @throws When the backend answers with an HTTP error.
 */
export async function fetchJSON<T>(
  url: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`.trim());
  }
  return (await response.json()) as T;
}

/** A request that the app's resource routes answered with an error. */
export class RequestFailure extends Error {
  /** The HTTP status of the answer. */
  readonly status: number;

  /**
   * @param status - The HTTP status of the answer.
   * @param message - The message of the answer, or its status text.
   */
  constructor(status: number, message: string) {
    super(message);
    this.name = 'RequestFailure';
    this.status = status;
  }
}

/**
 * Sends a JSON request to a resource route of the app, and reads its JSON.
 * The routes answer errors with a `message`, which the failure carries.
 *
 * @param method - `GET` or `POST`.
 * @param url - The app path of the resource route, such as
 *   `/@techevent-registration/event`.
 * @param body - The JSON body of a `POST`.
 * @param signal - Aborts the request when the component unmounts.
 * @returns The parsed JSON body.
 * @throws {RequestFailure} When the route answers with an HTTP error.
 */
export async function requestJSON<T>(
  method: 'GET' | 'POST',
  url: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });
  const data = (await response.json().catch(() => null)) as {
    message?: unknown;
  } | null;
  if (!response.ok) {
    const message =
      typeof data?.message === 'string'
        ? data.message
        : `${response.status} ${response.statusText}`.trim();
    throw new RequestFailure(response.status, message);
  }
  return data as T;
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
export function toAppPath(url: string, site: string = apiBase()): string {
  const base = site;
  if (base && (url === base || url.startsWith(`${base}/`))) {
    return url.slice(base.length) || '/';
  }
  return url;
}

/**
 * An answer of the REST API with app paths in place of the URLs of the site, as
 * Aurora makes the content of a page on the server. The components can then
 * link to an item, and show its image, without knowing the site.
 *
 * @param data - The JSON of the answer.
 * @param site - The URL of the site. Without it, the answer stays as it is.
 * @returns A copy of the answer.
 */
export function toAppPaths<T>(data: T, site: string): T {
  if (!site) return data;
  const convert = (value: unknown): unknown => {
    if (typeof value === 'string') return toAppPath(value, site);
    if (Array.isArray(value)) return value.map(convert);
    if (value && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, convert(item)]),
      );
    }
    return value;
  };
  return convert(data) as T;
}

/**
 * The URL of the site, from the URL of a page and the app path of the page:
 * the browser has no configured site URL, but the page's own `@id` ends with
 * its path. A page at the site root gives the site URL as it is.
 *
 * @param pageId - The `@id` of the page, as the REST API gives it.
 * @param pathname - The app path of the page.
 * @returns The site URL, or an empty string when the page's `@id` does not end
 *   with its path.
 */
export function siteUrlOf(
  pageId: string | undefined,
  pathname: string,
): string {
  if (!pageId) return '';
  const path = pathname.replace(/\/+$/, '');
  if (!path) return pageId.replace(/\/+$/, '');
  return pageId.endsWith(path) ? pageId.slice(0, -path.length) : '';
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

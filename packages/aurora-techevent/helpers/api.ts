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
 * The path of an object in the app, from its backend URL. The backend serves
 * the site under `/Plone`, which the app doesn't show.
 *
 * @param url - The absolute URL of the object, as the REST API gives it.
 * @returns The path of the object in the app, starting with a slash.
 */
export function toAppPath(url: string): string {
  try {
    const path = new URL(url).pathname.replace(/^\/Plone(?=\/|$)/, '');
    return path || '/';
  } catch {
    return url;
  }
}

/**
 * The href of a link to a content item or to an external address. A link to
 * the backend's site becomes an app path, and any other address stays as it is.
 *
 * @param url - The URL of the link, as the content or the block stores it.
 * @returns The href to render.
 */
export function toLinkHref(url: string): string {
  return url.includes('/Plone/') || url.endsWith('/Plone') ? toAppPath(url) : url;
}

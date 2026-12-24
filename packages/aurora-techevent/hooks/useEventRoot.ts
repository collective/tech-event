import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { getEventRoot } from '@plone-collective/techevent/helpers/eventSettings';
import type { WithComponents } from '@plone-collective/techevent/helpers/eventSettings';
import { REGISTRATION_ROUTES } from '../constants/registration';
import { resourceUrl } from '../helpers/registration';
import { apiBase, siteUrlOf, toAppPath } from '../helpers/api';

type EventRootFetch = { path: string; url: string };

/**
 * The event root of the page being shown, as its backend URL and as its app
 * path. The page may not carry its inherited event settings, as Aurora serves
 * the content, so the root is then asked for from the server, through the
 * resource route that reads the page with the inherit expansion. The browser
 * never calls the REST API for it.
 *
 * @param content - The content of the page, as the root route has it.
 * @returns The inherited or the fetched root; empty while it is being asked.
 */
function useEventRootFetch(
  content: (WithComponents & { '@id'?: string }) | null | undefined,
): { url: string; path: string } {
  const { pathname } = useLocation();
  const inherited = getEventRoot(content);
  const site = apiBase() || siteUrlOf(content?.['@id'], pathname);
  const inheritedPath = inherited ? toAppPath(inherited, site) : '';
  // Only an app path can be used as one: an absolute URL means the site is unknown
  const needsFetch = !inherited || /^https?:/.test(inheritedPath);
  const [fetched, setFetched] = useState<EventRootFetch>({ path: '', url: '' });

  useEffect(() => {
    if (!needsFetch) return;
    const controller = new AbortController();
    fetch(resourceUrl(REGISTRATION_ROUTES.eventRoot, pathname), {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : {}))
      .then((data: { eventRoot?: string; eventRootUrl?: string }) =>
        setFetched({
          path: data.eventRoot ?? '',
          url: data.eventRootUrl ?? '',
        }),
      )
      .catch(() => setFetched({ path: '', url: '' }));
    return () => controller.abort();
    // The root is asked for again only when the page changes
  }, [needsFetch, pathname]);

  if (!needsFetch) return { url: inherited, path: inheritedPath };
  return fetched;
}

/**
 * The event root of the page, as its backend URL (see `useEventRootFetch`).
 *
 * @param content - The content of the page, as the root route has it.
 * @returns The URL of the event root, or an empty string while it is asked.
 */
export function useEventRootUrl(
  content: (WithComponents & { '@id'?: string }) | null | undefined,
): string {
  return useEventRootFetch(content).url;
}

/**
 * The event root of the page, as an app path (see `useEventRootFetch`).
 *
 * @param content - The content of the page, as the root route has it.
 * @returns The app path of the event root, or an empty string.
 */
export function useEventRoot(
  content: (WithComponents & { '@id'?: string }) | null | undefined,
): string {
  return useEventRootFetch(content).path;
}

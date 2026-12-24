import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { getEventRoot } from '@plone-collective/techevent/helpers/eventSettings';
import type { WithComponents } from '@plone-collective/techevent/helpers/eventSettings';
import { REGISTRATION_ROUTES } from '../constants/registration';
import { resourceUrl } from '../helpers/registration';
import { toAppPath } from '../helpers/api';

/**
 * The event root of the page being shown. The page may not carry its inherited
 * event settings, as Aurora serves the content, so the root is then asked for
 * from the server, through the resource route that reads the page with the
 * inherit expansion. The browser never calls the REST API.
 *
 * @param content - The content of the page, as the root route has it.
 * @returns The app path of the event root, or an empty string when the page
 *   has none, or while the route is being asked.
 */
export function useEventRootUrl(
  content: (WithComponents & { '@id'?: string }) | null | undefined,
): string {
  const { pathname } = useLocation();
  const inherited = getEventRoot(content);
  const [fetched, setFetched] = useState('');

  useEffect(() => {
    if (inherited) return;
    const controller = new AbortController();
    fetch(resourceUrl(REGISTRATION_ROUTES.eventRoot, pathname), {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : { eventRoot: '' }))
      .then((data: { eventRoot?: string; eventRootUrl?: string }) =>
        setFetched(data.eventRootUrl ?? data.eventRoot ?? ''),
      )
      .catch(() => setFetched(''));
    return () => controller.abort();
    // The root is asked for again only when the page changes
  }, [inherited, pathname]);

  // The inherited root is the URL of the backend, as the fetched one is
  return inherited || fetched;
}

/**
 * The event root of the page, as an app path (see `useEventRootUrl`).
 *
 * @param content - The content of the page, as the root route has it.
 * @returns The app path of the event root, or an empty string.
 */
export function useEventRoot(
  content: (WithComponents & { '@id'?: string }) | null | undefined,
): string {
  return toAppPath(useEventRootUrl(content));
}

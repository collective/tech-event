import { useCallback, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router';
import type { VocabularyColors } from '@plone-collective/techevent/helpers/colors';
import { getEventRoot } from '@plone-collective/techevent/helpers/eventSettings';
import type { WithComponents } from '@plone-collective/techevent/helpers/eventSettings';
import { REGISTRATION_ROUTES } from '../constants/registration';
import { resourceUrl } from '../helpers/registration';
import { apiBase, siteUrlOf, toAppPath } from '../helpers/api';

/** What the server answers about the event of a page. */
export interface EventRootAnswer {
  /** The event root, as an app path. Empty without one. */
  eventRoot: string;
  /** The event root, as its backend URL. */
  eventRootUrl: string;
  /** The colors of the terms of each vocabulary. */
  colors: VocabularyColors;
}

/** The answer before the server gives one, and when it fails. */
const NO_ANSWER: EventRootAnswer = {
  eventRoot: '',
  eventRootUrl: '',
  colors: { audience: {}, levels: {}, tracks: {} },
};

/** A request that every component of a page shares. */
interface SharedRequest {
  answer: EventRootAnswer;
  listeners: Set<() => void>;
  controller: AbortController;
}

/** The requests of the components that are on the page, by its path. */
const requests = new Map<string, SharedRequest>();

function ask(pathname: string): SharedRequest {
  const request: SharedRequest = {
    answer: NO_ANSWER,
    listeners: new Set(),
    controller: new AbortController(),
  };
  fetch(resourceUrl(REGISTRATION_ROUTES.eventRoot, pathname), {
    headers: { Accept: 'application/json' },
    signal: request.controller.signal,
  })
    .then((response) => (response.ok ? response.json() : {}))
    .then((answer: Partial<EventRootAnswer>) => {
      request.answer = { ...NO_ANSWER, ...answer };
      request.listeners.forEach((listener) => listener());
    })
    // Without an answer, the page shows as one without an event
    .catch(() => undefined);
  return request;
}

/**
 * Takes part in the request of a page, and asks the server if no component has.
 *
 * @param pathname - The path of the page.
 * @param listener - Called when the answer arrives.
 * @returns The function that leaves the request.
 */
function join(pathname: string, listener: () => void): () => void {
  const request = requests.get(pathname) ?? ask(pathname);
  requests.set(pathname, request);
  request.listeners.add(listener);
  return () => {
    request.listeners.delete(listener);
    // Another component may take its place in the same update, as the tiles do
    // when the day of a schedule changes, so the answer stays until it is over
    queueMicrotask(() => {
      if (request.listeners.size > 0 || requests.get(pathname) !== request) {
        return;
      }
      requests.delete(pathname);
      request.controller.abort();
    });
  };
}

/**
 * The event of the page being shown, asked from the server through the resource
 * route that reads the page with the inherit expansion. The browser never calls
 * the REST API for it. The components of a page share one request.
 *
 * @param isNeeded - Whether the page lacks what the component needs.
 * @returns The answer; empty while it is being asked, or when it isn't needed.
 */
export function useEventRootRequest(isNeeded: boolean): EventRootAnswer {
  const { pathname } = useLocation();
  const subscribe = useCallback(
    (listener: () => void) =>
      isNeeded ? join(pathname, listener) : () => undefined,
    [isNeeded, pathname],
  );
  return useSyncExternalStore(
    subscribe,
    () => (isNeeded && requests.get(pathname)?.answer) || NO_ANSWER,
    () => NO_ANSWER,
  );
}

/**
 * The event root of the page being shown, as its backend URL and as its app
 * path. The page may not carry its inherited event settings, as Aurora serves
 * the content, so the root is then asked for from the server.
 *
 * @param content - The content of the page, as the root route has it.
 * @returns The inherited or the fetched root; empty while it is being asked.
 */
function useEventRootOf(
  content: (WithComponents & { '@id'?: string }) | null | undefined,
): { url: string; path: string } {
  const { pathname } = useLocation();
  const inherited = getEventRoot(content);
  const site = apiBase() || siteUrlOf(content?.['@id'], pathname);
  const inheritedPath = inherited ? toAppPath(inherited, site) : '';
  // Only an app path can be used as one: an absolute URL means the site is unknown
  const needsFetch = !inherited || /^https?:/.test(inheritedPath);
  const { eventRoot, eventRootUrl } = useEventRootRequest(needsFetch);

  return needsFetch
    ? { url: eventRootUrl, path: eventRoot }
    : { url: inherited, path: inheritedPath };
}

/**
 * The event root of the page, as its backend URL (see `useEventRootOf`).
 *
 * @param content - The content of the page, as the root route has it.
 * @returns The URL of the event root, or an empty string while it is asked.
 */
export function useEventRootUrl(
  content: (WithComponents & { '@id'?: string }) | null | undefined,
): string {
  return useEventRootOf(content).url;
}

/**
 * The event root of the page, as an app path (see `useEventRootOf`).
 *
 * @param content - The content of the page, as the root route has it.
 * @returns The app path of the event root, or an empty string.
 */
export function useEventRoot(
  content: (WithComponents & { '@id'?: string }) | null | undefined,
): string {
  return useEventRootOf(content).path;
}

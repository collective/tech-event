import {
  eventColors,
  type VocabularyColors,
} from '@plone-collective/techevent/helpers/colors';
import {
  EVENT_SETTINGS_BEHAVIOR,
  getEventRoot,
  getEventSettingsBehavior,
} from '@plone-collective/techevent/helpers/eventSettings';
import type { WithComponents } from '@plone-collective/techevent/helpers/eventSettings';
import type {
  AttendeesListing,
  Registration,
  RegistrationData,
  RegistrationStatus,
} from '@plone-collective/techevent/types/registration';

/**
 * The part of the Plone client of a request that the endpoints use: its
 * configuration, with the token of the user when there is one.
 */
export interface EndpointClient {
  config: { apiPath: string; token?: string | null };
}

/** What the client throws when the backend answers with an error. */
export interface EndpointError {
  status: number;
  data: unknown;
}

/** The answer of an endpoint: the status and the JSON body. */
export interface EndpointResponse<T> {
  status: number;
  data: T;
}

/**
 * The content path of an endpoint: the root is the empty string, and a
 * trailing slash is dropped.
 *
 * @param path - The content path, such as `/event`.
 * @returns The path to append the endpoint to.
 */
function contentPath(path: string): string {
  return path === '/' ? '' : path.replace(/\/+$/, '');
}

/**
 * Calls an endpoint of the backend with the credentials of the request.
 * Mirrors the Plone client's request: it throws the status and the body of
 * an error answer.
 *
 * @param client - The Plone client of the request.
 * @param method - The HTTP method.
 * @param path - The path of the endpoint, below the site.
 * @param data - The JSON body, for a `POST`.
 * @returns The status and the JSON body of the answer.
 * @throws {EndpointError} When the backend answers with an HTTP error.
 */
async function callEndpoint<T>(
  client: EndpointClient,
  method: 'GET' | 'POST',
  path: string,
  data?: unknown,
): Promise<EndpointResponse<T>> {
  const headers = new Headers({ Accept: 'application/json' });
  if (data !== undefined) headers.set('Content-Type', 'application/json');
  if (client.config.token) {
    headers.set('Authorization', `Bearer ${client.config.token}`);
  }
  const response = await fetch(`${client.config.apiPath}${path}`, {
    method,
    headers,
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const failure: EndpointError = { status: response.status, data: body };
    throw failure;
  }
  return { status: response.status, data: body as T };
}

/** `GET <event>/@registration`: the registration status, and the user's registration. */
export async function getRegistration(
  this: EndpointClient,
  path: string,
): Promise<EndpointResponse<RegistrationStatus>> {
  return callEndpoint(this, 'GET', `${contentPath(path)}/@registration`);
}

/** `POST <event>/@registration`: register for the event. */
export async function postRegistration(
  this: EndpointClient,
  path: string,
  data: Partial<RegistrationData>,
): Promise<EndpointResponse<Registration>> {
  return callEndpoint(this, 'POST', `${contentPath(path)}/@registration`, data);
}

/** `POST <event>/@registration/cancel`: cancel the registration of the user. */
export async function cancelRegistration(
  this: EndpointClient,
  path: string,
): Promise<EndpointResponse<Registration>> {
  return callEndpoint(
    this,
    'POST',
    `${contentPath(path)}/@registration/cancel`,
    {},
  );
}

/** `POST <event>/@registration/verify`: confirm the email address with the emailed token. */
export async function verifyRegistration(
  this: EndpointClient,
  path: string,
  token: string,
): Promise<EndpointResponse<Registration>> {
  return callEndpoint(
    this,
    'POST',
    `${contentPath(path)}/@registration/verify`,
    {
      token,
    },
  );
}

/** `GET <attendees>/@attendees`: the registrations of an Attendees container. */
export async function listAttendees(
  this: EndpointClient,
  path: string,
  reviewState?: string,
): Promise<EndpointResponse<AttendeesListing>> {
  const query = reviewState
    ? `?review_state=${encodeURIComponent(reviewState)}`
    : '';
  return callEndpoint(this, 'GET', `${contentPath(path)}/@attendees${query}`);
}

/** `POST <attendee>/@workflow/<transition>`: a workflow transition of one registration. */
export async function transitionAttendee(
  this: EndpointClient,
  path: string,
  transition: string,
): Promise<EndpointResponse<unknown>> {
  return callEndpoint(
    this,
    'POST',
    `${contentPath(path)}/@workflow/${encodeURIComponent(transition)}`,
    {},
  );
}

/**
 * The event root that a content item takes its event settings from, the colors
 * that they give to the tracks, the levels and the audience, and the days: the item
 * is read with the inherit expansion the Volto add-on asks for, on the server,
 * so the browser never needs the REST API.
 *
 * @param this - The Plone client of the request.
 * @param path - The content path, such as `/registration`.
 * @returns The URL of the event root, or an empty string when the item has
 *   none, the colors of each vocabulary, and the days of the event.
 */
export async function getEventRootOf(
  this: EndpointClient,
  path: string,
): Promise<
  EndpointResponse<{
    eventRoot: string;
    colors: VocabularyColors;
    days: string[];
  }>
> {
  const { data } = await callEndpoint<WithComponents>(
    this,
    'GET',
    `${contentPath(path)}?expand=inherit&expand.inherit.behaviors=${EVENT_SETTINGS_BEHAVIOR}`,
  );
  return {
    status: 200,
    data: {
      eventRoot: getEventRoot(data),
      colors: eventColors(data),
      days: getEventSettingsBehavior(data)?.data?.days ?? [],
    },
  };
}

/** The endpoints, added to the Plone client of each request by `config/server.ts`. */
export const clientEndpoints = {
  getRegistration,
  postRegistration,
  cancelRegistration,
  verifyRegistration,
  listAttendees,
  transitionAttendee,
  getEventRootOf,
};

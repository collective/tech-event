/**
 * What this add-on uses of Aurora's root middleware
 * (`@plone/aurora/app/middleware.server`), for the type check only. The
 * tsconfig maps the module here: the app's own module only type checks inside
 * the app. The client is the Plone client of the request, with the endpoints
 * of `client/index.ts` added to it.
 */
import type { RouterContext } from 'react-router';
import type { EndpointClient, clientEndpoints } from '../client';

/** The Plone client of a request, with the registration endpoints. */
export type RegistrationClient = EndpointClient & typeof clientEndpoints;

/** The Plone client of the request, with the user's credentials. */
export declare const ploneClientContext: RouterContext<RegistrationClient>;

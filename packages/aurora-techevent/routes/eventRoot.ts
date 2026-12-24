import {
  RouterContextProvider,
  type LoaderFunctionArgs,
} from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import { toAppPath } from '../helpers/api';
import { contentPathOf, failureResponse } from '../helpers/resourceRoutes';

/**
 * `GET /@techevent-event-root/<page path>`: the event root that the page takes
 * its event settings from, as an app path, or an empty string when it has
 * none. The browser asks for it to find the registration of a page that does
 * not carry its settings. Its errors are passed on.
 */
export async function loader({
  params,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const cli = context.get(ploneClientContext);
  try {
    const { data } = await cli.getEventRootOf(contentPathOf(params));
    return Response.json({ eventRoot: toAppPath(data.eventRoot) });
  } catch (error) {
    return failureResponse(error, 'Could not find the event of the page');
  }
}

import { RouterContextProvider, type LoaderFunctionArgs } from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import { toAppPath } from '../helpers/api';
import { contentPathOf, failureResponse } from '../helpers/resourceRoutes';

/**
 * `GET /@techevent-event-root/<page path>`: the event root that the page takes
 * its event settings from, as an app path and as its backend URL, or an empty
 * string when it has none, with the colors of the tracks, the levels and the
 * audience, and the days of the event. The browser asks for it on a page that does not carry its settings.
 * Its errors are passed on.
 */
export async function loader({
  params,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const cli = context.get(ploneClientContext);
  try {
    const { data } = await cli.getEventRootOf(contentPathOf(params));
    // The app path for links, and the backend URL for the requests to the REST API
    return Response.json({
      eventRoot: toAppPath(data.eventRoot),
      eventRootUrl: data.eventRoot,
      colors: data.colors,
      days: data.days,
    });
  } catch (error) {
    return failureResponse(error, 'Could not find the event of the page');
  }
}

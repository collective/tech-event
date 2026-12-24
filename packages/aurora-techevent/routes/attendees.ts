import { RouterContextProvider, type LoaderFunctionArgs } from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import { contentPathOf, failureResponse } from '../helpers/resourceRoutes';

/**
 * `GET /@techevent-attendees/<attendees path>?review_state=<state>`: the
 * registrations of an Attendees container, from its `@attendees`, for the
 * organizers. The state filter is optional. Its errors, such as a missing
 * permission, are passed on.
 */
export async function loader({
  params,
  request,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const reviewState =
    new URL(request.url).searchParams.get('review_state') || undefined;
  const cli = context.get(ploneClientContext);
  try {
    const { data } = await cli.listAttendees(
      contentPathOf(params),
      reviewState,
    );
    return Response.json(data);
  } catch (error) {
    return failureResponse(error, 'Could not list the registrations');
  }
}

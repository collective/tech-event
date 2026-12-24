import { RouterContextProvider, type ActionFunctionArgs } from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import { contentPathOf, failureResponse } from '../helpers/resourceRoutes';

/**
 * `POST /@techevent-registration-cancel/<event path>`: cancels the
 * registration of the user for the event. Its errors are passed on.
 */
export async function action({
  params,
  context,
}: ActionFunctionArgs<RouterContextProvider>) {
  const cli = context.get(ploneClientContext);
  try {
    const { status, data } = await cli.cancelRegistration(
      contentPathOf(params),
    );
    return Response.json(data, { status });
  } catch (error) {
    return failureResponse(error, 'Could not cancel the registration');
  }
}

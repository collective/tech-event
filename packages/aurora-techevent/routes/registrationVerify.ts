import {
  RouterContextProvider,
  type ActionFunctionArgs,
} from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import {
  contentPathOf,
  failureResponse,
  jsonObject,
} from '../helpers/resourceRoutes';

/**
 * `POST /@techevent-registration-verify/<event path>` with `{"token": "..."}`
 * from the emailed link: confirms the email address of the registration. Its
 * errors, such as an expired token, are passed on.
 */
export async function action({
  params,
  request,
  context,
}: ActionFunctionArgs<RouterContextProvider>) {
  const body = await jsonObject(request);
  if (typeof body?.token !== 'string' || !body.token) {
    return Response.json(
      { message: 'Invalid payload: expected a "token"' },
      { status: 400 },
    );
  }

  const cli = context.get(ploneClientContext);
  try {
    const { status, data } = await cli.verifyRegistration(
      contentPathOf(params),
      body.token,
    );
    return Response.json(data, { status });
  } catch (error) {
    return failureResponse(error, 'This link is invalid or has expired.');
  }
}

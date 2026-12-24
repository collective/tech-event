import {
  RouterContextProvider,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import type { RegistrationData } from '@plone-collective/techevent/types/registration';
import {
  contentPathOf,
  failureResponse,
  jsonObject,
} from '../helpers/resourceRoutes';

/**
 * The fields of a registration that the browser may send: the others are
 * left out, so that a registration takes only what the form asks for.
 */
const FIELDS = ['first_name', 'last_name', 'email', 'ticket'] as const;

/**
 * The registration data of a request body, with only the text fields of the
 * form.
 *
 * @param body - The JSON body of the request.
 * @returns The fields that the body has as text.
 */
function registrationPayload(
  body: Record<string, unknown>,
): Partial<RegistrationData> {
  const payload: Record<string, string> = {};
  for (const field of FIELDS) {
    if (typeof body[field] === 'string') payload[field] = body[field];
  }
  return payload as Partial<RegistrationData>;
}

/**
 * `GET /@techevent-registration/<event path>`: the registration status of the
 * event, and the user's registration, from `@registration` of the event.
 * Its errors are passed on.
 */
export async function loader({
  params,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const cli = context.get(ploneClientContext);
  try {
    const { data } = await cli.getRegistration(contentPathOf(params));
    return Response.json(data);
  } catch (error) {
    return failureResponse(error, 'Could not read the registration');
  }
}

/**
 * `POST /@techevent-registration/<event path>` with the first name, the last
 * name, the email and, when the event has tickets, the ticket: registers the
 * user for the event. Its errors are passed on.
 */
export async function action({
  params,
  request,
  context,
}: ActionFunctionArgs<RouterContextProvider>) {
  const body = await jsonObject(request);
  if (!body) {
    return Response.json(
      { message: 'Invalid payload: expected a JSON object' },
      { status: 400 },
    );
  }

  const cli = context.get(ploneClientContext);
  try {
    const { status, data } = await cli.postRegistration(
      contentPathOf(params),
      registrationPayload(body),
    );
    return Response.json(data, { status });
  } catch (error) {
    return failureResponse(error, 'Could not register');
  }
}

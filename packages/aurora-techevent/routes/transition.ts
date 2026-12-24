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

/** The workflow transitions the registration desk may run on a registration. */
const TRANSITIONS = [
  'confirm',
  'cancel',
  'check_in',
  'undo_check_in',
  'revert',
] as const;

/**
 * `POST /@techevent-transition/<attendee path>` with `{"transition": "..."}`:
 * runs a workflow transition of a registration, through its `@workflow`. Only
 * the transitions of the registration desk are run. Its errors are passed on.
 */
export async function action({
  params,
  request,
  context,
}: ActionFunctionArgs<RouterContextProvider>) {
  const path = contentPathOf(params);
  const body = await jsonObject(request);
  const transition = body?.transition;
  if (
    path === '/' ||
    typeof transition !== 'string' ||
    !(TRANSITIONS as readonly string[]).includes(transition)
  ) {
    return Response.json(
      { message: 'Invalid payload: expected a transition of the desk' },
      { status: 400 },
    );
  }

  const cli = context.get(ploneClientContext);
  try {
    const { data } = await cli.transitionAttendee(path, transition);
    return Response.json(data ?? null);
  } catch (error) {
    return failureResponse(error, 'Could not change the registration');
  }
}

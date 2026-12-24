/**
 * The content path of a resource route, from its splat: `news/a` gives
 * `/news/a`, and an empty splat gives the site root.
 *
 * @param params - The route params; `*` is the splat.
 * @returns The content path.
 */
export function contentPathOf(
  params: Record<string, string | undefined>,
): string {
  return `/${params['*'] || ''}`;
}

/** What the Plone client throws when the backend answers with an error. */
export interface ClientFailure {
  status?: unknown;
  data?: { message?: string; error?: { message?: string } };
}

/**
 * The answer of a resource route to a failed backend request: the status of
 * the backend's answer, and its message, as `{ message }`. Without a usable
 * status, it answers 502.
 *
 * @param error - What the client threw.
 * @param fallback - The message when the backend gave none.
 * @returns The JSON response.
 */
export function failureResponse(
  error: unknown,
  fallback = 'The request failed',
): Response {
  const failure = error as ClientFailure | null;
  const status = Number(failure?.status);
  return Response.json(
    {
      message:
        failure?.data?.error?.message || failure?.data?.message || fallback,
    },
    { status: status >= 400 && status < 600 ? status : 502 },
  );
}

/**
 * A JSON body of a request, when it is an object.
 *
 * @param request - The request of the route.
 * @returns The object, or null when the body is missing or not an object.
 */
export async function jsonObject(
  request: Request,
): Promise<Record<string, unknown> | null> {
  const body: unknown = await request.json().catch(() => null);
  return body !== null && typeof body === 'object' && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : null;
}

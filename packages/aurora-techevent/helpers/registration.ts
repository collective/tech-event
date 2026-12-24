import i18next from 'i18next';

/** The emailed confirmation link, below its event root. */
export const VERIFY_ROUTE = '/registration/verify';

/** The registration desk of the organizers, below an Attendees container. */
export const MANAGE_ROUTE = '/manage-registrations';

/**
 * The app path of a resource route for a content path, such as
 * `/@techevent-registration/event` for `/event`, and `/@techevent-attendees/`
 * for the site root.
 *
 * @param resource - The name of the resource route, such as `@techevent-attendees`.
 * @param appPath - The path of the content, in the app or as a URL under the site.
 * @returns The path of the resource route, with no leading `/` in the content path.
 */
export function resourceUrl(resource: string, appPath: string): string {
  const path = appPath.replace(/^\/+|\/+$/g, '');
  return `/${resource}/${path}`;
}

/**
 * The path of the context of a page, from the path of the page. The page
 * lives below its context: an event root, or an Attendees container.
 *
 * @param pathname - Such as `/event/registration/verify`.
 * @param route - The page's own path, such as {@link VERIFY_ROUTE}.
 * @returns The context, such as `/event`, or `/` when the page is at the root.
 */
export function contextFromPath(pathname: string, route: string): string {
  const index = pathname.lastIndexOf(route);
  return index > 0 ? pathname.slice(0, index) : '/';
}

/**
 * The date and time of the end of registration, in the language of the app.
 *
 * @param closesAt - The ISO date and time that registration closes at.
 * @returns The formatted date, or an empty string for an invalid date.
 */
export function formatClosesAt(closesAt: string): string {
  const date = new Date(closesAt);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(i18next.language || 'en', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
}

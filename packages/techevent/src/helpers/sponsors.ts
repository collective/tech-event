/**
 * The endpoint that lists the sponsor levels and benefits of an event.
 *
 * @param eventRoot - The URL of the event root.
 * @returns The `@sponsors` URL of the event.
 */
export function sponsorsEndpoint(eventRoot: string): string {
  return `${eventRoot.replace(/\/+$/, '')}/@sponsors`;
}

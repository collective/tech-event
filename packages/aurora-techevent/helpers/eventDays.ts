/**
 * The days of the event, as the event settings list them. The schedule block
 * offers them as the choices of its "Days to show" field, as the Volto block
 * does. The schedule view fills the list from the page it renders in, because
 * the settings form gets no content of its own.
 */
let eventDays: string[] = [];

/**
 * Sets the days that the schedule block offers as choices.
 *
 * @param days - The days, as `YYYY-MM-DD` dates.
 */
export function setEventDays(days: string[]): void {
  eventDays = [...days];
}

/**
 * The choices of the "Days to show" field: each day as a `[value, label]`
 * pair, as the Volto block has them.
 *
 * @returns The choices, in the order of the event settings.
 */
export function eventDayChoices(): [string, string][] {
  return eventDays.map((day) => [day, day]);
}

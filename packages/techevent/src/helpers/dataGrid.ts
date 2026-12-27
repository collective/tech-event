/**
 * The rows of a list field whose items are objects, as the tech event
 * widgets edit them. The rules are the ones the Volto add-on's DataGridList
 * applies, so both frontends store the same data.
 */

/** A row of the list: an object, with the `@id` the widget gives it. */
export type DataGridRow = Record<string, unknown> & {
  '@id'?: string;
  id?: string;
};

/** The schema property of a field of a row, as far as the rows need it. */
export type DataGridRowProperty = {
  default?: unknown;
};

/**
 * The rows with their `@id`. The `@id` falls back to `id`, the way the Volto
 * add-on's DataGridList reads them.
 *
 * @param rows - The rows, as the field stores them.
 * @returns A new list of rows, each with an `@id`.
 */
export function withRowIds(
  rows: DataGridRow[] | null | undefined,
): DataGridRow[] {
  return (rows ?? []).map((row) => ({
    ...row,
    '@id': row['@id'] ?? row.id,
  }));
}

/** A random UUID. The browser only makes one for a page over HTTPS. */
const newUuid = (): string => {
  const { crypto } = globalThis;
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'));
  return [
    hex.slice(0, 4),
    hex.slice(4, 6),
    hex.slice(6, 8),
    hex.slice(8, 10),
    hex.slice(10),
  ]
    .map((part) => part.join(''))
    .join('-');
};

/**
 * A new row: an `@id` and an `id`, each a new UUID, and the defaults of the
 * fields of the row schema that declare one.
 *
 * @param properties - The properties of the row schema.
 * @param newId - Makes an identifier. Defaults to a random UUID.
 * @returns The new row.
 */
export function createRow(
  properties: Record<string, DataGridRowProperty> = {},
  newId: () => string = newUuid,
): DataGridRow {
  const defaults = Object.fromEntries(
    Object.entries(properties)
      .filter(([, property]) => property?.default !== undefined)
      .map(([name, property]) => [name, property.default]),
  );
  return { '@id': newId(), id: newId(), ...defaults };
}

/**
 * The rows with the one at `from` moved to `to`. The rows of the list are not
 * changed. An index out of the list leaves the order as it is.
 *
 * @param rows - The rows.
 * @param from - The index of the row to move.
 * @param to - The index the row takes.
 * @returns A new list of rows in the new order.
 */
export function moveRow<T>(rows: readonly T[], from: number, to: number): T[] {
  const next = [...rows];
  if (from < 0 || from >= next.length || to < 0 || to >= next.length) {
    return next;
  }
  const [row] = next.splice(from, 1);
  next.splice(to, 0, row);
  return next;
}

/**
 * The rows without the one at `index`.
 *
 * @param rows - The rows.
 * @param index - The index of the row to remove.
 * @returns A new list of rows.
 */
export function removeRow<T>(rows: readonly T[], index: number): T[] {
  return rows.filter((_, position) => position !== index);
}

/**
 * The title of a row: its `title`, or the title of its schema with the
 * position of the row.
 *
 * @param row - The row.
 * @param schemaTitle - The title of the row schema, such as `Step`.
 * @param index - The position of the row, from zero.
 * @returns The title to show for the row.
 */
export function rowTitle(
  row: DataGridRow,
  schemaTitle: string | undefined,
  index: number,
): string {
  return row.title ? String(row.title) : `${schemaTitle ?? ''} #${index + 1}`;
}

/**
 * The color of a row, such as a track, for the square beside its title.
 *
 * @param row - The row.
 * @returns The value of its `color`, or undefined without one.
 */
export function rowColor(row: DataGridRow): string | undefined {
  const { color } = row;
  return typeof color === 'string' && color.trim() ? color.trim() : undefined;
}

/**
 * The index of the open row once the row at `removed` is gone.
 *
 * @param open - The index of the open row, or -1 when none is.
 * @param removed - The index of the row that is removed.
 * @returns The index the open row has now, or -1 when it was the removed one.
 */
export function openAfterRemoval(open: number, removed: number): number {
  if (open === removed) return -1;
  return open > removed ? open - 1 : open;
}

/**
 * The title of a list inside a sentence, as in "No tracks yet.": in lower case,
 * but for German, whose nouns keep their capital.
 *
 * @param title - The title of the field, such as `Tracks`.
 * @param locale - The locale of the interface.
 */
export function titleInSentence(
  title: string | undefined,
  locale: string,
): string {
  const text = title ?? '';
  return /^de\b/i.test(locale) ? text : text.toLocaleLowerCase(locale);
}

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

const newUuid = (): string => globalThis.crypto.randomUUID();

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

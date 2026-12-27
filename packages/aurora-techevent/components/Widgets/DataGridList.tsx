import { useEffect, useId, useRef, useState } from 'react';
import config from '@plone/registry';
import {
  Button,
  Checkbox,
  Label,
  NumberField,
  Select,
  TextField,
} from '@plone/quanta';
import { AddIcon, ArrowdownIcon, ArrowupIcon } from '@plone/icons';
import {
  createRow,
  moveRow,
  removeRow,
  rowColor,
  rowTitle,
  titleInSentence,
  withRowIds,
  type DataGridRow,
} from '@plone-collective/techevent/helpers/dataGrid';
import { currentLanguage, translate } from '../../helpers/i18n';
import { TechEventIcon } from '../Icons/TechEventIcon';
import { DndSortableList, sortableUid } from './DndSortableList';

/** A field of a row: the schema properties the row editor reads. */
export type DataGridRowField = {
  title?: string;
  description?: string;
  type?: string;
  widget?: string;
  default?: unknown;
  mode?: string;
  readonly?: boolean;
  /** Choices as `[value, label]` pairs, such as a Plone choice field has. */
  choices?: Array<[string, string]>;
};

/** The schema of a row, which the field schema carries as `items`. */
export type DataGridRowSchema = {
  title?: string;
  addMessage?: string;
  fieldsets?: Array<{ id: string; title: string; fields: string[] }>;
  properties?: Record<string, DataGridRowField>;
  required?: string[];
};

export interface DataGridListProps {
  /** The name of the field in the form data. */
  name: string;
  /** The rows, as the content stores them. */
  value?: DataGridRow[] | null;
  /** Called with the whole list of rows after each change. */
  onChange: (value: DataGridRow[]) => void;
  onBlur?: () => void;
  label?: string;
  description?: string;
  required?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  errorMessage?: string;
  /**
   * The field schema. Its `items` is the schema of a row, which the form does
   * not pass as a widget prop.
   */
  schema?: {
    title?: string;
    items?: DataGridRowSchema;
    [key: string]: unknown;
  };
  /**
   * The `allow_reorder` widget prop the backend sends. The rows can always be
   * reordered here, as in the Volto add-on, so the prop changes nothing.
   */
  allow_reorder?: boolean;
}

/**
 * The names of the fields of a row, in the order of its fieldsets. Fields
 * that no fieldset lists come after them, and hidden fields are left out.
 *
 * @param rowSchema - The schema of a row.
 * @returns The names of the fields to show in a row.
 */
export function rowFieldNames(
  rowSchema: DataGridRowSchema | undefined,
): string[] {
  const properties = rowSchema?.properties ?? {};
  const listed = (rowSchema?.fieldsets ?? []).flatMap((set) => set.fields);
  const names = [
    ...listed,
    ...Object.keys(properties).filter((name) => !listed.includes(name)),
  ];
  return [...new Set(names)].filter(
    (name) => name in properties && properties[name]?.mode !== 'hidden',
  );
}

/**
 * A field of a row. A widget registered under the field's `widget` name is
 * used first, as the form does for its own fields. Otherwise the field shows a
 * select for its choices, or an input for its type.
 */
function RowField(props: {
  name: string;
  field: DataGridRowField;
  value: unknown;
  required: boolean;
  disabled: boolean;
  onChange: (value: unknown) => void;
}) {
  const { name, field, value, required, disabled, onChange } = props;
  const label = field.title ?? name;
  const description = field.description;
  const readOnly = disabled || !!field.readonly;

  const Registered = field.widget
    ? config.getWidget(field.widget, 'widget')
    : undefined;
  if (Registered) {
    return (
      <Registered
        name={name}
        value={value}
        defaultValue={field.default}
        label={label}
        description={description}
        required={required}
        readOnly={readOnly}
        disabled={disabled}
        onChange={onChange}
        schema={field}
        choices={field.choices}
      />
    );
  }

  if (field.choices?.length) {
    return (
      <Select
        label={label}
        description={description}
        isRequired={required}
        isDisabled={readOnly}
        selectedKey={typeof value === 'string' ? value : null}
        onSelectionChange={(key) => onChange(String(key))}
        items={field.choices.map(([choice, text]) => ({
          value: choice,
          label: text,
        }))}
      />
    );
  }

  if (field.type === 'boolean') {
    return (
      <Checkbox
        isSelected={value === true}
        isDisabled={readOnly}
        onChange={(checked) => onChange(checked)}
      >
        {label}
      </Checkbox>
    );
  }

  if (field.type === 'integer' || field.type === 'number') {
    return (
      <NumberField
        label={label}
        description={description}
        isRequired={required}
        isDisabled={readOnly}
        value={typeof value === 'number' ? value : NaN}
        onChange={(number) => onChange(Number.isNaN(number) ? null : number)}
      />
    );
  }

  return (
    <TextField
      label={label}
      description={description}
      isRequired={required}
      isDisabled={readOnly}
      value={typeof value === 'string' ? value : ''}
      onChange={(text) => onChange(text)}
    />
  );
}

/**
 * The widget of a list of objects, such as the sponsor levels or the
 * benefits of the tech event: each row opens to show its fields, and can be
 * added, removed and moved. The Volto add-on has the same rows.
 *
 * The value is the list of rows, each with the `@id` the Volto add-on's
 * DataGridList gives it, so both frontends store the same data. Registered
 * as `dataGridList`, the widget name the backend schemas use.
 *
 * @param props - The widget props that the settings form passes.
 * @returns The rows, with the buttons to edit them.
 */
export function DataGridList(props: DataGridListProps) {
  const {
    name,
    value,
    onChange,
    label,
    description,
    readOnly = false,
    disabled = false,
    invalid = false,
    errorMessage,
    schema,
  } = props;
  const rowSchema = schema?.items;
  const fieldNames = rowFieldNames(rowSchema);
  const rows = withRowIds(value);
  const locked = readOnly || disabled;

  const labelId = useId();
  const descriptionId = useId();
  const panelId = useId();
  const container = useRef<HTMLDivElement>(null);
  /** The index of the row that gets the focus once the rows have changed. */
  const focusOn = useRef<number | null>(null);
  const [expanded, setExpanded] = useState<string | null>(() =>
    rows.length ? sortableUid(rows[rows.length - 1], rows.length - 1) : null,
  );

  // A new row takes the focus, and so does the one after a removed row. After
  // the last one, it is the add button that does.
  useEffect(() => {
    const index = focusOn.current;
    if (index === null) return undefined;
    focusOn.current = null;
    // The list of react-aria shows its new rows after this render
    const frame = requestAnimationFrame(() => {
      const titles = container.current?.querySelectorAll<HTMLElement>(
        '.techeventRow-title',
      );
      const target =
        titles?.[index] ??
        container.current?.querySelector<HTMLElement>('[data-add-row]');
      // The list gives the focus back to its current row, so it comes first
      target?.closest<HTMLElement>('[role="row"]')?.focus();
      target?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [rows.length]);

  const nameOf = (row: DataGridRow, index: number) =>
    rowTitle(row, rowSchema?.title || label, index);

  const named = (message: string, name: string) =>
    translate(message).replace('{name}', () => name);

  const addRow = () => {
    const row = createRow(rowSchema?.properties ?? {});
    focusOn.current = rows.length;
    onChange([...rows, row]);
    setExpanded(sortableUid(row, rows.length));
  };

  const removeAt = (index: number) => {
    focusOn.current = index;
    if (expanded === sortableUid(rows[index], index)) setExpanded(null);
    onChange(removeRow(rows, index));
  };

  const changeField = (index: number, field: string, fieldValue: unknown) => {
    onChange(
      rows.map((row, position) =>
        position === index ? { ...row, [field]: fieldValue } : row,
      ),
    );
  };

  return (
    <div
      className="flex flex-col gap-3"
      data-slot="data-grid-list"
      ref={container}
    >
      <div
        role="group"
        aria-labelledby={labelId}
        aria-describedby={description ? descriptionId : undefined}
        className="flex flex-col gap-3"
      >
        <Label id={labelId}>{label}</Label>
        {description && (
          <p id={descriptionId} className="text-sm text-quanta-iron">
            {description}
          </p>
        )}
        {!locked && (
          <Button
            variant="neutral"
            className="self-start"
            data-add-row=""
            onPress={addRow}
          >
            <AddIcon aria-hidden="true" />
            {rowSchema?.addMessage ||
              `${translate('Add')} ${rowSchema?.title || label || ''}`.trim()}
          </Button>
        )}
        {rows.length === 0 && (
          <p className="techevent techeventRows-empty">
            {translate('No {list} yet.').replace('{list}', () =>
              titleInSentence(label, currentLanguage()),
            )}
          </p>
        )}
        {rows.length > 0 && (
          <DndSortableList
            items={rows}
            label={label}
            nameOf={nameOf}
            disabled={locked}
            onMove={(from, to) => onChange(moveRow(rows, from, to))}
          >
            {({
              uid,
              item,
              index,
              handle,
              canMoveUp,
              canMoveDown,
              moveUp,
              moveDown,
            }) => {
              const isOpen = expanded === uid;
              const itemName = nameOf(item, index);
              const color = rowColor(item);
              return (
                <div className={`techeventRow${isOpen ? ' is-open' : ''}`}>
                  <div className="techevent techeventRow-bar">
                    {handle}
                    <button
                      type="button"
                      className="techeventRow-title"
                      aria-expanded={isOpen}
                      aria-controls={`${panelId}-${uid}`}
                      onClick={() => setExpanded(isOpen ? null : uid)}
                    >
                      {color && (
                        <span
                          className="techeventRow-color"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="techeventRow-text">
                        {itemName}{' '}
                        {!!item.title && (
                          <span className="techeventHidden">
                            {`#${index + 1}`}
                          </span>
                        )}
                      </span>
                      <TechEventIcon name="chevron" size={20} />
                    </button>
                    {!locked && (
                      <>
                        {/* A disabled button would lose the focus at the end */}
                        <button
                          type="button"
                          className="techeventRow-action"
                          aria-label={named('Move {name} up', itemName)}
                          aria-disabled={!canMoveUp}
                          onClick={() => canMoveUp && moveUp()}
                        >
                          <ArrowupIcon aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="techeventRow-action"
                          aria-label={named('Move {name} down', itemName)}
                          aria-disabled={!canMoveDown}
                          onClick={() => canMoveDown && moveDown()}
                        >
                          <ArrowdownIcon aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="techeventRow-action is-danger"
                          aria-label={named('Remove {name}', itemName)}
                          onClick={() => removeAt(index)}
                        >
                          <TechEventIcon name="trash" size={20} />
                        </button>
                      </>
                    )}
                  </div>
                  <div
                    className="techeventRow-panel flex flex-col gap-4"
                    id={`${panelId}-${uid}`}
                    hidden={!isOpen}
                  >
                    {isOpen &&
                      fieldNames.map((field) => (
                        <RowField
                          key={field}
                          name={`${name}.${index}.${field}`}
                          field={rowSchema?.properties?.[field] ?? {}}
                          value={item[field]}
                          required={
                            rowSchema?.required?.includes(field) ?? false
                          }
                          disabled={locked}
                          onChange={(fieldValue) =>
                            changeField(index, field, fieldValue)
                          }
                        />
                      ))}
                  </div>
                </div>
              );
            }}
          </DndSortableList>
        )}
        {invalid && errorMessage && (
          <p className="text-sm text-quanta-cherry">{errorMessage}</p>
        )}
      </div>
    </div>
  );
}

export default DataGridList;

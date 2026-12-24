import { useId, useState } from 'react';
import config from '@plone/registry';
import {
  Accordion,
  AccordionItem,
  AccordionItemTrigger,
  AccordionPanel,
  Button,
  Checkbox,
  Label,
  NumberField,
  Select,
  TextField,
} from '@plone/quanta';
import { AddIcon, ArrowdownIcon, ArrowupIcon, BinIcon } from '@plone/icons';
import {
  createRow,
  moveRow,
  removeRow,
  rowTitle,
  withRowIds,
  type DataGridRow,
} from '@plone-collective/techevent/helpers/dataGrid';
import { translate } from '../../helpers/i18n';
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
 * benefits of the tech event: each row is a collapsible panel with the
 * fields of the row, which can be added, removed and moved up or down.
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
  const [expanded, setExpanded] = useState<string | null>(() =>
    rows.length ? sortableUid(rows[rows.length - 1], rows.length - 1) : null,
  );

  const addRow = () => {
    const row = createRow(rowSchema?.properties ?? {});
    onChange([...rows, row]);
    setExpanded(sortableUid(row, rows.length));
  };

  const removeAt = (index: number) => {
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
    <div className="flex flex-col gap-3" data-slot="data-grid-list">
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
          <Button variant="neutral" className="self-start" onPress={addRow}>
            <AddIcon aria-hidden="true" />
            {rowSchema?.addMessage ??
              `${translate('Add')} ${rowSchema?.title ?? label ?? ''}`.trim()}
          </Button>
        )}
        {rows.length > 0 && (
          <Accordion
            expandedKeys={expanded ? [expanded] : []}
            onExpandedChange={(keys) => {
              const [first] = [...keys];
              setExpanded(first === undefined ? null : String(first));
            }}
          >
            <DndSortableList
              items={rows}
              label={label}
              disabled={locked}
              onMove={(from, to) => onChange(moveRow(rows, from, to))}
            >
              {({
                uid,
                item,
                index,
                canMoveUp,
                canMoveDown,
                moveUp,
                moveDown,
              }) => (
                <AccordionItem
                  id={uid}
                  className="rounded-md border border-quanta-silver px-3"
                >
                  <div className="flex items-center gap-1">
                    <AccordionItemTrigger className="flex-1">
                      {rowTitle(item, rowSchema?.title, index)}
                    </AccordionItemTrigger>
                    {!locked && (
                      <>
                        <Button
                          variant="icon"
                          aria-label={`${translate('Move up')} #${index + 1}`}
                          isDisabled={!canMoveUp}
                          onPress={moveUp}
                        >
                          <ArrowupIcon aria-hidden="true" />
                        </Button>
                        <Button
                          variant="icon"
                          aria-label={`${translate('Move down')} #${index + 1}`}
                          isDisabled={!canMoveDown}
                          onPress={moveDown}
                        >
                          <ArrowdownIcon aria-hidden="true" />
                        </Button>
                        <Button
                          variant="icon"
                          aria-label={`${translate('Remove item')} #${
                            index + 1
                          }`}
                          onPress={() => removeAt(index)}
                        >
                          <BinIcon aria-hidden="true" />
                        </Button>
                      </>
                    )}
                  </div>
                  <AccordionPanel>
                    <div className="flex flex-col gap-4 pb-3">
                      {fieldNames.map((field) => (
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
                  </AccordionPanel>
                </AccordionItem>
              )}
            </DndSortableList>
          </Accordion>
        )}
        {invalid && errorMessage && (
          <p className="text-sm text-quanta-cherry">{errorMessage}</p>
        )}
      </div>
    </div>
  );
}

export default DataGridList;

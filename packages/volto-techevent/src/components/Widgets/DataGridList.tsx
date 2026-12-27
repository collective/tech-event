import { useEffect, useId, useRef, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import cx from 'classnames';
import { Button } from '@plone/components';
import { Text } from 'react-aria-components';
import FormFieldWrapper from '@plone/volto/components/manage/Widgets/FormFieldWrapper';
import ObjectWidget from '@plone/volto/components/manage/Widgets/ObjectWidget';
import { applySchemaDefaults } from '@plone/volto/helpers/Blocks/Blocks';
import config from '@plone/volto/registry';
import {
  createRow,
  moveRow,
  openAfterRemoval,
  removeRow,
  rowColor,
  rowTitle,
  titleInSentence,
  withRowIds,
  type DataGridRow,
} from '@plone-collective/techevent/helpers/dataGrid';
import type { DragEndEvent } from '@dnd-kit/core';
import type { BlockConfigBase, Content, JSONSchema } from '@plone/types';
import type { IntlShape } from 'react-intl';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';
import DndSortableList from './DndSortableList/DndSortableList';

const messages = defineMessages({
  add: {
    id: 'Add (object list)',
    defaultMessage: 'Add',
  },
  move: {
    id: 'Move {name}',
    defaultMessage: 'Move {name}',
  },
  remove: {
    id: 'Remove {name}',
    defaultMessage: 'Remove {name}',
  },
  empty: {
    id: 'No {list} yet.',
    defaultMessage: 'No {list} yet.',
  },
});

export type DataGridListWidgetSchema =
  | (JSONSchema & { addMessage: string })
  | ((props: DataGridListWidgetProps) => JSONSchema & { addMessage: string });

export type DataGridListWidgetProps = {
  /**
   * The ID of the widget.
   */
  id: string;
  /**
   * The ID of the block this widget belongs to.
   */
  block: string;
  /**
   * The fieldset this widget belongs to.
   */
  fieldSet: string;
  /**
   * The title of the widget.
   */
  title: string;
  /**
   * The current value of the widget, which is BlocksData.
   */
  value?: Array<Record<string, any>>;
  /**
   * The default value for the widget. Can be a string or an object.
   */
  default?: string | object;
  /**
   * Whether the widget is required.
   */
  required?: boolean;
  /**
   * The value to use when the widget is missing a value.
   */
  missing_value?: unknown;
  /**
   * The CSS class name for the widget.
   */
  className?: string;
  /**
   * A callback function that is called when the value of the widget changes.
   * @param id The ID of the widget.
   * @param value The new value of the widget.
   */
  onChange: (id: string, value: any) => void;
  /**
   * The index of the currently active object.
   */
  activeObject: number;
  /**
   * A callback function that is called to set the active object.
   * @param index The index of the object to set as active.
   */
  setActiveObject: (index: number) => void;
  /**
   * The schema for the DataGridListWidget.
   */
  items?: DataGridListWidgetSchema;
  schema?: DataGridListWidgetSchema;
  /**
   * The name of the schema.
   */
  schemaName?: string | undefined;
  /**
   * An optional function to enhance the schema.
   * @param args An object containing the schema, form data, intl, navRoot, and contentType.
   */
  schemaEnhancer?: (args: {
    schema: JSONSchema & { addMessage: string };
    formData: BlockConfigBase;
    intl: IntlShape;
    navRoot: Content;
    contentType: string;
  }) => JSONSchema;
};

const EMPTY_SCHEMA = {
  fieldsets: [
    {
      id: 'default',
      title: 'Default',
      fields: [],
    },
  ],
  properties: {},
  required: [],
};

/**
 * The widget of a list of objects, such as the tracks of the event: a row for
 * each, which opens to show its fields, and which can be moved and removed. The
 * Aurora add-on has the same rows, and stores the same data.
 */
const DataGridListWidget = (props: DataGridListWidgetProps) => {
  const { block, id, onChange, schemaEnhancer, schemaName, title } = props;
  const intl = useIntl();
  const panelId = useId();
  const container = useRef<HTMLDivElement>(null);
  /** The index of the row that gets the focus once the rows have changed. */
  const focusOn = useRef<number | null>(null);

  const schema =
    config.getUtility({
      type: 'schema',
      name: schemaName,
    }).method ||
    props.items ||
    EMPTY_SCHEMA;

  const rows = withRowIds(props.value);

  const [localActiveObject, setLocalActiveObject] = useState(
    props.activeObject ?? rows.length - 1,
  );
  const isControlled =
    typeof props.activeObject === 'number' && Boolean(props.setActiveObject);
  const activeObject = isControlled ? props.activeObject : localActiveObject;
  const setActiveObject = isControlled
    ? props.setActiveObject
    : setLocalActiveObject;

  const objectSchema =
    typeof schema === 'function' ? schema({ ...props, activeObject }) : schema;
  // The schemas of the backend have no title of their own
  const rowName = objectSchema.title || title;
  const add = intl.formatMessage(messages.add);

  /** The schema of a row, which the enhancer can change for its data. */
  const schemaOf = (row: DataGridRow) =>
    schemaEnhancer
      ? // @ts-ignore - TODO Make sure this continues to have sense
        schemaEnhancer({
          schema: objectSchema,
          formData: row as unknown as BlockConfigBase,
          intl,
        })
      : objectSchema;

  // A new row takes the focus, and so does the one after a removed row. After
  // the last one, it is the add button that does.
  useEffect(() => {
    if (focusOn.current === null) return;
    const titles = container.current?.querySelectorAll<HTMLElement>(
      '.techeventRow-title',
    );
    const target =
      titles?.[focusOn.current] ??
      container.current?.querySelector<HTMLElement>('.techeventRows-add');
    focusOn.current = null;
    target?.focus();
  }, [rows.length]);

  const addRow = () => {
    const data = createRow();
    const row = applySchemaDefaults({ data, schema: schemaOf(data), intl });
    focusOn.current = rows.length;
    onChange(id, [...rows, row]);
    setActiveObject(rows.length);
  };

  const removeAt = (index: number) => {
    focusOn.current = index;
    onChange(id, removeRow(rows, index));
    setActiveObject(openAfterRemoval(activeObject, index));
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    // A row that is dropped outside the list stays where it was
    if (!over || active.id === over.id) return;
    const indexOf = (uid: string | number) =>
      rows.findIndex((row) => row['@id'] === uid);
    onChange(id, moveRow(rows, indexOf(active.id), indexOf(over.id)));
  };

  const nameOf = (row: DataGridRow, index: number) =>
    rowTitle(row, rowName, index);

  return (
    <div className="object-list-widget datagrid field" ref={container}>
      <FormFieldWrapper {...props} noForInFieldLabel className="objectlist">
        <div className="techeventRows-head">
          <Button
            className="techevent techeventRows-add"
            aria-label={objectSchema.addMessage || `${add} ${rowName}`}
            onPress={addRow}
          >
            <TechEventIcon name="plus" size={18} />
            <Text>
              {objectSchema.addMessage ||
                [add, objectSchema.title].filter(Boolean).join(' ')}
            </Text>
          </Button>
        </div>
      </FormFieldWrapper>
      {rows.length === 0 ? (
        <p className="techevent techeventRows-empty">
          {intl.formatMessage(messages.empty, {
            list: titleInSentence(title, intl.locale),
          })}
        </p>
      ) : (
        <div className="techeventRows">
          <DndSortableList
            items={rows}
            nameOf={nameOf}
            handleDragEnd={handleDragEnd}
            activeObject={activeObject}
            setActiveObject={setActiveObject}
          >
            {({ item, uid, index, attributes, listeners, isDragging }) => {
              const isOpen = activeObject === index;
              const name = nameOf(item, index);
              const color = rowColor(item);
              return (
                <div
                  className={cx('techeventRow', {
                    'is-open': isOpen,
                    'is-lifted': isDragging,
                  })}
                >
                  <div className="techevent techeventRow-bar">
                    <button
                      {...attributes}
                      {...listeners}
                      type="button"
                      className="techeventRow-handle"
                      aria-label={intl.formatMessage(messages.move, { name })}
                    >
                      <TechEventIcon name="drag" size={20} />
                    </button>
                    <button
                      type="button"
                      className="techeventRow-title"
                      aria-expanded={isOpen}
                      aria-controls={`${panelId}-${uid}`}
                      onClick={() => setActiveObject(isOpen ? -1 : index)}
                    >
                      {color && (
                        <span
                          className="techeventRow-color"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="techeventRow-text">
                        {name}{' '}
                        {item.title && (
                          <span className="techeventHidden">{`#${index + 1}`}</span>
                        )}
                      </span>
                      <TechEventIcon name="chevron" size={20} />
                    </button>
                    <button
                      type="button"
                      className="techeventRow-action is-danger"
                      aria-label={intl.formatMessage(messages.remove, { name })}
                      onClick={() => removeAt(index)}
                    >
                      <TechEventIcon name="trash" size={20} />
                    </button>
                  </div>
                  <div
                    className="techeventRow-panel"
                    id={`${panelId}-${uid}`}
                    hidden={!isOpen}
                  >
                    <ObjectWidget
                      id={uid}
                      key={`row-${uid}`}
                      block={block}
                      schema={schemaOf(item)}
                      value={item}
                      onChange={(_field: string, row: DataGridRow) =>
                        onChange(
                          id,
                          rows.map((other, position) =>
                            position === index ? row : other,
                          ),
                        )
                      }
                    />
                  </div>
                </div>
              );
            }}
          </DndSortableList>
        </div>
      )}
    </div>
  );
};
export default DataGridListWidget;

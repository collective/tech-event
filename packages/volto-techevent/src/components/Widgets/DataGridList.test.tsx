// @vitest-environment jsdom
import { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import DataGridListWidget, {
  type DataGridListWidgetProps,
} from './DataGridList';
import { renderInVolto } from '../../testing/render';

const schema = {
  title: 'Step',
  addMessage: 'Add step',
  fieldsets: [{ id: 'default', title: 'Default', fields: ['title'] }],
  properties: { title: { title: 'Title', type: 'string' } },
  required: [],
};

function props(
  overrides: Partial<DataGridListWidgetProps> = {},
): DataGridListWidgetProps {
  return {
    id: 'steps',
    block: 'block-1',
    fieldSet: 'default',
    title: 'Steps',
    value: [],
    onChange: vi.fn(),
    activeObject: 0,
    setActiveObject: vi.fn(),
    items: schema,
    ...overrides,
  } as DataGridListWidgetProps;
}

const rows = [
  { '@id': 'a', title: 'Intro', color: '#be28bb' },
  { '@id': 'b' },
  { '@id': 'c', title: 'Wrap-up' },
];

/** The widget in a form, which gives it the value that it reports. */
const Form = ({ initial }: { initial: DataGridListWidgetProps['value'] }) => {
  const [value, setValue] = useState(initial);
  return (
    <DataGridListWidget
      {...props({ value, activeObject: undefined, setActiveObject: undefined })}
      onChange={(_id, next) => setValue(next)}
    />
  );
};

const button = (name: string) => screen.getByRole('button', { name });
const titles = () =>
  Array.from(document.querySelectorAll('.techeventRow-title')).map((title) =>
    title.textContent?.trim(),
  );

describe('DataGridListWidget', () => {
  it('shows the add button with the schema add message', () => {
    const { getByRole } = renderInVolto(<DataGridListWidget {...props()} />);
    expect(getByRole('button', { name: 'Add step' })).toBeTruthy();
  });

  it('names the button and the rows after the field without a schema title', () => {
    const items = { ...schema, title: undefined, addMessage: undefined };
    renderInVolto(
      <DataGridListWidget
        {...props({ value: [{ '@id': 'a' }] })}
        items={items as unknown as DataGridListWidgetProps['items']}
      />,
    );
    expect(screen.getByRole('button', { name: 'Add Steps' }).textContent).toBe(
      'Add',
    );
    expect(screen.getByRole('button', { name: 'Steps #1' })).toBeTruthy();
  });

  it('adds an item and makes it the active one', () => {
    const onChange = vi.fn();
    const setActiveObject = vi.fn();
    const { getByRole } = renderInVolto(
      <DataGridListWidget
        {...props({
          value: [{ '@id': 'a', title: 'Intro' }],
          onChange,
          setActiveObject,
        })}
      />,
    );
    fireEvent.click(getByRole('button', { name: 'Add step' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    const [id, newValue] = onChange.mock.calls[0];
    expect(id).toBe('steps');
    expect(newValue).toHaveLength(2);
    expect(newValue[0].title).toBe('Intro');
    expect(setActiveObject).toHaveBeenCalledWith(1);
  });

  it('shows one row per item, titled by the item or by its position', () => {
    const { container } = renderInVolto(
      <DataGridListWidget
        {...props({
          value: [{ '@id': 'a', title: 'Intro' }, { '@id': 'b' }],
        })}
      />,
    );
    expect(container.querySelectorAll('.techeventRow')).toHaveLength(2);
    expect(titles()).toEqual(['Intro #1', 'Step #2']);
  });

  it('removes the item of its row', () => {
    const onChange = vi.fn();
    const { getByRole } = renderInVolto(
      <DataGridListWidget
        {...props({
          value: [
            { '@id': 'a', title: 'Intro' },
            { '@id': 'b', title: 'Deep dive' },
          ],
          onChange,
        })}
      />,
    );
    fireEvent.click(getByRole('button', { name: 'Remove Deep dive' }));
    const [, newValue] = onChange.mock.calls[0];
    expect(newValue.map((item: { title: string }) => item.title)).toEqual([
      'Intro',
    ]);
  });

  it('marks only the active row', () => {
    const { container } = renderInVolto(
      <DataGridListWidget
        {...props({
          activeObject: 1,
          value: [
            { '@id': 'a', title: 'Intro' },
            { '@id': 'b', title: 'Deep dive' },
          ],
        })}
      />,
    );
    const rows = Array.from(container.querySelectorAll('.techeventRow'));
    expect(rows.map((row) => row.classList.contains('is-open'))).toEqual([
      false,
      true,
    ]);
  });

  it('asks for the row to be opened when its title is clicked', () => {
    const setActiveObject = vi.fn();
    renderInVolto(
      <DataGridListWidget
        {...props({
          activeObject: 0,
          setActiveObject,
          value: [
            { '@id': 'a', title: 'Intro' },
            { '@id': 'b', title: 'Deep dive' },
          ],
        })}
      />,
    );
    fireEvent.click(button('Deep dive #2'));
    expect(setActiveObject).toHaveBeenCalledWith(1);
  });

  it('says that the list is empty, and has no rows', () => {
    const { container } = renderInVolto(<DataGridListWidget {...props()} />);
    expect(container.querySelector('.techeventRows-empty')?.textContent).toBe(
      'No steps yet.',
    );
    expect(container.querySelectorAll('.techeventRow')).toHaveLength(0);
  });

  it('names every row, its handle and its remove button, from the first on', () => {
    renderInVolto(<Form initial={rows} />);
    expect(titles()).toEqual(['Intro #1', 'Step #2', 'Wrap-up #3']);
    for (const name of ['Intro', 'Step #2', 'Wrap-up']) {
      expect(button(`Move ${name}`).tagName).toBe('BUTTON');
      expect(button(`Remove ${name}`).tagName).toBe('BUTTON');
    }
  });

  it('shows the color of a row that has one', () => {
    const { container } = renderInVolto(<Form initial={rows} />);
    const colors = container.querySelectorAll<HTMLElement>(
      '.techeventRow-color',
    );
    expect(colors).toHaveLength(1);
    expect(colors[0].style.backgroundColor).toBe('rgb(190, 40, 187)');
  });

  it('opens and closes the panel that the title controls', () => {
    renderInVolto(<Form initial={rows} />);
    const title = button('Intro #1');
    const panel = document.getElementById(
      title.getAttribute('aria-controls') ?? '',
    );
    expect(title.getAttribute('aria-expanded')).toBe('false');
    expect(panel?.hidden).toBe(true);
    fireEvent.click(title);
    expect(title.getAttribute('aria-expanded')).toBe('true');
    expect(panel?.hidden).toBe(false);
    fireEvent.click(title);
    expect(panel?.hidden).toBe(true);
  });

  it('puts the focus on the next row after a removal, or on the add button', () => {
    renderInVolto(<Form initial={rows} />);
    fireEvent.click(button('Remove Intro'));
    expect(document.activeElement).toBe(button('Step #1'));
    fireEvent.click(button('Remove Wrap-up'));
    expect(document.activeElement).toBe(button('Add step'));
    fireEvent.click(button('Remove Step #1'));
    expect(document.activeElement).toBe(button('Add step'));
    expect(screen.getByText('No steps yet.')).toBeTruthy();
  });

  it('puts the focus on a new row, which is open', () => {
    renderInVolto(<Form initial={rows} />);
    fireEvent.click(button('Add step'));
    const title = button('Step #4');
    expect(document.activeElement).toBe(title);
    expect(title.getAttribute('aria-expanded')).toBe('true');
  });

  it('keeps the same row open when one before it goes', () => {
    renderInVolto(<Form initial={rows} />);
    expect(button('Wrap-up #3').getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(button('Remove Intro'));
    expect(button('Wrap-up #2').getAttribute('aria-expanded')).toBe('true');
  });
});

/** The list, in place of the real one, to end a drag where a test wants to. */
describe('DataGridListWidget at the end of a drag', () => {
  it('moves the row, and ignores a drop outside the list', async () => {
    let drop: (event: unknown) => void = () => {};
    vi.resetModules();
    vi.doMock('./DndSortableList/DndSortableList', () => ({
      default: (list: { handleDragEnd: typeof drop }) => {
        drop = list.handleDragEnd;
        return null;
      },
    }));
    const { default: Widget } = await import('./DataGridList');
    vi.doUnmock('./DndSortableList/DndSortableList');
    const onChange = vi.fn();
    renderInVolto(<Widget {...props({ value: rows, onChange })} />);
    drop({ active: { id: 'a' }, over: null });
    drop({ active: { id: 'a' }, over: { id: 'a' } });
    expect(onChange).not.toHaveBeenCalled();
    drop({ active: { id: 'a' }, over: { id: 'c' } });
    expect(
      onChange.mock.calls[0][1].map((row: { '@id': string }) => row['@id']),
    ).toEqual(['b', 'c', 'a']);
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  DataGridList,
  rowFieldNames,
  type DataGridListProps,
} from './DataGridList';

const schema = {
  title: 'Steps',
  items: {
    title: 'Step',
    addMessage: 'Add step',
    fieldsets: [{ id: 'default', title: 'Default', fields: ['title'] }],
    properties: { title: { title: 'Title', type: 'string' } },
    required: [],
  },
};

/**
 * Renders the widget with the props the settings form passes, and the rows
 * given. The last row is open, as the Volto widget opens it.
 *
 * @param overrides - The props to change.
 * @returns The rendered tree.
 */
function renderWidget(overrides: Partial<DataGridListProps> = {}) {
  const props: DataGridListProps = {
    name: 'steps',
    label: 'Steps',
    value: [],
    onChange: vi.fn(),
    schema,
    ...overrides,
  };
  const view = render(<DataGridList {...props} />);
  return {
    ...view,
    /** Renders the widget again with the rows the form now holds. */
    setRows: (value: DataGridListProps['value']) =>
      view.rerender(<DataGridList {...props} value={value} />),
  };
}

describe('DataGridList', () => {
  it('shows the add button with the add message of the row schema', () => {
    renderWidget();
    expect(
      screen.getByRole('button', { name: 'Add step' }),
    ).toBeInTheDocument();
  });

  it('names the group after its label', () => {
    renderWidget();
    expect(screen.getByRole('group', { name: 'Steps' })).toBeInTheDocument();
  });

  it('shows a row per item, titled by the item or by its position', () => {
    renderWidget({
      value: [{ '@id': 'a', title: 'Intro' }, { '@id': 'b' }],
    });
    expect(screen.getByRole('button', { name: /Intro/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Step #2/ })).toBeInTheDocument();
  });

  it('adds an empty row with an id, and opens it', () => {
    const onChange = vi.fn();
    const { setRows } = renderWidget({
      value: [{ '@id': 'a', title: 'Intro' }],
      onChange,
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add step' }));

    expect(onChange).toHaveBeenCalledTimes(1);
    const [next] = onChange.mock.calls[0];
    expect(next).toHaveLength(2);
    expect(next[0]).toEqual({ '@id': 'a', title: 'Intro' });
    expect(next[1]['@id']).toEqual(expect.any(String));
    expect(next[1].id).toEqual(expect.any(String));
    expect(next[1]['@id']).not.toBe(next[1].id);

    // The form stores the new row; the new row is then the open one.
    setRows(next);
    expect(screen.getByRole('textbox', { name: 'Title' })).toBeInTheDocument();
  });

  it('removes the row of the remove button', () => {
    const onChange = vi.fn();
    renderWidget({
      value: [
        { '@id': 'a', title: 'Intro' },
        { '@id': 'b', title: 'Deep dive' },
      ],
      onChange,
    });
    fireEvent.click(screen.getByRole('button', { name: 'Remove item #2' }));

    expect(onChange).toHaveBeenCalledWith([{ '@id': 'a', title: 'Intro' }]);
  });

  it('moves a row up, and keeps the order of the others', () => {
    const onChange = vi.fn();
    renderWidget({
      value: [
        { '@id': 'a', title: 'Intro' },
        { '@id': 'b', title: 'Deep dive' },
      ],
      onChange,
    });
    fireEvent.click(screen.getByRole('button', { name: 'Move up #2' }));

    expect(onChange).toHaveBeenCalledWith([
      { '@id': 'b', title: 'Deep dive' },
      { '@id': 'a', title: 'Intro' },
    ]);
  });

  it('does not move the first row up or the last row down', () => {
    renderWidget({
      value: [
        { '@id': 'a', title: 'Intro' },
        { '@id': 'b', title: 'Deep dive' },
      ],
    });
    expect(screen.getByRole('button', { name: 'Move up #1' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Move down #2' })).toBeDisabled();
  });

  it('reports the whole list when a field of an open row changes', () => {
    const onChange = vi.fn();
    renderWidget({
      value: [
        { '@id': 'a', title: 'Intro' },
        { '@id': 'b', title: 'Deep dive' },
      ],
      onChange,
    });
    // The last row is the open one.
    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), {
      target: { value: 'Keynote' },
    });

    expect(onChange).toHaveBeenLastCalledWith([
      { '@id': 'a', title: 'Intro' },
      { '@id': 'b', title: 'Keynote' },
    ]);
  });

  it('shows only the add button when there are no rows', () => {
    renderWidget();
    expect(
      screen.getByRole('button', { name: 'Add step' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Remove item/ }),
    ).not.toBeInTheDocument();
  });

  it('shows the rows without the editing buttons when read only', () => {
    renderWidget({
      readOnly: true,
      value: [{ '@id': 'a', title: 'Intro' }],
    });
    expect(
      screen.queryByRole('button', { name: 'Add step' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Remove item #1' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Intro/ })).toBeInTheDocument();
  });
});

describe('rowFieldNames', () => {
  it('follows the fieldsets, then the fields no fieldset lists, without hidden ones', () => {
    expect(
      rowFieldNames({
        fieldsets: [{ id: 'default', title: 'Default', fields: ['b', 'a'] }],
        properties: {
          a: { type: 'string' },
          b: { type: 'string' },
          c: { type: 'string' },
          d: { type: 'string', mode: 'hidden' },
        },
      }),
    ).toEqual(['b', 'a', 'c']);
  });

  it('gives no fields for a missing row schema', () => {
    expect(rowFieldNames(undefined)).toEqual([]);
  });
});

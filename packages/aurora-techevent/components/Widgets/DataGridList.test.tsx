import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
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
    expect(
      screen.getByRole('button', { name: 'Intro #1' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Step #2' })).toBeInTheDocument();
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
    fireEvent.click(screen.getByRole('button', { name: 'Remove Deep dive' }));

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
    fireEvent.click(screen.getByRole('button', { name: 'Move Deep dive up' }));

    expect(onChange).toHaveBeenCalledWith([
      { '@id': 'b', title: 'Deep dive' },
      { '@id': 'a', title: 'Intro' },
    ]);
  });

  it('does not move the first row up or the last row down', () => {
    const onChange = vi.fn();
    renderWidget({
      onChange,
      value: [
        { '@id': 'a', title: 'Intro' },
        { '@id': 'b', title: 'Deep dive' },
      ],
    });
    // They stay in reach, so the focus isn't lost at the end of the list
    for (const name of ['Move Intro up', 'Move Deep dive down']) {
      const button = screen.getByRole('button', { name });
      expect(button).toHaveAttribute('aria-disabled', 'true');
      fireEvent.click(button);
    }
    expect(onChange).not.toHaveBeenCalled();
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
      screen.queryByRole('button', { name: /^Remove/ }),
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
      screen.queryByRole('button', { name: 'Remove Intro' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Intro/ })).toBeInTheDocument();
  });
});

/** The widget in a form, which gives it the value that it reports. */
const Form = () => {
  const [value, setValue] = useState<DataGridListProps['value']>([
    { '@id': 'a', title: 'Intro', color: '#be28bb' },
    { '@id': 'b' },
  ]);
  return (
    <DataGridList
      name="steps"
      label="Steps"
      schema={schema}
      value={value}
      onChange={setValue}
    />
  );
};

describe('DataGridList in a form', () => {
  const button = (name: string) => screen.getByRole('button', { name });

  it('says that the list is empty', () => {
    renderWidget();
    expect(screen.getByText('No steps yet.')).toBeInTheDocument();
  });

  it('has a handle, a color and a panel in each row', () => {
    const { container } = render(<Form />);
    expect(button('Move Intro')).toBeInTheDocument();
    expect(button('Move Step #2')).toBeInTheDocument();
    expect(container.querySelectorAll('.techeventRow-color')).toHaveLength(1);
    const title = button('Intro #1');
    const panel = document.getElementById(
      title.getAttribute('aria-controls') ?? '',
    );
    expect(panel).not.toBeVisible();
    fireEvent.click(title);
    expect(title).toHaveAttribute('aria-expanded', 'true');
    expect(panel).toBeVisible();
  });

  it('puts the focus on the next row after a removal, or on the add button', async () => {
    render(<Form />);
    fireEvent.click(button('Remove Intro'));
    await waitFor(() => expect(button('Step #1')).toHaveFocus());
    fireEvent.click(button('Remove Step #1'));
    await waitFor(() => expect(button('Add step')).toHaveFocus());
    fireEvent.click(button('Add step'));
    await waitFor(() => expect(button('Step #1')).toHaveFocus());
  });

  it('says the new position of a row that moves', () => {
    render(<Form />);
    fireEvent.click(button('Move Intro down'));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Intro is at position 2 of 2.',
    );
    expect(button('Intro #2')).toBeInTheDocument();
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

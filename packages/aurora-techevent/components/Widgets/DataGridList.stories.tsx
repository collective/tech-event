import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DataGridList, type DataGridListProps } from './DataGridList';
import type { DataGridRow } from '@plone-collective/techevent/helpers/dataGrid';

const schema: DataGridListProps['schema'] = {
  title: 'Steps',
  items: {
    title: 'Step',
    addMessage: 'Add step',
    fieldsets: [
      { id: 'default', title: 'Default', fields: ['title', 'level'] },
    ],
    properties: {
      title: { title: 'Title', type: 'string' },
      level: {
        title: 'Level',
        type: 'choice',
        choices: [
          ['beginner', 'Beginner'],
          ['advanced', 'Advanced'],
        ],
      },
    },
    required: ['title'],
  },
};

/** The widget with its rows held in state, as the settings form holds them. */
function ControlledDataGrid(props: DataGridListProps) {
  const [value, setValue] = useState<DataGridRow[]>(props.value ?? []);
  return <DataGridList {...props} value={value} onChange={setValue} />;
}

const meta = {
  title: 'Aurora add-on/Data Grid List',
  component: DataGridList,
  render: (args) => <ControlledDataGrid {...args} />,
  args: {
    name: 'steps',
    label: 'Steps',
    schema,
    value: [
      {
        '@id': 'row-1',
        title: 'Welcome',
        level: 'beginner',
        color: '#be28bb',
      },
      { '@id': 'row-2', title: 'Hands-on lab', level: 'advanced' },
    ],
    onChange: () => undefined,
  },
} satisfies Meta<typeof DataGridList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Rows that can be edited, reordered and removed. */
export const Default: Story = {};

/** A list without rows says so. */
export const Empty: Story = {
  args: { value: [] },
};

/** A list that has rows with their titles missing: the field asks for them. */
export const Required: Story = {
  args: {
    value: [{ '@id': 'row-1', title: '', level: '' }],
    invalid: true,
    errorMessage: 'Each step needs a title.',
  },
  parameters: {
    a11y: {
      // Upstream: the placeholder of the Quanta Select (quanta-pigeon on the
      // field background) is 4.26:1. It is in @plone/quanta, not in this add-on;
      // it is listed in the PR notes until Quanta fixes it.
      config: { rules: [{ id: 'color-contrast', enabled: false }] },
    },
  },
};

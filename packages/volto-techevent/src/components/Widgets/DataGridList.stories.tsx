import React, { useState } from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import DataGridListWidget, {
  type DataGridListWidgetProps,
} from './DataGridList';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div style={{ padding: 24, maxWidth: 640 }}>
      <Story />
    </div>
  </Wrapper>
);

/** The widget with its rows held in state, as the form holds them. */
const Form = (props: DataGridListWidgetProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <DataGridListWidget
      {...props}
      value={value}
      onChange={(_id, rows) => setValue(rows)}
    />
  );
};

const meta = {
  title: 'Techevent/Widgets/DataGridList',
  component: DataGridListWidget,
  render: (args) => <Form {...args} />,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof DataGridListWidget>;

export default meta;
type Story = StoryObj<typeof meta>;

const schema = {
  title: 'Step',
  addMessage: 'Add step',
  fieldsets: [{ id: 'default', title: 'Default', fields: ['title'] }],
  properties: { title: { title: 'Title', type: 'string' } },
  required: [],
};

const common = {
  id: 'steps',
  block: 'block-1',
  fieldSet: 'default',
  title: 'Steps',
  onChange: () => {},
  activeObject: undefined,
  setActiveObject: undefined,
  items: schema,
};

/** A list without rows says so. */
export const Empty: Story = {
  args: { ...common, value: [] },
};

/** Rows that can be opened, sorted and removed, with a color or without. */
export const WithItems: Story = {
  args: {
    ...common,
    value: [
      { '@id': 'a', title: 'Intro', color: '#be28bb' },
      { '@id': 'b', title: 'Deep dive' },
    ],
  },
};

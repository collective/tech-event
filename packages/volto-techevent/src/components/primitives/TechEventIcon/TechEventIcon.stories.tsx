import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import { ICON_PATHS } from '@plone-collective/techevent/helpers/iconPaths';
import TechEventIcon from './TechEventIcon';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div style={{ padding: 24 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Primitives/TechEventIcon',
  component: TechEventIcon,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof TechEventIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { name: 'microphone' },
};

export const WithTitle: Story = {
  args: { name: 'pin', title: 'Room' },
};

/** Every key, in the order of the core package. */
export const All: Story = {
  args: { name: 'clock' },
  render: () => (
    <ul
      style={{
        display: 'grid',
        gap: 16,
        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
        listStyle: 'none',
        padding: 0,
      }}
    >
      {Object.keys(ICON_PATHS).map((name) => (
        <li
          key={name}
          style={{ display: 'flex', gap: 8, alignItems: 'center' }}
        >
          <TechEventIcon name={name} />
          {name}
        </li>
      ))}
    </ul>
  ),
};

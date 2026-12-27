import type { Meta, StoryObj } from '@storybook/react-vite';
import { ICON_PATHS } from '@plone-collective/techevent/helpers/iconPaths';
import TechEventIcon from './TechEventIcon';

const meta = {
  title: 'Aurora add-on/TechEventIcon',
  component: TechEventIcon,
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

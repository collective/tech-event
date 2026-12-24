import type { Meta, StoryObj } from '@storybook/react-vite';
import { DRAWN_ICONS } from './ContentIcons';

/** Every icon that the add-on draws, large, with its key, to review them together. */
function DrawnIcons() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(10rem, 1fr))',
        gap: '1.5rem',
        padding: '1rem',
        color: '#1d2b3a',
      }}
    >
      {Object.entries(DRAWN_ICONS).map(([key, Icon]) => (
        <figure
          key={key}
          style={{
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <Icon width={96} height={96} aria-hidden="true" />
          <figcaption style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
            {key}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

const meta = {
  title: 'Aurora add-on/Content Icons',
  component: DrawnIcons,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DrawnIcons>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The icons of the add-on, at 96 pixels, in one grid. */
export const AllDrawnIcons: Story = {};

import type { Meta, StoryObj } from '@storybook/react-vite';
import { PresenterTile } from '../Views/PresenterTile';
import { PresenterGridItem } from './PresenterGridItem';
import { presenterAda } from '../Views/fixtures';
import { PHOTO_URL } from '../../.storybook/fixtures';

const meta = {
  title: 'Aurora add-on/Presenter Grid Item',
  component: PresenterGridItem,
  decorators: [
    (Story) => (
      <div style={{ width: '18rem' }}>
        <Story />
      </div>
    ),
  ],
  args: { item: presenterAda },
} satisfies Meta<typeof PresenterGridItem>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A presenter in a grid, with the categories and the description. */
export const Default: Story = {};

/** The small form of the tile, for a sidebar or a long list. */
export const Compact: Story = {
  render: ({ item }) => <PresenterTile item={item} isCompact />,
};

/** A presenter with a picture. */
export const WithPicture: Story = {
  args: {
    item: {
      ...presenterAda,
      image: {
        'content-type': 'image/svg+xml',
        download: PHOTO_URL,
        filename: 'presenter.svg',
        size: 1024,
        width: 240,
        height: 120,
        scales: {
          preview: { download: PHOTO_URL, width: 240, height: 120 },
        },
      },
    },
  },
};

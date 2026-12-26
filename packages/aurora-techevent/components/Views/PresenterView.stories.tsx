import type { Meta, StoryObj } from '@storybook/react-vite';
import { PresenterView } from './PresenterView';
import { activityGroups, presenterAda, withEventSettings } from './fixtures';
import { PHOTO_URL } from '../../.storybook/fixtures';

const page = {
  ...presenterAda,
  ...withEventSettings,
  activities: activityGroups,
};

const meta = {
  title: 'Aurora add-on/Presenter View',
  component: PresenterView,
  parameters: {
    layout: 'fullscreen',
    root: { content: page },
  },
} satisfies Meta<typeof PresenterView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The page of a presenter: the name, the categories, the biography and the activities. */
export const Default: Story = {};

/** A presenter with a picture, and no activities yet. */
export const WithPictureAndNoActivities: Story = {
  parameters: {
    root: {
      content: {
        ...presenterAda,
        activities: [],
        image: {
          'content-type': 'image/svg+xml',
          download: PHOTO_URL,
          width: 240,
          height: 120,
          scales: { preview: { download: PHOTO_URL } },
        },
      },
    },
  },
};

/** One type of activity has no tabs: its name is the heading. */
export const OneTypeOfActivity: Story = {
  parameters: {
    root: { content: { ...page, activities: activityGroups.slice(0, 1) } },
  },
};

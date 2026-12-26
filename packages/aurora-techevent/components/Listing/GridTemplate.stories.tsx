import type { Meta, StoryObj } from '@storybook/react-vite';
import { presenterAda, sessionTalk } from '../Views/fixtures';
import { GridTemplate } from './GridTemplate';

const meta = {
  title: 'Aurora add-on/Grid Template',
  component: GridTemplate,
} satisfies Meta<typeof GridTemplate>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Each type of content has its own card, and the other ones show a title. */
export const Default: Story = {
  args: {
    items: [
      presenterAda,
      sessionTalk,
      {
        '@id': 'http://localhost:8080/Plone/event/about',
        '@type': 'Document',
        title: 'About',
        description: 'The event',
      },
    ] as never,
  },
};

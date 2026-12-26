import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import PresenterCategories from './PresenterCategories';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div className="techevent" style={{ padding: 24, maxWidth: 360 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Presenter/PresenterCategories',
  component: PresenterCategories,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof PresenterCategories>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Each role of the vocabulary, with its icon. */
export const Default: Story = {
  args: {
    categories: ['keynote-speaker', 'speaker', 'instructor', 'pf-member'],
  },
};

/** A role that the add-on doesn't know has no icon. */
export const UnknownRole: Story = {
  args: { categories: [{ token: 'mentor', title: 'Mentor' }] },
};

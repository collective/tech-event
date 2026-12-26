import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import PresenterPhoto from './PresenterPhoto';
import { presenterAda, presenterWithPhoto } from './fixtures';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div className="techevent" style={{ padding: 24, maxWidth: 200 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Presenter/PresenterPhoto',
  component: PresenterPhoto,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof PresenterPhoto>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The initials, for a presenter without a photo. */
export const Initials: Story = { args: { item: presenterAda } };

export const Photo: Story = { args: { item: presenterWithPhoto } };

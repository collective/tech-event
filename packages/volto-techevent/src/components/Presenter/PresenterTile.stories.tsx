import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import PresenterTile from './PresenterTile';
import { presenterAda, presenterWithPhoto } from './fixtures';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div className="techevent" style={{ padding: 24, maxWidth: 320 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Presenter/PresenterTile',
  component: PresenterTile,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof PresenterTile>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Without a photo, and with two roles. */
export const Default: Story = { args: { item: presenterAda } };

export const WithPhoto: Story = { args: { item: presenterWithPhoto } };

export const NameOnly: Story = {
  args: { item: { ...presenterAda, description: '', categories: [] } },
};

/** For a sidebar or a long list. */
export const Compact: Story = { args: { item: presenterAda, isCompact: true } };

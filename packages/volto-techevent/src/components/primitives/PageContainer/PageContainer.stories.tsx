import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import PageContainer from './PageContainer';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <Story />
  </Wrapper>
);

const meta = {
  title: 'Techevent/Primitives/PageContainer',
  component: PageContainer,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof PageContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { id: 'page-document', children: 'The content of the page' },
};

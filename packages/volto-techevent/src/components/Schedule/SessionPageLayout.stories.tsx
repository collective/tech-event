import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import SessionPageLayout from './SessionPageLayout';
import { eventStore, sessionContent } from './fixtures';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous customStore={eventStore}>
    <div className="techevent" style={{ padding: 24, maxWidth: 1100 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Schedule/SessionPageLayout',
  component: SessionPageLayout,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof SessionPageLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    content: sessionContent,
    className: 'session-view',
    children: (
      <section className="sessionBody sessionSection">
        <h2>Details</h2>
        <div className="sessionText">
          <p>Hands-on blocks for a Volto site.</p>
        </div>
      </section>
    ),
    aside: (
      <aside className="sessionPresenters">
        <h2>Presenter</h2>
        <p>Ada Lovelace</p>
      </aside>
    ),
  },
};

export const HeaderOnly: Story = {
  args: { content: sessionContent, className: 'slot-view' },
};

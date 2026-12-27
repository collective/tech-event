import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import View from './View';
import { blockViewProps } from '../fixtures';
import {
  allSponsorsStore,
  singleSponsorsStore,
} from '../../../../testing/sponsorsStore';

const inStore =
  (store: Record<string, unknown>): Decorator =>
  (Story) => (
    <Wrapper anonymous customStore={store}>
      <div style={{ padding: 24 }}>
        <Story />
      </div>
    </Wrapper>
  );

const meta = {
  title: 'Techevent/Sponsors/Blocks/SponsorsShowcase/View',
  component: View,
  tags: ['autodocs'],
} satisfies Meta<typeof View>;

export default meta;
type Story = StoryObj<typeof meta>;

const block = (data: Record<string, unknown>) =>
  blockViewProps({ type: 'sponsorsShowcaseBlock', data });

const link = [{ '@id': 'https://example.org/join' }];

/** A row for each level, with a logo of every shape. */
export const Wall: Story = {
  args: block({ title: 'Our sponsors', href: link }),
  decorators: [inStore(allSponsorsStore)],
};

/** Levels with one sponsor each stand side by side. */
export const FewSponsors: Story = {
  args: block({ title: 'Our sponsors' }),
  decorators: [inStore(singleSponsorsStore)],
};

/** The top level with its description, and the others as a wall. */
export const Featured: Story = {
  args: block({ title: 'Our sponsors', layout: 'featured' }),
  decorators: [inStore(singleSponsorsStore)],
};

/** Logos only, for a home page or a footer. */
export const Strip: Story = {
  args: block({ title: 'Our sponsors', layout: 'strip', href: link }),
  decorators: [inStore(allSponsorsStore)],
};

/** What an editor sees before the event has sponsors. */
export const EmptyInTheEditor: Story = {
  args: { ...block({}), isEditMode: true },
  decorators: [
    inStore({
      ...allSponsorsStore,
      sponsors: { ...allSponsorsStore.sponsors, levels: [] },
    }),
  ],
};

/** What an editor sees when the chosen levels have no sponsors. */
export const NoSponsorsInTheChosenLevels: Story = {
  args: { ...block({ levels: ['gone'] }), isEditMode: true },
  decorators: [inStore(allSponsorsStore)],
};

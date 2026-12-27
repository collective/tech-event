import type { Meta, StoryObj } from '@storybook/react-vite';
import { SponsorsShowcaseView } from './View';
import {
  levels,
  singleLevels,
} from '../../../../techevent/testing/sponsorMarkup';
import {
  blockProps,
  EVENT_PROPERTIES,
  SPONSORS,
} from '../../../.storybook/fixtures';

const meta = {
  title: 'Aurora add-on/Sponsors Showcase',
  component: SponsorsShowcaseView,
  parameters: {
    layout: 'fullscreen',
    api: { '/@sponsors': { body: SPONSORS } },
  },
  args: blockProps({
    data: { title: 'Our sponsors' },
    properties: EVENT_PROPERTIES,
  }),
} satisfies Meta<typeof SponsorsShowcaseView>;

export default meta;
type Story = StoryObj<typeof meta>;

const link = [{ '@id': 'https://example.org/join' }];
const answer = (items: unknown[]) => ({
  api: { '/@sponsors': { body: { items, benefits: [] } } },
});

/** A row for each level that has sponsors. The empty level is left out. */
export const Default: Story = {};

/** The logos of every shape, with a link beside the title. */
export const EveryShape: Story = {
  parameters: answer(levels),
  args: blockProps({ data: { title: 'Our sponsors', href: link } }),
};

/** Levels with one sponsor each stand side by side. */
export const FewSponsors: Story = { parameters: answer(singleLevels) };

/** The top level with its description, and the others as a wall. */
export const Featured: Story = {
  parameters: answer(singleLevels),
  args: blockProps({ data: { title: 'Our sponsors', layout: 'featured' } }),
};

/** Logos only, for a home page or a footer. */
export const Strip: Story = {
  parameters: answer(levels),
  args: blockProps({
    data: { title: 'Our sponsors', layout: 'strip', href: link },
  }),
};

/** The block without a title, with the sponsors of the event. */
export const WithoutTitle: Story = {
  args: blockProps({ data: {} }),
};

/** What an editor sees before there is something to show. */
export const EmptyInTheEditor: Story = {
  parameters: answer([]),
  args: blockProps({ data: {}, isEditMode: true }),
};

/** What an editor sees when the chosen levels have no sponsors. */
export const NoSponsorsInTheChosenLevels: Story = {
  args: blockProps({ data: { levels: ['gone'] }, isEditMode: true }),
};

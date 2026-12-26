import type { Meta, StoryObj } from '@storybook/react-vite';
import { SponsorView } from './SponsorView';
import { sponsorWithLogo, sponsorWithoutLogo } from './fixtures';
import { LOGO_URL } from '../../.storybook/fixtures';

/** The sponsor's logo, as a story can show it without a backend. */
const logoOf = (sponsor: typeof sponsorWithLogo) => ({
  ...sponsor,
  image: {
    'content-type': 'image/svg+xml',
    download: LOGO_URL,
    width: 240,
    height: 120,
    scales: { preview: { download: LOGO_URL } },
  },
});

const meta = {
  title: 'Aurora add-on/Sponsor View',
  component: SponsorView,
  parameters: {
    layout: 'fullscreen',
    root: {
      content: {
        ...logoOf(sponsorWithLogo),
        parent: { '@type': 'SponsorLevel', title: 'Gold' },
      },
    },
  },
} satisfies Meta<typeof SponsorView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A sponsor with its logo beside its level, its name and its description. */
export const Default: Story = {};

/** A sponsor without a logo: its name is the visible heading. */
export const WithoutLogo: Story = {
  parameters: { root: { content: sponsorWithoutLogo } },
};

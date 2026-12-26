import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import type { ComponentProps, ComponentType } from 'react';
import Wrapper from '@plone/volto/storybook';
import SponsorLogo from './SponsorLogo';
import { sponsorAcme, sponsorsStore } from './fixtures';

const withTile = (
  Story: ComponentType,
  { args }: { args: ComponentProps<typeof SponsorLogo> },
) => (
  <Wrapper anonymous customStore={sponsorsStore}>
    <div
      className={`sponsorTile gold is-${args.item.sponsor_logo?.background ?? 'light'}`}
    >
      <span className="sponsorTile-link">
        <Story />
      </span>
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Sponsors/SponsorLogo',
  component: SponsorLogo,
  decorators: [withTile],
  tags: ['autodocs'],
} satisfies Meta<typeof SponsorLogo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithoutMeasures: Story = { args: { item: sponsorAcme } };

export const OnBlack: Story = {
  args: { item: { ...sponsorAcme, sponsor_logo: { background: 'dark' } } },
};

export const WithMargins: Story = {
  args: {
    item: {
      ...sponsorAcme,
      sponsor_logo: {
        box: [0.1, 0.3, 0.8, 0.4],
        width: 800,
        ratio: 2.67,
        background: 'light',
      },
    },
  },
};

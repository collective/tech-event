import type { ConfigType } from '@plone/registry';
import type { BlockConfigBase } from '@plone/types';

// SponsorsShowcase
import SponsorsShowcaseBlockInfo from '@plone-collective/volto-techevent/components/Blocks/Sponsors/SponsorsShowcase';

// SponsorLevel
import SponsorLevelBlockInfo from '@plone-collective/volto-techevent/components/Blocks/Sponsors/SponsorLevel';

// LevelBenefits
import LevelBenefitsBlockInfo from '@plone-collective/volto-techevent/components/Blocks/Sponsors/LevelBenefits';

// LevelComparison
import LevelComparisonBlockInfo from '@plone-collective/volto-techevent/components/Blocks/Sponsors/LevelComparison';

// Registration
import RegistrationBlockInfo from '@plone-collective/volto-techevent/components/Blocks/Registration';
import RegistrationForm from '@plone-collective/volto-techevent/components/Registration/RegistrationForm';
import RegistrationModal from '@plone-collective/volto-techevent/components/Registration/RegistrationModal';
import {
  REGISTRATION_FORM,
  REGISTRATION_MODAL,
} from '@plone-collective/volto-techevent/constants/Registration';

// Schedule
import ScheduleBlockInfo from '@plone-collective/volto-techevent/components/Blocks/Schedule';

import SessionGridItem from '@plone-collective/volto-techevent/components/Blocks/Listing/SessionGridItem';
import PresenterGridItem from '@plone-collective/volto-techevent/components/Blocks/Listing/PresenterGridItem';
import GridTemplate from '@plone-collective/volto-techevent/components/Blocks/Listing/GridTemplate';

declare module '@plone/types' {
  export interface BlocksConfigData {
    eventRegistration: BlockConfigBase;
    levelBenefitsBlock: BlockConfigBase;
    levelComparisonBlock: BlockConfigBase;
    scheduleBlock: BlockConfigBase;
    sponsorLevelBlock: BlockConfigBase;
    sponsorsShowcaseBlock: BlockConfigBase;
  }
}

const LIGHT_THEME = '@kitconcept/volto-light-theme';

/**
 * Add the `grid` variation to the Listing block, unless the theme has it.
 * Volto Light Theme does, and it may add it after this add-on runs. The id is
 * the same, so a page keeps its listings when the project changes its theme.
 */
function installGridListing(config: ConfigType) {
  const { listing } = config.blocks.blocksConfig;
  const addons = (config.settings?.addonsInfo ?? []) as Array<{
    name?: string;
  }>;
  if (
    !listing ||
    addons.some(({ name }) => name === LIGHT_THEME) ||
    listing.variations?.some(({ id }) => id === 'grid')
  ) {
    return;
  }
  config.blocks.blocksConfig.listing = {
    ...listing,
    variations: [
      ...(listing.variations ?? []),
      { id: 'grid', title: 'Grid', template: GridTemplate },
    ],
  } as typeof listing;
}

export default function install(config: ConfigType) {
  // Blocks Groups
  config.blocks.groupBlocksOrder = [
    ...config.blocks.groupBlocksOrder,
    { id: 'event', title: 'Event' },
    { id: 'event-sponsors', title: 'Event Sponsors' },
  ];

  // Blocks
  config.blocks.blocksConfig.sponsorsShowcaseBlock = SponsorsShowcaseBlockInfo;
  config.blocks.blocksConfig.sponsorLevelBlock = SponsorLevelBlockInfo;
  config.blocks.blocksConfig.levelBenefitsBlock = LevelBenefitsBlockInfo;
  config.blocks.blocksConfig.levelComparisonBlock = LevelComparisonBlockInfo;
  config.blocks.blocksConfig.scheduleBlock = ScheduleBlockInfo;
  config.blocks.blocksConfig.eventRegistration = RegistrationBlockInfo;

  // An Attendees container is the registration page of its event
  config.blocks.initialBlocks = {
    ...config.blocks.initialBlocks,
    Attendees: ['title', 'eventRegistration'],
  };

  // Registration components, to replace or wrap in another add-on
  config.registerComponent({
    name: REGISTRATION_MODAL,
    component: RegistrationModal,
  });
  config.registerComponent({
    name: REGISTRATION_FORM,
    component: RegistrationForm,
  });

  // Variations
  installGridListing(config);
  config.registerComponent({
    name: 'GridListingItemTemplate',
    component: PresenterGridItem,
    dependencies: 'Presenter',
  });
  config.registerComponent({
    name: 'GridListingItemTemplate',
    component: SessionGridItem,
    dependencies: 'Keynote',
  });
  config.registerComponent({
    name: 'GridListingItemTemplate',
    component: SessionGridItem,
    dependencies: 'OpenSpace',
  });
  config.registerComponent({
    name: 'GridListingItemTemplate',
    component: SessionGridItem,
    dependencies: 'Talk',
  });
  config.registerComponent({
    name: 'GridListingItemTemplate',
    component: SessionGridItem,
    dependencies: 'Training',
  });

  return config;
}

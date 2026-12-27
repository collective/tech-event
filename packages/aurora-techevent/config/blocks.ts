import type { ConfigType } from '@plone/registry';
import type { BlockConfigBase } from '@plone/types';
import LevelBenefitsBlockInfo from '../components/Blocks/LevelBenefits';
import LevelComparisonBlockInfo from '../components/Blocks/LevelComparison';
import SponsorLevelBlockInfo from '../components/Blocks/SponsorLevel';
import SponsorsShowcaseBlockInfo from '../components/Blocks/SponsorsShowcase';
import ScheduleBlockInfo from '../components/Blocks/Schedule';
import RegistrationBlockInfo from '../components/Blocks/Registration';
import { GridTemplate } from '../components/Listing/GridTemplate';
import { PresenterGridItem } from '../components/Listing/PresenterGridItem';
import { SessionGridItem } from '../components/Listing/SessionGridItem';

/** The card of each type of content in the grid of a Listing block. */
const GRID_ITEMS = {
  Presenter: PresenterGridItem,
  Keynote: SessionGridItem,
  OpenSpace: SessionGridItem,
  Talk: SessionGridItem,
  Training: SessionGridItem,
};

/**
 * Adds the grid variation to the Listing block. Volto saves the same one, and
 * without it Aurora shows the titles only.
 */
function installGridListing(config: ConfigType) {
  const listing = config.blocks.blocksConfig.listing;
  // Another add-on may bring a grid of its own, which then stays
  if (listing && !listing.variations?.some(({ id }) => id === 'grid')) {
    config.blocks.blocksConfig.listing = {
      ...listing,
      variations: [
        ...(listing.variations ?? []),
        { id: 'grid', title: 'Grid', template: GridTemplate },
      ],
    } as typeof listing;
  }
  Object.entries(GRID_ITEMS).forEach(([type, component]) => {
    config.registerComponent({
      name: 'GridListingItemTemplate',
      component,
      dependencies: type,
    });
  });
}

/**
 * The blocks of the tech event. Each one keeps the id and the data of its
 * Volto block, so the content of a site shows in either frontend.
 *
 * @param config The Plone registry configuration of the app.
 * @returns The same configuration, with the blocks of the add-on.
 */
export default function install(config: ConfigType) {
  config.blocks.blocksConfig.sponsorsShowcaseBlock =
    SponsorsShowcaseBlockInfo as unknown as BlockConfigBase;

  config.blocks.blocksConfig.sponsorLevelBlock =
    SponsorLevelBlockInfo as unknown as BlockConfigBase;

  config.blocks.blocksConfig.levelBenefitsBlock =
    LevelBenefitsBlockInfo as unknown as BlockConfigBase;

  config.blocks.blocksConfig.levelComparisonBlock =
    LevelComparisonBlockInfo as unknown as BlockConfigBase;

  config.blocks.blocksConfig.scheduleBlock =
    ScheduleBlockInfo as unknown as BlockConfigBase;

  config.blocks.blocksConfig.eventRegistration =
    RegistrationBlockInfo as unknown as BlockConfigBase;

  installGridListing(config);

  return config;
}

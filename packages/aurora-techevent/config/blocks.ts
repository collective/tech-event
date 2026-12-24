import type { ConfigType } from '@plone/registry';
import type { BlockConfigBase } from '@plone/types';
import LevelBenefitsBlockInfo from '../components/Blocks/LevelBenefits';
import LevelComparisonBlockInfo from '../components/Blocks/LevelComparison';
import SponsorLevelBlockInfo from '../components/Blocks/SponsorLevel';
import SponsorsShowcaseBlockInfo from '../components/Blocks/SponsorsShowcase';
import ScheduleBlockInfo from '../components/Blocks/Schedule';
import RegistrationBlockInfo from '../components/Blocks/Registration';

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

  return config;
}

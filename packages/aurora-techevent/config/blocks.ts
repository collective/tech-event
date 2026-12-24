import type { ConfigType } from '@plone/registry';
import type { BlockConfigBase } from '@plone/types';
import SponsorsShowcaseBlockInfo from '../components/Blocks/SponsorsShowcase';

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

  return config;
}

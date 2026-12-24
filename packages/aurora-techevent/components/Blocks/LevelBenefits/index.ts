import type { BlockConfigBase } from '@plone/types';
import { WorldIcon } from '@plone/icons';
import { LevelBenefitsView } from './View';
import { levelBenefitsSchema } from './schema';

/** The level benefits block, with the id of the Volto block. */
const LevelBenefitsBlockInfo = {
  id: 'levelBenefitsBlock',
  title: 'Level Benefits',
  group: 'event-sponsors',
  category: 'sponsors',
  icon: WorldIcon,
  view: LevelBenefitsView,
  blockSchema: levelBenefitsSchema,
  restricted: false,
  mostUsed: false,
  sidebarTab: 1,
  blockHasOwnFocusManagement: false,
} satisfies Partial<BlockConfigBase>;

export default LevelBenefitsBlockInfo;

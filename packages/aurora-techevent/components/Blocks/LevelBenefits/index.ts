import type { BlockConfigBase } from '@plone/types';
import { WorldIcon } from '@plone/icons';
import { LevelBenefitsView } from './View';
import { levelBenefitsSchema } from './schema';
import { translate } from '../../../helpers/i18n';

/** The level benefits block, with the id of the Volto block. */
const LevelBenefitsBlockInfo = {
  id: 'levelBenefitsBlock',
  get title() {
    return translate('Package Benefits');
  },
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

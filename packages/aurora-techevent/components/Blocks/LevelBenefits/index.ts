import type { BlockConfigBase } from '@plone/types';
import { WorldIcon } from '@plone/icons';
import { sponsorLevelRestrict } from '@plone-collective/techevent/helpers/blocks';
import { LevelBenefitsView } from './View';
import { levelBenefitsSchema } from './schema';
import { inEditor } from '../inEditor';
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
  edit: inEditor(LevelBenefitsView),
  blockSchema: levelBenefitsSchema,
  restricted: sponsorLevelRestrict as BlockConfigBase['restricted'],
  mostUsed: false,
  sidebarTab: 1,
  blockHasOwnFocusManagement: false,
} satisfies Partial<BlockConfigBase>;

export default LevelBenefitsBlockInfo;

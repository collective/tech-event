import type { BlockConfigBase } from '@plone/types';
import { WorldIcon } from '@plone/icons';
import { LevelComparisonView } from './View';
import { levelComparisonSchema } from './schema';
import { inEditor } from '../inEditor';
import { translate } from '../../../helpers/i18n';

/** The level comparison block, with the id of the Volto block. */
const LevelComparisonBlockInfo = {
  id: 'levelComparisonBlock',
  get title() {
    return translate('Package Comparison');
  },
  group: 'event-sponsors',
  category: 'sponsors',
  icon: WorldIcon,
  view: LevelComparisonView,
  edit: inEditor(LevelComparisonView),
  blockSchema: levelComparisonSchema,
  restricted: false,
  mostUsed: false,
  sidebarTab: 1,
  blockHasOwnFocusManagement: false,
} satisfies Partial<BlockConfigBase>;

export default LevelComparisonBlockInfo;

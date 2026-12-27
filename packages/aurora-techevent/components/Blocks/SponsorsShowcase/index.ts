import type { BlockConfigBase } from '@plone/types';
import { WorldIcon } from '@plone/icons';
import { SponsorsShowcaseView } from './View';
import { sponsorsShowcaseSchema } from './schema';
import { inEditor } from '../inEditor';
import { translate } from '../../../helpers/i18n';

/** The sponsors showcase block, with the id of the Volto block. */
const SponsorsShowcaseBlockInfo = {
  id: 'sponsorsShowcaseBlock',
  get title() {
    return translate('Packages & Sponsors');
  },
  group: 'event-sponsors',
  category: 'sponsors',
  icon: WorldIcon,
  view: SponsorsShowcaseView,
  edit: inEditor(SponsorsShowcaseView),
  blockSchema: sponsorsShowcaseSchema,
  restricted: false,
  mostUsed: false,
  sidebarTab: 1,
  blockHasOwnFocusManagement: false,
} satisfies Partial<BlockConfigBase>;

export default SponsorsShowcaseBlockInfo;

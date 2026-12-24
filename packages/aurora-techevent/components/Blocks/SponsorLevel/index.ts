import type { BlockConfigBase } from '@plone/types';
import { WorldIcon } from '@plone/icons';
import { SponsorLevelView } from './View';
import { sponsorLevelSchema } from './schema';
import { translate } from '../../../helpers/i18n';

/** The sponsor level block, with the id of the Volto block. */
const SponsorLevelBlockInfo = {
  id: 'sponsorLevelBlock',
  get title() {
    return translate('Sponsor Level');
  },
  group: 'event-sponsors',
  category: 'sponsors',
  icon: WorldIcon,
  view: SponsorLevelView,
  blockSchema: sponsorLevelSchema,
  restricted: false,
  mostUsed: false,
  sidebarTab: 1,
  blockHasOwnFocusManagement: false,
} satisfies Partial<BlockConfigBase>;

export default SponsorLevelBlockInfo;

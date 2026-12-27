import type { BlockConfigBase } from '@plone/types';
import { WorldIcon } from '@plone/icons';
import { sponsorLevelRestrict } from '@plone-collective/techevent/helpers/blocks';
import { SponsorLevelView } from './View';
import { sponsorLevelSchema } from './schema';
import { inEditor } from '../inEditor';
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
  edit: inEditor(SponsorLevelView),
  blockSchema: sponsorLevelSchema,
  restricted: sponsorLevelRestrict as BlockConfigBase['restricted'],
  mostUsed: false,
  sidebarTab: 1,
  blockHasOwnFocusManagement: false,
} satisfies Partial<BlockConfigBase>;

export default SponsorLevelBlockInfo;

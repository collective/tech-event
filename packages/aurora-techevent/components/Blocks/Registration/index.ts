import type { BlockConfigBase } from '@plone/types';
import { UserIcon } from '@plone/icons';
import { RegistrationBlockView } from './View';
import { registrationSchema } from './schema';
import { inEditor } from '../inEditor';
import { translate } from '../../../helpers/i18n';

/** The event registration block, with the id of the Volto block. */
const RegistrationBlockInfo = {
  id: 'eventRegistration',
  get title() {
    return translate('Event Registration');
  },
  group: 'event-registration',
  category: 'registration',
  icon: UserIcon,
  view: RegistrationBlockView,
  edit: inEditor(RegistrationBlockView),
  blockSchema: registrationSchema,
  restricted: false,
  mostUsed: false,
  sidebarTab: 1,
  blockHasOwnFocusManagement: false,
} satisfies Partial<BlockConfigBase>;

export default RegistrationBlockInfo;

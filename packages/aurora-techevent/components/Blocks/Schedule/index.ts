import type { BlockConfigBase } from '@plone/types';
import { CalendarIcon } from '@plone/icons';
import { ScheduleView } from './View';
import { scheduleSchema } from './schema';
import { translate } from '../../../helpers/i18n';

/** The schedule block, with the id of the Volto block. */
const ScheduleBlockInfo = {
  id: 'scheduleBlock',
  get title() {
    return translate('Schedule Block');
  },
  group: 'event-schedule',
  category: 'schedule',
  icon: CalendarIcon,
  view: ScheduleView,
  blockSchema: scheduleSchema,
  restricted: false,
  mostUsed: false,
  sidebarTab: 1,
  blockHasOwnFocusManagement: false,
} satisfies Partial<BlockConfigBase>;

export default ScheduleBlockInfo;

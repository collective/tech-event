import type { BlockConfigBase } from '@plone/types';
import { CalendarIcon } from '@plone/icons';
import { ScheduleView } from './View';
import { scheduleSchema } from './schema';

/** The schedule block, with the id of the Volto block. */
const ScheduleBlockInfo = {
  id: 'scheduleBlock',
  title: 'Schedule',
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

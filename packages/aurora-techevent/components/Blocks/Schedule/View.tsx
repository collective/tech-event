import React from 'react';
import type { BlockViewProps } from '@plone/types';
import { Container, Heading } from '@plone/quanta';
import { getEventRoot } from '@plone-collective/techevent/helpers/eventSettings';
import { filterScheduleDays } from '@plone-collective/techevent/helpers/schedule';
import { useSchedule } from '../../../hooks/useSchedule';
import { translate } from '../../../helpers/i18n';
import { setEventDays } from '../../../helpers/eventDays';
import { getEventSettingsBehavior } from '@plone-collective/techevent/helpers/eventSettings';
import Schedule from '../../Schedule/Schedule';

interface ScheduleBlockData {
  title?: string;
  displayDayIndex?: boolean;
  filterByDay?: string[];
}

/**
 * The schedule block: the days of the event, optionally limited to some of
 * them, with the rooms of each day laid out as a grid.
 *
 * @param props - The block view props, as the Aurora app passes them.
 * @returns The rendered schedule, or nothing while the days load.
 */
export const ScheduleView: React.FC<BlockViewProps> = (props) => {
  const data = (props.data ?? {}) as ScheduleBlockData;
  const eventRoot = getEventRoot(props.properties);
  const { days, loading, error } = useSchedule(eventRoot);
  const visibleDays = filterScheduleDays(days, data.filterByDay);
  const eventDays = getEventSettingsBehavior(props.properties)?.data?.days ?? [];
  // The settings form offers the event's days as choices; keep them current.
  setEventDays(eventDays);

  if (error) {
    return null;
  }

  return (
    <Container className={`schedule-block ${props.className ?? ''}`}>
      {data.title && <Heading level={2}>{data.title}</Heading>}
      {loading && <p className="loading">{translate('Loading the schedule')}</p>}
      {!loading && visibleDays.length > 0 && (
        <Schedule
          days={visibleDays}
          displayDayIndex={data.displayDayIndex}
        />
      )}
    </Container>
  );
};

export default ScheduleView;

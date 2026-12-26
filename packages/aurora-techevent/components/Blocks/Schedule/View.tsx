import React from 'react';
import type { BlockViewProps } from '@plone/types';
import { Container, Heading } from '@plone/quanta';
import type { WithComponents } from '@plone-collective/techevent/helpers/eventSettings';
import { filterScheduleDays } from '@plone-collective/techevent/helpers/schedule';
import { useEventRootUrl } from '../../../hooks/useEventRoot';
import { useSchedule } from '../../../hooks/useSchedule';
import { translate } from '../../../helpers/i18n';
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
  // The page may not carry its inherited event settings: the root is then asked for
  // The schedule is read from the backend, so the URL of the event root is needed
  const eventRoot = useEventRootUrl(
    props.properties as WithComponents | null | undefined,
  );
  const { days, loading, error } = useSchedule(eventRoot);
  const visibleDays = filterScheduleDays(days, data.filterByDay);

  if (error) {
    return null;
  }

  return (
    <Container
      className={`block schedule techevent ${props.className ?? ''}`.trim()}
    >
      {data.title && (
        <Heading level={2} className="title">
          {data.title}
        </Heading>
      )}
      {loading && (
        <p className="loading">{translate('Loading the schedule')}</p>
      )}
      {!loading && visibleDays.length > 0 && (
        <Schedule days={visibleDays} displayDayIndex={data.displayDayIndex} />
      )}
    </Container>
  );
};

export default ScheduleView;

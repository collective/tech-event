import React from 'react';
import type { BlockViewProps } from '@plone/types';
import { Container, Heading } from '@plone/quanta';
import type { WithComponents } from '@plone-collective/techevent/helpers/eventSettings';
import { filterScheduleDays } from '@plone-collective/techevent/helpers/schedule';
import { useEventRootUrl } from '../../../hooks/useEventRoot';
import { useSchedule } from '../../../hooks/useSchedule';
import { translate } from '../../../helpers/i18n';
import Schedule from '../../Schedule/Schedule';
import { EmptyBlock } from '../EmptyBlock';

interface ScheduleBlockData {
  title?: string;
  displayDayIndex?: boolean;
  filterByDay?: string[];
  showPresenterPicture?: boolean;
  showPresenterDescription?: boolean;
}

const NO_SLOTS =
  'No published slot has a start time. Add slots to the schedule, and publish them.';
const NO_SLOTS_ON_DAYS =
  'The schedule has nothing on the days that this block shows. Choose other days in its settings.';

/**
 * The schedule block: the days of the event, optionally limited to some of
 * them, with the rooms of each day laid out as a grid.
 *
 * @param props - The block view props, as the Aurora app passes them.
 * @returns The rendered schedule, or what is missing for an editor.
 */
export const ScheduleView: React.FC<BlockViewProps> = (props) => {
  const data = (props.data ?? {}) as ScheduleBlockData;
  // The page may not carry its inherited event settings: the root is then asked for
  // The schedule is read from the backend, so the URL of the event root is needed
  const { url, site, isKnown } = useEventRootUrl(
    props.properties as WithComponents | null | undefined,
  );
  const { days, loading, error, settled } = useSchedule(url, isKnown, site);
  const visibleDays = filterScheduleDays(days, data.filterByDay);

  if (error) {
    return null;
  }

  if (settled && visibleDays.length === 0) {
    return props.isEditMode ? (
      <EmptyBlock
        title={data.title || translate('Schedule Block')}
        icon="calendar"
      >
        {translate(days.length ? NO_SLOTS_ON_DAYS : NO_SLOTS)}
      </EmptyBlock>
    ) : null;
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
        <Schedule
          days={visibleDays}
          displayDayIndex={data.displayDayIndex}
          showPresenterPicture={Boolean(data.showPresenterPicture)}
          showPresenterDescription={Boolean(data.showPresenterDescription)}
        />
      )}
    </Container>
  );
};

export default ScheduleView;

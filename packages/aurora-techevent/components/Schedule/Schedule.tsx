import React from 'react';
import { Container, Heading } from '@plone/quanta';
import type { DaySchedule as DayScheduleData } from '@plone-collective/techevent/types/schedule';
import DaySchedule from './DaySchedule';
import { translate } from '../../helpers/i18n';

interface ScheduleProps {
  days: DayScheduleData[];
  displayDayIndex?: boolean;
}

/** The days of a schedule, one after the other, each under its date. */
const Schedule: React.FC<ScheduleProps> = ({
  days,
  displayDayIndex = false,
}) => (
  <Container className="schedule">
    {days.map((day, index) => {
      const date = new Date(`${day.id.slice(0, 10)}T12:00:00+00:00`);
      const label = date.toLocaleDateString('pt', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
      });
      return (
        <Container key={day.id} className="schedule-day">
          <Heading level={3} className="day-label">
            {displayDayIndex
              ? `${translate('Day')} ${index + 1}: ${label}`
              : label}
          </Heading>
          <DaySchedule day={day} />
        </Container>
      );
    })}
  </Container>
);

export default Schedule;

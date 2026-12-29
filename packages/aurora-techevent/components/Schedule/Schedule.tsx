import React from 'react';
import {
  formatDay,
  tabFromKey,
} from '@plone-collective/techevent/helpers/scheduleLayout';
import type { DaySchedule as DayScheduleData } from '@plone-collective/techevent/types/schedule';
import { currentLanguage, translate } from '../../helpers/i18n';
import DaySchedule from './DaySchedule';

interface ScheduleProps {
  days: DayScheduleData[];
  displayDayIndex?: boolean;
  /** Show each presenter's picture beside the name. */
  showPresenterPicture?: boolean;
  /** Show each presenter's bio under the name. */
  showPresenterDescription?: boolean;
}

/**
 * The days of a schedule, one tab each. A schedule with one day, because the
 * event has one or the block filters the others out, shows its date instead.
 */
const Schedule: React.FC<ScheduleProps> = ({
  days,
  displayDayIndex = false,
  showPresenterPicture = false,
  showPresenterDescription = false,
}) => {
  const locale = currentLanguage();
  const id = React.useId();
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const [activeId, setActiveId] = React.useState('');
  const [selectedRooms, setSelectedRooms] = React.useState<string[]>([]);
  // The active day may leave the schedule when the filter of the block changes
  const active = Math.max(
    days.findIndex((day) => day.id === activeId),
    0,
  );
  const day = days[active];
  if (!day) {
    return null;
  }

  const labelOf = (index: number) => {
    const { weekday, date } = formatDay(days[index].id, locale);
    return {
      date,
      hint: displayDayIndex ? `${translate('Day')} ${index + 1}` : weekday,
    };
  };

  return (
    <div className="techeventSchedule techevent">
      {days.length > 1 ? (
        <div
          className="scheduleTabs"
          role="tablist"
          aria-label={translate('Days')}
        >
          {days.map((item, index) => {
            const { hint, date } = labelOf(index);
            const isActive = index === active;
            return (
              <button
                key={item.id}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${index}`}
                aria-controls={`${id}-panel`}
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                className="scheduleTab"
                onClick={() => setActiveId(item.id)}
                onKeyDown={(event) => {
                  const next = tabFromKey(event.key, index, days.length);
                  if (next === null) return;
                  event.preventDefault();
                  setActiveId(days[next].id);
                  tabs.current[next]?.focus();
                }}
              >
                <span className="scheduleTab-hint">{hint}</span>
                <span className="scheduleTab-date">{date}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="scheduleDayTitle" id={`${id}-tab-0`}>
          {labelOf(0).hint} · {labelOf(0).date}
        </div>
      )}
      <div
        className="schedulePanel"
        role={days.length > 1 ? 'tabpanel' : undefined}
        id={`${id}-panel`}
        aria-labelledby={days.length > 1 ? `${id}-tab-${active}` : undefined}
      >
        <DaySchedule
          key={day.id}
          day={day}
          selectedRooms={selectedRooms}
          onSelectRooms={setSelectedRooms}
          showPresenterPicture={showPresenterPicture}
          showPresenterDescription={showPresenterDescription}
        />
      </div>
    </div>
  );
};

export default Schedule;

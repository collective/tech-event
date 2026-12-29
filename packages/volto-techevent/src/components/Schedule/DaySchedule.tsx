import React from 'react';
import { useIntl } from 'react-intl';
import { formatHour } from '@plone-collective/techevent/helpers/date';
import { getDayRooms } from '@plone-collective/techevent/helpers/schedule';
import {
  layoutDay,
  ROOM_FILTER_MIN,
  toggleRoom,
} from '@plone-collective/techevent/helpers/scheduleLayout';
import type { DaySchedule as DayScheduleData } from '@plone-collective/techevent/types/schedule';
import messages from '@plone-collective/volto-techevent/messages';
import ScheduleTile from './ScheduleTile';

interface DayScheduleProps {
  day: DayScheduleData;
  /** The ids of the rooms to show; empty shows them all. */
  selectedRooms?: string[];
  /** Without it, the room filter doesn't show. */
  onSelectRooms?: (rooms: string[]) => void;
  /** Show each presenter's picture beside the name. */
  showPresenterPicture?: boolean;
  /** Show each presenter's bio under the name. */
  showPresenterDescription?: boolean;
}

/**
 * One day of the schedule: the room filter, then a grid with a column per
 * room, where the height of each slot follows its duration.
 */
const DaySchedule: React.FC<DayScheduleProps> = ({
  day,
  selectedRooms = [],
  onSelectRooms,
  showPresenterPicture = false,
  showPresenterDescription = false,
}) => {
  const intl = useIntl();
  const head = React.useRef<HTMLDivElement>(null);
  const roomIds = getDayRooms(day.rooms).map(([id]) => id);
  // A day with a few rooms has no filter, so it can't keep the one of another day
  const hasFilter = roomIds.length >= ROOM_FILTER_MIN;
  const selected = hasFilter
    ? selectedRooms.filter((id) => roomIds.includes(id))
    : [];
  const layout = layoutDay(day, selected);
  const { gridTemplateColumns, gridTemplateRows, minWidth } = layout;

  return (
    <div className={`scheduleDay ${day.id}`}>
      {onSelectRooms && hasFilter && (
        <div
          className="scheduleRooms"
          role="group"
          aria-label={intl.formatMessage(messages.rooms)}
        >
          <button
            type="button"
            className="scheduleRoom"
            aria-pressed={selected.length === 0}
            onClick={() => onSelectRooms([])}
          >
            {intl.formatMessage(messages.allRooms)}
          </button>
          {getDayRooms(day.rooms).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="scheduleRoom"
              aria-pressed={selected.includes(id)}
              onClick={() => onSelectRooms(toggleRoom(selected, id, roomIds))}
            >
              {label || id}
            </button>
          ))}
        </div>
      )}
      <div className="scheduleHead" ref={head}>
        <div
          className="scheduleHead-grid"
          style={{ gridTemplateColumns, minWidth }}
        >
          <div className="scheduleHead-corner" />
          {layout.rooms.map((room) => (
            <div
              key={room.id}
              className="scheduleHead-room"
              style={{ gridColumn: room.gridColumn }}
            >
              {room.label}
            </div>
          ))}
        </div>
      </div>
      {/* The keyboard scrolls the rooms that don't fit, so it takes the focus */}
      <div
        className="scheduleScroller"
        role="region"
        aria-label={intl.formatMessage(messages.schedule)}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        onScroll={(event) => {
          if (head.current) {
            head.current.scrollLeft = event.currentTarget.scrollLeft;
          }
        }}
      >
        <div
          className="scheduleGrid"
          style={{ gridTemplateColumns, gridTemplateRows, minWidth }}
        >
          <div className="scheduleGrid-corner" aria-hidden="true" />
          {layout.entries.map((entry) =>
            entry.kind === 'time' ? (
              <div
                key={entry.key}
                className="scheduleTime"
                style={{ gridRow: entry.gridRow, gridColumn: entry.gridColumn }}
              >
                <time className="scheduleTime-label" dateTime={entry.start}>
                  {formatHour(new Date(entry.start), intl.locale)}
                </time>
              </div>
            ) : (
              <div
                key={entry.key}
                className="scheduleCell"
                style={{ gridRow: entry.gridRow, gridColumn: entry.gridColumn }}
              >
                <ScheduleTile
                  cell={entry}
                  showLanguage={layout.isMultilingual}
                  showPresenterPicture={showPresenterPicture}
                  showPresenterDescription={showPresenterDescription}
                />
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
};

export default DaySchedule;

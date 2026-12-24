import React from 'react';
import { Container } from '@plone/quanta';
import { formatHour } from '@plone-collective/techevent/helpers/date';
import {
  buildTimeline,
  getDayRooms,
  getGridTemplate,
  getSlotRoomsClass,
  isSessionSlot,
} from '@plone-collective/techevent/helpers/schedule';
import type { DaySchedule as DayScheduleData } from '@plone-collective/techevent/types/schedule';
import { slotIcon } from '../../helpers/icons';
import SessionTile from './SessionTile';
import SlotTile from './SlotTile';

interface DayScheduleProps {
  day: DayScheduleData;
}

/**
 * One day of the schedule, laid out as a grid: a column of start times, then
 * one column per room, with a row for every 15 minutes.
 */
const DaySchedule: React.FC<DayScheduleProps> = ({ day }) => {
  const rooms = getDayRooms(day.rooms);
  const gridTemplate = React.useMemo(
    () => getGridTemplate(day.items),
    [day.items],
  );
  const timeline = React.useMemo(() => buildTimeline(day.items), [day.items]);

  return (
    <Container
      className={`scheduleDay ${day.id} rooms rooms-${rooms.length}`}
      style={gridTemplate}
    >
      <div
        className="day-header"
        style={{ gridColumn: 'times', gridRow: 'rooms' }}
      />
      {rooms.map(([id, label], index) => (
        <div
          className={`room-header ${id} room-${index}`}
          key={id}
          style={{ gridColumn: `room-${index + 1}`, gridRow: 'rooms' }}
        >
          <span className="room-label">{label || id}</span>
        </div>
      ))}
      {timeline.map((entry, index) =>
        entry.kind === 'time' ? (
          <div
            className="row-header"
            key={`time-${index}`}
            style={{ gridColumn: 'times', gridRow: entry.gridRow }}
          >
            <span className="time-indication">
              {React.createElement(slotIcon(entry.icon), {
                'aria-hidden': true,
              })}
              {formatHour(new Date(entry.start ?? ''))}
            </span>
          </div>
        ) : (
          <div
            key={`slot-${index}`}
            className={`timeslot ${getSlotRoomsClass(entry.slot.gridColumn)} rows-${entry.slot.gridHeight}`}
            style={{
              gridColumn: entry.slot.gridColumn,
              gridRow: entry.slot.gridRow,
            }}
          >
            {isSessionSlot(entry.slot) ? (
              <SessionTile item={entry.slot} />
            ) : (
              <SlotTile item={entry.slot} />
            )}
          </div>
        ),
      )}
    </Container>
  );
};

export default DaySchedule;

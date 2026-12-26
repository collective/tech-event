import { describe, it, expect, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import DaySchedule from './DaySchedule';
import { day, emptyDay, eventStore, fullDay } from './fixtures';
import { renderInVolto } from '../../testing/render';

const roomLabels = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('.scheduleHead-room')).map(
    (el) => el.textContent,
  );

/** The day with enough rooms for the filter to show. */
const manyRooms = {
  ...day,
  rooms: ['a', 'b', 'c', 'd'].map((id): [string, string] => [
    `room-${id}`,
    `Room ${id.toUpperCase()}`,
  ]),
};

describe('DaySchedule', () => {
  it('labels each room, by its id when it has no label', () => {
    const { container } = renderInVolto(
      <DaySchedule day={fullDay} />,
      eventStore,
    );
    expect(roomLabels(container)).toEqual(['Room A', 'room-b']);
  });

  it('places the slots by their times and rooms', () => {
    const { container } = renderInVolto(
      <DaySchedule day={fullDay} />,
      eventStore,
    );
    const placed = Array.from(
      container.querySelectorAll<HTMLElement>('.scheduleCell'),
    ).map((el) => [el.style.gridRow, el.style.gridColumn]);
    expect(placed).toEqual([
      ['1 / 2', '2 / 3'],
      ['3 / 4', '2 / 4'],
    ]);
  });

  it('adds a time for each start', () => {
    const { container } = renderInVolto(
      <DaySchedule day={fullDay} />,
      eventStore,
    );
    expect(container.querySelectorAll('.scheduleTime-label')).toHaveLength(2);
  });

  it('renders a day without slots', () => {
    const { container } = renderInVolto(
      <DaySchedule day={emptyDay} />,
      eventStore,
    );
    expect(container.querySelectorAll('.scheduleTile')).toHaveLength(0);
  });

  it('filters the rooms of a day with four or more', () => {
    const onSelectRooms = vi.fn();
    renderInVolto(
      <DaySchedule day={manyRooms} onSelectRooms={onSelectRooms} />,
      eventStore,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Room B' }));
    expect(onSelectRooms).toHaveBeenCalledWith(['room-b']);
  });

  it('shows only the selected rooms', () => {
    const { container } = renderInVolto(
      <DaySchedule day={manyRooms} selectedRooms={['room-c']} />,
      eventStore,
    );
    expect(roomLabels(container)).toEqual(['Room C']);
  });

  it('has no filter for a few rooms, and drops the one of another day', () => {
    const { container } = renderInVolto(
      <DaySchedule
        day={fullDay}
        selectedRooms={['room-a']}
        onSelectRooms={() => undefined}
      />,
      eventStore,
    );
    expect(screen.queryByRole('button')).toBeNull();
    expect(roomLabels(container)).toHaveLength(2);
  });
});

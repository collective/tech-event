import { describe, it, expect } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import Schedule from './Schedule';
import { day, emptyDay, eventStore } from './fixtures';
import { renderInVolto } from '../../testing/render';

const hints = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('.scheduleTab-hint')).map(
    (el) => el.textContent,
  );

const selectedTab = () =>
  screen
    .getAllByRole('tab')
    .findIndex((tab) => tab.getAttribute('aria-selected') === 'true');

describe('Schedule', () => {
  it('shows one tab per day, numbered', () => {
    const { container } = renderInVolto(
      <Schedule items={[day, emptyDay]} filterByDay={[]} displayDayIndex />,
      eventStore,
    );
    expect(hints(container)).toEqual(['Day 1', 'Day 2']);
  });

  it('shows the weekday when displayDayIndex is off', () => {
    const { container } = renderInVolto(
      <Schedule items={[day, emptyDay]} filterByDay={[]} />,
      eventStore,
    );
    expect(hints(container)).toEqual(['Tue', 'Wed']);
  });

  it('shows a single day under its date, without tabs', () => {
    const { container } = renderInVolto(
      <Schedule
        items={[day, emptyDay]}
        filterByDay={['2026-10-14']}
        displayDayIndex
      />,
      eventStore,
    );
    expect(screen.queryByRole('tab')).toBeNull();
    expect(container.querySelector('.scheduleDayTitle')?.textContent).toContain(
      'Day 1',
    );
  });

  it('changes the day with a click and with the arrow keys', () => {
    renderInVolto(
      <Schedule items={[day, emptyDay]} filterByDay={[]} />,
      eventStore,
    );
    expect(selectedTab()).toBe(0);
    fireEvent.click(screen.getAllByRole('tab')[1]);
    expect(selectedTab()).toBe(1);
    fireEvent.keyDown(screen.getAllByRole('tab')[1], { key: 'ArrowRight' });
    expect(selectedTab()).toBe(0);
  });

  it('shows nothing without days', () => {
    const { container } = renderInVolto(<Schedule items={[]} />, eventStore);
    expect(container.querySelector('.techeventSchedule')).toBeNull();
  });

  it('marks edit mode', () => {
    const { container } = renderInVolto(
      <Schedule items={[day]} filterByDay={[]} isEditMode />,
      eventStore,
    );
    expect(container.textContent).toContain('Schedule Edit Mode');
  });
});

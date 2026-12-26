import { describe, it, expect } from 'vitest';
import {
  layoutDay,
  type LayoutCell,
} from '@plone-collective/techevent/helpers/scheduleLayout';
import type { ScheduleSlot } from '@plone-collective/techevent/types/schedule';
import ScheduleTile from './ScheduleTile';
import { day, eventStore, scheduleSlot, scheduleTalk } from './fixtures';
import { renderInVolto } from '../../testing/render';

/** The cell that the layout gives a slot, alone in its day. */
const cellOf = (slot: ScheduleSlot) =>
  layoutDay({ ...day, items: [slot] }).entries.find(
    (entry): entry is LayoutCell => entry.kind === 'slot',
  ) as LayoutCell;

const tileOf = (slot: ScheduleSlot) =>
  renderInVolto(
    <ScheduleTile cell={cellOf(slot)} />,
    eventStore,
  ).container.querySelector<HTMLElement>('.scheduleTile');

describe('ScheduleTile', () => {
  it('shows a talk with its track, its color and its presenters', () => {
    const tile = tileOf(scheduleTalk);
    expect(tile?.classList.contains('is-talk')).toBe(true);
    expect(tile?.style.getPropertyValue('--techevent-track-color')).toBe(
      '#0000ff',
    );
    expect(tile?.querySelector('.scheduleTile-track')?.textContent).toBe('Web');
    expect(tile?.querySelector('.scheduleTile-title a')?.textContent).toBe(
      'Building with Volto',
    );
    expect(tile?.querySelector('.scheduleTile-presenters a')?.textContent).toBe(
      'Ada Lovelace',
    );
  });

  it('keeps a short talk to a title and one line', () => {
    const tile = tileOf({ ...scheduleTalk, end: '2026-10-13T09:15:00-03:00' });
    expect(tile?.classList.contains('is-xs')).toBe(true);
    expect(tile?.querySelector('.scheduleTile-meta')).toBeNull();
    expect(tile?.querySelector('.scheduleTile-line')?.textContent).toContain(
      'Ada Lovelace',
    );
  });

  it('shows a keynote across the rooms, with its room', () => {
    const tile = tileOf({ ...scheduleTalk, '@type': 'Keynote' });
    expect(tile?.className).toContain('is-keynote is-s is-wide');
    expect(tile?.querySelector('.scheduleTile-room')?.textContent).toContain(
      'Room A',
    );
  });

  it('shows a plain slot without a link', () => {
    const tile = tileOf(scheduleSlot);
    expect(tile?.classList.contains('is-slot')).toBe(true);
    expect(tile?.querySelector('a')).toBeNull();
    expect(tile?.querySelector('.scheduleTile-title')?.textContent).toBe(
      'Lunch',
    );
    expect(tile?.querySelector('.scheduleTile-description')?.textContent).toBe(
      'Bring your own plate.',
    );
  });
});

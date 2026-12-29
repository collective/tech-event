import { describe, it, expect } from 'vitest';
import {
  layoutDay,
  type LayoutCell,
} from '@plone-collective/techevent/helpers/scheduleLayout';
import type { ScheduleSlot } from '@plone-collective/techevent/types/schedule';
import ScheduleTile from './ScheduleTile';
import {
  day,
  eventStore,
  presenterPrivateBio as presenterPrivateBioFixture,
  presenterWithPicture,
  scheduleSlot,
  scheduleTalk,
} from './fixtures';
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

describe('ScheduleTile presenter picture and bio', () => {
  const sessionWith = (presenters: unknown[], extra = {}) =>
    ({
      ...scheduleTalk,
      presenters,
      ...extra,
    }) as unknown as ScheduleSlot;

  const renderTile = (
    slot: ScheduleSlot,
    settings: { picture?: boolean; description?: boolean },
  ) =>
    renderInVolto(
      <ScheduleTile
        cell={cellOf(slot)}
        showPresenterPicture={settings.picture}
        showPresenterDescription={settings.description}
      />,
      eventStore,
    ).container.querySelector<HTMLElement>('.scheduleTile');

  it('keeps the names line when both settings are off', () => {
    const tile = renderTile(sessionWith([presenterWithPicture]), {});
    expect(tile?.querySelector('.scheduleTile-speakers')).toBeNull();
    expect(tile?.querySelector('.scheduleTile-presenters a')?.textContent).toBe(
      'Ada Lovelace',
    );
    expect(tile?.querySelector('.scheduleTile-speakerDescription')).toBeNull();
  });

  it('shows the picture of each presenter, decorative, with the name', () => {
    const tile = renderTile(
      sessionWith([presenterWithPicture, presenterPrivateBioFixture]),
      { picture: true },
    );
    const speakers = tile?.querySelectorAll('.scheduleTile-speaker');
    expect(speakers?.length).toBe(2);
    expect(
      tile?.querySelector('.scheduleTile-speakerPhoto img'),
    ).not.toBeNull();
    expect(
      tile
        ?.querySelector('.scheduleTile-speakerPhoto img')
        ?.getAttribute('alt'),
    ).toBe('');
    expect(tile?.querySelector('.scheduleTile-speaker a')?.textContent).toBe(
      'Ada Lovelace',
    );
    expect(tile?.querySelector('.scheduleTile-speakerDescription')).toBeNull();
    expect(tile?.querySelector('.scheduleTile-presenters')).toBeNull();
  });

  it('shows initials for a presenter with no picture', () => {
    const tile = renderTile(sessionWith([presenterPrivateBioFixture]), {
      picture: true,
    });
    expect(tile?.querySelector('.scheduleTile-speakerPhoto img')).toBeNull();
    expect(
      tile?.querySelector('.scheduleTile-speakerPhoto .presenterInitials'),
    ).not.toBeNull();
  });

  it('shows the bio, and only the bio that the schedule sends', () => {
    const tile = renderTile(
      sessionWith([presenterWithPicture, presenterPrivateBioFixture]),
      { description: true },
    );
    expect(tile?.querySelector('.scheduleTile-speakers')).not.toBeNull();
    expect(tile?.querySelector('.scheduleTile-speakerPhoto')).toBeNull();
    const bios = tile?.querySelectorAll('.scheduleTile-speakerDescription');
    expect(bios?.length).toBe(1);
    expect(bios?.[0].textContent).toBe('Writes the first program, in 1843.');
  });

  it('clamps the bio of a short tile, and keeps it in full on a long one', () => {
    const short = renderTile(
      sessionWith([presenterWithPicture], {
        end: '2026-10-13T09:30:00-03:00',
      }),
      { description: true },
    );
    expect(short?.classList.contains('is-s')).toBe(true);
    expect(
      short?.querySelector('.scheduleTile-speakerDescription'),
    ).not.toBeNull();
    const long = renderTile(
      sessionWith([presenterWithPicture], { end: '2026-10-13T10:30:00-03:00' }),
      { description: true },
    );
    expect(long?.classList.contains('is-l')).toBe(true);
    expect(
      long?.querySelector('.scheduleTile-speakerDescription'),
    ).not.toBeNull();
  });

  it('leaves out the picture and the bio of an extra-short tile', () => {
    const tile = renderTile(
      sessionWith([presenterWithPicture], {
        end: '2026-10-13T09:15:00-03:00',
      }),
      { picture: true, description: true },
    );
    expect(tile?.classList.contains('is-xs')).toBe(true);
    expect(tile?.querySelector('.scheduleTile-speakers')).toBeNull();
    expect(tile?.querySelector('.scheduleTile-line')?.textContent).toContain(
      'Ada Lovelace',
    );
  });
});

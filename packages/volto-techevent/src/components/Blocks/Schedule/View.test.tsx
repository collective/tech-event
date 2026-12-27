import { describe, it, expect } from 'vitest';
import type { ComponentProps } from 'react';
import View from './View';
import { asProps, day, eventStore } from '../../Schedule/fixtures';
import { renderInVolto } from '../../../testing/render';

type Props = ComponentProps<typeof View>;

const scheduleState = (items: unknown) => ({
  ...eventStore,
  schedule: { items, loading: false, loaded: true, error: null },
});

describe('Schedule block View', () => {
  it('shows the schedule loaded for the event', () => {
    const { container } = renderInVolto(
      <View
        {...asProps<Props>({
          data: {
            '@type': 'scheduleBlock',
            title: 'Programme',
            filterByDay: [],
          },
        })}
      />,
      scheduleState([day]),
    );
    expect(
      container.querySelector('.block.schedule > .title')?.textContent,
    ).toBe('Programme');
    expect(container.querySelectorAll('.scheduleDayTitle')).toHaveLength(1);
  });

  /** The text of the block, for an editor or for a visitor. */
  const textOf = (
    data: Record<string, unknown>,
    items: unknown,
    isEditMode = false,
  ) => {
    const { container, unmount } = renderInVolto(
      <View
        {...asProps<Props>({
          data: { '@type': 'scheduleBlock', title: 'Programme', ...data },
          isEditMode,
        })}
      />,
      scheduleState(items),
    );
    const text = container.textContent;
    unmount();
    return text;
  };

  it('shows nothing to a visitor without slots, and what to add to an editor', () => {
    expect(textOf({}, [])).toBe('');
    expect(textOf({}, [], true)).toBe(
      'ProgrammeNo published slot has a start time. Add slots to the schedule, and publish them.',
    );
  });

  it('says that the chosen days have nothing, when others do', () => {
    const data = { filterByDay: ['2020-01-01'] };
    expect(textOf(data, [day])).toBe('');
    expect(textOf(data, [day], true)).toContain('Choose other days');
  });

  it('keeps its title while the schedule loads, and has nothing to say yet', () => {
    const { container } = renderInVolto(
      <View
        {...asProps<Props>({
          data: { '@type': 'scheduleBlock', title: 'Programme' },
          isEditMode: true,
        })}
      />,
      {
        ...eventStore,
        schedule: { items: [], loading: true, loaded: false, error: null },
      },
    );
    expect(container.textContent).toBe('Programme');
  });
});

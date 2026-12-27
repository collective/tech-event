import { describe, it, expect } from 'vitest';
import DefaultView from './DefaultView';
import { asProps, day, eventStore } from '../../Schedule/fixtures';
import { renderInVolto } from '../../../testing/render';
import type { ComponentProps } from 'react';

type Props = ComponentProps<typeof DefaultView>;

describe('Schedule block DefaultView', () => {
  it('shows the block title above the schedule', () => {
    const { container } = renderInVolto(
      <DefaultView
        {...asProps<Props>({
          data: {
            '@type': 'scheduleBlock',
            title: 'Programme',
            filterByDay: [],
            displayDayIndex: true,
          },
          items: [day],
        })}
      />,
      eventStore,
    );
    expect(
      container.querySelector('.block.schedule > .title')?.textContent,
    ).toBe('Programme');
    expect(container.querySelectorAll('.scheduleDayTitle')).toHaveLength(1);
  });

  it('omits the title when the block has none', () => {
    const { container } = renderInVolto(
      <DefaultView
        {...asProps<Props>({
          data: {
            '@type': 'scheduleBlock',
            title: '',
            filterByDay: [],
            displayDayIndex: false,
          },
          items: [day],
        })}
      />,
      eventStore,
    );
    expect(container.querySelector('.block.schedule > .title')).toBeNull();
    expect(
      container.querySelector('.block.schedule .techeventSchedule'),
    ).not.toBeNull();
  });
});

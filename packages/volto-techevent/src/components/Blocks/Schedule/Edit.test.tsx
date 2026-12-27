import { describe, it, expect } from 'vitest';
import Edit from './Edit';
import { day, eventStore } from '../../Schedule/fixtures';
import { renderInVolto } from '../../../testing/render';

describe('Schedule block Edit', () => {
  it('previews the schedule', () => {
    const { container } = renderInVolto(
      <Edit
        data={{ '@type': 'scheduleBlock', title: 'Programme', filterByDay: [] }}
        block="schedule-1"
        blocksConfig={{
          scheduleBlock: {
            id: 'scheduleBlock',
            title: 'Schedule',
            extensions: {},
          },
        }}
        onChangeBlock={() => {}}
        selected={false}
      />,
      {
        ...eventStore,
        schedule: { items: [day], loading: false, loaded: true, error: null },
      },
    );
    expect(container.querySelectorAll('.scheduleDayTitle')).toHaveLength(1);
    expect(
      container.querySelector('.block.schedule > .title')?.textContent,
    ).toBe('Programme');
  });
});

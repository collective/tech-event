// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { fireEvent } from '@testing-library/react';
import PresenterActivities from './PresenterActivities';
import { activityGroups } from './fixtures';
import { renderInVolto } from '../../testing/render';

describe('PresenterActivities', () => {
  it('shows a tab for each type, and the sessions of the first one', () => {
    const { getAllByRole, getByRole } = renderInVolto(
      <PresenterActivities activities={activityGroups} />,
    );
    expect(getByRole('heading', { level: 2 }).textContent).toBe('Activities');
    expect(getByRole('tablist').getAttribute('aria-label')).toBe(
      'Presenter Activities',
    );
    expect(getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Talks',
      'Workshops',
    ]);
    expect(getByRole('heading', { level: 3 }).textContent).toBe(
      'Building with Volto',
    );
    expect(getByRole('tabpanel', { name: 'Talks' })).toBeTruthy();
  });

  it('changes the tab with a click and with the keys', () => {
    const { getByRole, queryByText } = renderInVolto(
      <PresenterActivities activities={activityGroups} />,
    );
    fireEvent.click(getByRole('tab', { name: 'Workshops' }));
    expect(queryByText('Building with Volto')).toBeNull();
    fireEvent.keyDown(getByRole('tab', { name: 'Workshops' }), {
      key: 'ArrowRight',
    });
    const talks = getByRole('tab', { name: 'Talks', selected: true });
    expect(document.activeElement).toBe(talks);
    expect(talks.tabIndex).toBe(0);
    expect(getByRole('tab', { name: 'Workshops' }).tabIndex).toBe(-1);
    expect(queryByText('Building with Volto')).not.toBeNull();
  });

  it('has no tabs for one type, whose name is the heading', () => {
    const { getByRole, queryByRole } = renderInVolto(
      <PresenterActivities activities={activityGroups.slice(0, 1)} />,
    );
    expect(getByRole('heading', { level: 2 }).textContent).toBe('Talks');
    expect(queryByRole('tablist')).toBeNull();
    expect(queryByRole('tabpanel')).toBeNull();
    expect(getByRole('link', { name: 'Building with Volto' })).toBeTruthy();
  });

  it('renders nothing without activities', () => {
    const { container } = renderInVolto(
      <PresenterActivities activities={[]} />,
    );
    expect(container.querySelector('.presenterActivities')).toBeNull();
  });
});

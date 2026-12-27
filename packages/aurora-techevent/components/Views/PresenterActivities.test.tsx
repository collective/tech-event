import { fireEvent, screen } from '@testing-library/react';
import { useRouteLoaderData } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderInRouter } from '../testing';
import { PresenterActivities } from './PresenterActivities';
import { activityGroups, withEventSettings } from './fixtures';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(useRouteLoaderData).mockReturnValue({
    content: withEventSettings,
  } as never);
});

describe('PresenterActivities', () => {
  it('shows a tab for each type, and the sessions of the first one', () => {
    renderInRouter(<PresenterActivities activities={activityGroups} />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Activities' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('tablist', { name: 'Presenter Activities' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Talks',
      'Training',
    ]);
    expect(
      screen.getByRole('heading', { level: 3, name: 'Building with Volto' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('tabpanel', { name: 'Talks' })).toBeInTheDocument();
  });

  it('changes the tab with a click and with the keys', () => {
    renderInRouter(<PresenterActivities activities={activityGroups} />);
    const training = screen.getByRole('tab', { name: 'Training' });

    fireEvent.click(training);
    expect(
      screen.queryByRole('link', { name: 'Building with Volto' }),
    ).not.toBeInTheDocument();

    fireEvent.keyDown(training, { key: 'ArrowRight' });
    const talks = screen.getByRole('tab', { name: 'Talks', selected: true });
    expect(talks).toHaveFocus();
    expect(talks).toHaveAttribute('tabindex', '0');
    expect(training).toHaveAttribute('tabindex', '-1');
    expect(
      screen.getByRole('link', { name: 'Building with Volto' }),
    ).toBeInTheDocument();
  });

  it('has no tabs for one type, whose name is the heading', () => {
    renderInRouter(
      <PresenterActivities activities={activityGroups.slice(0, 1)} />,
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Talks' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
  });

  it('shows nothing without activities', () => {
    const { container } = renderInRouter(
      <PresenterActivities activities={[]} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});

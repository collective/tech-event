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

// react-aria animates the panels of a tab with the Web Animations API, which jsdom lacks.
Element.prototype.getAnimations ??= () => [];

describe('PresenterActivities', () => {
  it('shows one tab per group, and the sessions of the first one', () => {
    renderInRouter(<PresenterActivities activities={activityGroups} />);

    expect(
      screen.getByRole('tablist', { name: 'Presenter Activities' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Talks',
      'Training',
    ]);
    expect(
      screen.getByRole('link', { name: 'Building with Volto' }),
    ).toBeInTheDocument();
  });

  it('shows the sessions of the group that is picked', () => {
    renderInRouter(<PresenterActivities activities={activityGroups} />);

    fireEvent.click(screen.getByRole('tab', { name: 'Training' }));
    expect(
      screen.queryByRole('link', { name: 'Building with Volto' }),
    ).not.toBeInTheDocument();
  });

  it('shows nothing without activities', () => {
    const { container } = renderInRouter(
      <PresenterActivities activities={[]} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});

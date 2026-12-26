import { screen } from '@testing-library/react';
import { useRouteLoaderData } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderInRouter } from '../testing';
import { PresenterView } from './PresenterView';
import { activityGroups, presenterAda } from './fixtures';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

const showContent = (content: unknown) =>
  vi.mocked(useRouteLoaderData).mockReturnValue({ content } as never);

beforeEach(() => {
  showContent({ ...presenterAda, activities: activityGroups });
});

describe('PresenterView', () => {
  it('shows the name as the page heading, and each line of the description', () => {
    const { container } = renderInRouter(<PresenterView />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Ada Lovelace' }),
    ).toBeInTheDocument();
    const lines = container.querySelectorAll('.presenterDescription span');
    expect(Array.from(lines).map((line) => line.textContent)).toEqual([
      'Mathematician',
      'Writer of the first program',
    ]);
  });

  it('shows the categories as a list of labels', () => {
    const { container } = renderInRouter(<PresenterView />);

    const labels = container.querySelectorAll('ul.presenter-labels > li');
    expect(Array.from(labels).map((label) => label.textContent)).toEqual([
      'Speaker',
      'Plone Foundation Member',
    ]);
  });

  it('shows the biography and the social networks', () => {
    const { container } = renderInRouter(<PresenterView />);

    expect(container.querySelector('.presenterText')).toHaveTextContent(
      'She wrote the first program.',
    );
    expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/ada',
    );
  });

  it('shows the tabs of the activities', () => {
    renderInRouter(<PresenterView />);
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Talks',
      'Training',
    ]);
  });

  it('leaves out the activities, the networks and the picture when there are none', () => {
    showContent({
      ...presenterAda,
      activities: [],
      social_links: null,
      categories: [],
    });
    const { container } = renderInRouter(<PresenterView />);

    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(container.querySelector('.social-networks')).toBeNull();
    expect(container.querySelector('.presenter-labels')).toBeNull();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders nothing outside of the root route', () => {
    showContent(undefined);
    const { container } = renderInRouter(<PresenterView />);
    expect(container).toBeEmptyDOMElement();
  });
});

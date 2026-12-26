import { screen } from '@testing-library/react';
import { useRouteLoaderData } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderInRouter } from '../testing';
import { LightningTalksView } from './LightningTalksView';
import { slotContent } from './fixtures';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

const lightningTalks = {
  ...slotContent,
  '@type': 'LightningTalks',
  title: 'Lightning talks',
  description: 'Five minutes each',
  talks: [
    { id: 'first', title: 'Plone in five minutes', presenters: 'Ada Lovelace' },
    {
      id: 'second',
      title: 'Testing with Vitest',
      presenters: 'Grace Hopper & Alan Turing',
    },
  ],
  session_video: null,
  items: [],
};

const showContent = (content: unknown) =>
  vi.mocked(useRouteLoaderData).mockReturnValue({ content } as never);

beforeEach(() => {
  showContent(lightningTalks);
});

describe('LightningTalksView', () => {
  it('shows the title as the page heading, and the talks with their presenters', () => {
    const { container } = renderInRouter(<LightningTalksView />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Lightning talks' }),
    ).toBeInTheDocument();
    expect(container.querySelector('.sessionDescription')).toHaveTextContent(
      'Five minutes each',
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Presentations' }),
    ).toBeInTheDocument();
    const talks = container.querySelectorAll('ol.talksList > li');
    expect(talks).toHaveLength(2);
    expect(talks[0]).toHaveTextContent('Plone in five minutes');
    expect(talks[0]).toHaveTextContent('Ada Lovelace');
    expect(talks[1]).toHaveTextContent('Grace Hopper & Alan Turing');
  });

  it('leaves out the presentations, the video and the materials when there are none', () => {
    showContent({ ...lightningTalks, talks: [] });
    renderInRouter(<LightningTalksView />);

    expect(
      screen.queryByRole('heading', { name: 'Presentations' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Video' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Materials' }),
    ).not.toBeInTheDocument();
  });

  it('shows the video of the session when it has one', () => {
    showContent({
      ...lightningTalks,
      session_video: 'https://youtu.be/abc123',
    });
    const { container } = renderInRouter(<LightningTalksView />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Video' }),
    ).toBeInTheDocument();
    expect(container.querySelector('iframe')).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/abc123',
    );
  });

  it('renders nothing outside of the root route', () => {
    showContent(undefined);
    const { container } = renderInRouter(<LightningTalksView />);
    expect(container).toBeEmptyDOMElement();
  });
});

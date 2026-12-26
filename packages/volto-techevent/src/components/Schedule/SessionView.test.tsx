import { describe, it, expect, vi } from 'vitest';
import SessionView from './SessionView';
import {
  eventStore,
  presenterAda,
  presenterGrace,
  sessionContent,
} from './fixtures';
import { renderInVolto } from '../../testing/render';
import type {
  SessionInfo,
  TrainingInfo,
} from '@plone-collective/techevent/types/schedule';

// PresenterTile imports a social-media component path that the installed
// package does not provide; these fixtures have no presenters, so a stub is enough.
vi.mock('../Presenter/PresenterTile', () => ({
  default: () => null,
}));

const withText = {
  ...sessionContent,
  text: {
    'content-type': 'text/html',
    data: '<p>Hands-on blocks.</p>',
    encoding: 'utf-8',
  },
};

describe('SessionView', () => {
  it('shows the title, the description and the session details', () => {
    const { container } = renderInVolto(
      <SessionView content={withText} />,
      eventStore,
    );
    expect(container.querySelector('.sessionTitle')?.textContent).toBe(
      'Building with Volto',
    );
    expect(container.querySelector('.sessionDescription')?.textContent).toBe(
      'Blocks, from zero to published.',
    );
    expect(container.querySelector('.sessionText p')?.textContent).toBe(
      'Hands-on blocks.',
    );
  });

  it('shows the video when the session has one', () => {
    const { container } = renderInVolto(
      <SessionView
        content={{
          ...withText,
          session_video: 'https://www.youtube.com/watch?v=abc123',
        }}
      />,
      eventStore,
    );
    expect(container.querySelector('.sessionVideo .video')).not.toBeNull();
    expect(
      container.querySelector('.sessionVideo iframe')?.getAttribute('src'),
    ).toContain('abc123');
  });

  it('shows the requirements of a training', () => {
    const training = {
      ...withText,
      requirements: {
        'content-type': 'text/html',
        data: '<p>Bring a laptop.</p>',
        encoding: 'utf-8',
      },
    } as unknown as TrainingInfo;
    const { container } = renderInVolto(
      <SessionView content={training} />,
      eventStore,
    );
    expect(container.querySelectorAll('.sessionText')).toHaveLength(2);
    expect(container.querySelectorAll('.sessionText')[1].textContent).toBe(
      'Bring a laptop.',
    );
  });

  it('omits the details section when there is no text', () => {
    const { container } = renderInVolto(
      <SessionView content={{ ...sessionContent, text: null }} />,
      eventStore,
    );
    expect(container.querySelector('.sessionText')).toBeNull();
    expect(container.querySelector('.sessionVideo')).toBeNull();
  });

  it('has one h1, the title, and an h2 for each section', () => {
    const { getAllByRole } = renderInVolto(
      <SessionView content={withText} />,
      eventStore,
    );
    expect(
      getAllByRole('heading', { level: 1 }).map((el) => el.textContent),
    ).toEqual(['Building with Volto']);
    expect(
      getAllByRole('heading', { level: 2 }).map((el) => el.textContent),
    ).toEqual(['Details']);
  });

  it('has an aside only with presenters, and says how many', () => {
    const headingOf = (presenters: unknown[]) =>
      renderInVolto(
        <SessionView content={{ ...withText, presenters } as SessionInfo} />,
        eventStore,
      ).container.querySelector('aside.sessionPresenters h2')?.textContent;
    expect(headingOf([])).toBeUndefined();
    expect(headingOf([presenterAda])).toBe('Presenter');
    expect(headingOf([presenterAda, presenterGrace])).toBe('Presenters');
  });

  it('leaves the video out when its address is not of one', () => {
    const { container } = renderInVolto(
      <SessionView
        content={{ ...withText, session_video: 'https://example.org/video' }}
      />,
      eventStore,
    );
    expect(container.querySelector('.sessionVideo')).toBeNull();
  });
});

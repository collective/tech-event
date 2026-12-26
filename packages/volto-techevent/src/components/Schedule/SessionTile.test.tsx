import { describe, it, expect } from 'vitest';
import SessionTile from './SessionTile';
import { brainSession, eventStore } from './fixtures';
import { renderInVolto } from '../../testing/render';

describe('SessionTile', () => {
  it('shows the title, description, presenter, room and tags', () => {
    const { getByRole, getByText, container } = renderInVolto(
      <SessionTile
        item={brainSession}
        showDescription
        showAudience
        showLevel
      />,
      eventStore,
    );
    expect(getByRole('link', { name: 'Building with Volto' })).toBeTruthy();
    expect(getByText('Blocks, from zero to published.')).toBeTruthy();
    expect(getByRole('link', { name: 'Ada Lovelace' })).toBeTruthy();
    expect(container.querySelector('.slotRoom .title')?.textContent).toBe(
      'Room A',
    );
    expect(
      container.querySelector('.sessionAudience.developers')?.textContent,
    ).toBe('Developers');
    expect(container.querySelector('.sessionLevel.beginner')?.textContent).toBe(
      'Beginner',
    );
    expect(container.querySelector('.sessionTrack.web')?.textContent).toBe(
      'Web',
    );
    expect(
      container.querySelector(
        '.sessionTile.Talk.session-volto.state-published',
      ),
    ).not.toBeNull();
  });

  it('hides the description, tags and room when told to', () => {
    const { container } = renderInVolto(
      <SessionTile
        item={brainSession}
        showDescription={false}
        showAudience={false}
        showLevel={false}
        showRoom={false}
      />,
      eventStore,
    );
    expect(container.querySelector('.sessionDescription')).toBeNull();
    expect(container.querySelector('.sessionAudiences')).toBeNull();
    expect(container.querySelector('.sessionLevels')).toBeNull();
    expect(container.querySelector('.slotRoom')).toBeNull();
    expect(container.querySelector('.sessionTrack.web')?.textContent).toBe(
      'Web',
    );
  });

  it('takes the color of its track, and none without one', () => {
    const cardOf = (item: typeof brainSession) =>
      renderInVolto(
        <SessionTile item={item} />,
        eventStore,
      ).container.querySelector<HTMLElement>('.sessionTile');
    const withTrack = cardOf(brainSession);
    expect(withTrack?.classList.contains('has-track')).toBe(true);
    expect(withTrack?.style.getPropertyValue('--techevent-track-color')).toBe(
      '#0000ff',
    );
    const without = cardOf({ ...brainSession, session_track: [] });
    expect(without?.classList.contains('has-track')).toBe(false);
    expect(without?.getAttribute('style')).toBeNull();
  });

  it('has the heading level that the page needs', () => {
    const { getByRole } = renderInVolto(
      <SessionTile item={brainSession} headingLevel={4} />,
      eventStore,
    );
    expect(
      getByRole('heading', { level: 4, name: 'Building with Volto' }),
    ).toBeTruthy();
  });
});

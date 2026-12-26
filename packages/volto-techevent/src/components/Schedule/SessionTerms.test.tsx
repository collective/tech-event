import { describe, it, expect } from 'vitest';
import SessionTerms from './SessionTerms';
import { brainSession, eventStore } from './fixtures';
import { renderInVolto } from '../../testing/render';

describe('SessionTerms', () => {
  it('names the lists of the audience and of the level', () => {
    const { getByRole } = renderInVolto(
      <SessionTerms item={brainSession} />,
      eventStore,
    );
    expect(getByRole('list', { name: 'Audience' }).textContent).toBe(
      'Developers',
    );
    expect(getByRole('list', { name: 'Level' }).textContent).toBe('Beginner');
  });

  it('shows only what is asked for', () => {
    const { queryByRole } = renderInVolto(
      <SessionTerms item={brainSession} showAudience={false} />,
      eventStore,
    );
    expect(queryByRole('list', { name: 'Audience' })).toBeNull();
    expect(queryByRole('list', { name: 'Level' })).not.toBeNull();
  });

  it('renders nothing without terms', () => {
    const { container } = renderInVolto(
      <SessionTerms item={{ session_audience: null, session_level: [] }} />,
      eventStore,
    );
    expect(container.querySelector('.sessionTerms')).toBeNull();
  });
});

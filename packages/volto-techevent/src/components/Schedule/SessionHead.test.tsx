import { describe, it, expect } from 'vitest';
import SessionHead from './SessionHead';
import { brainSession, eventStore } from './fixtures';
import { renderInVolto } from '../../testing/render';

const head = (item: React.ComponentProps<typeof SessionHead>['item']) =>
  renderInVolto(
    <SessionHead item={item} />,
    eventStore,
  ).container.querySelector('.sessionHead');

describe('SessionHead', () => {
  it('shows the track, then the translated name of the type', () => {
    const element = head({ ...brainSession, type_title: 'Palestra' });
    expect(element?.textContent).toBe('WebPalestra');
    expect(element?.querySelector('.sessionType svg')).not.toBeNull();
  });

  it('falls back to the portal type', () => {
    expect(head({ '@type': 'Talk' })?.textContent).toBe('Talk');
  });
});

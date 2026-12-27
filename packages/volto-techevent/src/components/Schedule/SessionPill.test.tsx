import { describe, it, expect } from 'vitest';
import SessionPill from './SessionPill';
import { renderInVolto } from '../../testing/render';

const VAR = '--techevent-track-color';
const TEXT = '--techevent-on-track-color';

describe('SessionPill', () => {
  it('shows the term title with its class and color', () => {
    const { container } = renderInVolto(
      <SessionPill
        term={{ token: 'developers', title: 'Developers' }}
        className="sessionAudience"
        color="#ff0000"
      />,
    );
    const pill = container.querySelector<HTMLElement>('.sessionAudience');
    expect(pill?.style.getPropertyValue(VAR)).toBe('#ff0000');
    // Black has 5.3 to 1 on this red, and white 4 to 1
    expect(pill?.style.getPropertyValue(TEXT)).toBe('#000000');
    expect(
      container.querySelector('.sessionAudience.developers')?.textContent,
    ).toBe('Developers');
  });

  it('leaves the property out without a color, so the fallback applies', () => {
    const { container } = renderInVolto(
      <SessionPill
        term={{ token: 'designers', title: 'Designers' }}
        className="sessionLevel"
      />,
    );
    const pill = container.querySelector<HTMLElement>('.sessionLevel');
    expect(pill?.style.getPropertyValue(VAR)).toBe('');
    expect(
      container.querySelector('.sessionLevel.designers')?.textContent,
    ).toBe('Designers');
  });
});

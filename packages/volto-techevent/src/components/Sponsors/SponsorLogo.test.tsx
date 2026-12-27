// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import SponsorLogo from './SponsorLogo';
import { sponsorAcme } from './fixtures';
import { renderInVolto } from '../../testing/render';

const item = { ...sponsorAcme, image: { download: 'logo.png' } };

const frameOf = (sponsor: typeof item & Record<string, unknown>) =>
  renderInVolto(
    <SponsorLogo item={sponsor} alt="Acme" />,
  ).container.querySelector<HTMLElement>('.sponsorTile-frame');

describe('SponsorLogo', () => {
  it('frames the artwork that the backend measured', () => {
    const frame = frameOf({
      ...item,
      sponsor_logo: {
        box: [0.25, 0.25, 0.5, 0.25],
        width: 200,
        ratio: 4,
        background: 'light',
      },
    });
    expect(frame?.classList.contains('is-measured')).toBe(true);
    expect(frame?.style.getPropertyValue('--sponsor-logo-left')).toBe('-50%');
    expect(frame?.querySelector('img')?.getAttribute('alt')).toBe('Acme');
  });

  it('shows the whole image of a logo without measures', () => {
    const frame = frameOf(item);
    expect(frame?.className).toBe('sponsorTile-frame');
    expect(frame?.querySelector('img')).not.toBeNull();
  });
});

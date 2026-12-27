// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import SponsorTile from './SponsorTile';
import { sponsorAcme } from './fixtures';
import { renderInVolto } from '../../testing/render';

describe('SponsorTile', () => {
  it('links to the sponsor page', () => {
    const { getByRole } = renderInVolto(<SponsorTile item={sponsorAcme} />);
    expect(getByRole('link').getAttribute('href')).toBe(sponsorAcme['@id']);
  });

  it('marks the tile with its level', () => {
    const { container } = renderInVolto(<SponsorTile item={sponsorAcme} />);
    const tile = container.querySelector('.sponsorTile');
    expect(tile?.classList.contains('gold')).toBe(true);
  });

  it('gives the logo the name of the sponsor as its text', () => {
    const { container } = renderInVolto(
      <SponsorTile
        item={{
          ...sponsorAcme,
          image: { download: 'logo.png' },
        }}
      />,
    );
    expect(container.querySelector('img')?.getAttribute('alt')).toBe(
      sponsorAcme.title,
    );
  });

  it('shows the name of a sponsor without a logo', () => {
    const { getByRole } = renderInVolto(
      <SponsorTile item={{ ...sponsorAcme, image_scales: null }} />,
    );
    expect(getByRole('link').textContent).toBe(sponsorAcme.title);
  });

  it('leaves the reading and the tab order to the link that follows it', () => {
    const { container, queryByRole } = renderInVolto(
      <SponsorTile
        item={{ ...sponsorAcme, image: { download: 'logo.png' } }}
        isDuplicate
      />,
    );
    expect(queryByRole('link')).toBeNull();
    const link = container.querySelector('.sponsorTile-link');
    expect(link?.getAttribute('tabindex')).toBe('-1');
    expect(container.querySelector('img')?.getAttribute('alt')).toBe('');
  });

  it('fits the logo in the shape of the tile', () => {
    const item = {
      ...sponsorAcme,
      image: { download: 'logo.png' },
      sponsor_logo: { box: [0, 0, 1, 1], width: 800, ratio: 1 },
    };
    const width = (ratio?: number) => {
      const { container, unmount } = renderInVolto(
        <SponsorTile item={item} ratio={ratio} />,
      );
      const frame = container.querySelector<HTMLElement>('.sponsorTile-frame');
      unmount();
      return frame?.style.getPropertyValue('--sponsor-logo-width');
    };
    expect(width()).toBe('61.24%');
    expect(width(3 / 2)).toBe('57.74%');
  });

  it('has the background that the logo reads on', () => {
    const { container } = renderInVolto(
      <SponsorTile
        item={{ ...sponsorAcme, sponsor_logo: { background: 'dark' } }}
      />,
    );
    expect(
      container.querySelector('.sponsorTile')?.classList.contains('is-dark'),
    ).toBe(true);
  });

  it('uses the id sent by the API as the tile id', () => {
    const { container } = renderInVolto(
      <SponsorTile item={{ ...sponsorAcme, id: 'acme-tile' }} />,
    );
    expect(container.querySelector('.sponsorTile')?.id).toBe('acme-tile');
  });
});

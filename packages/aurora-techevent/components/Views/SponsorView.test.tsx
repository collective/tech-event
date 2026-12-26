import { render, screen } from '@testing-library/react';
import { useRouteLoaderData } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SponsorView } from './SponsorView';
import { sponsorWithLogo, sponsorWithoutLogo } from './fixtures';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

const showContent = (content: unknown) =>
  vi.mocked(useRouteLoaderData).mockReturnValue({ content } as never);

beforeEach(() => {
  showContent(sponsorWithLogo);
});

describe('SponsorView', () => {
  it('shows the logo with its caption as the alternative text', () => {
    render(<SponsorView />);

    const logo = screen.getByRole('img', { name: 'Acme logo' });
    expect(logo).toHaveAttribute(
      'src',
      'http://localhost:8080/Plone/event/sponsors/acme/@@images/image-800.png',
    );
    expect(logo).toHaveAttribute('title', 'Acme logo');
  });

  it('has the name of the sponsor as its heading, with a logo and without', () => {
    const { container, unmount } = render(<SponsorView />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Acme Ltd' }),
    ).toBeVisible();
    expect(container.querySelector('#sponsorLogo')).not.toBeNull();
    unmount();

    showContent(sponsorWithoutLogo);
    const bare = render(<SponsorView />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Acme Ltd' }),
    ).toBeVisible();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(bare.container.querySelector('#sponsorLogo')).toBeNull();
  });

  it('names the level that the sponsor is in', () => {
    showContent({
      ...sponsorWithLogo,
      parent: { '@type': 'SponsorLevel', title: 'Gold' },
    });
    render(<SponsorView />);
    expect(screen.getByText('Gold')).toHaveClass('sponsorLevelName');
  });

  it('shows the description of the sponsor', () => {
    const { container } = render(<SponsorView />);
    expect(container.querySelector('.sponsorDescription')).toHaveTextContent(
      'Makers of tools',
    );
  });

  it('renders nothing outside of the root route', () => {
    showContent(undefined);
    const { container } = render(<SponsorView />);
    expect(container).toBeEmptyDOMElement();
  });
});

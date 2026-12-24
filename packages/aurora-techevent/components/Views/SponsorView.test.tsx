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
      'http://localhost:8080/Plone/event/sponsors/acme/@@images/image-400.png',
    );
    expect(logo).toHaveAttribute('title', 'Acme logo');
  });

  it('keeps the name of the sponsor as a heading next to its logo', () => {
    render(<SponsorView />);

    const heading = screen.getByRole('heading', { level: 1, name: 'Acme Ltd' });
    expect(heading).toHaveStyle({ position: 'absolute' });
  });

  it('shows the title as the visible heading when there is no logo', () => {
    showContent(sponsorWithoutLogo);
    const { container } = render(<SponsorView />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Acme Ltd' }),
    ).toHaveClass('documentFirstHeading');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.querySelector('#sponsorLogo')).toBeNull();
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

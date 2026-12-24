import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SocialLinks } from './SocialLinks';
import type { SocialLink } from '@plone-collective/techevent/types/common';

const networks = [
  {
    '@id': 'a',
    id: 'github',
    title: 'GitHub',
    href: [{ '@id': 'https://github.com/ada', title: 'GitHub' }],
  },
  {
    '@id': 'b',
    id: 'mastodon',
    title: '',
    href: [{ '@id': 'https://example.social/@ada', title: '' }],
  },
  { '@id': 'c', id: 'empty', title: 'Empty', href: [] },
] as unknown as SocialLink[];

describe('SocialLinks', () => {
  it('lists each network with a link to its profile, in order', () => {
    const { container } = render(<SocialLinks networks={networks} />);

    expect(container.querySelectorAll('ul.social-networks > li')).toHaveLength(
      2,
    );
    const github = screen.getByRole('link', { name: /GitHub/ });
    expect(github).toHaveTextContent('GitHub (opens in a new tab)');
    expect(github).toHaveAttribute('href', 'https://github.com/ada');
    expect(github).toHaveAttribute('target', '_blank');
  });

  it('names a network without a title by its id', () => {
    render(<SocialLinks networks={networks} />);
    expect(screen.getByRole('link', { name: /^mastodon/ })).toHaveAttribute(
      'href',
      'https://example.social/@ada',
    );
  });

  it('leaves out a network without an address', () => {
    render(<SocialLinks networks={networks} />);
    expect(screen.queryByText('Empty')).not.toBeInTheDocument();
  });

  it('shows nothing without networks', () => {
    const { container } = render(<SocialLinks networks={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ExternalLink } from './ExternalLink';

describe('ExternalLink', () => {
  it('opens its address in a new tab, and says so in its name', () => {
    render(
      <ExternalLink href="https://example.org/guide">
        Read the guide
      </ExternalLink>,
    );

    const link = screen.getByRole('link', { name: /Read the guide/ });
    expect(link).toHaveTextContent('Read the guide (opens in a new tab)');
    expect(link).toHaveAttribute('href', 'https://example.org/guide');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});

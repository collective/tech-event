import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PresenterCategories } from './PresenterCategories';

describe('PresenterCategories', () => {
  it('shows the icon and the name of each role', () => {
    const { container } = render(
      <PresenterCategories
        categories={[
          { token: 'keynote-speaker', title: 'Opening keynote' },
          'pf-member',
          'mentor',
        ]}
      />,
    );
    const roles = Array.from(
      container.querySelectorAll('ul.presenterCategories > li'),
    );
    expect(roles.map((role) => role.textContent)).toEqual([
      'Opening keynote',
      'Plone Foundation Member',
      'mentor',
    ]);
    // An unknown role has a name and no icon
    expect(roles.map((role) => role.querySelectorAll('svg').length)).toEqual([
      1, 1, 0,
    ]);
    expect(roles[0]).toHaveClass('presenterCategory', 'keynote-speaker');
  });

  it('does not take a name from the properties of Object', () => {
    render(<PresenterCategories categories={['constructor']} />);
    expect(screen.getByText('constructor')).toBeInTheDocument();
  });

  it('shows nothing without categories', () => {
    const { container } = render(<PresenterCategories categories={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

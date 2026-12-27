// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import PresenterCategories from './PresenterCategories';
import { renderInVolto } from '../../testing/render';

describe('PresenterCategories', () => {
  it('shows the icon and the name of each role', () => {
    const { container } = renderInVolto(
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
    expect(roles[0].classList.contains('keynote-speaker')).toBe(true);
  });

  it('renders nothing without roles', () => {
    const { container } = renderInVolto(
      <PresenterCategories categories={[]} />,
    );
    expect(container.querySelector('ul')).toBeNull();
  });
});

import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { ICON_PATHS } from '@plone-collective/techevent/helpers/iconPaths';
import TechEventIcon from './TechEventIcon';
import { renderInVolto } from '../../../testing/render';

describe('TechEventIcon', () => {
  it('draws the shared path of its key, hidden from a screen reader', () => {
    const { container } = renderInVolto(
      <TechEventIcon name="coffee" size={18} />,
    );
    const icon = container.querySelector('.techeventIcon');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(icon?.getAttribute('width')).toBe('18');
    expect(icon?.getAttribute('height')).toBe('18');
    expect(icon?.querySelector('path')?.getAttribute('d')).toBe(
      ICON_PATHS.coffee,
    );
  });

  it('is an image with a name when it has a title', () => {
    renderInVolto(<TechEventIcon name="pin" title="Room" />);
    const icon = screen.getByRole('img', { name: 'Room' });
    expect(icon.getAttribute('aria-hidden')).toBeNull();
  });
});

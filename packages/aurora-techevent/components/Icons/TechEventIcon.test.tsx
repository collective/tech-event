import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ICON_PATHS } from '@plone-collective/techevent/helpers/iconPaths';
import TechEventIcon from './TechEventIcon';

describe('TechEventIcon', () => {
  it('draws the shared path of its key, hidden from a screen reader', () => {
    const { container } = render(<TechEventIcon name="coffee" size={18} />);
    const icon = container.querySelector('.techeventIcon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveAttribute('width', '18');
    expect(icon).toHaveAttribute('height', '18');
    expect(icon?.querySelector('path')).toHaveAttribute('d', ICON_PATHS.coffee);
  });

  it('is an image with a name when it has a title', () => {
    render(<TechEventIcon name="pin" title="Room" />);
    expect(screen.getByRole('img', { name: 'Room' })).not.toHaveAttribute(
      'aria-hidden',
    );
  });
});

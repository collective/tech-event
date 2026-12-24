import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CONTENT_ICON_KEYS } from '@plone-collective/techevent/helpers/icons';
import { DRAWN_ICONS } from '../components/Icons/ContentIcons';
import { ICONS, contentTypeIcons, slotIcon } from './icons';

describe('icons', () => {
  it('has an icon for every icon key of the content types', () => {
    const keys = new Set(Object.values(CONTENT_ICON_KEYS));
    const missing = [...keys].filter((key) => !ICONS[key]);
    expect(missing).toEqual([]);
  });

  it('gives every content type of the add-on its icon, so none falls back', () => {
    const icons = contentTypeIcons();
    expect(Object.keys(icons).sort()).toEqual(
      Object.keys(CONTENT_ICON_KEYS).sort(),
    );
  });

  it('falls back to the info icon for an unknown key', () => {
    const fallback = slotIcon('no-such-key');
    expect(slotIcon('clock')).not.toBe(fallback);
    expect(slotIcon(null)).toBe(fallback);
  });

  it('draws each icon as one hidden svg path that takes the current colour', () => {
    for (const [key, Icon] of Object.entries(DRAWN_ICONS)) {
      const { container, unmount } = render(<Icon />);
      const svg = container.querySelector('svg');
      expect(svg, key).not.toBeNull();
      expect(svg?.getAttribute('viewBox'), key).toBe('0 0 24 24');
      expect(svg?.getAttribute('fill'), key).toBe('currentColor');
      expect(svg?.getAttribute('aria-hidden'), key).toBe('true');
      expect(svg?.querySelectorAll('path'), key).toHaveLength(1);
      unmount();
    }
  });
});

// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { iconPath } from '@plone-collective/techevent/helpers/iconPaths';
import RegistrationStateLabel from './RegistrationStateLabel';
import { renderInVolto } from '../../testing/render';

describe('RegistrationStateLabel', () => {
  it.each([
    ['pending', 'Pending', 'clock'],
    ['registered', 'Registered', 'check'],
    ['attended', 'Attended', 'star'],
    ['cancelled', 'Cancelled', 'cross'],
  ] as const)('labels %s with its name and an icon', (state, label, icon) => {
    const { container } = renderInVolto(
      <RegistrationStateLabel state={state} />,
    );
    const span = container.querySelector('.registration-state');
    expect(span?.textContent).toBe(label);
    expect(span?.querySelector('path')?.getAttribute('d')).toBe(iconPath(icon));
    expect(span?.classList.contains(`registration-state-${state}`)).toBe(true);
  });
});

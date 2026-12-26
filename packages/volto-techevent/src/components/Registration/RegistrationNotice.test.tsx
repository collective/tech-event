// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { iconPath } from '@plone-collective/techevent/helpers/iconPaths';
import RegistrationNotice from './RegistrationNotice';
import { renderInVolto } from '../../testing/render';

describe('RegistrationNotice', () => {
  it.each([
    ['quiet', 'clock'],
    ['info', 'clock'],
    ['success', 'check'],
    ['warning', 'warning'],
    ['danger', 'warning'],
  ] as const)('has an icon for %s, besides its color', (kind, icon) => {
    const { container } = renderInVolto(
      <RegistrationNotice kind={kind} title="A title" className="mine">
        <p>A text</p>
      </RegistrationNotice>,
    );
    const notice = container.querySelector('.registration-notice');
    expect(notice?.className).toBe(`registration-notice is-${kind} mine`);
    expect(notice?.querySelector('path')?.getAttribute('d')).toBe(
      iconPath(icon),
    );
    expect(notice?.textContent).toBe('A titleA text');
    expect(notice?.hasAttribute('role')).toBe(false);
  });

  it('is announced when it has a role', () => {
    const { container } = renderInVolto(
      <RegistrationNotice kind="danger" role="alert" title="A title" />,
    );
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'A title',
    );
  });
});

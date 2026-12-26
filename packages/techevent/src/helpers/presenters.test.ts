import { describe, expect, it } from 'vitest';
import { ICON_PATHS } from './iconPaths';
import { initials, linkedNetworks, presenterRoles } from './presenters';

describe('initials', () => {
  it.each([
    ['Ada Lovelace', 'AL'],
    ['Ada King of Lovelace', 'AL'],
    ['  ada   lovelace ', 'AL'],
    ['Pelé', 'P'],
    ['Érico Andrei', 'ÉA'],
    // The accent as a character of its own
    ['E\u0301rico Andrei', 'ÉA'],
    // Outside of the basic plane
    ['𝒜da 𐐨lovelace', '𝒜𐐀'],
    ['李 小龙', '李小'],
    ['', ''],
    [undefined, ''],
  ])('%s', (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});

describe('presenterRoles', () => {
  const names = { speaker: 'Palestrante', 'pf-member': 'Membro' };

  it('names a role by its title, then its known name, then its token', () => {
    expect(
      presenterRoles(
        [{ token: 'speaker', title: 'Speaker' }, 'speaker', 'mentor'],
        names,
      ),
    ).toEqual([
      { token: 'speaker', title: 'Speaker', icon: 'microphone' },
      { token: 'speaker', title: 'Palestrante', icon: 'microphone' },
      { token: 'mentor', title: 'mentor', icon: '' },
    ]);
  });

  it('has an icon for each role of the vocabulary', () => {
    const roles = ['keynote-speaker', 'speaker', 'instructor', 'pf-member'];
    const icons = presenterRoles(roles, {}).map(({ icon }) => icon);
    expect(new Set(icons).size).toBe(4);
    icons.forEach((icon) => expect(ICON_PATHS).toHaveProperty(icon));
  });

  it('does not take a name from the properties of Object', () => {
    expect(presenterRoles(['constructor'], {})).toEqual([
      { token: 'constructor', title: 'constructor', icon: '' },
    ]);
  });

  it('has none without a value', () => {
    expect(presenterRoles(null, names)).toEqual([]);
    expect(presenterRoles([{ title: 'No token' }], names)).toEqual([]);
  });
});

describe('linkedNetworks', () => {
  it('leaves out a network without an address', () => {
    const github = {
      '@id': 'a',
      id: 'github',
      title: 'GitHub',
      href: [{ '@id': 'https://github.com/ada', title: 'GitHub' }],
    };
    expect(linkedNetworks([github, { ...github, href: [] }])).toEqual([github]);
    expect(linkedNetworks(null)).toEqual([]);
  });
});

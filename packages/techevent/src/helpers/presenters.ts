import type { SocialLink } from '../types/common';
// The built file imports its sibling with the extension an ES module needs.
// eslint-disable-next-line import/no-unresolved
import type { TermValues } from './sessions.js';

/** The icon of each role that the add-on knows, by its token. */
const ROLE_ICON_KEYS: Record<string, string> = {
  'keynote-speaker': 'star',
  speaker: 'microphone',
  instructor: 'training',
  'pf-member': 'heart',
};

/** A role of a presenter, as its label shows it. */
export interface PresenterRole {
  token: string;
  title: string;
  /** The key of its icon. An unknown role has none. */
  icon: string;
}

/**
 * The first letter of the first and of the last word of a name, in upper case,
 * for a person without a photo. A name of one word gives one letter.
 */
export function initials(name: string | null | undefined): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  // An accent may be a character of its own, and a letter may take two units
  return ends
    .map((word) => Array.from(word.normalize('NFC'))[0].toUpperCase())
    .join('');
}

/**
 * The roles of a presenter. The name is the title of the term, then the name
 * of a known role, and then its token.
 *
 * @param categories - The roles, as terms or as tokens.
 * @param names - The translated names of the known roles, by token.
 */
export function presenterRoles(
  categories: TermValues,
  names: Record<string, string>,
): PresenterRole[] {
  const values = Array.isArray(categories) ? categories : [categories];
  return values.flatMap((value) => {
    const token = typeof value === 'string' ? value : value?.token;
    if (!token) return [];
    const title = typeof value === 'string' ? '' : value?.title;
    const name = Object.hasOwn(names, token) ? names[token] : token;
    const icon = Object.hasOwn(ROLE_ICON_KEYS, token)
      ? ROLE_ICON_KEYS[token]
      : '';
    return [{ token, title: title || name, icon }];
  });
}

/** The social networks that have an address, so there is a link to show. */
export function linkedNetworks(
  networks: SocialLink[] | null | undefined,
): SocialLink[] {
  return (networks ?? []).filter((network) => network?.href?.[0]?.['@id']);
}

import type { Term } from '../types/common';
// The built file imports its sibling with the extension an ES module needs.
// eslint-disable-next-line import/no-unresolved
import { trackStyle } from './colors.js';
// eslint-disable-next-line import/no-unresolved
import { slotIconKey } from './icons.js';

/**
 * A vocabulary term as the REST API sends it: with its title, or only its
 * token, as a field that the catalog returns as it is.
 */
export type TermValue = Partial<Term> | string;

/** One term, a list of them, or nothing. */
export type TermValues = TermValue | TermValue[] | null | undefined;

/**
 * The terms of a field, each with a token and a title.
 *
 * @param value - The value of the field.
 * @returns The terms. One without a token is left out, and one without a title
 *   shows its token.
 */
export function termList(value: TermValues): Term[] {
  const values = Array.isArray(value) ? value : [value];
  return values.flatMap((item) => {
    const token = typeof item === 'string' ? item : item?.token;
    if (!token) return [];
    const title = typeof item === 'string' ? '' : item?.title;
    return [{ token, title: title || token }];
  });
}

/**
 * The name of a room: the title of the first one. A room without a title shows
 * nothing, as its token says nothing to a visitor.
 */
export function roomTitle(
  room: Array<{ title?: string } | string> | null | undefined,
): string {
  const first = room?.[0];
  return (typeof first === 'string' ? '' : first?.title) ?? '';
}

/**
 * The name of the language of a session, never its code alone if the name can
 * be worked out.
 *
 * @param value - The language: a term, a token, or a list of them.
 * @param locale - The language of the interface, such as `en`.
 * @returns The title of the term, or else the name of the language in
 *   `locale`. Empty without a language.
 */
export function languageName(value: TermValues, locale: string): string {
  const first = Array.isArray(value) ? value[0] : value;
  if (!first) return '';
  if (typeof first !== 'string' && first.title) return first.title;
  const token = typeof first === 'string' ? first : first.token;
  if (!token) return '';
  try {
    return (
      new Intl.DisplayNames([locale], { type: 'language' }).of(token) ?? token
    );
  } catch {
    return token;
  }
}

/**
 * The name of the type of a session or a slot, as `plone.restapi` translates
 * it, or else its portal type.
 */
export function sessionTypeTitle(item: {
  '@type'?: string;
  type_title?: string | null;
}): string {
  return item.type_title || item['@type'] || '';
}

/**
 * The icon of a session or a slot: the one of its category first, which its
 * page has as a term and a listing as a token, and then the one of its type.
 */
export function sessionIconKey(item: {
  '@type'?: string;
  slot_category?: TermValues;
}): string {
  return slotIconKey({
    '@type': item['@type'],
    slot_category: termList(item.slot_category)[0]?.token,
  });
}

/** A piece of a list of names: an item, by its index, or the text between. */
export type ListPart =
  | { type: 'element'; index: number }
  | { type: 'literal'; value: string };

/**
 * The pieces of a list of names, joined by the rules of a language, such as
 * "Ada, Grace and Katherine". They come apart, so each name can be a link.
 *
 * @param names - The names, in order.
 * @param locale - The language of the interface, such as `en`.
 */
export function listParts(names: string[], locale: string): ListPart[] {
  let index = 0;
  return new Intl.ListFormat(locale, { type: 'conjunction' })
    .formatToParts(names)
    .map(({ type, value }) =>
      type === 'element'
        ? { type: 'element', index: index++ }
        : { type: 'literal', value },
    );
}

/**
 * How the card and the header of a session take the color of its track: the
 * one of the first track.
 *
 * @param tracks - The tracks of the session.
 * @param colors - The color of each track, by its token.
 * @returns The class and the inline properties. Both are empty without a
 *   color, so the fallbacks of the stylesheet apply.
 */
export function sessionTone(
  tracks: TermValues,
  colors: Record<string, string>,
): { className: string; style: Record<string, string> } {
  const style = trackStyle(colors[termList(tracks)[0]?.token ?? '']);
  return {
    className: Object.keys(style).length > 0 ? 'has-track' : '',
    style,
  };
}

/** The icon of a material of a session: a link, or else a file. */
export function materialIconKey(item: { '@type'?: string }): string {
  return item['@type'] === 'Link' ? 'link' : 'file';
}

/**
 * The id of a YouTube video, from a short link (`youtu.be/<id>`), a watch
 * link (`watch?v=<id>`), or an embed link (`embed/<id>`).
 *
 * @param url - The address of the video.
 * @returns The id, or an empty string when the address is not a YouTube one.
 */
export function youtubeId(url: string | null | undefined): string {
  let parsed: URL;
  try {
    parsed = new URL(url ?? '');
  } catch {
    return '';
  }
  if (parsed.hostname.endsWith('youtu.be')) {
    return parsed.pathname.replace(/^\/+/, '').split('/')[0] ?? '';
  }
  if (parsed.pathname.startsWith('/embed/')) {
    return parsed.pathname.slice('/embed/'.length).split('/')[0] ?? '';
  }
  return parsed.searchParams.get('v') ?? '';
}

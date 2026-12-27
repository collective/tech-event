import { describe, expect, it } from 'vitest';
import {
  languageName,
  listParts,
  materialIconKey,
  roomTitle,
  sessionIconKey,
  sessionTone,
  sessionTypeTitle,
  termList,
  youtubeId,
  type ListPart,
} from './sessions';

describe('termList', () => {
  it('takes one term, a list, or bare tokens', () => {
    const web = { token: 'web', title: 'Web' };
    expect(termList(web)).toEqual([web]);
    expect(termList([web, 'data'])).toEqual([
      web,
      { token: 'data', title: 'data' },
    ]);
  });

  it('leaves out what has no token', () => {
    expect(termList([{ title: 'Unknown' }, ''])).toEqual([]);
    expect(termList(null)).toEqual([]);
    expect(termList(undefined)).toEqual([]);
  });
});

describe('roomTitle', () => {
  it('gives the title of the first room', () => {
    expect(roomTitle([{ title: 'Room A' }, { title: 'Room B' }])).toBe(
      'Room A',
    );
  });

  it('gives nothing without a title, as a token is no name', () => {
    expect(roomTitle(['room-a'])).toBe('');
    expect(roomTitle([])).toBe('');
    expect(roomTitle(null)).toBe('');
  });
});

describe('languageName', () => {
  it('prefers the title of the term', () => {
    expect(languageName({ token: 'en', title: 'English' }, 'pt-br')).toBe(
      'English',
    );
  });

  it.each([
    ['en', 'Portuguese'],
    ['de', 'Portugiesisch'],
    ['es', 'portugués'],
    ['pt-br', 'português'],
  ])('names a bare token in %s', (locale, name) => {
    expect(languageName('pt', locale)).toBe(name);
    expect(languageName([{ token: 'pt' }], locale)).toBe(name);
  });

  it('gives the token when it is no language code, and nothing without one', () => {
    expect(languageName('not a code', 'en')).toBe('not a code');
    expect(languageName([], 'en')).toBe('');
    expect(languageName(null, 'en')).toBe('');
    expect(languageName({}, 'en')).toBe('');
  });
});

describe('sessionTypeTitle', () => {
  it('prefers the translated title of the type', () => {
    expect(
      sessionTypeTitle({ '@type': 'OpenSpace', type_title: 'Open Space' }),
    ).toBe('Open Space');
    expect(sessionTypeTitle({ '@type': 'Talk', type_title: null })).toBe(
      'Talk',
    );
    expect(sessionTypeTitle({})).toBe('');
  });
});

describe('sessionIconKey', () => {
  it('takes the category, as a term or as a token, before the type', () => {
    expect(
      sessionIconKey({
        '@type': 'Break',
        slot_category: { token: 'lunch', title: 'Lunch' },
      }),
    ).toBe('lunch');
    expect(sessionIconKey({ '@type': 'Break', slot_category: 'lunch' })).toBe(
      'lunch',
    );
    expect(sessionIconKey({ '@type': 'Talk', slot_category: null })).toBe(
      'microphone',
    );
  });
});

describe('listParts', () => {
  const names = ['Ada', 'Grace', 'Katherine'];
  const text = (parts: ListPart[]) =>
    parts
      .map((part) => (part.type === 'element' ? names[part.index] : part.value))
      .join('');

  it.each([
    ['en', 'Ada, Grace, and Katherine'],
    ['de', 'Ada, Grace und Katherine'],
    ['es', 'Ada, Grace y Katherine'],
    ['pt-br', 'Ada, Grace e Katherine'],
  ])('joins the names by the rules of %s', (locale, expected) => {
    expect(text(listParts(names, locale))).toBe(expected);
  });

  it('gives one name alone, and nothing for no names', () => {
    expect(listParts(['Ada'], 'en')).toEqual([{ type: 'element', index: 0 }]);
    expect(listParts([], 'en')).toEqual([]);
  });
});

describe('sessionTone', () => {
  const colors = { web: '#f7921e' };

  it('takes the color of the first track', () => {
    expect(
      sessionTone([{ token: 'web', title: 'Web' }, 'data'], colors),
    ).toEqual({
      className: 'has-track',
      style: {
        '--techevent-track-color': '#f7921e',
        '--techevent-on-track-color': '#000000',
      },
    });
  });

  it('is empty without a track, or for a track without a color', () => {
    const plain = { className: '', style: {} };
    expect(sessionTone(null, colors)).toEqual(plain);
    expect(sessionTone(['data', 'web'], colors)).toEqual(plain);
  });
});

describe('materialIconKey', () => {
  it('tells a link from a file', () => {
    expect(materialIconKey({ '@type': 'Link' })).toBe('link');
    expect(materialIconKey({ '@type': 'File' })).toBe('file');
  });
});

describe('youtubeId', () => {
  it.each([
    'https://youtu.be/abc123',
    'https://www.youtube.com/watch?v=abc123&t=10s',
    'https://www.youtube.com/embed/abc123',
  ])('reads the id of %s', (url) => {
    expect(youtubeId(url)).toBe('abc123');
  });

  it('gives nothing for another address', () => {
    expect(youtubeId('https://example.org/video')).toBe('');
    expect(youtubeId('not an address')).toBe('');
    expect(youtubeId(null)).toBe('');
  });
});

import { describe, expect, it } from 'vitest';
import {
  eventColors,
  readableText,
  trackStyle,
  vocabularyColors,
} from './colors';

const content = {
  '@components': {
    inherit: {
      'collective.techevent.event_settings': {
        from: { '@id': 'http://localhost:8080/Plone/event' },
        data: {
          levels: [{ id: 'beginner', title: 'Beginner', color: '#00ff00' }],
          tracks: [{ id: 'plone', title: 'Plone', color: '#0000ff' }],
        },
      },
    },
  },
};

describe('vocabularyColors', () => {
  it('gives the color of each term of a vocabulary, by its id', () => {
    expect(vocabularyColors(content, 'tracks')).toEqual({ plone: '#0000ff' });
    expect(vocabularyColors(content, 'levels')).toEqual({
      beginner: '#00ff00',
    });
  });

  it('is empty without the vocabulary or the event settings', () => {
    expect(vocabularyColors(content, 'audience')).toEqual({});
    expect(vocabularyColors({}, 'tracks')).toEqual({});
    expect(vocabularyColors(undefined, 'tracks')).toEqual({});
  });
});

describe('eventColors', () => {
  it('gives the colors of the three vocabularies', () => {
    expect(eventColors(content)).toEqual({
      audience: {},
      levels: { beginner: '#00ff00' },
      tracks: { plone: '#0000ff' },
    });
  });
});

describe('readableText', () => {
  it('reads white on a dark color and black on a light one', () => {
    expect(readableText('#0000ff')).toBe('#ffffff');
    expect(readableText('#000000')).toBe('#ffffff');
    expect(readableText('#ffffff')).toBe('#000000');
    expect(readableText('#f3f5f7')).toBe('#000000');
  });

  it('accepts the three-digit form', () => {
    expect(readableText('#fff')).toBe('#000000');
    expect(readableText('#00f')).toBe('#ffffff');
  });

  it('leaves a color that is not hex alone', () => {
    expect(readableText('rebeccapurple')).toBeUndefined();
  });
});

describe('trackStyle', () => {
  it.each([
    ['#BE28BB', '#ffffff'],
    ['#F7921E', '#000000'],
    ['#0095D9', '#000000'],
  ])('writes the text that reads on %s', (color, text) => {
    expect(trackStyle(color)).toEqual({
      '--techevent-track-color': color,
      '--techevent-on-track-color': text,
    });
  });

  it.each([undefined, null, '', 'unset'])(
    'gives no text color for %j',
    (color) => {
      expect(trackStyle(color)).not.toHaveProperty(
        '--techevent-on-track-color',
      );
    },
  );

  it.each([undefined, null, '', 'unset'])(
    'leaves the color out for %j, so the fallback of the styles applies',
    (color) => {
      expect(trackStyle(color)).toEqual({});
    },
  );
});

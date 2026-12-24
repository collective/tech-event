import { describe, expect, it } from 'vitest';
import { readableText, termStyle } from './content';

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

describe('termStyle', () => {
  it('paints the term with its color and the text that reads on it', () => {
    expect(termStyle('#0000ff')).toEqual({
      backgroundColor: '#0000ff',
      color: '#ffffff',
    });
  });

  it('has no style without a color', () => {
    expect(termStyle(undefined)).toBeUndefined();
  });
});

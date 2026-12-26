import { describe, expect, it } from 'vitest';
import { termStyle } from './content';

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

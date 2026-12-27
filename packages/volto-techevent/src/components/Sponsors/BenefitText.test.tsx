// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import BenefitText from './BenefitText';
import { renderInVolto } from '../../testing/render';

describe('BenefitText', () => {
  it.each([
    ['included', '', 'Included', 1],
    ['value', '20 minutes', '20 minutes', 0],
    ['missing', '', 'Not included', 0],
  ] as const)('says %s in words', (kind, text, expected, icons) => {
    const { container } = renderInVolto(<BenefitText value={{ kind, text }} />);
    expect(container.querySelector(`.is-${kind}`)?.textContent).toBe(expected);
    expect(container.querySelectorAll('svg')).toHaveLength(icons);
  });
});

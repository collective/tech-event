// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import View from './View';
import { blockViewProps } from '../fixtures';
import {
  benefits,
  goldLevel,
  silverLevel,
  sponsorsStore,
} from '../../../Sponsors/fixtures';
import { renderInVolto } from '../../../../testing/render';

const texts = (container: HTMLElement, selector: string) =>
  Array.from(container.querySelectorAll(selector)).map(
    (node) => node.textContent,
  );

describe('LevelComparison view', () => {
  it('shows the title, a column per level and a row per benefit', () => {
    const { container } = renderInVolto(
      <View
        {...blockViewProps({
          type: 'levelComparisonBlock',
          data: { title: 'Our Packages', tableTitle: 'Compare' },
        })}
      />,
      sponsorsStore,
    );
    expect(texts(container, '.levelComparison.title')).toEqual([
      'Our Packages',
    ]);
    expect(texts(container, '.benefitPlanCol')).toEqual(['Gold', 'Silver']);
    expect(texts(container, '.benefitTitle .title')).toEqual(['Logo', 'Booth']);
  });

  it('says which benefits each level includes', () => {
    const { container } = renderInVolto(
      <View
        {...blockViewProps({
          type: 'levelComparisonBlock',
          data: {},
        })}
      />,
      sponsorsStore,
    );
    const rows = Array.from(container.querySelectorAll('tr.benefitRow')).map(
      (row) =>
        Array.from(row.querySelectorAll('.benefitValue')).map(
          (cell) => cell.textContent,
        ),
    );
    expect(rows).toEqual([
      ['Included', 'Not included'],
      ['Not included', 'Not included'],
    ]);
  });

  it('titles the first column with the table title, or Benefit without one', () => {
    const { container, unmount } = renderInVolto(
      <View
        {...blockViewProps({
          type: 'levelComparisonBlock',
          data: { tableTitle: 'Compare' },
        })}
      />,
      sponsorsStore,
    );
    expect(texts(container, '.benefitCol')).toEqual(['Compare']);
    unmount();

    const { container: plain } = renderInVolto(
      <View {...blockViewProps({ type: 'levelComparisonBlock', data: {} })} />,
      sponsorsStore,
    );
    expect(texts(plain, '.benefitCol')).toEqual(['Benefit']);
  });

  it('leaves out the levels excluded from navigation', () => {
    const store = {
      ...sponsorsStore,
      sponsors: {
        ...sponsorsStore.sponsors,
        levels: [goldLevel, { ...silverLevel, exclude_from_nav: true }],
      },
    };
    const { container } = renderInVolto(
      <View {...blockViewProps({ type: 'levelComparisonBlock', data: {} })} />,
      store,
    );
    expect(texts(container, '.benefitPlanCol')).toEqual(['Gold']);
  });

  it('treats a benefit with no levels as having none of them', () => {
    const store = {
      ...sponsorsStore,
      sponsors: {
        ...sponsorsStore.sponsors,
        benefits: [{ ...benefits[0], levels: null }, benefits[1]],
      },
    };
    const { container } = renderInVolto(
      <View {...blockViewProps({ type: 'levelComparisonBlock', data: {} })} />,
      store,
    );
    const rows = Array.from(container.querySelectorAll('tr.benefitRow')).map(
      (row) =>
        Array.from(row.querySelectorAll('.benefitValue')).map(
          (cell) => cell.textContent,
        ),
    );
    expect(rows).toEqual([
      ['Not included', 'Not included'],
      ['Not included', 'Not included'],
    ]);
  });

  it('shows no table without benefits', () => {
    const store = {
      ...sponsorsStore,
      sponsors: { ...sponsorsStore.sponsors, benefits: [] },
    };
    const { container } = renderInVolto(
      <View {...blockViewProps({ type: 'levelComparisonBlock', data: {} })} />,
      store,
    );
    expect(container.querySelector('.tableContainer')).toBeNull();
    expect(container.querySelector('.comparisonCards')).toBeNull();
  });

  /** The view, with the prices of the gold and of the silver levels. */
  const withPrices = (gold: string, silver: string, isHidden = false) =>
    renderInVolto(
      <View
        {...blockViewProps({
          type: 'levelComparisonBlock',
          data: { title: 'Our Packages' },
        })}
      />,
      {
        ...sponsorsStore,
        sponsors: {
          ...sponsorsStore.sponsors,
          levels: [
            { ...goldLevel, price: gold },
            { ...silverLevel, price: silver, exclude_from_nav: isHidden },
          ],
        },
      },
    );

  it('ends with the prices, and says which level has none', () => {
    const { container } = withPrices('USD 500', '');
    expect(texts(container, '.priceRow .cell')).toEqual([
      'Price',
      'USD 500',
      '–Not given',
    ]);
    expect(texts(container, '.comparisonCard .levelPrice')).toEqual([
      'USD 500',
    ]);
  });

  it('has no price row when no level has a price', () => {
    const { container } = withPrices('', '');
    expect(container.querySelector('.priceRow')).toBeNull();
  });

  it('never shows the price of a level excluded from navigation', () => {
    const { container } = withPrices('', 'USD 100', true);
    expect(container.textContent).not.toContain('USD 100');
    expect(container.querySelector('.priceRow')).toBeNull();
  });

  it('is a table that a screen reader can read, and that the keyboard scrolls', () => {
    const { container, getByRole } = withPrices('USD 500', '');
    expect(
      getByRole('region', { name: 'Our Packages' }).getAttribute('tabindex'),
    ).toBe('0');
    expect(container.querySelector('caption')?.textContent).toBe(
      'Our Packages',
    );
    expect(container.querySelectorAll('thead th[scope="col"]')).toHaveLength(3);
    expect(container.querySelectorAll('tbody th[scope="row"]')).toHaveLength(2);
  });

  it('has a card for each level, with only the benefits it includes', () => {
    const { container } = withPrices('USD 500', '');
    const cards = Array.from(container.querySelectorAll('.comparisonCard')).map(
      (card) => [
        card.querySelector('h3')?.textContent,
        Array.from(card.querySelectorAll('.benefit .title')).map(
          (title) => title.textContent,
        ),
      ],
    );
    expect(cards).toEqual([
      ['Gold', ['Logo']],
      ['Silver', []],
    ]);
    expect(texts(container, '.comparisonCard-empty')).toEqual([
      'No benefits listed yet.',
    ]);
  });
});

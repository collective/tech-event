import type { SponsorBenefit, SponsorLevel } from '../types/sponsors';

/** A benefit as a page stores it: a reference to a benefit, and the value of the level. */
export interface LocalBenefit {
  code: { token: string };
  value?: string | null;
}

/**
 * What a benefit means for a level: it has it (`included`), it has it with a
 * value such as "20" (`value`), or it doesn't have it (`missing`). The add-ons
 * translate the first and the last.
 */
export interface BenefitValue {
  kind: 'included' | 'value' | 'missing';
  /** The value, as the editor wrote it. Empty in the other kinds. */
  text: string;
}

/** A row of the benefits list: the benefit, and what it means for the level. */
export interface BenefitRow {
  benefit: SponsorBenefit;
  value: BenefitValue;
}

/** The levels side by side, for the table and for the cards of a phone. */
export interface LevelComparison {
  levels: SponsorLevel[];
  /** A value for each level, in the order of the levels. */
  rows: { benefit: SponsorBenefit; values: BenefitValue[] }[];
  /** The price of each level, or null when no level that shows has one. */
  prices: string[] | null;
}

/** A benefit without the value is missing, and one with an empty value isn't. */
function toValue(value: string | null | undefined): BenefitValue {
  if (value === undefined) return { kind: 'missing', text: '' };
  const text = (value ?? '').trim();
  return { kind: text ? 'value' : 'included', text };
}

/**
 * The benefits that a page lists, in its order, with their definitions. A
 * benefit that has no definition is left out.
 *
 * @param localBenefits - The benefits the page stores, or none.
 * @param benefits - The benefits that the event defines.
 * @returns The rows to show, in the order of the page.
 */
export function benefitRows(
  localBenefits: LocalBenefit[] | null | undefined,
  benefits: SponsorBenefit[] | null | undefined,
): BenefitRow[] {
  const definitions = new Map(
    (benefits ?? []).map((benefit) => [benefit.id, benefit]),
  );
  return (localBenefits ?? []).flatMap((local) => {
    const benefit = definitions.get(local.code?.token);
    return benefit ? [{ benefit, value: toValue(local.value ?? null) }] : [];
  });
}

/**
 * What a benefit means for a sponsor level, from the values of the event.
 *
 * @param benefit - The benefit, with the values of each level.
 * @param levelId - The id of the sponsor level.
 */
export function benefitValue(
  benefit: SponsorBenefit,
  levelId: string,
): BenefitValue {
  const levels = benefit.levels ?? {};
  return toValue(Object.hasOwn(levels, levelId) ? levels[levelId] : undefined);
}

/**
 * The levels that a comparison shows: the ones that the navigation doesn't hide.
 *
 * @param levels - The sponsor levels of the event.
 * @returns The levels to show, in their order.
 */
export function navLevels<T extends { exclude_from_nav: boolean }>(
  levels: T[] | null | undefined,
): T[] {
  return (levels ?? []).filter((level) => !level.exclude_from_nav);
}

/**
 * The comparison of the levels of an event. Only the levels that show decide
 * whether there are prices, and only their prices are in the answer.
 *
 * @param levels - The sponsor levels of the event.
 * @param benefits - The benefits that the event defines.
 * @returns The comparison, or null when there is nothing to compare.
 */
export function levelComparison(
  levels: SponsorLevel[] | null | undefined,
  benefits: SponsorBenefit[] | null | undefined,
): LevelComparison | null {
  const shown = navLevels(levels);
  const prices = shown.map(({ price }) => (price ?? '').trim());
  const hasPrices = prices.some(Boolean);
  const rows = (benefits ?? []).map((benefit) => ({
    benefit,
    values: shown.map(({ id }) => benefitValue(benefit, id)),
  }));
  if (shown.length === 0 || (rows.length === 0 && !hasPrices)) return null;
  return { levels: shown, rows, prices: hasPrices ? prices : null };
}

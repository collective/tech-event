import type { SponsorBenefit } from '../types/sponsors';

/** A benefit as a page stores it: a reference to a benefit, and the value of the level. */
export interface LocalBenefit {
  code: { token: string };
  value?: string;
}

/** A row of the benefits list: the benefit, and what it means for the level. */
export interface BenefitRow {
  benefit: SponsorBenefit;
  /** The value to show: empty when the page has none, a check mark when it is empty but set. */
  value: string;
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
  const rows: BenefitRow[] = [];
  for (const local of localBenefits ?? []) {
    const benefit = definitions.get(local.code?.token);
    if (!benefit) {
      continue;
    }
    rows.push({
      benefit,
      value: local.value === undefined ? '' : local.value || '✅',
    });
  }
  return rows;
}

/**
 * What a benefit means for a sponsor level, as a cell of the comparison table:
 * the value the event gives the level, a check mark when the value is empty but
 * set, and nothing when the level has no value.
 *
 * @param benefit - The benefit, with the values of each level.
 * @param levelId - The id of the sponsor level.
 * @returns The text of the cell.
 */
export function benefitValue(benefit: SponsorBenefit, levelId: string): string {
  const value = benefit.levels?.[levelId];
  return value === undefined ? '' : value || '✅';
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

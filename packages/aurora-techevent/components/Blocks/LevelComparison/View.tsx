import type { CSSProperties } from 'react';
import type { BlockViewProps } from '@plone/types';
import {
  levelComparison,
  navLevels,
} from '@plone-collective/techevent/helpers/benefits';
import { translate } from '../../../helpers/i18n';
import { useEventRootUrl } from '../../../hooks/useEventRoot';
import { useSponsors } from '../../../hooks/useSponsors';
import { BenefitText } from '../../Sponsors/BenefitText';
import { SponsorsStatus } from '../../Sponsors/SponsorsStatus';
import { EmptyBlock } from '../EmptyBlock';

interface LevelComparisonData {
  title?: string;
  tableTitle?: string;
}

/**
 * The levels of the event side by side: a table, or a card for each level where
 * the table doesn't fit. Both have the same rows, and `sponsors.css` shows one
 * of them. The Volto add-on renders the same elements and classes.
 */
export function LevelComparisonView(props: BlockViewProps) {
  const data = (props.data ?? {}) as LevelComparisonData;
  const { url, site, isKnown } = useEventRootUrl(props.properties);
  const sponsors = useSponsors(url, isKnown, site);
  const { loading, error, settled } = sponsors;
  const comparison = levelComparison(sponsors.levels, sponsors.benefits);
  const Heading = data.title ? 'h3' : 'h2';

  if (settled && !error && !comparison) {
    return props.isEditMode ? (
      <EmptyBlock
        title={data.title || translate('Package Comparison')}
        icon="check"
      >
        {translate(
          navLevels(sponsors.levels).length > 0
            ? 'No benefits are set. Add them in the Benefits field of the Sponsors Database.'
            : 'No level shows in the navigation. Add a Sponsorship Level to the Sponsors Database, and publish it.',
        )}
      </EmptyBlock>
    ) : null;
  }

  return (
    <div
      className={`block levelComparison techevent ${props.className ?? ''}`.trim()}
    >
      {data.title && <h2 className="levelComparison title">{data.title}</h2>}
      <SponsorsStatus loading={loading} error={error} />
      {comparison && (
        <>
          {/* The levels that don't fit scroll, so the keyboard needs the focus */}
          <div
            className="tableContainer"
            role="region"
            aria-label={data.title || translate('Package Comparison')}
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
            tabIndex={0}
          >
            <table
              className="table"
              style={{ '--levels': comparison.levels.length } as CSSProperties}
            >
              {data.title && (
                <caption className="techeventHidden">{data.title}</caption>
              )}
              <thead className="tableHeader">
                <tr className="benefitHead">
                  <th scope="col" className="benefitCol cell">
                    {data.tableTitle || translate('Benefit')}
                  </th>
                  {comparison.levels.map((level) => (
                    <th
                      key={level.id}
                      scope="col"
                      className="benefitPlanCol cell level"
                    >
                      {level.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparison.rows.map(({ benefit, values }) => (
                  <tr key={benefit.id} className="benefitRow">
                    <th scope="row" className="benefitTitle cell">
                      <span className="title">{benefit.title}</span>
                      {benefit.description && (
                        <span className="description">
                          {benefit.description}
                        </span>
                      )}
                    </th>
                    {values.map((value, index) => (
                      <td
                        key={comparison.levels[index].id}
                        className="benefitValue cell level"
                      >
                        <BenefitText value={value} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              {comparison.prices && (
                <tfoot>
                  <tr className="priceRow">
                    <th scope="row" className="benefitTitle cell">
                      <span className="title">{translate('Price')}</span>
                    </th>
                    {comparison.prices.map((price, index) => (
                      <td
                        key={comparison.levels[index].id}
                        className="cell level"
                      >
                        {price ? (
                          <span className="levelPrice">{price}</span>
                        ) : (
                          <>
                            <span aria-hidden="true">–</span>
                            <span className="techeventHidden">
                              {translate('Not given')}
                            </span>
                          </>
                        )}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
          <div className="comparisonCards">
            {comparison.levels.map((level, index) => {
              const price = comparison.prices?.[index];
              const benefits = comparison.rows.filter(
                ({ values }) => values[index].kind !== 'missing',
              );
              return (
                <section key={level.id} className="comparisonCard">
                  <div className="comparisonCard-head">
                    <Heading className="comparisonCard-title">
                      {level.title}
                    </Heading>
                    {price && <p className="levelPrice">{price}</p>}
                  </div>
                  {benefits.length > 0 ? (
                    <ul className="benefitsList">
                      {benefits.map(({ benefit, values }) => (
                        <li key={benefit.id} className="benefit item">
                          <span className="title">{benefit.title}</span>
                          <span className="value">
                            <BenefitText value={values[index]} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="comparisonCard-empty">
                      {translate('No benefits listed yet.')}
                    </p>
                  )}
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default LevelComparisonView;

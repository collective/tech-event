import React from 'react';
import cx from 'classnames';
import { useIntl } from 'react-intl';
import type { BlockViewProps } from '@plone/types';
import {
  levelComparison,
  navLevels,
} from '@plone-collective/techevent/helpers/benefits';
import EmptyBlock from '@plone-collective/volto-techevent/components/primitives/EmptyBlock/EmptyBlock';
import BenefitText from '@plone-collective/volto-techevent/components/Sponsors/BenefitText';
import SponsorsStatus from '@plone-collective/volto-techevent/components/Sponsors/SponsorsStatus';
import type { LevelComparisonBlockData } from '@plone-collective/volto-techevent/components/Sponsors/types';
import { useEventSettings } from '@plone-collective/volto-techevent/hooks/useEventSettings';
import { useSponsors } from '@plone-collective/volto-techevent/hooks/useSponsors';
import messages from '@plone-collective/volto-techevent/messages';

/**
 * The levels of the event side by side: a table, or a card for each level where
 * the table doesn't fit. Both have the same rows, and `sponsors.css` shows one
 * of them. The Aurora add-on renders the same elements and classes.
 */
const View: React.FC<BlockViewProps> = (props) => {
  const { className, style, isEditMode } = props;
  const data = props.data as LevelComparisonBlockData;
  const intl = useIntl();
  const eventRoot = useEventSettings()?.eventRoot;
  const sponsors = useSponsors(eventRoot ?? '');
  const { loading, error, settled } = sponsors;
  const comparison = levelComparison(sponsors.levels, sponsors.benefits);
  const Heading = data.title ? 'h3' : 'h2';

  if (settled && !error && !comparison) {
    return isEditMode ? (
      <EmptyBlock
        title={
          data.title || intl.formatMessage(messages.levelComparisonBlockTitle)
        }
        icon="check"
      >
        {intl.formatMessage(
          navLevels(sponsors.levels).length > 0
            ? messages.noBenefitsSet
            : messages.noLevels,
        )}
      </EmptyBlock>
    ) : null;
  }

  return (
    <div
      className={cx('block levelComparison techevent', className)}
      style={style}
    >
      {data.title && <h2 className="levelComparison title">{data.title}</h2>}
      <SponsorsStatus loading={loading} error={error} />
      {comparison && (
        <>
          {/* The levels that don't fit scroll, so the keyboard needs the focus */}
          <div
            className="tableContainer"
            role="region"
            aria-label={
              data.title ||
              intl.formatMessage(messages.levelComparisonBlockTitle)
            }
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
            tabIndex={0}
          >
            <table
              className="table"
              style={
                { '--levels': comparison.levels.length } as React.CSSProperties
              }
            >
              {data.title && (
                <caption className="techeventHidden">{data.title}</caption>
              )}
              <thead className="tableHeader">
                <tr className="benefitHead">
                  <th scope="col" className="benefitCol cell">
                    {data.tableTitle || intl.formatMessage(messages.benefit)}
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
                      <span className="title">
                        {intl.formatMessage(messages.price)}
                      </span>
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
                              {intl.formatMessage(messages.notGiven)}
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
                      {intl.formatMessage(messages.noBenefits)}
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
};

export default View;

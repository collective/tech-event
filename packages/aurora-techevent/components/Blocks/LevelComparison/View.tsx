import type { BlockViewProps } from '@plone/types';
import { Container, Text } from '@plone/quanta';
import type {
  SponsorBenefit,
  SponsorLevel,
} from '@plone-collective/techevent/types/sponsors';
import {
  benefitValue,
  navLevels,
} from '@plone-collective/techevent/helpers/benefits';
import { getEventRoot } from '@plone-collective/techevent/helpers/eventSettings';
import { useSponsors } from '../../../hooks/useSponsors';
import { translate } from '../../../helpers/i18n';

interface LevelComparisonData {
  title?: string;
  tableTitle?: string;
}

/**
 * The benefits of every sponsor level of the event, side by side: a table with
 * one row per benefit and one column per level that the navigation shows.
 */
export function LevelComparisonView(props: BlockViewProps) {
  const data = (props.data ?? {}) as LevelComparisonData;
  const { benefits, levels, loading } = useSponsors(
    getEventRoot(props.properties),
  );
  const displayLevels: SponsorLevel[] = navLevels(levels);
  const hasTable = benefits.length > 0 && displayLevels.length > 0;

  return (
    <Container
      className={`block levelComparison ${props.className ?? ''}`.trim()}
    >
      {data.title && (
        <Container className="levelComparison title">{data.title}</Container>
      )}
      {loading && <Text>{translate('Loading…')}</Text>}
      {hasTable && (
        <Container className="levelComparison tableContainer">
          <table className="table">
            <thead className="tableHeader">
              <tr className="benefitHead">
                <th className="benefitCol cell">
                  <span className="header">{data.tableTitle || 'Benefit'}</span>
                </th>
                {displayLevels.map((level) => (
                  <th key={level.id} className="benefitPlanCol cell level">
                    <div className="wrapper">
                      <div className="header">
                        <span>{level.title}</span>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {benefits.map((benefit: SponsorBenefit) => (
                <tr key={benefit.id} className="benefitRow">
                  <td className="benefitTitle cell">
                    <span className="title">{benefit.title}</span>
                    <br />
                    <span className="description">{benefit.description}</span>
                  </td>
                  {displayLevels.map((level) => (
                    <td key={level.id} className="benefitValue cell level">
                      <span className="value">
                        {benefitValue(benefit, level.id)}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Container>
      )}
    </Container>
  );
}

export default LevelComparisonView;

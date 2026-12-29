import type { BlockViewProps } from '@plone/types';
import { Link } from '@plone/quanta';
import { toLinkHref } from '../../../helpers/api';
import { translate } from '../../../helpers/i18n';
import { useBlockPage } from '../../../hooks/useBlockPage';
import { useEventRootUrl } from '../../../hooks/useEventRoot';
import { useSponsors } from '../../../hooks/useSponsors';
import { SponsorsStatus } from '../../Sponsors/SponsorsStatus';
import { SponsorTile } from '../../Sponsors/SponsorTile';
import { EmptyBlock } from '../EmptyBlock';

interface SponsorLevelBlockData {
  title?: string;
  href?: Array<{ '@id': string }>;
  label?: string;
  displayCTA?: boolean;
}

/**
 * The level that holds the block: its price with the call to action, and then
 * its sponsors. The title is the one of the sponsors, so it needs them. The Volto add-on renders the same elements and classes.
 */
export function SponsorLevelView(props: BlockViewProps) {
  const data = (props.data ?? {}) as SponsorLevelBlockData;
  const levelId = useBlockPage(props, 'id').id;
  const { url, site, isKnown } = useEventRootUrl(props.properties);
  const { levels, loading, error, settled } = useSponsors(url, isKnown, site);
  const level = levels.find((item) => item.id === levelId);
  const price = level?.price?.trim();
  const ctaHref = data.displayCTA ? data.href?.[0]?.['@id'] : undefined;
  const hasPanel = Boolean(price || ctaHref);
  const isEmpty = settled && !error && !level?.has_sponsors;

  if (isEmpty && !hasPanel && !props.isEditMode) return null;

  return (
    <div
      className={`block sponsorLevelBlock techevent ${props.className ?? ''}`.trim()}
    >
      <div className="level wrapper">
        {hasPanel && (
          <div className="sponsorPanel">
            {price && <p className="sponsorPrice">{price}</p>}
            {ctaHref && (
              <div className="sponsorCTA">
                <Link href={toLinkHref(ctaHref)} className="cta">
                  {data.label || translate('Sponsor Us')}
                </Link>
              </div>
            )}
          </div>
        )}
        {data.title && !isEmpty && <h2 className="title">{data.title}</h2>}
        <SponsorsStatus loading={loading} error={error} />
        {level?.has_sponsors && (
          <div className="sponsorList">
            {level.items.map((sponsor) => (
              <SponsorTile key={sponsor['@id']} item={sponsor} />
            ))}
          </div>
        )}
        {isEmpty && props.isEditMode && (
          <EmptyBlock
            title={data.title || translate('Sponsor Level')}
            icon="heart"
          >
            {translate('This level has no published sponsor.')}
          </EmptyBlock>
        )}
      </div>
    </div>
  );
}

export default SponsorLevelView;

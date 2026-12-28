import type { BlockViewProps } from '@plone/types';
import { Link } from '@plone/quanta';
import {
  showcase,
  type ShowcaseSettings,
} from '@plone-collective/techevent/helpers/sponsorsShowcase';
import type { SponsorInfo } from '@plone-collective/techevent/types/sponsors';
import { toLinkHref } from '../../../helpers/api';
import { translate } from '../../../helpers/i18n';
import { useEventRootUrl } from '../../../hooks/useEventRoot';
import { useSponsors } from '../../../hooks/useSponsors';
import { SponsorsStatus } from '../../Sponsors/SponsorsStatus';
import { SponsorTile } from '../../Sponsors/SponsorTile';
import { EmptyBlock } from '../EmptyBlock';

/** The tiles are 3 by 2 here, as in `showcase.css`. */
const TILE_RATIO = 3 / 2;

interface SponsorsShowcaseData extends ShowcaseSettings {
  title?: string;
  href?: Array<{ '@id': string }>;
  label?: string;
}

/** The tiles of a level, or of the strip. */
const Tiles = ({ sponsors }: { sponsors: SponsorInfo[] }) => (
  <ul className="showcaseTiles">
    {sponsors.map((sponsor) => (
      <li key={sponsor['@id']}>
        <SponsorTile item={sponsor} ratio={TILE_RATIO} />
      </li>
    ))}
  </ul>
);

/**
 * The sponsors of the event, in one of three layouts. The core package decides
 * what shows, and the Volto add-on renders the same elements and classes.
 */
export function SponsorsShowcaseView(props: BlockViewProps) {
  const { className, isEditMode } = props;
  const data = (props.data ?? {}) as SponsorsShowcaseData;
  const { url, site, isKnown } = useEventRootUrl(props.properties);
  const { levels, loading, error, settled } = useSponsors(url, isKnown, site);
  const { layout, featured, rows, isShared, strip, isFilteredOut } = showcase(
    levels,
    data,
  );
  const link = data.href?.[0]?.['@id'];
  const isStrip = layout === 'strip';
  const hasHead = Boolean(data.title || link);
  // The names are one level below the title of the block, when it has one
  const Heading = data.title ? 'h3' : 'h2';

  if (settled && !error && !featured && !rows.length && !strip.length) {
    return isEditMode ? (
      <EmptyBlock title={data.title || translate('Sponsors')} icon="heart">
        {translate(
          isFilteredOut
            ? 'None of the levels that this block shows has a published sponsor. Choose other levels in its settings.'
            : 'No level has a published sponsor. Add one below a sponsor level.',
        )}
      </EmptyBlock>
    ) : null;
  }

  return (
    <div
      className={[
        `block sponsors techevent techeventShowcase is-${layout}`,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {hasHead && (
        <div className="showcaseHead">
          {data.title && <h2 className="showcaseTitle">{data.title}</h2>}
          {link && (
            <Link href={toLinkHref(link)} className="showcaseLink">
              {data.label ||
                (isStrip
                  ? translate('All sponsors')
                  : translate('Become a sponsor'))}
            </Link>
          )}
        </div>
      )}
      <SponsorsStatus loading={loading} error={error} />
      {featured?.items.map((sponsor) => (
        <section key={sponsor['@id']} className="showcaseFeatured">
          <SponsorTile item={sponsor} ratio={TILE_RATIO} isDuplicate />
          <div>
            <p className="showcaseFeatured-level">{featured.title}</p>
            <Heading className="showcaseFeatured-name">{sponsor.title}</Heading>
            {sponsor.description?.trim() && (
              <p className="showcaseFeatured-text">
                {sponsor.description.trim()}
              </p>
            )}
            <Link
              href={toLinkHref(sponsor['@id'])}
              className="showcaseFeatured-more"
            >
              {translate('About {name}').replace('{name}', sponsor.title)}
            </Link>
          </div>
        </section>
      ))}
      {rows.length > 0 && (
        <div className={`showcaseLevels${isShared ? ' is-shared' : ''}`}>
          {rows.map(({ level, rank }) => (
            <section
              key={level.id}
              className={`showcaseLevel rank-${rank} ${level.id}`}
            >
              <Heading className="showcaseLevelTitle">{level.title}</Heading>
              <Tiles sponsors={level.items} />
            </section>
          ))}
        </div>
      )}
      {strip.length > 0 && <Tiles sponsors={strip} />}
    </div>
  );
}

export default SponsorsShowcaseView;

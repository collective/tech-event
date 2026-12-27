import React from 'react';
import cx from 'classnames';
import { useIntl } from 'react-intl';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import { showcase } from '@plone-collective/techevent/helpers/sponsorsShowcase';
import type { SponsorInfo } from '@plone-collective/techevent/types/sponsors';
import type { BlockViewProps } from '@plone/types';
import EmptyBlock from '@plone-collective/volto-techevent/components/primitives/EmptyBlock/EmptyBlock';
import SponsorsStatus from '@plone-collective/volto-techevent/components/Sponsors/SponsorsStatus';
import SponsorTile from '@plone-collective/volto-techevent/components/Sponsors/SponsorTile';
import type { SponsorsShowcaseBlockData } from '@plone-collective/volto-techevent/components/Sponsors/types';
import { useEventSettings } from '@plone-collective/volto-techevent/hooks/useEventSettings';
import { useSponsors } from '@plone-collective/volto-techevent/hooks/useSponsors';
import messages from '@plone-collective/volto-techevent/messages';

/** The tiles are 3 by 2 here, as in `showcase.css`. */
const TILE_RATIO = 3 / 2;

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
 * what shows, and the Aurora add-on renders the same elements and classes.
 */
const View: React.FC<BlockViewProps> = (props) => {
  const { className, style, isEditMode } = props;
  const data = props.data as SponsorsShowcaseBlockData;
  const intl = useIntl();
  const eventRoot = useEventSettings()?.eventRoot;
  const { levels, loading, error, settled } = useSponsors(eventRoot ?? '');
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
      <EmptyBlock
        title={data.title || intl.formatMessage(messages.sponsors)}
        icon="heart"
      >
        {intl.formatMessage(
          isFilteredOut ? messages.noSponsorsInLevels : messages.noSponsors,
        )}
      </EmptyBlock>
    ) : null;
  }

  return (
    <div
      className={cx(
        `block sponsors techevent techeventShowcase is-${layout}`,
        className,
      )}
      style={style}
    >
      {hasHead && (
        <div className="showcaseHead">
          {data.title && <h2 className="showcaseTitle">{data.title}</h2>}
          {link && (
            <UniversalLink href={link} className="showcaseLink">
              {data.label ||
                intl.formatMessage(
                  isStrip ? messages.allSponsors : messages.becomeASponsor,
                )}
            </UniversalLink>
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
            <UniversalLink
              href={flattenToAppURL(sponsor['@id'])}
              className="showcaseFeatured-more"
            >
              {intl.formatMessage(messages.aboutSponsor, {
                name: sponsor.title,
              })}
            </UniversalLink>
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
};

export default View;

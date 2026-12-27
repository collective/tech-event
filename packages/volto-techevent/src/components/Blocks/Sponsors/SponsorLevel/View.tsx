import React from 'react';
import cx from 'classnames';
import { useIntl } from 'react-intl';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import type { BlockViewProps } from '@plone/types';
import EmptyBlock from '@plone-collective/volto-techevent/components/primitives/EmptyBlock/EmptyBlock';
import SponsorList from '@plone-collective/volto-techevent/components/Sponsors/SponsorList';
import SponsorsStatus from '@plone-collective/volto-techevent/components/Sponsors/SponsorsStatus';
import type { SponsorLevelBlockData } from '@plone-collective/volto-techevent/components/Sponsors/types';
import { useEventSettings } from '@plone-collective/volto-techevent/hooks/useEventSettings';
import { useSponsors } from '@plone-collective/volto-techevent/hooks/useSponsors';
import messages from '@plone-collective/volto-techevent/messages';

/**
 * The level that holds the block: its price with the call to action, and then
 * its sponsors. The title is the one of the sponsors, so it needs them. The Aurora add-on renders the same elements and classes.
 */
const View: React.FC<BlockViewProps> = (props) => {
  const { content, properties, className, style, isEditMode } = props;
  const data = props.data as SponsorLevelBlockData;
  const intl = useIntl();
  const levelId = content?.id || properties?.id;
  const eventRoot = useEventSettings()?.eventRoot;
  const { levels, loading, error, settled } = useSponsors(eventRoot ?? '');
  const level = levels.find((item) => item.id === levelId);
  const price = level?.price?.trim();
  const ctaHref = data.displayCTA ? data.href?.[0]?.['@id'] : undefined;
  const hasPanel = Boolean(price || ctaHref);
  const isEmpty = settled && !error && !level?.has_sponsors;

  if (isEmpty && !hasPanel && !isEditMode) return null;

  return (
    <div
      className={cx('block sponsorLevelBlock techevent', className)}
      style={style}
    >
      <div className="level wrapper">
        {hasPanel && (
          <div className="sponsorPanel">
            {price && <p className="sponsorPrice">{price}</p>}
            {ctaHref && (
              <div className="sponsorCTA">
                <UniversalLink href={ctaHref} className="cta">
                  {data.label || intl.formatMessage(messages.sponsor)}
                </UniversalLink>
              </div>
            )}
          </div>
        )}
        {data.title && !isEmpty && <h2 className="title">{data.title}</h2>}
        <SponsorsStatus loading={loading} error={error} />
        {level?.has_sponsors && <SponsorList sponsors={level.items} />}
        {isEmpty && isEditMode && (
          <EmptyBlock
            title={
              data.title || intl.formatMessage(messages.sponsorLevelBlockTitle)
            }
            icon="heart"
          >
            {intl.formatMessage(messages.noSponsorsInLevel)}
          </EmptyBlock>
        )}
      </div>
    </div>
  );
};

export default View;

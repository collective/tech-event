import React from 'react';
import cx from 'classnames';
import { useIntl } from 'react-intl';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import type { BlockViewProps } from '@plone/types';
import SponsorList from '@plone-collective/volto-techevent/components/Sponsors/SponsorList';
import SponsorsStatus from '@plone-collective/volto-techevent/components/Sponsors/SponsorsStatus';
import type { SponsorLevelBlockData } from '@plone-collective/volto-techevent/components/Sponsors/types';
import { useEventSettings } from '@plone-collective/volto-techevent/hooks/useEventSettings';
import { useSponsors } from '@plone-collective/volto-techevent/hooks/useSponsors';
import messages from '@plone-collective/volto-techevent/messages';

/**
 * The level that holds the block: its price with the call to action, and then
 * its sponsors. The Aurora add-on renders the same elements and classes.
 */
const View: React.FC<BlockViewProps> = (props) => {
  const { content, properties, className, style } = props;
  const data = props.data as SponsorLevelBlockData;
  const intl = useIntl();
  const levelId = content?.id || properties?.id;
  const eventRoot = useEventSettings()?.eventRoot;
  const { levels, loading, error } = useSponsors(eventRoot ?? '');
  const level = levels.find((item) => item.id === levelId);
  const price = level?.price?.trim();
  const ctaHref = data.displayCTA ? data.href?.[0]?.['@id'] : undefined;

  return (
    <div
      className={cx('block sponsorLevelBlock techevent', className)}
      style={style}
    >
      <div className="level wrapper">
        {(price || ctaHref) && (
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
        {data.title && <h2 className="title">{data.title}</h2>}
        <SponsorsStatus loading={loading} error={error} />
        {level?.has_sponsors && <SponsorList sponsors={level.items} />}
      </div>
    </div>
  );
};

export default View;

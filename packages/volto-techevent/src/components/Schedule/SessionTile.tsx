import React from 'react';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import { sessionTone } from '@plone-collective/techevent/helpers/sessions';
import type { BrainSessionInfo } from '@plone-collective/techevent/types/schedule';
import { useVocabularyColors } from '@plone-collective/volto-techevent/hooks/useVocabularyColors';
import SessionHead from '@plone-collective/volto-techevent/components/Schedule/SessionHead';
import SessionMetadata from '@plone-collective/volto-techevent/components/Schedule/SessionMetadata';
import SessionPresenters from '@plone-collective/volto-techevent/components/Schedule/SessionPresenters';
import SessionTerms from '@plone-collective/volto-techevent/components/Schedule/SessionTerms';

interface SessionTileProps {
  item: BrainSessionInfo;
  showDescription?: boolean;
  showAudience?: boolean;
  showLevel?: boolean;
  shortDate?: boolean;
  showRoom?: boolean;
  /** The level of the title, one below the heading that the card is under. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/**
 * The card of a session. The Aurora add-on renders the same elements and
 * classes, which `@plone-collective/techevent/styles/sessions.css` styles.
 */
const SessionTile: React.FC<SessionTileProps> = ({
  item,
  showDescription = false,
  showAudience = false,
  showLevel = false,
  shortDate = false,
  showRoom = true,
  headingLevel = 3,
}) => {
  const tone = sessionTone(item.session_track, useVocabularyColors('tracks'));
  const Heading = `h${headingLevel}` as 'h3';
  const description = item.description?.trim();

  return (
    <article
      className={[
        'techevent',
        'sessionTile',
        item['@type'],
        item.UID,
        `state-${item.review_state}`,
        tone.className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={tone.style as React.CSSProperties}
    >
      <SessionHead item={item} />
      <Heading className="sessionTitle">
        <UniversalLink href={flattenToAppURL(item['@id'])} className="title">
          {item.title}
        </UniversalLink>
      </Heading>
      {showDescription && description && (
        <p className="sessionDescription">{description}</p>
      )}
      <SessionMetadata item={item} shortDate={shortDate} showRoom={showRoom} />
      <SessionTerms
        item={item}
        showAudience={showAudience}
        showLevel={showLevel}
      />
      <SessionPresenters item={item} />
    </article>
  );
};

export default SessionTile;

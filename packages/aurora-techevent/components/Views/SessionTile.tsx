import type { CSSProperties } from 'react';
import { Link } from '@plone/quanta';
import {
  sessionTone,
  termList,
} from '@plone-collective/techevent/helpers/sessions';
import type { BrainSessionInfo } from '@plone-collective/techevent/types/schedule';
import { toLinkHref } from '../../helpers/api';
import { useVocabularyColors } from './content';
import { SessionHead } from './SessionHead';
import { SessionMetadata } from './SessionMetadata';
import { SessionPresenters } from './SessionPresenters';
import { SessionTerms } from './SessionTerms';

export interface SessionTileProps {
  /** The session, as a catalog brain. */
  item: BrainSessionInfo;
  showDescription?: boolean;
  showAudience?: boolean;
  showLevel?: boolean;
  /** Show the day with the times only when false. */
  shortDate?: boolean;
  showRoom?: boolean;
  /** The level of the title, one below the heading that the card is under. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/**
 * The card of a session. The Volto add-on renders the same elements and
 * classes, which `@plone-collective/techevent/styles/sessions.css` styles.
 *
 * @param props - The session and what to show of it.
 * @returns The card.
 */
export function SessionTile({
  item,
  showDescription = false,
  showAudience = false,
  showLevel = false,
  shortDate = false,
  showRoom = true,
  headingLevel = 3,
}: SessionTileProps) {
  const hasTrack = termList(item.session_track).length > 0;
  const tone = sessionTone(
    item.session_track,
    useVocabularyColors('tracks', hasTrack),
  );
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
      style={tone.style as CSSProperties}
    >
      <SessionHead item={item} />
      <Heading className="sessionTitle">
        <Link href={toLinkHref(item['@id'])} className="title">
          {item.title}
        </Link>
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
      <SessionPresenters presenters={item.presenters} />
    </article>
  );
}

export default SessionTile;

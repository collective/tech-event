import React from 'react';
import { useIntl } from 'react-intl';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import { trackStyle } from '@plone-collective/techevent/helpers/colors';
import { formatHour } from '@plone-collective/techevent/helpers/date';
import {
  formatDuration,
  slotLanguage,
  type LayoutCell,
} from '@plone-collective/techevent/helpers/scheduleLayout';
import PresenterPhoto from '@plone-collective/volto-techevent/components/Presenter/PresenterPhoto';
import type { PresenterItem } from '@plone-collective/volto-techevent/components/Presenter/types';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';
import { useVocabularyColors } from '@plone-collective/volto-techevent/hooks/useVocabularyColors';

interface ScheduleTileProps {
  cell: LayoutCell;
  /** Show the language, for a day with sessions in more than one. */
  showLanguage?: boolean;
  /** Show each presenter's picture beside the name. */
  showPresenterPicture?: boolean;
  /** Show each presenter's bio under the name. */
  showPresenterDescription?: boolean;
}

/**
 * A slot in the schedule. The Aurora add-on renders the same elements and
 * classes, which `@plone-collective/techevent/styles/schedule.css` styles.
 */
const ScheduleTile: React.FC<ScheduleTileProps> = ({
  cell,
  showLanguage = false,
  showPresenterPicture = false,
  showPresenterDescription = false,
}) => {
  const { slot, variant, density, minutes, isSession, isWide } = cell;
  const { locale } = useIntl();
  const colors = useVocabularyColors('tracks');
  const tracks = slot.session_track ?? [];
  const color = colors[tracks[0]?.token ?? ''];
  const trackTitle = tracks.map((track) => track.title).join(', ');
  const room = slot.room?.[0]?.title;
  const presenters = slot.presenters ?? [];
  const isKeynote = variant === 'keynote';
  const isShort = density === 'xs';
  // The picture and the bio go in a list of presenters, in sessions only.
  // An extra-short tile has no room for either.
  const showDetails =
    isSession &&
    !isShort &&
    presenters.length > 0 &&
    (showPresenterPicture || showPresenterDescription);

  const time = (
    <span className="scheduleTile-time">
      <time dateTime={slot.start ?? undefined}>
        {formatHour(new Date(slot.start ?? ''), locale)}
      </time>
      {slot.end && (
        <>
          –
          <time dateTime={slot.end}>
            {formatHour(new Date(slot.end), locale)}
          </time>
        </>
      )}
      {showLanguage && isSession && slotLanguage(slot) && (
        <span className="scheduleTile-language">{slotLanguage(slot)}</span>
      )}
    </span>
  );
  const icon = (
    <span className="scheduleTile-icon" aria-hidden="true">
      <TechEventIcon name={cell.icon} size={22} />
    </span>
  );
  const names = presenters.length > 0 && !showDetails && (
    <span className="scheduleTile-names">
      {presenters.map((presenter, index) => (
        <React.Fragment key={presenter['@id'] ?? index}>
          {index > 0 && ', '}
          <UniversalLink href={flattenToAppURL(presenter['@id'])}>
            {presenter.title}
          </UniversalLink>
        </React.Fragment>
      ))}
    </span>
  );

  const speakers = showDetails && (
    <ul className="scheduleTile-speakers">
      {presenters.map((presenter, index) => (
        <li className="scheduleTile-speaker" key={presenter['@id'] ?? index}>
          {showPresenterPicture && (
            <span className="scheduleTile-speakerPhoto">
              <PresenterPhoto item={presenter as unknown as PresenterItem} />
            </span>
          )}
          <span className="scheduleTile-speakerText">
            <UniversalLink href={flattenToAppURL(presenter['@id'])}>
              {presenter.title}
            </UniversalLink>
            {showPresenterDescription && presenter.description?.trim() && (
              <span className="scheduleTile-speakerDescription">
                {presenter.description}
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <article
      className={[
        'scheduleTile',
        `is-${variant}`,
        `is-${density}`,
        isWide && 'is-wide',
        slot['@type'],
        `state-${slot.review_state}`,
      ]
        .filter(Boolean)
        .join(' ')}
      style={trackStyle(color) as React.CSSProperties}
    >
      {(isKeynote || !isSession) && icon}
      {isSession && !isKeynote && !isShort && (
        <div className="scheduleTile-meta">
          <span className={trackTitle ? 'scheduleTile-track' : undefined}>
            {trackTitle || slot.type_title}
          </span>
          {time}
        </div>
      )}
      <div className="scheduleTile-title">
        {isSession ? (
          <UniversalLink href={flattenToAppURL(slot['@id'])}>
            {slot.title}
          </UniversalLink>
        ) : (
          slot.title
        )}
      </div>
      {(isKeynote || !isSession || isShort) && (
        <div className="scheduleTile-line">
          {isKeynote && slot.type_title && `${slot.type_title} · `}
          {time}
          {isKeynote && room && (
            <span className="scheduleTile-room"> · {room}</span>
          )}
          {names && <> · {names}</>}
        </div>
      )}
      {isSession && !isKeynote && !isShort && names && (
        <div className="scheduleTile-presenters">{names}</div>
      )}
      {speakers}
      {room && !isKeynote && <div className="scheduleTile-room">{room}</div>}
      {(!isSession || variant === 'lightning') &&
        !isShort &&
        slot.description?.trim() && (
          <div className="scheduleTile-description">{slot.description}</div>
        )}
      {isSession && !isKeynote && density === 'l' && (
        <div className="scheduleTile-details">
          {icon}
          <span>
            {trackTitle && slot.type_title && `${slot.type_title} · `}
            {formatDuration(minutes)}
          </span>
        </div>
      )}
    </article>
  );
};

export default ScheduleTile;

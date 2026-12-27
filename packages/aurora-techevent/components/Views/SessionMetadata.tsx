import { formatSlotDate } from '@plone-collective/techevent/helpers/date';
import {
  languageName,
  roomTitle,
  termList,
} from '@plone-collective/techevent/helpers/sessions';
import { currentLanguage } from '../../helpers/i18n';
import { TechEventIcon } from '../Icons/TechEventIcon';
import type { SessionMetadataItem } from './types';

export interface SlotDateProps {
  item: { start: string | null; end: string | null };
  /** Only the times, without the day. */
  shortFormat: boolean;
  className?: string;
}

/**
 * The start and end times of a slot, with its day unless the format is short,
 * as an item of the list of facts. Nothing shows when the slot has no valid
 * start and end.
 *
 * @param props - The slot, the format, and the class of the item.
 * @returns The date and times, as `time` elements.
 */
export function SlotDate({ item, shortFormat, className }: SlotDateProps) {
  const text = formatSlotDate(item, currentLanguage(), {
    showDay: !shortFormat,
  });
  if (!text) {
    return null;
  }
  return (
    <li className={['slotDate', className].filter(Boolean).join(' ')}>
      <TechEventIcon name="calendar" size={18} />
      <span className="wrapper">
        {text.day && (
          <>
            <span className="date">{text.day}</span>,{' '}
          </>
        )}
        <time className="start" dateTime={item.start ?? undefined}>
          {text.start}
        </time>
        –
        <time className="end" dateTime={item.end ?? undefined}>
          {text.endDay && `${text.endDay}, `}
          {text.end}
        </time>
      </span>
    </li>
  );
}

export interface SessionMetadataProps {
  item: SessionMetadataItem;
  shortDate: boolean;
  showRoom?: boolean;
}

/**
 * The facts of a session or a slot: the date, the room and the language.
 *
 * @param props - The item, the date format, and whether to show the room.
 * @returns The list of facts, or nothing without any.
 */
export function SessionMetadata({
  item,
  shortDate,
  showRoom = true,
}: SessionMetadataProps) {
  const locale = currentLanguage();
  const room = showRoom ? roomTitle(item.room) : '';
  const language = languageName(item.session_language, locale);
  if (!formatSlotDate(item, locale) && !room && !language) {
    return null;
  }
  const classes = (...names: (string | undefined)[]) =>
    [...names, 'sessionInfoItem'].filter(Boolean).join(' ');
  return (
    <ul className="sessionInfo">
      <SlotDate
        item={item}
        shortFormat={shortDate}
        className="sessionInfoItem"
      />
      {room && (
        <li className={classes('slotRoom', item.room?.[0]?.token)}>
          <TechEventIcon name="pin" size={18} />
          <span className="title">{room}</span>
        </li>
      )}
      {language && (
        <li
          className={classes(
            'sessionLanguage',
            termList(item.session_language)[0]?.token,
          )}
        >
          <TechEventIcon name="language" size={18} />
          <span className="title">{language}</span>
        </li>
      )}
    </ul>
  );
}

export default SessionMetadata;

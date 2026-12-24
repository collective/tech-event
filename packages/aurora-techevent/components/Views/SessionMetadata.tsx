import type { TermField, TermLike, SessionMetadataItem } from './types';

/**
 * The locale of the dates and times of the programme. Volto formats them in
 * Portuguese whatever the language of the interface, and so does Aurora.
 */
export const DATE_LOCALE = 'pt';

const SHORT_DATE: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
};

const TIME: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };

function formatHour(value: Date): string {
  return value.toLocaleTimeString(DATE_LOCALE, TIME);
}

function formatDay(value: Date): string {
  // Some engines put a narrow no-break space in the date; a plain space reads the same.
  return new Intl.DateTimeFormat(DATE_LOCALE, SHORT_DATE)
    .format(value)
    .replace(' ', ' ');
}

export interface SlotDateProps {
  item: { start: string | null; end: string | null };
  /** Only the times, without the day. */
  shortFormat: boolean;
  className?: string;
}

/**
 * The start and end times of a slot, with its day unless the format is short.
 * Nothing shows when the slot has no valid start and end.
 *
 * @param props - The slot, the format, and the class of the wrapper.
 * @returns The date and times, as `time` elements.
 */
export function SlotDate({ item, shortFormat, className }: SlotDateProps) {
  const start = item.start !== null ? new Date(item.start) : null;
  const end = item.end !== null ? new Date(item.end) : null;
  const isValid =
    start !== null &&
    end !== null &&
    !isNaN(start.getTime()) &&
    !isNaN(end.getTime());
  const classes = ['slotDate', className].filter(Boolean).join(' ');

  return (
    <div className={classes}>
      {isValid && (
        <div className="wrapper">
          {!shortFormat && (
            <>
              <span className="date">{formatDay(start)}</span> –{' '}
            </>
          )}
          <time className="start" dateTime={item.start ?? undefined}>
            {formatHour(start)}
          </time>{' '}
          –{' '}
          <time className="end" dateTime={item.end ?? undefined}>
            {formatHour(end)}
          </time>
        </div>
      )}
    </div>
  );
}

/** The room of a slot: its first room, when it has one. */
function SlotRoom({
  room,
  className,
}: {
  room?: TermLike[] | null;
  className: string;
}) {
  const first = room && room.length > 0 ? room[0] : null;
  if (!first) {
    return null;
  }
  return (
    <div className={`slotRoom ${first.token ?? ''} ${className}`.trim()}>
      <span className="title">{first.title}</span>
    </div>
  );
}

/**
 * The language of a session, as its token. Volto shows the token, not the
 * title, and so does Aurora.
 *
 * @param value - The language, as a term, a token, or a list of them.
 * @returns The token, or an empty string.
 */
export function languageToken(
  value: TermField | TermField[] | null | undefined,
): string {
  const language = Array.isArray(value) ? value[0] : value;
  if (!language) {
    return '';
  }
  return typeof language === 'string' ? language : (language.token ?? '');
}

export interface SessionMetadataProps {
  item: SessionMetadataItem;
  shortDate: boolean;
  showRoom?: boolean;
}

/**
 * The date, the room and the language of a session or a slot.
 *
 * @param props - The item, the date format, and whether to show the room.
 * @returns The metadata of the session.
 */
export function SessionMetadata({
  item,
  shortDate,
  showRoom = true,
}: SessionMetadataProps) {
  const language = languageToken(item.session_language);
  return (
    <div className="sessionInfo">
      <SlotDate
        item={item}
        shortFormat={shortDate}
        className="sessionInfoItem"
      />
      {showRoom && <SlotRoom room={item.room} className="sessionInfoItem" />}
      {language && (
        <div className={`sessionLanguage ${language} sessionInfoItem`}>
          <span className="token">{language}</span>
        </div>
      )}
    </div>
  );
}

export default SessionMetadata;

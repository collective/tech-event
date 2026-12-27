import { useIntl } from 'react-intl';
import { formatSlotDate } from '@plone-collective/techevent/helpers/date';
import {
  languageName,
  roomTitle,
} from '@plone-collective/techevent/helpers/sessions';
import SlotDate from '@plone-collective/volto-techevent/components/Schedule/SlotDate';
import SessionLanguage from '@plone-collective/volto-techevent/components/Schedule/SessionLanguage';
import SlotRoom from '@plone-collective/volto-techevent/components/Schedule/SlotRoom';
import type { LanguageField, RoomField, TimeSpan } from './fields';

interface SessionMetadataProps {
  item: TimeSpan & RoomField & LanguageField;
  showRoom?: boolean;
  shortDate: boolean;
}

/** The facts of a session or a slot: the date, the room and the language. */
const SessionMetadata: React.FC<SessionMetadataProps> = ({
  item,
  showRoom = true,
  shortDate = false,
}) => {
  const { locale } = useIntl();
  const hasFacts =
    formatSlotDate(item, locale) ||
    (showRoom && roomTitle(item.room)) ||
    languageName(item.session_language, locale);
  if (!hasFacts) return null;

  return (
    <ul className="sessionInfo">
      <SlotDate
        item={item}
        shortFormat={shortDate}
        className={'sessionInfoItem'}
      />
      {showRoom && <SlotRoom item={item} className={'sessionInfoItem'} />}
      <SessionLanguage item={item} className={'sessionInfoItem'} />
    </ul>
  );
};

export default SessionMetadata;

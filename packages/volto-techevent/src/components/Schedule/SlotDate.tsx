import { useIntl } from 'react-intl';
import { formatSlotDate } from '@plone-collective/techevent/helpers/date';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';
import type { TimeSpan } from './fields';

interface SlotDateProps {
  item: TimeSpan;
  /** Only the times, without the day. */
  shortFormat: boolean;
  /** The language of the date. The one of the interface by default. */
  locale?: string;
  className?: string;
}

/**
 * The start and the end of a slot, with its day unless the format is short,
 * as an item of the list of facts. Nothing shows when the slot has no valid
 * start and end.
 */
const SlotDate: React.FC<SlotDateProps> = ({
  item,
  shortFormat,
  className,
  locale,
}) => {
  const intl = useIntl();
  const text = formatSlotDate(item, locale ?? intl.locale, {
    showDay: !shortFormat,
  });
  if (!text) return null;

  return (
    <li className={`slotDate ${className || ''}`.trim()}>
      <TechEventIcon name="calendar" size={18} />
      <span className="wrapper">
        {text.day && (
          <>
            <span className="date">{text.day}</span>,{' '}
          </>
        )}
        <time className="start" dateTime={item.start}>
          {text.start}
        </time>
        –
        <time className="end" dateTime={item.end}>
          {text.endDay && `${text.endDay}, `}
          {text.end}
        </time>
      </span>
    </li>
  );
};

export default SlotDate;

import { useIntl } from 'react-intl';
import { formatSlotDate } from '@plone-collective/techevent/helpers/date';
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
 * The start and the end of a slot, with its day unless the format is short.
 * Nothing shows when the slot has no valid start and end.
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

  return (
    <div className={`slotDate ${className || ''}`.trim()}>
      {text && (
        <div className="wrapper">
          {text.day && (
            <>
              <span className="date">{text.day}</span> –{' '}
            </>
          )}
          <time className="start" dateTime={item.start}>
            {text.start}
          </time>{' '}
          –{' '}
          <time className="end" dateTime={item.end}>
            {text.endDay && `${text.endDay}, `}
            {text.end}
          </time>
        </div>
      )}
    </div>
  );
};

export default SlotDate;

import { useId, useRef, useState } from 'react';
import { tabFromKey } from '@plone-collective/techevent/helpers/scheduleLayout';
import { translate } from '../../helpers/i18n';
import { SessionTile } from './SessionTile';
import type { PresenterActivityGroup } from './types';

export interface PresenterActivitiesProps {
  /** The activities of the presenter, in a group for each type. */
  activities?: PresenterActivityGroup[] | null;
}

/**
 * The activities of a presenter: a tab for each type of session, with the
 * markup and the keys of the days of the schedule. One type alone has no tabs,
 * and is the heading. The Volto add-on renders the same elements and classes.
 */
export function PresenterActivities({ activities }: PresenterActivitiesProps) {
  const groups = activities ?? [];
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  // The page may change to a presenter with fewer types
  const index = Math.min(active, groups.length - 1);
  const group = groups[index];
  if (!group) {
    return null;
  }
  const hasTabs = groups.length > 1;

  return (
    <section className="presenterActivities">
      <h2>{hasTabs ? translate('Activities') : group.title}</h2>
      {hasTabs && (
        <div
          className="tabList"
          role="tablist"
          aria-label={translate('Presenter Activities')}
        >
          {groups.map((item, position) => (
            <button
              key={item['@id']}
              ref={(element) => {
                tabs.current[position] = element;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${position}`}
              aria-controls={`${id}-panel`}
              aria-selected={position === index}
              tabIndex={position === index ? 0 : -1}
              className="presenterTab"
              onClick={() => setActive(position)}
              onKeyDown={(event) => {
                const next = tabFromKey(event.key, position, groups.length);
                if (next === null) return;
                event.preventDefault();
                setActive(next);
                tabs.current[next]?.focus();
              }}
            >
              {item.title}
            </button>
          ))}
        </div>
      )}
      <div
        className="activityGroup"
        id={`${id}-panel`}
        role={hasTabs ? 'tabpanel' : undefined}
        aria-labelledby={hasTabs ? `${id}-tab-${index}` : undefined}
      >
        <ul className="activityItems">
          {group.items.map((item) => (
            <li key={item['@id']}>
              <SessionTile
                item={item}
                showDescription
                showAudience
                showLevel
                shortDate={false}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default PresenterActivities;

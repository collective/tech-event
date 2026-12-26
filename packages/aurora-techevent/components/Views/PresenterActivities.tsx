import { Tab, TabList, TabPanel, TabPanels, Tabs } from '@plone/quanta';
import { translate } from '../../helpers/i18n';
import { SessionTile } from './SessionTile';
import type { PresenterActivityGroup } from './types';

export interface PresenterActivitiesProps {
  /** The activity groups of the presenter, one tab each. */
  activities?: PresenterActivityGroup[] | null;
}

/**
 * The activities of a presenter, one tab per group. Each tab lists its
 * sessions as tiles, with their description, audience and level.
 *
 * @param props - The activity groups of the presenter.
 * @returns The tabs, or nothing without activities.
 */
export function PresenterActivities({ activities }: PresenterActivitiesProps) {
  const groups = activities ?? [];
  if (groups.length === 0) {
    return null;
  }
  return (
    <Tabs className="tabs">
      <TabList
        aria-label={translate('Presenter Activities')}
        className="tabList"
      >
        {groups.map((group) => (
          <Tab id={group['@id']} key={group['@id']}>
            {group.title}
          </Tab>
        ))}
      </TabList>
      <TabPanels>
        {groups.map((group) => (
          <TabPanel
            id={group['@id']}
            key={group['@id']}
            className="activityGroup"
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
                    headingLevel={2}
                  />
                </li>
              ))}
            </ul>
          </TabPanel>
        ))}
      </TabPanels>
    </Tabs>
  );
}

export default PresenterActivities;

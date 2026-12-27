import React from 'react';
import { useIntl } from 'react-intl';
import type { BlockViewProps } from '@plone/types';
import { filterScheduleDays } from '@plone-collective/techevent/helpers/schedule';
import EmptyBlock from '@plone-collective/volto-techevent/components/primitives/EmptyBlock/EmptyBlock';
import DefaultView from './DefaultView';
import { useEventSettings } from '@plone-collective/volto-techevent/hooks/useEventSettings';
import { useSchedule } from '@plone-collective/volto-techevent/hooks/useSchedule';
import messages from '@plone-collective/volto-techevent/messages';

/**
 * The schedule of the event. Without a slot to show, an editor sees what is
 * missing, and a visitor sees nothing.
 */
const View: React.FC<BlockViewProps> = (props) => {
  const { data, isEditMode } = props;
  const eventRoot = useEventSettings()?.eventRoot;
  // Use hook only if eventRoot exists
  const { items, error, settled } = useSchedule(eventRoot ?? '');
  const intl = useIntl();
  const days = filterScheduleDays(
    items,
    data.filterByDay as string[] | undefined,
  );

  if (settled && !error && days.length === 0) {
    return isEditMode ? (
      <EmptyBlock
        title={
          (data.title as string | undefined) ||
          intl.formatMessage(messages.scheduleBlockTitle)
        }
        icon="calendar"
      >
        {intl.formatMessage(
          items?.length ? messages.noSlotsOnDays : messages.noSlots,
        )}
      </EmptyBlock>
    ) : null;
  }

  return (
    <>
      {items && (
        <DefaultView
          data={data}
          isEditMode={isEditMode}
          items={items}
          {...props}
        />
      )}
    </>
  );
};

export default View;

import React, { useEffect, useState } from 'react';
import { useRouteLoaderData } from 'react-router';
import { Checkbox, CheckboxGroup } from '@plone/quanta';
import type { RootLoaderData } from '@plone/types';
import {
  EVENT_SETTINGS_BEHAVIOR,
  getEventSettingsBehavior,
} from '@plone-collective/techevent/helpers/eventSettings';
import type { WithComponents } from '@plone-collective/techevent/helpers/eventSettings';
import { fetchJSON } from '../../helpers/api';
import { translate } from '../../helpers/i18n';

export interface EventDaysWidgetProps {
  name?: string;
  label?: string;
  description?: string;
  value?: string[] | null;
  defaultValue?: string[] | null;
  disabled?: boolean;
  readOnly?: boolean;
  onChange?: (value: string[]) => void;
  onBlur?: () => void;
}

/**
 * The days of the event that a content item inherits from its event settings,
 * fetched from the item itself with the same expansion the Volto add-on asks
 * for. Used when the page being edited does not carry the behavior.
 *
 * @param url - The `@id` of the content item, as the REST API gives it.
 * @param signal - Aborts the request when the widget unmounts.
 * @returns The event days, as `YYYY-MM-DD` dates, or an empty list.
 */
export async function loadEventDays(
  url: string,
  signal?: AbortSignal,
): Promise<string[]> {
  const data = await fetchJSON<WithComponents>(
    `${url}?expand=inherit&expand.inherit.behaviors=${EVENT_SETTINGS_BEHAVIOR}`,
    signal,
  );
  return getEventSettingsBehavior(data)?.data?.days ?? [];
}

/**
 * The widget of the "Filter by Day" field: a checkbox for each day of the
 * event, as the Volto block's multiple choice has them. The days come from
 * the event settings of the page being edited, the same ones Volto offers.
 *
 * @param props - The field props that the settings form passes.
 * @returns The group of checkboxes.
 */
export const EventDaysWidget: React.FC<EventDaysWidgetProps> = (props) => {
  const {
    value,
    defaultValue,
    onChange,
    label,
    description,
    disabled,
    readOnly,
  } = props;
  const root = useRouteLoaderData<RootLoaderData>('root');
  const content = root?.content as WithComponents | undefined;
  const contentId = (content as { '@id'?: string } | undefined)?.['@id'];
  const inherited = getEventSettingsBehavior(content);
  const hasInherited = inherited !== undefined;
  const [fetched, setFetched] = useState<string[]>([]);

  useEffect(() => {
    if (hasInherited || !contentId) return;
    const controller = new AbortController();
    loadEventDays(contentId, controller.signal)
      .then(setFetched)
      .catch(() => setFetched([]));
    return () => controller.abort();
  }, [contentId, hasInherited]);

  const days = inherited?.data?.days ?? fetched;
  const selected = (value ?? defaultValue ?? []).filter(Boolean);

  return (
    <CheckboxGroup
      label={label ?? translate('Filter by Day')}
      description={description}
      value={selected}
      onChange={(next: string[]) => onChange?.(next)}
      isDisabled={disabled || readOnly}
    >
      {days.map((day) => (
        <Checkbox key={day} value={day}>
          {day}
        </Checkbox>
      ))}
    </CheckboxGroup>
  );
};

export default EventDaysWidget;

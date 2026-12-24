import React, { useEffect, useState } from 'react';
import { Checkbox, CheckboxGroup } from '@plone/quanta';
import { scheduleEndpoint } from '@plone-collective/techevent/helpers/schedule';
import type { DaySchedule } from '@plone-collective/techevent/types/schedule';
import { apiBase, fetchJSON } from '../../helpers/api';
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
 * The days of the site's schedule, as `YYYY-MM-DD` dates. The widget loads
 * them itself, so the choices never depend on what the page rendered first.
 *
 * @param signal - Aborts the request when the widget unmounts.
 * @returns The dates, in the order of the schedule.
 */
export async function loadEventDays(signal?: AbortSignal): Promise<string[]> {
  const data = await fetchJSON<{ items?: DaySchedule[] }>(
    scheduleEndpoint(apiBase()),
    signal,
  );
  return (data.items ?? []).map((day) => day.id.slice(0, 10));
}

/**
 * The widget of the "Filter by Day" field: a checkbox for each day of the
 * event, as the Volto block's multiple choice has them.
 *
 * @param props - The field props that the settings form passes.
 * @returns The group of checkboxes.
 */
export const EventDaysWidget: React.FC<EventDaysWidgetProps> = (props) => {
  const { value, defaultValue, onChange, label, description, disabled, readOnly } =
    props;
  const [days, setDays] = useState<string[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    loadEventDays(controller.signal)
      .then(setDays)
      .catch(() => setDays([]));
    return () => controller.abort();
  }, []);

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

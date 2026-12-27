import React from 'react';
import { useRouteLoaderData } from 'react-router';
import { Checkbox, CheckboxGroup } from '@plone/quanta';
import type { RootLoaderData } from '@plone/types';
import { getEventSettingsBehavior } from '@plone-collective/techevent/helpers/eventSettings';
import type { WithComponents } from '@plone-collective/techevent/helpers/eventSettings';
import { formatFullDay } from '@plone-collective/techevent/helpers/scheduleLayout';
import { currentLanguage, translate } from '../../helpers/i18n';
import { useEventRootRequest } from '../../hooks/useEventRoot';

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
 * The widget of the "Filter by Day" field: a checkbox for each day of the
 * event, with its full date, as the Volto block's multiple choice has them. The days come from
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
  const inherited = getEventSettingsBehavior(content);
  // Aurora serves the page without its settings: the server then knows the days
  const { days: asked } = useEventRootRequest(!inherited);
  const days = inherited?.data?.days ?? asked;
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
          {formatFullDay(day, currentLanguage())}
        </Checkbox>
      ))}
    </CheckboxGroup>
  );
};

export default EventDaysWidget;

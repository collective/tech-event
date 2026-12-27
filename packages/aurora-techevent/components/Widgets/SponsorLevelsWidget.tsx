import React from 'react';
import { useRouteLoaderData } from 'react-router';
import { Checkbox, CheckboxGroup } from '@plone/quanta';
import type { RootLoaderData } from '@plone/types';
import type { WithComponents } from '@plone-collective/techevent/helpers/eventSettings';
import { translate } from '../../helpers/i18n';
import { useEventRootUrl } from '../../hooks/useEventRoot';
import { useSponsors } from '../../hooks/useSponsors';

export interface SponsorLevelsWidgetProps {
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
 * The widget of the "Levels to show" field: a checkbox for each sponsor level
 * of the event, as the Volto block's multiple choice has them.
 *
 * @param props - The field props that the settings form passes.
 * @returns The group of checkboxes.
 */
export const SponsorLevelsWidget: React.FC<SponsorLevelsWidgetProps> = (
  props,
) => {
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
  const { url } = useEventRootUrl(root?.content as WithComponents | undefined);
  const { levels } = useSponsors(url);

  return (
    <CheckboxGroup
      label={label ?? translate('Levels to show')}
      description={description}
      value={value ?? defaultValue ?? []}
      onChange={(next: string[]) => onChange?.(next)}
      isDisabled={disabled || readOnly}
    >
      {levels.map(({ id, title }) => (
        <Checkbox key={id} value={id}>
          {title}
        </Checkbox>
      ))}
    </CheckboxGroup>
  );
};

export default SponsorLevelsWidget;

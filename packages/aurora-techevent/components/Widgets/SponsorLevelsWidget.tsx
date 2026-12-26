import React, { useEffect, useState } from 'react';
import { useRouteLoaderData } from 'react-router';
import { Checkbox, CheckboxGroup } from '@plone/quanta';
import type { RootLoaderData } from '@plone/types';
import {
  EVENT_SETTINGS_BEHAVIOR,
  getEventRoot,
} from '@plone-collective/techevent/helpers/eventSettings';
import type { WithComponents } from '@plone-collective/techevent/helpers/eventSettings';
import { fetchJSON } from '../../helpers/api';
import { translate } from '../../helpers/i18n';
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
 * The event root of the page being edited. The editor's address isn't the one
 * of the page, so the page itself is asked when it doesn't carry the settings.
 *
 * @returns The URL of the event root, or an empty string without one.
 */
function useEditedEventRoot(): string {
  const root = useRouteLoaderData<RootLoaderData>('root');
  const content = root?.content as
    (WithComponents & { '@id'?: string }) | undefined;
  const contentId = content?.['@id'];
  const inherited = getEventRoot(content);
  const [fetched, setFetched] = useState('');

  useEffect(() => {
    if (inherited || !contentId) return;
    const controller = new AbortController();
    fetchJSON<WithComponents>(
      `${contentId}?expand=inherit&expand.inherit.behaviors=${EVENT_SETTINGS_BEHAVIOR}`,
      controller.signal,
    )
      .then((data) => setFetched(getEventRoot(data) ?? ''))
      .catch(() => setFetched(''));
    return () => controller.abort();
  }, [contentId, inherited]);

  return inherited || fetched;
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
  const { levels } = useSponsors(useEditedEventRoot());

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
